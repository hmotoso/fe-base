# Arquitetura

## Stack

| Camada          | Tecnologia                                                       |
| --------------- | ---------------------------------------------------------------- |
| Framework       | React 19 + Vite + TypeScript                                     |
| Roteamento      | React Router 7                                                   |
| Estado servidor | TanStack Query                                                   |
| Formulários     | React Hook Form + Zod                                            |
| HTTP            | Axios                                                            |
| Estilização     | Tailwind CSS + shadcn (componentes em src/shared/components/ui/) |

---

## Estrutura de pastas

```
src/
├── app/
│   ├── pages/           # Páginas raiz (home, not-found, route-error)
│   └── routes.tsx       # Composição da árvore de rotas
├── features/
│   └── <feature>/       # Módulo de feature (ex: posts, vehicles)
├── mocks/               # MSW handlers e dados de mock
├── locales/             # Arquivos de tradução i18n (pt, es)
└── shared/
    ├── components/      # Componentes reutilizáveis
    ├── contexts/        # Contextos React (auth)
    ├── hooks/           # Hooks compartilhados
    ├── libs/            # Instâncias e configurações (axios, env, i18n)
    ├── providers/       # Providers globais (QueryClient, ThemeProvider)
    ├── services/        # Serviços compartilhados (catálogo de veículos)
    ├── utils/           # Utilitários puros (buildQueryParams, downloadBlob, etc.)
    └── types.ts
```

---

## Módulo de feature

Cada feature vive em `src/features/<nome>/` e segue a mesma convenção de arquivos:

```
features/posts/
├── post.types.ts        # Tipos TypeScript (DTOs, form values)
├── post.schemas.ts      # Schemas Zod (validação)
├── post.keys.ts         # Query key factory
├── post.service.ts      # Funções de API (puro async/await)
├── post.utils.ts        # Funções puras de domínio (sem hooks, sem API)
├── posts.routes.tsx     # Definição das rotas da feature
├── hooks/               # React Query hooks
│   ├── use-posts.ts         # listagem
│   ├── use-post.ts          # detalhe por id
│   ├── use-create-post.ts   # mutation de criação
│   ├── use-update-post.ts   # mutation de atualização
│   ├── use-delete-post.ts   # mutation de exclusão
│   └── use-post-filters.ts  # estado de filtros via URL (nuqs)
├── pages/               # Páginas da feature
│   ├── posts-list-page.tsx
│   ├── create-post-page.tsx
│   └── posts-edit-page.tsx
└── components/          # Componentes específicos da feature
    ├── post-form/
    │   ├── index.tsx
    │   ├── types.ts
    │   └── adapters.ts  # transformações FormValues ↔ DTO
    ├── posts-table/
    │   ├── index.tsx
    │   ├── columns.tsx
    │   ├── types.ts
    │   └── adapters.ts
    └── post-filter-card/
        ├── index.tsx
        └── types.ts
```

### Responsabilidade de cada arquivo

**`post.types.ts`** — contratos TypeScript. Cada sufixo tem um papel diferente:

| Sufixo         | Usado em                                                     | Direção             | Exemplo                |
| -------------- | ------------------------------------------------------------ | ------------------- | ---------------------- |
| _(sem sufixo)_ | entidade lida da API quando o shape é reutilizado no domínio | API → cliente       | `Post`                 |
| `Response`     | resposta da API quando difere do tipo de domínio             | API → cliente       | `PostResponse`         |
| `DTO`          | body de requisições de escrita                               | cliente → API       | `CreatePostDTO`        |
| `Params`       | query string de requisições de leitura                       | cliente → API       | `GetPostsParams`       |
| `FormValues`   | estado interno do form                                       | form → handleSubmit | `CreatePostFormValues` |

**Quando usar `Post` (sem sufixo):**

O shape que a API retorna é o mesmo que o resto do código usa. Não há transformação — o service retorna e os componentes consomem diretamente:

```ts
// A API retorna isso, e é exatamente isso que o componente precisa exibir
export type Post = { id: number; title: string; body: string; userId: number }

// service retorna Post, componente usa Post — sem transformação
export async function getPostById(id: number): Promise<Post> {
  const response = await api.get(`/posts/${id}`)
  return response.data
}
```

**Quando usar `PostResponse`:**

O shape que a API retorna difere do que o domínio usa. O service faz a transformação de `PostResponse` para `Post`, isolando o contrato externo do tipo interno:

```ts
// Contrato externo: o que a API de fato retorna
export type PostResponse = {
  post_id: number // snake_case vindo do backend
  post_title: string
  post_body: string
  author_id: number
  created_at: string // ISO string — a API não retorna Date
}

// Tipo de domínio: shape que o restante do código usa
export type Post = {
  id: number
  title: string
  body: string
  userId: number
  createdAt: Date // convertido no service
}

// service faz a ponte — o componente nunca conhece PostResponse
export async function getPostById(id: number): Promise<Post> {
  const response = await api.get<PostResponse>(`/posts/${id}`)
  return {
    id: response.data.post_id,
    title: response.data.post_title,
    body: response.data.post_body,
    userId: response.data.author_id,
    createdAt: new Date(response.data.created_at),
  }
}
```

