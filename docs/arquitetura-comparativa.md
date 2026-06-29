# Análise Comparativa de Arquitetura

**Base Structure** (projeto novo) × **web-frontend** (projeto de referência)

> Objetivo: fundamentar a proposta de migração do time para a nova arquitetura.

---

## Visão Geral das Estruturas

### Base Structure (`src/`)

```
src/
├── app/               # configuração global da aplicação
│   ├── pages/         # páginas genéricas (home, not-found, route-error)
│   └── routes.tsx     # composição das rotas de features
├── features/
│   └── posts/
│       ├── components/        # componentes da feature
│       │   └── post-form/
│       │       ├── index.tsx
│       │       ├── adapters.ts   ← padrão novo
│       │       └── types.ts
│       ├── hooks/             # hooks de data-fetching
│       ├── pages/             # páginas da feature
│       ├── post.keys.ts       ← query keys hierárquicas
│       ├── post.schemas.ts    ← schemas Zod
│       ├── post.service.ts    ← chamadas HTTP
│       ├── post.types.ts      ← tipos consolidados
│       ├── post.utils.ts
│       └── posts.routes.tsx   ← rotas da feature
├── shared/
│   ├── components/ui/   # primitivos shadcn
│   ├── components/      # componentes compostos reutilizáveis
│   ├── contexts/        # auth-context
│   ├── hooks/           # hooks compartilhados
│   ├── libs/            # axios, env, i18n, utils
│   ├── providers/       # composição de providers
│   ├── services/        # services compartilhados
│   └── utils/
├── locales/             # arquivos de tradução
└── mocks/               # MSW (dev mocking)
```

### web-frontend (`src/`)

```
src/
├── features/
│   └── addresses/
│       ├── components/
│       ├── hooks/
│       ├── services/    # pasta separada
│       ├── dtos.ts      # apenas DTOs de API
│       ├── schema.ts    # schema Zod separado
│       └── types.ts     # tipos de formulário
├── pages/               ← separado das features
│   ├── vehicles/
│   │   ├── vehicles-page.tsx
│   │   └── ...
│   └── ...
├── shared/
│   ├── components/
│   ├── contexts/
│   ├── hooks/
│   ├── lib/             # utilitários
│   ├── models/
│   ├── permissions/
│   ├── services/
│   ├── types/           # tipos globais em múltiplos arquivos
│   └── utils/
├── lib/                 ← i18n fora de shared
└── locales/
```

---

## Análise Dimensão por Dimensão

### 1. Roteamento

| Aspecto                     | Base Structure                   | web-frontend                                                                  |
| --------------------------- | -------------------------------- | ----------------------------------------------------------------------------- |
| Organização                 | Rotas **por feature**            | Arquivo único centralizado                                                    |
| Tamanho do arquivo de rotas | ~35 linhas                       | ~545 linhas                                                                   |
| Boilerplate por rota        | Nenhum (herdado do layout pai)   | `<ProtectedRoute><Layout>...</Layout></ProtectedRoute>` repetido em cada rota |
| Providers                   | Separados em `shared/providers/` | Misturados dentro de `routes.tsx`                                             |

**Base Structure — exemplo:**

```tsx
// app/routes.tsx
export default function Routes() {
  return (
    <AppRoutes>
      <Route element={<PublicRoute />}>{authRoutes}</Route>
      <Route element={<ProtectedRoute />}>
        <Route element={<Layout />}>
          {postsRoutes}
          {vehiclesRoutes}
        </Route>
      </Route>
    </AppRoutes>
  )
}
```

**web-frontend — problema:**

```tsx
// routes.tsx (545 linhas)
<Route
  path="/vehicles"
  element={
    <ProtectedRoute>
      <Layout>
        <VehiclesPage />
      </Layout>
    </ProtectedRoute>
  }
/>
// repetido para cada uma das ~35 rotas
```

**Impacto:** no projeto de referência, adicionar uma rota requer duplicar 5 linhas de boilerplate. Remover um layout de uma rota específica exige editar manualmente cada bloco. A nova abordagem elimina esse problema via composição com Outlet.

---

### 2. Localização das Páginas

