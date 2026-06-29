# Auth, Roteamento e Layout

---

## 1. Autenticação

### Estratégia: httpOnly cookies

O token de autenticação **nunca é armazenado em JavaScript**. O backend seta dois cookies httpOnly no login:

| Cookie          | Duração | Função                                |
| --------------- | ------- | ------------------------------------- |
| `access_token`  | ~15 min | Autoriza requisições                  |
| `refresh_token` | ~7 dias | Renova o access token silenciosamente |

Cookies httpOnly não são acessíveis via `document.cookie` nem `localStorage` — scripts injetados por XSS não conseguem roubá-los. O browser os envia automaticamente em toda requisição (por isso `withCredentials: true` no Axios).

---

### Estado de autenticação: React Query + `/auth/me`

Como o token não está em JS, o frontend não sabe se o usuário está autenticado sem perguntar ao backend. Ao carregar o app, o React Query chama `GET /auth/me`:

```
App carrega
    ↓
GET /auth/me (com o cookie)
    ↓ 200 OK → user data        → isAuthenticated = true
    ↓ 401 Unauthorized          → isAuthenticated = false → redireciona para /login
```

O resultado fica em cache com `staleTime: Infinity` — não refaz a chamada enquanto o app estiver aberto. A sessão expira via 401 nas requisições normais, não por polling.

**Retry inteligente:** 401 não tenta de novo (seria inútil). Erros de rede tentam até 2 vezes antes de considerar falha.

---

### Fluxo de login

```
POST /auth/login { email, password }
    ↓
Backend seta cookies httpOnly (access_token + refresh_token)
    ↓
Resposta inclui { user: AuthUser }
    ↓
queryClient.setQueryData(authKeys.me(), user)   ← popula o cache sem nova chamada
    ↓
navigate('/')
```

O cache do React Query é atualizado diretamente com o user retornado pelo login, evitando uma chamada extra ao `/auth/me`.

---

### Refresh de token com fila

Quando o `access_token` expira, a próxima requisição recebe 401. O interceptor do Axios tenta renová-lo de forma transparente:

```
Requisição qualquer → 401
    ↓
Já tem refresh em andamento?
    ├── Sim → entra na fila, aguarda o refresh terminar, reexecuta
    └── Não → inicia POST /auth/refresh
                  ↓ 200 → fila é resolvida, todas as requisições são reexecutadas
                  ↓ 401 → refresh_token expirou → logout forçado
```

Sem a fila, se 3 requisições simultâneas receberem 401, disparariam 3 refreshes em paralelo. Com a fila, apenas o primeiro dispara — os outros esperam e reusam o mesmo resultado.

O endpoint `/auth/me` e o próprio `/auth/refresh` são excluídos desse mecanismo para evitar loops infinitos.

---

### Logout

```ts
// sempre limpa o estado, mesmo se a chamada ao backend falhar
try {
  ;(await POST) / auth / logout // backend limpa os cookies
} finally {
  queryClient.setQueryData(authKeys.me(), null)
  navigate('/login')
}
```

O `finally` garante que o estado local seja limpo mesmo que o backend esteja fora do ar.

---

### Expiração de sessão fora do controle do usuário

Quando qualquer requisição retorna 401 (e não é `/auth/me` nem `/auth/refresh`, e o refresh falhou), o `unauthorizedHandler` é chamado:

```ts
setUnauthorizedHandler(() => {
  queryClient.setQueryData(authKeys.me(), null)
  navigate('/login')
})
```

Isso desloga o usuário automaticamente sem precisar de um timer ou polling.

---

### Arquivos relevantes

```
src/
├── features/auth/
│   ├── auth.types.ts      AuthUser, LoginDTO
│   ├── auth.schemas.ts    schema Zod do formulário de login
│   ├── auth.keys.ts       query key factory
│   ├── auth.service.ts    loginService, logoutService, refreshService, fetchMe
│   └── auth.routes.tsx    definição das rotas públicas de auth
└── shared/
    ├── contexts/
    │   └── auth-context.tsx   AuthProvider, useAuth
    ├── components/auth/
    │   ├── protected-route.tsx
    │   └── public-route.tsx
    └── libs/
        └── axios.ts           interceptor de refresh + unauthorizedHandler
```

---

## 2. Sistema de Rotas

### Estrutura de providers