```ts
// Params — filtros e paginação enviados na query string (GET)
// Todos opcionais porque a listagem funciona sem nenhum filtro
export type GetPostsParams = { q?: string; limit?: number; skip?: number }

// DTO — payload enviado no body (POST/PUT/PATCH)
// Representa o que a API precisa para criar ou alterar um recurso
export type CreatePostDTO = {
  title: string
  body: string
  userId: number
  tags: string[]
}

// FormValues — shape interno do form, inferido do schema Zod
// Pode diferir do DTO (ex: tags como string no form, string[] no DTO)
export type CreatePostFormValues = z.infer<typeof createPostSchema>
```

**`post.schemas.ts`** — validação com Zod. A fonte de verdade do form:

```ts
export const createPostSchema = z.object({
  title: z.string().min(1),
  body: z.string().min(10),
  userId: z.number().min(1),
  tags: z.string().optional(),
})
```

**`post.keys.ts`** — factory de cache keys do React Query. Garante invalidação precisa sem strings soltas:

```ts
export const postKeys = {
  all: ['posts'] as const,
  lists: () => [...postKeys.all, 'list'] as const,
  list: (params) => [...postKeys.lists(), params] as const,
  detail: (id) => [...postKeys.details(), id] as const,
}
```

**`post.service.ts`** — funções puras de API. Sem estado, sem hooks:

```ts
export async function createPost(dto: CreatePostDTO): Promise<Post> {
  const response = await api.post<Post>('/posts/add', dto)
  return response.data
}
```

**`hooks/`** — encapsulam React Query. Cada feature tem hooks para listagem, detalhe, mutations e filtros:

`usePosts(params)` — lista paginada. A query key inclui os params, então filtros e paginação distintos ficam em entradas separadas no cache:

```ts
export function usePosts(params: GetPostsParams) {
  return useQuery({
    queryKey: postKeys.list(params), // cache por combinação de params
    queryFn: () => getPosts(params),
  })
}
// retorna: { data: PaginatedResponse<Post>, isLoading, error, ... }
```

`usePost(id)` — detalhe de um post único. Usa a key de detail para não colidir com a lista:

```ts
export function usePost(id: number) {
  return useQuery({
    queryKey: postKeys.detail(id),
    queryFn: () => getPostById(id),
    enabled: !!id, // guard contra 0 e NaN (resultado de Number(undefined))
  })
}
```

`useCreatePost()` — mutation que invalida todas as listas ao ter sucesso, forçando refetch:

```ts
export function useCreatePost() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: createPost,
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: postKeys.lists() }),
  })
}
```

---

## Camadas de componentes compartilhados

`src/shared/components/` tem duas camadas:

### `ui/` — primitivos (shadcn/ui)

Sem acoplamento com React Hook Form. Recebem props HTML comuns.

```
shared/components/ui/
├── input.tsx
├── select.tsx
├── button.tsx
└── field.tsx   ← compõe label + error
```

### `<nome>/` — wrappers com RHF

Integram o primitivo com `field` e `fieldState` do React Hook Form. Componente genérico via TypeScript:

```tsx
// Aceita qualquer schema — tipagem inferida do useForm
export function Input<TFieldValues, TName>({
  field,
  fieldState,
  label,
  ...props
}) {
  // conecta field do RHF com o primitivo de UI
}
```

---

## Fluxo de dados de um formulário

```
Usuário preenche o form
        ↓
React Hook Form (validação via zodResolver)
        ↓
handleSubmit(data: CreatePostFormValues)   ← na página/rota
        ↓
transformação: FormValues → DTO            ← quando os shapes diferem
        ↓
mutate(dto)                                ← hook do React Query
        ↓
post.service.ts → API
        ↓
onSuccess: invalidate cache → refetch automático
```

### Quando FormValues ≠ DTO

Quando o que o usuário digita no form não bate com o que a API espera, a transformação acontece no `handleSubmit` da página — não no schema, não no componente de form:

```ts
// create.tsx
function handleSubmit(data: CreatePostFormValues) {
  const dto: CreatePostDTO = {
    ...data,
    // form: "react, typescript" → API: ["react", "typescript"]
    tags:
      data.tags
        ?.split(',')
        .map((t) => t.trim())
        .filter(Boolean) ?? [],
  }
  mutate(dto)
}
```

O form cuida da sua própria forma (UX, validação). O DTO é o contrato da API. A página é responsável por fazer a ponte.

---

## Tipos compartilhados

`src/shared/types.ts` contém tipos genéricos usados por múltiplas features.