| Aspecto               | Base Structure                                | web-frontend                                  |
| --------------------- | --------------------------------------------- | --------------------------------------------- |
| Onde ficam as páginas | Dentro da feature: `features/vehicles/pages/` | Pasta separada: `pages/vehicles/`             |
| Coesão da feature     | Alta — tudo sobre veículos em um lugar        | Baixa — lógica em `features/`, UI em `pages/` |

**Base Structure** mantém o código de uma feature completamente coeso. Para encontrar tudo relacionado a veículos, basta abrir `features/vehicles/`.

**web-frontend** fragmenta a feature: os hooks e services ficam em `features/vehicles/`, mas as páginas ficam em `pages/vehicles/`. Para entender o fluxo completo é necessário navegar entre duas pastas.

---

### 3. Query Keys

| Aspecto              | Base Structure                                  | web-frontend                              |
| -------------------- | ----------------------------------------------- | ----------------------------------------- |
| Estratégia           | Keys **hierárquicas** por feature               | Enum global centralizado                  |
| Invalidação granular | Sim (`postKeys.lists()`, `postKeys.detail(id)`) | Limitada (strings planas)                 |
| Localização          | Próxima à feature (`post.keys.ts`)              | Centralizada (`shared/lib/query-keys.ts`) |

**Base Structure:**

```ts
// post.keys.ts
export const postKeys = {
  all: ['posts'] as const,
  lists: () => [...postKeys.all, 'list'] as const,
  list: (params: GetPostsParams) => [...postKeys.lists(), params] as const,
  details: () => [...postKeys.all, 'detail'] as const,
  detail: (id: number) => [...postKeys.details(), id] as const,
}
```

**web-frontend:**

```ts
// shared/lib/query-keys.ts
export const QueryKeys = {
  ADDRESSES: 'addresses',
  VEHICLES: 'vehicles',
  // ... ~55 chaves globais
}
```

**Impacto:** com a abordagem hierárquica, `queryClient.invalidateQueries({ queryKey: postKeys.lists() })` invalida todas as listas de posts sem afetar os detalhes. Com o enum plano, ou se invalida tudo (`POSTS`) ou se cria strings manuais com risco de typo.

---

### 4. Tipos por Feature

| Aspecto             | Base Structure                      | web-frontend                                          |
| ------------------- | ----------------------------------- | ----------------------------------------------------- |
| Arquivo de tipos    | Um por feature (`post.types.ts`)    | Dividido em `dtos.ts` + `types.ts`                    |
| Contém              | Entidade, Params, DTOs, Form values | `dtos.ts`: request/response ← `types.ts`: form values |
| Organização interna | Seções comentadas                   | Sem organização explícita                             |

**Base Structure — consolidado e organizado:**

```ts
// post.types.ts

// ── Domain entities ──────────────────────────────────────
export type Post = { ... }

// ── Params (query string — reads) ────────────────────────
export type GetPostsParams = { ... }

// ── DTOs (write body) ────────────────────────────────────
export type CreatePostDTO = { ... }
export type UpdatePostDTO = { ... }

// ── Form values ──────────────────────────────────────────
export type PostFormValues = z.infer<ReturnType<typeof createPostSchema>>
```

**Impacto:** um desenvolvedor novo encontra todos os tipos de uma feature em um único arquivo com seções claras, sem precisar inferir qual arquivo contém o que.

---

### 5. Padrão de Adapters

**Base Structure** introduz funções `adapters.ts` para converter explicitamente entre tipos de API e valores de formulário:

```ts
// post-form/adapters.ts
export function postToForm(post: Post | null): PostFormValues { ... }
export function formToCreateDto(values: PostFormValues): CreatePostDTO { ... }
export function formToUpdateDto(values: PostFormValues): UpdatePostDTO { ... }
```

**web-frontend** não tem este padrão — as conversões ficam misturadas no componente do formulário.

**Impacto:** adapters são facilmente testáveis em isolamento (sem render de componentes), documentam as transformações explicitamente e eliminam lógica de conversão de dentro dos componentes.

---

### 6. Autenticação

