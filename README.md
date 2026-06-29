# Frontend Base Structure

> Estrutura base para aplicações React internas. Leia este documento antes de contribuir — ele cobre todos os padrões adotados e o porquê de cada decisão.

---

## Sumário

- [Stack](#stack)
- [Estrutura de pastas](#estrutura-de-pastas)
- [Módulo de feature](#módulo-de-feature)
- [Tipos e contratos](#tipos-e-contratos)
- [Service layer](#service-layer)
- [Query Keys](#query-keys)
- [React Query — queries e mutations](#react-query--queries-e-mutations)
- [Formulários — React Hook Form + Zod](#formulários--react-hook-form--zod)
- [URL State — filtros e paginação](#url-state--filtros-e-paginação)
- [Autenticação](#autenticação)
- [Roteamento](#roteamento)
- [Providers](#providers)
- [Componentes compartilhados](#componentes-compartilhados)
- [Tratamento de erros](#tratamento-de-erros)
- [Internacionalização (i18n)](#internacionalização-i18n)
- [Mocks de desenvolvimento (MSW)](#mocks-de-desenvolvimento-msw)
- [Padrão de tabelas e colunas](#padrão-de-tabelas-e-colunas)
- [Badges](#badges)
- [Variáveis de ambiente](#variáveis-de-ambiente)
- [Como rodar](#como-rodar)

---

## Stack

| Camada            | Tecnologia              | Versão |
| ----------------- | ----------------------- | ------ |
| Framework         | React                   | 19     |
| Linguagem         | TypeScript              | 5.9    |
| Build             | Vite                    | 8      |
| Roteamento        | React Router            | 7      |
| Estado assíncrono | TanStack React Query    | 5      |
| Formulários       | React Hook Form         | 7      |
| Validação         | Zod                     | 4      |
| HTTP Client       | Axios                   | 1      |
| URL State         | nuqs                    | 2      |
| UI Primitivos     | Radix UI + Base UI      | —      |
| Estilização       | Tailwind CSS            | 4      |
| Componentes       | shadcn/ui               | —      |
| Notificações      | Sonner                  | 2      |
| Mocks de dev      | MSW                     | 2      |
| i18n              | i18next + react-i18next | —      |

---

## Estrutura de pastas

```
src/
├── app/
│   ├── pages/           # Páginas sem feature dona (home, not-found, route-error)
│   ├── globals.css      # Estilos globais
│   └── routes.tsx       # Composição da árvore de rotas
│
├── features/
│   └── <feature>/       # Módulo de feature auto-contido
│
├── shared/
│   ├── components/      # Componentes reutilizáveis entre features
│   │   └── ui/          # Primitivos shadcn (não editar diretamente)
│   ├── contexts/        # AuthContext
│   ├── hooks/           # Hooks de catálogos (useBrands, useGamas…)
│   ├── libs/            # Instâncias e configurações (axios, env, i18n, utils)
│   ├── providers/       # Providers globais (QueryClient, Theme, Auth…)
│   ├── services/        # Serviços compartilhados (catálogo de veículos)
│   ├── types.ts         # Tipos genéricos globais (PaginatedResponse)
│   └── utils/           # Funções puras (buildQueryParams, downloadBlob…)
│
├── locales/
│   ├── pt/              # Traduções em português
│   └── es/              # Traduções em espanhol
│
├── mocks/               # MSW handlers e dados de desenvolvimento
│
└── @types/
    └── i18next.d.ts     # Type augmentation para namespaces i18n
```

---

## Módulo de feature

Cada feature vive em `src/features/<nome>/` e é **auto-contida**: tudo relacionado a ela — tipos, schemas, service, hooks, componentes e páginas — fica dentro dessa pasta.

```
features/posts/
├── post.types.ts        # Tipos TypeScript (entidade, DTOs, form values, params)
├── post.schemas.ts      # Schemas Zod com mensagens traduzidas
├── post.keys.ts         # Query key factory para o React Query
├── post.service.ts      # Funções de chamada HTTP (puro async/await, sem hooks)
├── post.utils.ts        # Funções puras de domínio
├── posts.routes.tsx     # Definição das rotas da feature
│
├── hooks/
│   ├── index.ts
│   ├── use-posts.ts           # listagem paginada
│   ├── use-post.ts            # detalhe por id
│   ├── use-create-post.ts     # mutation de criação
│   ├── use-update-post.ts     # mutation de atualização
│   ├── use-delete-post.ts     # mutation de exclusão
│   └── use-post-filters.ts    # estado de filtros sincronizado com a URL
│
├── pages/
│   ├── index.ts               # barrel export
│   ├── posts-list-page.tsx
│   ├── create-post-page.tsx
│   └── posts-edit-page.tsx
│
└── components/
    ├── index.ts
    ├── post-form/
    │   ├── index.tsx
    │   ├── types.ts
    │   └── adapters.ts        # conversões FormValues ↔ DTO ↔ entidade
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

| Arquivo              | Responsabilidade                                       |
| -------------------- | ------------------------------------------------------ |
| `feature.types.ts`   | Todos os contratos TypeScript da feature               |
| `feature.schemas.ts` | Schemas Zod (validação + mensagens de erro)            |
| `feature.keys.ts`    | Query key factory para cache granular                  |
| `feature.service.ts` | Funções HTTP puras — sem hooks, sem estado             |
| `feature.utils.ts`   | Funções puras de domínio — transformações, formatações |
| `feature.routes.tsx` | Declaração de rotas da feature                         |
| `hooks/`             | Hooks React Query que encapsulam queries e mutations   |
| `pages/`             | Páginas da feature — orquestram dados e renderizam     |
| `components/`        | Componentes de UI específicos da feature               |

---

## Tipos e contratos

Todos os tipos de uma feature ficam em um único arquivo `feature.types.ts`, dividido em seções claras:

```ts
// post.types.ts

// ── Entidade de domínio ────────────────────────────────────────────────────
export type Post = {
  id: number
  title: string
  body: string
  userId: number
  tags: string[]
}

// ── Params (query string — leituras GET) ──────────────────────────────────
export type GetPostsParams = {
  q?: string
  limit?: number
  skip?: number
}

// ── DTOs (body de escrita — POST / PUT / PATCH) ───────────────────────────
export type CreatePostDTO = {
  title: string
  body: string
  userId: number
  tags: string[]
}

// ── Form values ────────────────────────────────────────────────────────────
// Sempre inferido do schema Zod — nunca duplicado à mão
export type PostFormValues = z.infer<ReturnType<typeof createPostSchema>>
```

### Nomenclatura de tipos

| Sufixo         | Camada                                 | Direção             | Exemplo           |
| -------------- | -------------------------------------- | ------------------- | ----------------- |
| _(sem sufixo)_ | Entidade de domínio                    | API → cliente       | `Post`, `Vehicle` |
| `Response`     | Shape da API quando difere do domínio  | API → cliente       | `PostResponse`    |
| `DTO`          | Payload de requisições de escrita      | cliente → API       | `CreatePostDTO`   |
| `Params`       | Query string de requisições de leitura | cliente → API       | `GetPostsParams`  |
| `FormValues`   | Shape interno do form                  | form → handleSubmit | `PostFormValues`  |

**Quando usar `PostResponse`:** o shape da API difere do que o código interno usa (ex: snake_case, campos com nomes diferentes). O service faz a transformação de `PostResponse` para `Post`, isolando o contrato externo do tipo interno. Componentes e hooks nunca conhecem `PostResponse`.

---

## Service layer

Cada feature tem um arquivo `feature.service.ts` com funções puras de HTTP — sem hooks, sem estado, sem efeitos colaterais. Componentes e hooks **nunca importam axios diretamente**.

```ts
// post.service.ts
import { api } from '@/shared/libs/axios'
import { buildQueryParams } from '@/shared/utils/query-params'

export async function getPosts(
  params: GetPostsParams,
): Promise<PaginatedResponse<Post>> {
  const query = buildQueryParams(params)
  const response = await api.get(`/posts/search?${query}`)
  // normaliza a resposta para o tipo interno
  return {
    data: response.data.posts,
    total: response.data.total,
    skip: response.data.skip,
    limit: response.data.limit,
  }
}

export async function createPost(dto: CreatePostDTO): Promise<Post> {
  const response = await api.post<Post>('/posts/add', dto)
  return response.data
}

export async function deletePost(id: number): Promise<void> {
  await api.delete(`/posts/${id}`)
}
```

O service também é responsável por **normalizar** a resposta da API para o tipo interno. Se a API retornar snake_case, o service converte antes de retornar — hooks e componentes nunca veem o formato externo.

---

## Query Keys

Cada feature exporta um objeto de **key factory** hierárquico. Isso permite invalidações granulares do cache sem strings soltas espalhadas pelo código.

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

**Como usar para invalidação:**

```ts
// Invalida TUDO de posts (lista + detalhe)
queryClient.invalidateQueries({ queryKey: postKeys.all })

// Invalida só as listagens (qualquer combinação de params)
queryClient.invalidateQueries({ queryKey: postKeys.lists() })

// Invalida só o detalhe de um post
queryClient.invalidateQueries({ queryKey: postKeys.detail(id) })
```

Após criar ou atualizar um post, invalide `postKeys.lists()` — todas as listagens atualizam sem afetar o cache dos detalhes.

---

## React Query — queries e mutations

### Queries

```ts
// use-posts.ts
export function usePosts(params: GetPostsParams) {
  return useQuery({
    queryKey: postKeys.list(params), // queryKey diferente por combinação de params
    queryFn: () => getPosts(params),
  })
}

// use-post.ts
export function usePost(id: number) {
  return useQuery({
    queryKey: postKeys.detail(id),
    queryFn: () => getPostById(id),
    enabled: !!id, // guard: não executa se id for 0 ou NaN
  })
}
```

**`enabled`** — use quando a query depende de um valor que pode estar ausente:

| Tipo de hook                                      | `enabled` necessário? | Motivo                                 |
| ------------------------------------------------- | --------------------- | -------------------------------------- |
| Listagem (`usePosts`)                             | Não                   | Qualquer combinação de params é válida |
| Detalhe por ID (`usePost`)                        | Sim                   | `0` ou `NaN` geram request inválido    |
| Dependente de outro campo (`useFamilies(gamaId)`) | Sim                   | Sem o campo, o request não faz sentido |
| Sem params (`useBrands`)                          | Não                   | Sempre válido                          |

### Mutations

```ts
// use-create-post.ts
export function useCreatePost() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: createPost,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: postKeys.lists() })
    },
    // sem onError — MutationCache.onError global cobre o toast automaticamente
  })
}
```

**Regra:** hooks de mutation **não devem ter `onError`** para exibir toast. O `MutationCache.onError` global já cuida disso para toda a aplicação. Se o hook também exibir um toast no `onError`, o usuário verá dois toasts.

Se precisar de comportamento específico além do toast (ex: marcar um campo com erro após 409), passe `onError` direto no `mutate()`:

```ts
const { mutate } = useCreatePost()

mutate(dto, {
  onError: (error) => {
    // o toast já disparou via MutationCache — não chame toast.error aqui
    if (axios.isAxiosError(error) && error.response?.status === 409) {
      setError('title', { message: 'Já existe um post com esse título' })
    }
  },
})
```

### Configuração global do QueryClient

Definida em `src/shared/providers/query-client/config.ts`:

| Opção                  | Valor padrão        | Quando sobrescrever                            |
| ---------------------- | ------------------- | ---------------------------------------------- |
| `staleTime`            | 60s                 | `Infinity` para dados estáticos (catálogos)    |
| `retry` (queries)      | 2x, não retenta 4xx | `false` para queries específicas               |
| `retry` (mutations)    | `false`             | Nunca — mutation retentada pode duplicar dados |
| `refetchOnWindowFocus` | `true`              | `false` em páginas com formulários longos      |

---

## Formulários — React Hook Form + Zod

### Schema como factory function

Schemas que usam mensagens de erro são exportados como **factory functions** que recebem o `t` do namespace `errors`. Isso garante que as mensagens sejam recriadas quando o idioma mudar.

```ts
// post.schemas.ts
import type { TFunction } from 'i18next'

export const createPostSchema = (t: TFunction<'errors'>) =>
  z.object({
    title: z.string().min(1, t('errorValidationRequired')),
    body: z.string().min(10, t('errorValidationMinLength', { min: 10 })),
    userId: z.coerce.number().min(1, t('errorValidationRequired')),
    tags: z.string().optional(),
  })
```

No componente, instancie com `useMemo` para recriar o schema quando o idioma trocar:

```tsx
export function PostForm() {
  const { t } = useTranslation('errors')
  const schema = useMemo(() => createPostSchema(t), [t])

  const form = useForm<PostFormValues>({
    resolver: zodResolver(schema),
    defaultValues: postToForm(post), // adapter: entidade → form
  })
}
```

### `defaultValues` vs `values` vs `reset`

| Situação                                 | Abordagem                      |
| ---------------------------------------- | ------------------------------ |
| Dados disponíveis antes do render        | `defaultValues`                |
| Dados assíncronos (API)                  | Guard no pai + `defaultValues` |
| Form controlado por URL / estado externo | `values`                       |
| Limpar após submit ou ação explícita     | `reset()`                      |

**Guard no pai** para dados assíncronos:

```tsx
// EditPage — não renderiza o form enquanto os dados não chegarem
if (!post) return <PageLoader />
return <PostForm post={post} />

// PostForm — post garantido, defaultValues funciona
const form = useForm({
  defaultValues: postToForm(post),
})
```

**`values`** para filtros controlados pela URL:

```tsx
const { filters } = usePostFilters() // lê da URL

const form = useForm({
  values: filters, // sincroniza automaticamente quando a URL muda (back/forward)
})
```

### Campos dependentes em cascata

Ao mudar um campo pai (ex: Gama), use `resetField` — não `setValue('')` — para limpar os filhos. `resetField` reseta valor **e** estado (error, isDirty, isTouched):

```tsx
<Controller
  control={control}
  name="gamaId"
  render={({ field, fieldState }) => (
    <Combobox
      field={{
        ...field,
        onChange: (v: string) => {
          field.onChange(v)
          resetField('familyId') // limpa filhos em cascata
          resetField('modelId')
        },
      }}
      fieldState={fieldState}
    />
  )}
/>
```

Regra de cascata: ao mudar o campo pai, resete todos os descendentes.

### `z.coerce` em selects

`<select>` do HTML sempre entrega strings. Use `z.coerce.number()` quando o campo representa um número:

```ts
// ❌ quebra — Select entrega '3', Zod espera number
userId: z.number().min(1)

// ✅ correto — z.coerce converte '3' → 3 antes de validar
userId: z.coerce.number().min(1)
```

### Fluxo de dados de um formulário

```
Usuário preenche o form
        ↓
React Hook Form (validação via zodResolver)
        ↓
handleSubmit(data: PostFormValues)      ← na página
        ↓
formToCreateDto(data)                   ← adapter: FormValues → DTO
        ↓
mutate(dto)                             ← hook do React Query
        ↓
post.service.ts → POST /posts
        ↓
onSuccess: invalidateQueries → refetch automático
```

---

## URL State — filtros e paginação

Filtros e paginação de listagens são armazenados na URL via `nuqs`. Isso garante deep links, botão voltar preservando filtros e recarregamento sem perder estado.

```ts
// hooks/use-post-filters.ts
export const postFilterParsers = {
  page: parseAsInteger.withDefault(1),
  limit: parseAsInteger.withDefault(10),
  q: parseAsString.withDefault(''),
}

export function usePostFilters() {
  const [filters, setFilters] = useQueryStates(postFilterParsers)

  function applyFilters(next: Partial<typeof filters>) {
    void setFilters({ ...next, page: 1 }) // sempre reseta para página 1 ao filtrar
  }

  function clearFilters() {
    void setFilters({ page: 1, limit: 10, q: '' })
  }

  return { filters, applyFilters, clearFilters }
}
```

Na página, os filtros são passados diretamente para o hook de listagem — a queryKey muda com a URL, disparando refetch automaticamente:

```tsx
const { filters, applyFilters } = usePostFilters()
const { data, isLoading } = usePosts(filters) // queryKey inclui filters
```

### Quando há divergência de shape (form vs URL)

A URL armazena apenas strings. Quando o form trabalha com tipos ricos (ex: `Date`), use adapters para converter:

```ts
// components/vehicle-history-filter-card/adapters.ts

// URL → form (hidrata o form com o estado da URL)
export function filtersToForm(
  filters: VehicleHistoryFilters,
): VehicleHistoryFilterForm {
  return {
    eventType: filters.eventType,
    dateRange:
      filters.from || filters.to
        ? {
            from: filters.from ? new Date(filters.from) : undefined,
            to: filters.to ? new Date(filters.to) : undefined,
          }
        : undefined,
  }
}

// form → URL (converte para persistir na URL)
export function formToFilters(form: VehicleHistoryFilterForm) {
  return {
    eventType: form.eventType,
    from: form.dateRange?.from?.toISOString() ?? '',
    to: form.dateRange?.to?.toISOString() ?? '',
  }
}
```

No componente:

```tsx
const form = useForm({
  resolver: zodResolver(vehicleHistoryFilterSchema),
  defaultValues: filtersToForm(filters), // URL → form
})

handleSubmit((values) => applyFilters(formToFilters(values))) // form → URL
```

---

## Autenticação

### Estratégia: httpOnly cookies

O token de autenticação **nunca fica em JavaScript**. O backend seta dois cookies httpOnly no login:

| Cookie          | Duração | Função                                |
| --------------- | ------- | ------------------------------------- |
| `access_token`  | ~15 min | Autoriza requisições                  |
| `refresh_token` | ~7 dias | Renova o access token silenciosamente |

Cookies httpOnly não são acessíveis via `document.cookie` nem `localStorage` — scripts XSS não conseguem roubá-los. O browser os envia automaticamente em toda requisição, por isso o Axios usa `withCredentials: true`.

### Estado de autenticação via React Query

Como o token não está em JS, o frontend pergunta ao backend se o usuário está autenticado via `GET /auth/me`:

```ts
const { data: user = null, isLoading } = useQuery({
  queryKey: authKeys.me(),
  queryFn: fetchMe,
  retry: (failureCount, error) => {
    if (axios.isAxiosError(error) && error.response?.status === 401)
      return false
    return failureCount < 2
  },
  staleTime: Infinity, // não refaz enquanto o app estiver aberto
})
```

### Fluxo de login

```
POST /auth/login { email, password }
        ↓
Backend seta cookies httpOnly (access_token + refresh_token)
        ↓
Resposta inclui { user: AuthUser }
        ↓
queryClient.setQueryData(authKeys.me(), user)  ← popula o cache sem nova chamada
        ↓
navigate('/')
```

### Refresh de token automático com fila

Quando o `access_token` expira, o interceptor do Axios faz o refresh de forma transparente:

```
Requisição → 401
        ↓
Já tem refresh em andamento?
  ├── Sim → entra na fila, aguarda e reexecuta
  └── Não → POST /auth/refresh
                  ↓ 200 → fila resolvida, todas as requisições reexecutam
                  ↓ 401 → refresh_token expirou → logout forçado
```

Sem a fila, 3 requisições simultâneas com 401 disparariam 3 refreshes. Com a fila, apenas o primeiro dispara.

### Logout

```ts
const logout = async () => {
  try {
    await logoutService() // backend limpa os cookies
  } finally {
    queryClient.setQueryData(authKeys.me(), null)
    navigate('/login')
  }
}
```

O `finally` garante que o estado local seja limpo mesmo que o backend esteja indisponível.

---

## Roteamento

### Composição por feature

Cada feature exporta suas próprias rotas. O `app/routes.tsx` só importa e compõe — **nunca cresce proporcionalmente ao número de rotas**:

```tsx
// app/routes.tsx
export default function Routes() {
  return (
    <AppRoutes>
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
    </AppRoutes>
  )
}
```

### Layout routes e Outlet

Em vez de repetir `<ProtectedRoute><Layout>...</Layout></ProtectedRoute>` em cada rota, o React Router permite definir **layout routes** — componentes que renderizam `<Outlet />` onde os filhos são injetados. Uma nova rota protegida é só uma linha:

```tsx
// features/posts/posts.routes.tsx
export const postsRoutes = (
  <>
    <Route path="/posts" element={<PostsListPage />} />
    <Route path="/posts/create" element={<CreatePostPage />} />
    <Route path="/posts/:id" element={<PostsEditPage />} />
  </>
)
// herda ProtectedRoute + Layout do ancestral em routes.tsx
```

### Adicionando uma nova feature

1. Criar `src/features/nova-feature/nova-feature.routes.tsx`
2. Adicionar duas linhas em `app/routes.tsx`:

```tsx
import { novaFeatureRoutes } from '@/features/nova-feature/nova-feature.routes'

// dentro do bloco protegido:
{
  novaFeatureRoutes
}
```

---

## Providers

`src/shared/providers/index.tsx` centraliza todos os providers globais. A ordem é intencional:

```tsx
<QueryClientProvider>
  {' '}
  {/* React Query — deve ser o mais externo */}
  <ThemeProvider>
    {' '}
    {/* Tema claro/escuro (next-themes) */}
    <BrowserRouter>
      {' '}
      {/* React Router — envolve NuqsAdapter e AuthProvider */}
      <NuqsAdapter>
        {' '}
        {/* URL state (nuqs) — deve estar dentro do BrowserRouter */}
        <AuthProvider>
          {' '}
          {/* Auth — usa useQuery e useNavigate */}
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

- `QueryClientProvider` envolve tudo porque `AuthProvider` usa `useQuery` internamente
- `NuqsAdapter` deve estar dentro do `BrowserRouter` — fora dele, `useQueryStates` não atualiza a URL
- `AuthProvider` deve estar dentro do `BrowserRouter` para usar `useNavigate`

---

## Componentes compartilhados

`src/shared/components/` tem duas camadas:

### `ui/` — primitivos shadcn

Componentes base sem acoplamento com React Hook Form. **Não editar diretamente** — regenere via CLI do shadcn se necessário.

### Wrappers com React Hook Form

Componentes em `shared/components/<nome>/` integram o primitivo com `field` e `fieldState` do React Hook Form via `Controller`. Sempre use `Controller`, nunca `register`:

```tsx
<Controller
  control={form.control}
  name="title"
  render={({ field, fieldState }) => (
    <Input id="title" label="Título" field={field} fieldState={fieldState} />
  )}
/>
```

**Wrappers disponíveis:** `Input`, `Select`, `Combobox`, `Textarea`, `Switch`, `DatePickerRange`.

### Padrão de pasta de componente

Todo componente de feature vive em uma pasta com seu nome:

```
component-name/
  index.tsx     ← sempre presente
  types.ts      ← tipos de props específicos do componente
  adapters.ts   ← conversões de dados (form ↔ DTO, entidade ↔ form)
  columns.tsx   ← definição de colunas (apenas em tabelas)
  schema.ts     ← schema Zod local (apenas em filtros com divergência de shape)
```

Sub-componentes exclusivos ficam como arquivo irmão do `index.tsx`. Só crie `components/` dentro do componente quando houver múltiplos sub-componentes acumulando:

```
vehicles-table/
  index.tsx
  types.ts
  adapters.ts
  columns.tsx
  components/             ← justificado para múltiplos sub-componentes
    vehicle-delete-dialog/
      index.tsx
```

---

## Tratamento de erros

### Erros de mutations — global via MutationCache

Quando uma mutation falha, o `MutationCache.onError` global exibe automaticamente um toast traduzido para **toda a aplicação**. Hooks de mutation não precisam de `onError`.

```
Mutation falha → AxiosError com body { errors: [{ code: "POST.DUPLICATE" }] }
        ↓
MutationCache.onError
        ↓
getErrorI18nKey(error) → "errorPostDuplicate"
        ↓
i18n.t("errorPostDuplicate", { ns: "errors" }) → mensagem traduzida
        ↓
toast.error(mensagem)
```

### Adicionando um novo código de erro

**1.** Adicione no mapa em `src/shared/utils/error-mapper.ts`:

```ts
'POST.DUPLICATE_TITLE': 'errorPostDuplicateTitle',
```

**2.** Adicione a tradução nos locales:

```json
// locales/pt/errors.json
{ "errorPostDuplicateTitle": "Já existe um post com esse título" }

// locales/es/errors.json
{ "errorPostDuplicateTitle": "Ya existe un post con ese título" }
```

A partir daí, qualquer mutation que receber esse código exibe o toast automaticamente.

### Erros em queries

Queries não usam o `MutationCache` — o erro fica no estado da query e o componente renderiza inline:

```tsx
const { data, error, isError } = usePosts()
const { t } = useTranslation('errors')

if (isError) {
  return (
    <p className="text-destructive">{t(getErrorI18nKey(error) as never)}</p>
  )
}
```

---

## Internacionalização (i18n)

### Namespaces

Traduções são organizadas por domínio, não por página:

| Namespace | Arquivo                     | Conteúdo                                      |
| --------- | --------------------------- | --------------------------------------------- |
| `common`  | `locales/{lng}/common.json` | Textos de UI — botões, labels, loading states |
| `errors`  | `locales/{lng}/errors.json` | Mensagens de erro vindas da API               |
| `login`   | `locales/{lng}/login.json`  | Textos da feature de autenticação             |

`common` é o namespace padrão — `useTranslation()` sem argumento usa `common`.

### Uso em componentes

```tsx
// Namespace único
const { t } = useTranslation('login')

// Namespace padrão (common)
const { t } = useTranslation()

// Dois namespaces ao mesmo tempo
const { t } = useTranslation('posts')
const { t: tCommon } = useTranslation()
<button>{tCommon('save')}</button>
```

### Type safety

O arquivo `src/@types/i18next.d.ts` declara os namespaces. Chaves inválidas causam erro de TypeScript em build — não em runtime:

```tsx
t('save') // ✓ chave existe em common
t('nonExistent') // ✗ erro de TypeScript
```

### Adicionando um novo namespace

1. Crie `src/locales/pt/posts.json` e `src/locales/es/posts.json`
2. Registre em `src/shared/libs/i18n.ts`
3. Declare o tipo em `src/@types/i18next.d.ts`

### Convenções de chaves

| Padrão                    | Exemplo                                   |
| ------------------------- | ----------------------------------------- |
| camelCase                 | `createTitle`, `save`                     |
| Erros com prefixo `error` | `errorInvalidCredentials`, `errorDefault` |
| Loading states com sufixo | `submit` / `submitting`                   |
| Plurais com sufixo        | `postCount_one` / `postCount_other`       |

---

## Mocks de desenvolvimento (MSW)

O projeto usa MSW v2 para interceptar requisições HTTP no browser durante o desenvolvimento, sem precisar de API real.

### Como ativar

```env
# .env.local
VITE_API_BASE_URL=http://localhost:3000
VITE_MOCK_API=true
```

Com `VITE_MOCK_API=true`, o worker sobe automaticamente ao rodar `pnpm dev`. O console exibe `[MSW] Mocking enabled.`

### Credenciais de acesso (modo mock)

| Campo  | Valor                     |
| ------ | ------------------------- |
| E-mail | `admin@creativitynet.com` |
| Senha  | `123456`                  |

### Endpoints mockados

**Auth:** `POST /auth/login`, `POST /auth/logout`, `POST /auth/refresh`, `GET /auth/me`

**Posts:** CRUD completo em `/posts` com busca textual e paginação. 30 posts iniciais.

**Veículos:** CRUD em `/Vehicle` com filtros, histórico paginado e export CSV. 20 veículos iniciais.

**Catálogo:** `/Brand`, `/Gama`, `/GroupFamily`, `/Family`, `/VehicleModel` com filtros em cascata.

Estado é mantido em memória — criar, editar e deletar funcionam durante a sessão, mas recarregar restaura os dados iniciais.

### Adicionando handlers para uma nova feature

```ts
// 1. src/mocks/handlers/minha-feature.handlers.ts
import { http, HttpResponse } from 'msw'
const BASE = import.meta.env.VITE_API_BASE_URL

export const minhaFeatureHandlers = [
  http.get(`${BASE}/minha-rota`, () => HttpResponse.json({ data: [] })),
]

// 2. src/mocks/handlers.ts
import { minhaFeatureHandlers } from './handlers/minha-feature.handlers'
export const handlers = [...authHandlers, ...minhaFeatureHandlers]
```

---

## Padrão de tabelas e colunas

### `const columns` vs `buildColumns`

**`const columns`** — quando as colunas são puramente declarativas, sem callbacks. Alocado no nível do módulo — referência sempre estável:

```tsx
export const columns: ColumnDef<MyRow>[] = [
  { accessorKey: 'name', header: 'Nome' },
]
```

**`buildColumns(props)`** — quando células precisam de callbacks (ações, navegação):

```tsx
export function buildColumns({
  onEdit,
  onDelete,
}: BuildColumnsProps): ColumnDef<MyRow>[] {
  return [
    {
      id: 'actions',
      cell: ({ row }) => (
        <Button onClick={() => onEdit(row.original.id)}>Editar</Button>
      ),
    },
  ]
}

// no componente — use useMemo para estabilizar as colunas
const columns = useMemo(
  () => buildColumns({ onEdit, onDelete }),
  [onEdit, onDelete],
)
```

### Estado de dialog na página, não na tabela

Manter o estado do dialog dentro da tabela faz com que **todas as linhas re-renderizem** ao abrir o dialog. O padrão correto é mover o estado para a página:

```tsx
// page.tsx
const [postToDelete, setPostToDelete] = useState<Post | null>(null)

return (
  <>
    <PostsTable items={posts} onDelete={setPostToDelete} />
    <DeleteDialog post={postToDelete} onClose={() => setPostToDelete(null)} />
  </>
)
// ao abrir o dialog, só a página re-renderiza — a tabela não é tocada
```

### Múltiplas ações com discriminador de tipo

Para múltiplos dialogs na mesma página, use um estado unificado:

```tsx
type TableAction =
  | { type: 'delete'; item: Item }
  | { type: 'block'; item: Item }

const [action, setAction] = useState<TableAction | null>(null)

// um único setAction(null) fecha qualquer dialog aberto
```

---

## Badges

Componentes badge reutilizáveis em `@/shared/components/ui`:

### `EnumBadge`

Para valores de enum onde cada valor tem uma cor diferente:

```tsx
const STATUS_COLOR_MAP = {
  Open:      'bg-blue-50 text-blue-700 border-blue-200',
  Closed:    'bg-emerald-50 text-emerald-700 border-emerald-200',
  Cancelled: 'bg-red-50 text-red-700 border-red-200',
}

const STATUS_LABEL_MAP = {
  Open: 'Aberto', Closed: 'Fechado', Cancelled: 'Cancelado',
}

<EnumBadge value={status} colorMap={STATUS_COLOR_MAP} labelMap={STATUS_LABEL_MAP} />
```

### `BooleanBadge`

Para campos booleanos com labels customizáveis:

```tsx
<BooleanBadge
  value={vehicle.active}
  labels={{ true: 'Ativo', false: 'Inativo' }}
/>
```

### `ValueDiffBadge`

Para exibir transição de valor em logs de histórico (anterior → novo):

```tsx
<ValueDiffBadge
  previousValue={row.original.previousValue}
  newValue={row.original.newValue}
/>
```

### Paleta de cores padrão

| Semântica              | Classes                                             |
| ---------------------- | --------------------------------------------------- |
| Sucesso / Ativo / Novo | `bg-emerald-50 text-emerald-700 border-emerald-200` |
| Aberto / Pendente      | `bg-blue-50 text-blue-700 border-blue-200`          |
| Em andamento / Atenção | `bg-amber-50 text-amber-700 border-amber-200`       |
| Erro / Cancelado       | `bg-red-50 text-red-700 border-red-200`             |
| Pendente aprovação     | `bg-purple-50 text-purple-700 border-purple-200`    |
| Neutro / Referência    | `bg-zinc-50 text-zinc-700 border-zinc-200`          |

Defina os `colorMap` e `labelMap` no arquivo de constantes da feature (`feature.constants.ts`) — nunca inline no JSX.

---

## Variáveis de ambiente

`src/shared/libs/env.ts` valida as variáveis obrigatórias no startup via Zod. Se alguma estiver ausente ou malformada, a aplicação falha imediatamente com erro claro.

```ts
const envSchema = z.object({
  VITE_API_BASE_URL: z.url(),
})
export const env = envSchema.parse(import.meta.env)
```

Sempre importe `env` em vez de acessar `import.meta.env` diretamente — isso garante type safety e detecção antecipada de problemas.

```env
# .env.example
VITE_API_BASE_URL=https://api.example.com
VITE_MOCK_API=false
```

---

## Como rodar

```bash
# instalar dependências
pnpm install

# rodar em desenvolvimento com mocks de API
cp .env.example .env.local
# edite .env.local e defina VITE_MOCK_API=true
pnpm dev

# build de produção
pnpm build

# lint + format
pnpm lint
```