O app é montado em camadas no `main.tsx`:

```tsx
<Providers>
  {' '}
  ← QueryClient, BrowserRouter, AuthProvider, ErrorBoundary
  <Routes /> ← árvore de rotas
</Providers>
```

`Providers` (`src/shared/providers.tsx`) centraliza tudo que é infraestrutura global. `Routes` (`src/app/routes.tsx`) é puramente declarativo — só define qual componente renderiza em qual caminho.

---

### Layout routes e Outlet

Em vez de envolver cada rota individualmente com `<ProtectedRoute>` e `<Layout>`, o React Router permite definir rotas de layout — componentes que renderizam `<Outlet />` onde os filhos serão injetados:

```tsx
// routes.tsx
<Route element={<ProtectedRoute />}>
  {' '}
  // guard: verifica autenticação
  <Route element={<Layout />}>
    {' '}
    // layout: navbar + estrutura visual
    <Route path="/" element={<HomePage />} />
    <Route path="/posts/create" element={<CreatePostPage />} />
    {postsRoutes}
  </Route>
</Route>
```

**Sem layout routes (verboso, repetitivo):**

```tsx
<Route path="/" element={
  <ProtectedRoute>
    <Layout>
      <HomePage />
    </Layout>
  </ProtectedRoute>
} />
<Route path="/posts/create" element={
  <ProtectedRoute>
    <Layout>
      <CreatePostPage />
    </Layout>
  </ProtectedRoute>
} />
```

**Com layout routes (como está):**

```tsx
<Route element={<ProtectedRoute />}>
  <Route element={<Layout />}>
    <Route path="/" element={<HomePage />} />
    <Route path="/posts/create" element={<CreatePostPage />} />
  </Route>
</Route>
```

O guard e o layout são declarados uma vez. Novas rotas protegidas só precisam de uma linha.

---

### ProtectedRoute e PublicRoute

Ambos leem o estado de auth e decidem se renderizam `<Outlet />` ou redirecionam:

```
ProtectedRoute
    ├── isLoading → null (evita flash de redirect durante o /auth/me inicial)
    ├── !isAuthenticated → <Navigate to="/login" />
    └── isAuthenticated → <Outlet />   (renderiza a rota filha)

PublicRoute
    ├── isLoading → null
    ├── isAuthenticated → <Navigate to="/" />   (já logado, não deixa voltar ao /login)
    └── !isAuthenticated → <Outlet />
```

O `isLoading` retornar `null` é intencional: enquanto o `/auth/me` não respondeu, não há como saber o estado — redirecionar seria prematuro.

---

### Feature route modules

Cada feature exporta suas próprias rotas. O `routes.tsx` só importa e compõe:

```
src/
├── features/
│   ├── auth/
│   │   └── auth.routes.tsx    ← rotas públicas (/login, etc.)
│   └── posts/
│       └── posts.routes.tsx   ← rotas de posts (/posts, /posts/create, etc.)
└── app/
    └── routes.tsx             ← composição final
```

**Adicionando uma nova feature (ex: vehicles):**

1. Criar `src/features/vehicles/vehicles.routes.tsx`
2. Adicionar uma linha em `routes.tsx`:

```tsx
import { vehiclesRoutes } from '@/features/vehicles/vehicles.routes'

// dentro do bloco protegido:
{
  vehiclesRoutes
}
```

`routes.tsx` nunca cresce proporcionalmente ao número de rotas — uma feature = uma linha de import + uma linha de uso.

---

## 3. Layout

O componente `Layout` (`src/shared/components/layout.tsx`) define a estrutura visual das páginas protegidas: navbar no topo e `<Outlet />` como área de conteúdo.

```
┌─────────────────────────────────┐
│  nav: Home | Demo Form | Posts  │  ← navbar (Links do react-router)
├─────────────────────────────────┤
│                                 │
│         <Outlet />              │  ← página atual renderiza aqui
│                                 │
└─────────────────────────────────┘
```

Como `Layout` é uma layout route, o React Router injeta o componente da rota ativa no `<Outlet />` automaticamente. O `Layout` em si não precisa saber qual página está sendo exibida.

**Para adicionar elementos globais** (sidebar, breadcrumb, toast container), basta adicioná-los no `Layout` — todas as páginas protegidas herdam automaticamente.