| Aspecto          | Base Structure                      | web-frontend                                             |
| ---------------- | ----------------------------------- | -------------------------------------------------------- |
| Estratégia       | HttpOnly cookies + `/auth/me` query | Bearer token no localStorage                             |
| Estado de auth   | Gerenciado pelo React Query         | Gerenciado com useState + múltiplos useEffect            |
| Dados sensíveis  | Nunca no localStorage               | Token, user, permissions, sites, culture no localStorage |
| Refresh de token | Automático via interceptor Axios    | Não implementado                                         |
| Loading state    | `isLoading` exposto via context     | Não existe                                               |

**Base Structure — auth via React Query:**

```ts
const { data: user = null, isLoading } = useQuery({
  queryKey: authKeys.me(),
  queryFn: fetchMe,
  retry: (failureCount, error) => {
    if (axios.isAxiosError(error) && error.response?.status === 401)
      return false
    return failureCount < 2
  },
  staleTime: Infinity,
})
```

**web-frontend — múltiplos useEffects de sincronização:**

```ts
const [token, setToken] = useState<string | null>(() =>
  localStorage.getItem(STORAGE_KEY_TOKEN),
)
const [user, setUser] = useState<AuthUser | null>(() =>
  loadFromStorage<AuthUser>(STORAGE_KEY_USER),
)
// ... 4 useEffects para sincronizar cada estado com localStorage
```

**Impacto:** a abordagem nova é mais segura (sem XSS expondo tokens), mais simples (sem sincronização manual) e aproveita o cache do React Query para evitar chamadas desnecessárias.

---

### 7. Cliente HTTP

| Aspecto             | Base Structure           | web-frontend            |
| ------------------- | ------------------------ | ----------------------- |
| Biblioteca          | Axios                    | Fetch nativo            |
| Token refresh       | Automático (interceptor) | Ausente                 |
| Auth                | Cookies (httpOnly)       | Bearer via localStorage |
| Config centralizada | `shared/libs/axios.ts`   | `shared/lib/api.ts`     |

**Base Structure — interceptor com refresh:**

```ts
api.interceptors.response.use(
  (res) => res,
  async (error: AxiosError) => {
    if (error.response?.status !== 401 || config._retry) throw error
    config._retry = true
    refreshPromise ??= api.post('/auth/refresh').finally(() => {
      refreshPromise = null
    })
    await refreshPromise
    return api(config) // retry da requisição original
  },
)
```

**Impacto:** o interceptor com deduplicação de refresh (`refreshPromise ??=`) garante que múltiplas requisições simultâneas com 401 façam apenas um refresh, depois retomam todas.

---

### 8. Validação de Ambiente

| Aspecto          | Base Structure            | web-frontend                          |
| ---------------- | ------------------------- | ------------------------------------- |
| Variáveis de env | Validadas com Zod no boot | Acessadas diretamente em cada arquivo |

**Base Structure:**

```ts
// shared/libs/env.ts
const envSchema = z.object({
  VITE_API_BASE_URL: z.url(),
})
export const env = envSchema.parse(import.meta.env)
```

**Impacto:** erros de configuração (variável faltando ou malformada) falham no startup com mensagem clara, não em runtime ao fazer a primeira requisição.

---

### 9. Providers

| Aspecto     | Base Structure                 | web-frontend                     |
| ----------- | ------------------------------ | -------------------------------- |
| Localização | `shared/providers/index.tsx`   | Dentro de `routes.tsx`           |
| QueryClient | Instanciado fora do componente | Instanciado dentro de `Routes()` |

**Base Structure — composição limpa:**

```tsx
export function Providers({ children }: { children: ReactNode }) {
  return (
    <QueryClientProvider>
      <ThemeProvider>
        <BrowserRouter>
          <NuqsAdapter>
            <AuthProvider>
              <TooltipProvider>
                <ErrorBoundary FallbackComponent={ReactErrorFallback}>
                  {children}
                </ErrorBoundary>
                <Toaster position="top-right" />
              </TooltipProvider>
            </AuthProvider>
          </NuqsAdapter>
        </BrowserRouter>
      </ThemeProvider>
    </QueryClientProvider>
  )
}
```

**web-frontend — problema de instantiação:**

```tsx
const queryClient = new QueryClient()  // no módulo, não no componente (workaround)

export default function Routes() {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter basename="/web">
        <AuthProvider>
          {/* rotas aqui */}
```

---