**`PaginatedResponse<T>`** — envelope padrão para qualquer listagem paginada. O service normaliza a resposta da API para esse formato antes de retornar:

```ts
export type PaginatedResponse<T> = {
  data: T[]
  total: number
  skip: number
  limit: number
}

// uso no service:
export async function getPosts(params): Promise<PaginatedResponse<Post>> {
  const response = await api.get(`/posts/search?${query}`)
  return {
    data: response.data.posts, // normalização do shape da API
    total: response.data.total,
    skip: response.data.skip,
    limit: response.data.limit,
  }
}
```

O hook `usePosts` recebe esse tipo como `data`, então na página:

```ts
const { data } = usePosts(params)
// data.data   → Post[]
// data.total  → number (para calcular páginas)
```

---

## Providers

`src/shared/providers/index.tsx` centraliza todos os providers globais. A ordem importa:

```tsx
<QueryClientProvider>
  {' '}
  // React Query — deve ser o mais externo (AuthProvider usa useQuery)
  <ThemeProvider>
    {' '}
    // Tema claro/escuro (next-themes)
    <BrowserRouter>
      {' '}
      // React Router — deve envolver NuqsAdapter e AuthProvider
      <NuqsAdapter>
        {' '}
        // URL state (nuqs) — deve estar dentro do BrowserRouter
        <AuthProvider>
          {' '}
          // Autenticação — usa useQuery e useNavigate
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
```

**Por que essa ordem:**

- `QueryClientProvider` envolve tudo porque `AuthProvider` usa `useQuery` internamente
- `NuqsAdapter` precisa estar dentro do `BrowserRouter` para acessar o histórico de navegação
- `AuthProvider` precisa estar dentro do `BrowserRouter` para usar `useNavigate`

---

## Variáveis de ambiente

`src/shared/libs/env.ts` valida as variáveis obrigatórias no startup via Zod. Se alguma estiver ausente ou inválida, a aplicação falha imediatamente com um erro claro — em vez de falhar silenciosamente em runtime:

```ts
const envSchema = z.object({
  VITE_API_BASE_URL: z.url(),
})

export const env = envSchema.parse(import.meta.env)
```

Importar `env` em vez de `import.meta.env` diretamente garante type safety e detecção antecipada de problemas de configuração.

---

## URL State (filtros e paginação)

Filtros e paginação de listagens são armazenados na URL via `nuqs`. Isso garante que deep links funcionem, o botão voltar preserve os filtros e recarregar a página não perca o estado.

Cada feature de listagem tem um hook de filtros:

```ts
// features/posts/hooks/use-post-filters.ts
export const postFilterParsers = {
  page: parseAsInteger.withDefault(1),
  limit: parseAsInteger.withDefault(10),
  q: parseAsString.withDefault(''),
}

export function usePostFilters() {
  const [filters, setFilters] = useQueryStates(postFilterParsers)

  function applyFilters(next: Partial<typeof filters>) {
    void setFilters({ ...next, page: 1 }) // reset para página 1 ao filtrar
  }

  return { filters, applyFilters, ... }
}
```

Os filtros da URL são passados diretamente para o hook de listagem:

```ts
// posts-list-page.tsx
const { filters } = usePostFilters()
const { data } = usePosts(filters) // queryKey muda com a URL → refetch automático
```

> Ver `docs/schemas-e-filtros.md` para detalhes sobre schemas de filtros e o padrão de adapters.

---

## HTTP client

`src/shared/libs/axios.ts` exporta uma instância única com `baseURL` lida da variável de ambiente validada:

```ts
export const api = axios.create({
  baseURL: env.VITE_API_BASE_URL,
  headers: { 'Content-Type': 'application/json' },
  withCredentials: true,
})
```

Já possui interceptor de response para refresh de token automático: quando uma requisição retorna 401, tenta renovar via `POST /auth/refresh` antes de reexecutar. Requisições simultâneas com 401 entram em fila — apenas um refresh é disparado.

---

## Roteamento

`src/app/routes.tsx` compõe a árvore de rotas usando React Router 7. Cada feature exporta suas próprias rotas — `routes.tsx` só importa e combina:

```tsx
<Routes>
  <Route errorElement={<RouteErrorPage />}>
    <Route element={<PublicRoute />}>{authRoutes}</Route>

    <Route element={<ProtectedRoute />}>
      <Route element={<Layout />}>
        <Route path="/" element={<HomePage />} />
        {postsRoutes}
        {vehiclesRoutes}
      </Route>
    </Route>

    <Route path="*" element={<NotFound />} />
  </Route>
</Routes>
```

A página (arquivo de rota) é responsável por:

1. Chamar os hooks de data fetching/mutation
2. Fazer a transformação FormValues → DTO
3. Renderizar o componente de form passando `onSubmit`, `isLoading` e `serverError`