### 10. Mocks de Desenvolvimento (MSW)

| Aspecto              | Base Structure                                | web-frontend |
| -------------------- | --------------------------------------------- | ------------ |
| MSW                  | Configurado (`mocks/`)                        | Ausente      |
| Handlers por feature | Sim (`auth.handlers.ts`, `posts.handlers.ts`) | —            |
| Dados fictícios      | `mocks/data/*.ts`                             | —            |

**Base Structure** permite desenvolvimento offline completo — o dev não precisa de backend rodando para trabalhar em qualquer feature.

---

### 11. Testes

| Aspecto          | Base Structure  | web-frontend                       |
| ---------------- | --------------- | ---------------------------------- |
| Framework        | Não configurado | Vitest + Testing Library           |
| Scripts de teste | Ausentes        | `test`, `test:ui`, `test:coverage` |

O projeto de referência tem infraestrutura de testes, mas a nova estrutura ainda não. Este é o único ponto onde o projeto de referência está à frente.

---

## Tabela Resumo

| Dimensão               | Base Structure                        | web-frontend                        | Vantagem        |
| ---------------------- | ------------------------------------- | ----------------------------------- | --------------- |
| Roteamento             | Por feature, composição com Outlet    | Arquivo único centralizado          | ✅ Base         |
| Localização de páginas | Dentro da feature                     | Pasta `pages/` separada             | ✅ Base         |
| Query Keys             | Hierárquicas por feature              | Enum global plano                   | ✅ Base         |
| Tipos                  | Consolidados em 1 arquivo por feature | Divididos em `dtos.ts` + `types.ts` | ✅ Base         |
| Adapters               | Padrão explícito                      | Ausente                             | ✅ Base         |
| Autenticação           | Cookies + React Query                 | localStorage + useState             | ✅ Base         |
| Token refresh          | Automático                            | Ausente                             | ✅ Base         |
| Validação de env       | Zod no boot                           | Acesso direto                       | ✅ Base         |
| Providers              | Separados e compostos                 | Misturados em routes                | ✅ Base         |
| MSW (dev mocks)        | Configurado                           | Ausente                             | ✅ Base         |
| Testes unitários       | Não configurado                       | Vitest + Testing Library            | ✅ web-frontend |

---

## Pontos de Atenção na Migração

### 1. Rotas — maior esforço

O arquivo `routes.tsx` do projeto de referência tem 545 linhas com ~35 rotas, todas com boilerplate repetido. A migração exige:

- Criar um arquivo `feature.routes.tsx` para cada feature
- Extrair o `<ProtectedRoute>` e `<Layout>` para o nível do `app/routes.tsx`
- Remover o boilerplate de cada rota individual

### 2. Autenticação — impacto no backend

Migrar de localStorage para cookies httpOnly exige alinhamento com o backend para:

- Emitir cookies httpOnly no login
- Expor endpoint `/auth/me`
- Expor endpoint `/auth/refresh`
- Endpoint `/auth/logout` para invalidar o cookie

Se o backend não puder ser alterado no curto prazo, manter o localStorage mas usar `useQuery` para gerenciar o estado é um passo intermediário válido.

### 3. Query Keys — baixo risco

A migração é incremental: feature por feature, sem impacto no comportamento em produção.

### 4. Testes — débito técnico novo

A nova estrutura ainda não tem testes. Ao migrar, deve-se configurar o Vitest antes de iniciar, já que o padrão de adapters (`post.utils.ts`, `adapters.ts`) é altamente testável em isolamento.

---

## Proposta de Prioridades para o Time

1. **Adotar a estrutura de pastas por feature** (páginas dentro da feature) — sem impacto em produção, ganha coesão imediata
2. **Adotar query keys hierárquicas** — migração incremental, feature por feature
3. **Adotar o padrão de types consolidado** — refactor de baixo risco, alta clareza
4. **Adotar o padrão de adapters** — introduzir em novos componentes e refatorar os existentes quando houver oportunidade
5. **Separar rotas por feature** — refactor de médio esforço, reduz o arquivo central de rotas
6. **Configurar Vitest** — antes de qualquer refator, estabelecer a base de testes
7. **Migrar autenticação para cookies** — alinhamento com backend necessário, maior risco
