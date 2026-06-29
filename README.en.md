# Frontend Base Structure

> Base structure for internal React applications. Read this document before contributing — it covers all adopted patterns and the reasoning behind each decision.

---

## Table of Contents

- [Stack](#stack)
- [Folder Structure](#folder-structure)
- [Feature Module](#feature-module)
- [Types and Contracts](#types-and-contracts)
- [Service Layer](#service-layer)
- [Query Keys](#query-keys)
- [React Query — Queries and Mutations](#react-query--queries-and-mutations)
- [Forms — React Hook Form + Zod](#forms--react-hook-form--zod)
- [URL State — Filters and Pagination](#url-state--filters-and-pagination)
- [Authentication](#authentication)
- [Routing](#routing)
- [Providers](#providers)
- [Shared Components](#shared-components)
- [Error Handling](#error-handling)
- [Internationalization (i18n)](#internationalization-i18n)
- [Development Mocks (MSW)](#development-mocks-msw)
- [Table and Column Patterns](#table-and-column-patterns)
- [Badges](#badges)
- [Environment Variables](#environment-variables)
- [Getting Started](#getting-started)

---

## Stack

| Layer         | Technology              | Version |
| ------------- | ----------------------- | ------- |
| Framework     | React                   | 19      |
| Language      | TypeScript              | 5.9     |
| Build         | Vite                    | 8       |
| Routing       | React Router            | 7       |
| Async State   | TanStack React Query    | 5       |
| Forms         | React Hook Form         | 7       |
| Validation    | Zod                     | 4       |
| HTTP Client   | Axios                   | 1       |
| URL State     | nuqs                    | 2       |
| UI Primitives | Radix UI + Base UI      | —       |
| Styling       | Tailwind CSS            | 4       |
| Components    | shadcn/ui               | —       |
| Notifications | Sonner                  | 2       |
| Dev Mocks     | MSW                     | 2       |
| i18n          | i18next + react-i18next | —       |

---

## Folder Structure

```
src/
├── app/
│   ├── pages/           # Pages with no owning feature (home, not-found, route-error)
│   ├── globals.css      # Global styles
│   └── routes.tsx       # Route tree composition
│
├── features/
│   └── <feature>/       # Self-contained feature module
│
├── shared/
│   ├── components/      # Reusable components across features
│   │   └── ui/          # shadcn primitives (do not edit directly)
│   ├── contexts/        # AuthContext
│   ├── hooks/           # Catalog hooks (useBrands, useGamas…)
│   ├── libs/            # Instances and config (axios, env, i18n, utils)
│   ├── providers/       # Global providers (QueryClient, Theme, Auth…)
│   ├── services/        # Shared services (vehicle catalog)
│   ├── types.ts         # Generic global types (PaginatedResponse)
│   └── utils/           # Pure functions (buildQueryParams, downloadBlob…)
│
├── locales/
│   ├── pt/              # Portuguese translations
│   └── es/              # Spanish translations
│
├── mocks/               # MSW handlers and development data
│
└── @types/
    └── i18next.d.ts     # Type augmentation for i18n namespaces
```

---

## Feature Module

Each feature lives in `src/features/<name>/` and is **self-contained**: everything related to it — types, schemas, service, hooks, components, and pages — lives inside that folder.

```
features/posts/
├── post.types.ts        # TypeScript types (entity, DTOs, form values, params)
├── post.schemas.ts      # Zod schemas with translated error messages
├── post.keys.ts         # Query key factory for React Query
├── post.service.ts      # HTTP call functions (pure async/await, no hooks)
├── post.utils.ts        # Pure domain functions
├── posts.routes.tsx     # Route definitions for the feature
│
├── hooks/
│   ├── index.ts
│   ├── use-posts.ts           # paginated list
│   ├── use-post.ts            # single record by id
│   ├── use-create-post.ts     # create mutation
│   ├── use-update-post.ts     # update mutation
│   ├── use-delete-post.ts     # delete mutation
│   └── use-post-filters.ts    # filter state synced with the URL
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
    │   └── adapters.ts        # FormValues ↔ DTO ↔ entity conversions
    ├── posts-table/
    │   ├── index.tsx
    │   ├── columns.tsx
    │   ├── types.ts
    │   └── adapters.ts
    └── post-filter-card/
        ├── index.tsx
        └── types.ts
```

### File responsibilities

| File                 | Responsibility                                      |
| -------------------- | --------------------------------------------------- |
| `feature.types.ts`   | All TypeScript contracts for the feature            |
| `feature.schemas.ts` | Zod schemas (validation + error messages)           |
| `feature.keys.ts`    | Query key factory for granular cache control        |
| `feature.service.ts` | Pure HTTP functions — no hooks, no state            |
| `feature.utils.ts`   | Pure domain functions — transformations, formatting |
| `feature.routes.tsx` | Route declarations for the feature                  |
| `hooks/`             | React Query hooks wrapping queries and mutations    |
| `pages/`             | Feature pages — orchestrate data and render         |
| `components/`        | Feature-specific UI components                      |

---

## Types and Contracts

All types for a feature live in a single `feature.types.ts` file, divided into clear sections:

```ts
// post.types.ts

// ── Domain entity ──────────────────────────────────────────────────────────
export type Post = {
  id: number
  title: string
  body: string
  userId: number
  tags: string[]
}

// ── Params (query string — GET reads) ─────────────────────────────────────
export type GetPostsParams = {
  q?: string
  limit?: number
  skip?: number
}

// ── DTOs (write body — POST / PUT / PATCH) ────────────────────────────────
export type CreatePostDTO = {
  title: string
  body: string
  userId: number
  tags: string[]
}

// ── Form values ────────────────────────────────────────────────────────────
// Always inferred from the Zod schema — never duplicated by hand
export type PostFormValues = z.infer<ReturnType<typeof createPostSchema>>
```

### Type naming conventions

| Suffix        | Layer                                     | Direction           | Example           |
| ------------- | ----------------------------------------- | ------------------- | ----------------- |
| _(no suffix)_ | Domain entity                             | API → client        | `Post`, `Vehicle` |
| `Response`    | API shape when it differs from the domain | API → client        | `PostResponse`    |
| `DTO`         | Write request payload                     | client → API        | `CreatePostDTO`   |
| `Params`      | Read request query string                 | client → API        | `GetPostsParams`  |
| `FormValues`  | Internal form shape                       | form → handleSubmit | `PostFormValues`  |

**When to use `PostResponse`:** when the API shape differs from what the internal code uses (e.g. snake_case, differently named fields). The service transforms `PostResponse` into `Post`, isolating the external contract from the internal type. Components and hooks never see `PostResponse`.

---

## Service Layer

Each feature has a `feature.service.ts` file with pure HTTP functions — no hooks, no state, no side effects. Components and hooks **never import axios directly**.

```ts
// post.service.ts
import { api } from '@/shared/libs/axios'
import { buildQueryParams } from '@/shared/utils/query-params'

export async function getPosts(
  params: GetPostsParams,
): Promise<PaginatedResponse<Post>> {
  const query = buildQueryParams(params)
  const response = await api.get(`/posts/search?${query}`)
  // normalize the response to the internal type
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

The service is also responsible for **normalizing** the API response to the internal type. If the API returns snake_case, the service converts it before returning — hooks and components never see the external format.

---

## Query Keys

Each feature exports a hierarchical **key factory** object. This enables granular cache invalidations without loose strings scattered throughout the code.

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

**How to use for invalidation:**

```ts
// Invalidate EVERYTHING for posts (lists + details)
queryClient.invalidateQueries({ queryKey: postKeys.all })

// Invalidate only listings (any combination of params)
queryClient.invalidateQueries({ queryKey: postKeys.lists() })

// Invalidate only a single post's detail
queryClient.invalidateQueries({ queryKey: postKeys.detail(id) })
```

After creating or updating a post, invalidate `postKeys.lists()` — all listings refresh without affecting the detail cache.

---

## React Query — Queries and Mutations

### Queries

```ts
// use-posts.ts
export function usePosts(params: GetPostsParams) {
  return useQuery({
    queryKey: postKeys.list(params), // different queryKey per param combination
    queryFn: () => getPosts(params),
  })
}

// use-post.ts
export function usePost(id: number) {
  return useQuery({
    queryKey: postKeys.detail(id),
    queryFn: () => getPostById(id),
    enabled: !!id, // guard: does not run if id is 0 or NaN
  })
}
```

**`enabled`** — use when the query depends on a value that may be absent:

| Hook type                                          | `enabled` needed? | Reason                                        |
| -------------------------------------------------- | ----------------- | --------------------------------------------- |
| Listing (`usePosts`)                               | No                | Any combination of params is valid            |
| Detail by ID (`usePost`)                           | Yes               | `0` or `NaN` produce an invalid request       |
| Dependent on another field (`useFamilies(gamaId)`) | Yes               | Without the field, the request makes no sense |
| No params (`useBrands`)                            | No                | Always valid                                  |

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
    // no onError — MutationCache.onError globally handles the toast
  })
}
```

**Rule:** mutation hooks **must not have `onError`** to show a toast. The global `MutationCache.onError` already handles that for the entire application. If the hook also shows a toast in `onError`, the user will see two toasts.

If you need specific behavior beyond the toast (e.g. marking a field with an error on 409), pass `onError` directly to `mutate()`:

```ts
const { mutate } = useCreatePost()

mutate(dto, {
  onError: (error) => {
    // the toast already fired via MutationCache — do not call toast.error here
    if (axios.isAxiosError(error) && error.response?.status === 409) {
      setError('title', { message: 'A post with this title already exists' })
    }
  },
})
```

### Global QueryClient Configuration

Defined in `src/shared/providers/query-client/config.ts`:

| Option                 | Default       | When to override                              |
| ---------------------- | ------------- | --------------------------------------------- |
| `staleTime`            | 60s           | `Infinity` for static data (catalogs)         |
| `retry` (queries)      | 2x, skips 4xx | `false` for specific queries                  |
| `retry` (mutations)    | `false`       | Never — a retried mutation may duplicate data |
| `refetchOnWindowFocus` | `true`        | `false` on pages with long forms              |

---

## Forms — React Hook Form + Zod

### Schema as a factory function

Schemas that use error messages are exported as **factory functions** that receive the `t` function from the `errors` namespace. This ensures messages are recreated when the language changes.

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

In the component, instantiate with `useMemo` so the schema is rebuilt when the language changes:

```tsx
export function PostForm() {
  const { t } = useTranslation('errors')
  const schema = useMemo(() => createPostSchema(t), [t])

  const form = useForm<PostFormValues>({
    resolver: zodResolver(schema),
    defaultValues: postToForm(post), // adapter: entity → form
  })
}
```

### `defaultValues` vs `values` vs `reset`

| Situation                               | Approach                          |
| --------------------------------------- | --------------------------------- |
| Data available before render            | `defaultValues`                   |
| Async data (API)                        | Guard in parent + `defaultValues` |
| Form controlled by URL / external state | `values`                          |
| Clear after submit or explicit action   | `reset()`                         |

**Parent guard** for async data:

```tsx
// EditPage — does not render the form until data is available
if (!post) return <PageLoader />
return <PostForm post={post} />

// PostForm — post is guaranteed, defaultValues works
const form = useForm({
  defaultValues: postToForm(post),
})
```

**`values`** for URL-controlled filters:

```tsx
const { filters } = usePostFilters() // reads from URL

const form = useForm({
  values: filters, // auto-syncs when URL changes (browser back/forward)
})
```

### Cascading dependent fields

When changing a parent field (e.g. Gama), use `resetField` — not `setValue('')` — to clear children. `resetField` resets the value **and** the state (error, isDirty, isTouched):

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
          resetField('familyId') // clear children in cascade
          resetField('modelId')
        },
      }}
      fieldState={fieldState}
    />
  )}
/>
```

Cascade rule: when the parent field changes, reset all its descendants.

### `z.coerce` in selects

HTML `<select>` always delivers strings. Use `z.coerce.number()` when the field represents a number:

```ts
// ❌ breaks — Select delivers '3', Zod expects number
userId: z.number().min(1)

// ✅ correct — z.coerce converts '3' → 3 before validating
userId: z.coerce.number().min(1)
```

### Form data flow

```
User fills the form
        ↓
React Hook Form (validation via zodResolver)
        ↓
handleSubmit(data: PostFormValues)      ← in the page
        ↓
formToCreateDto(data)                   ← adapter: FormValues → DTO
        ↓
mutate(dto)                             ← React Query hook
        ↓
post.service.ts → POST /posts
        ↓
onSuccess: invalidateQueries → automatic refetch
```

---

## URL State — Filters and Pagination

List filters and pagination are stored in the URL via `nuqs`. This ensures deep links work, the back button preserves filters, and page reloads don't lose state.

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
    void setFilters({ ...next, page: 1 }) // always reset to page 1 when filtering
  }

  function clearFilters() {
    void setFilters({ page: 1, limit: 10, q: '' })
  }

  return { filters, applyFilters, clearFilters }
}
```

In the page, filters are passed directly to the listing hook — the queryKey changes with the URL, automatically triggering a refetch:

```tsx
const { filters, applyFilters } = usePostFilters()
const { data, isLoading } = usePosts(filters) // queryKey includes filters
```

### When form shape diverges from URL shape

The URL stores only strings. When the form works with richer types (e.g. `Date`), use adapters to convert:

```ts
// components/vehicle-history-filter-card/adapters.ts

// URL → form (hydrates the form with the current URL state)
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

// form → URL (converts to persist in the URL)
export function formToFilters(form: VehicleHistoryFilterForm) {
  return {
    eventType: form.eventType,
    from: form.dateRange?.from?.toISOString() ?? '',
    to: form.dateRange?.to?.toISOString() ?? '',
  }
}
```

In the component:

```tsx
const form = useForm({
  resolver: zodResolver(vehicleHistoryFilterSchema),
  defaultValues: filtersToForm(filters), // URL → form
})

handleSubmit((values) => applyFilters(formToFilters(values))) // form → URL
```

---

## Authentication

### Strategy: httpOnly cookies

The authentication token **never lives in JavaScript**. The backend sets two httpOnly cookies on login:

| Cookie          | Duration | Purpose                          |
| --------------- | -------- | -------------------------------- |
| `access_token`  | ~15 min  | Authorizes requests              |
| `refresh_token` | ~7 days  | Silently renews the access token |

httpOnly cookies are not accessible via `document.cookie` or `localStorage` — XSS scripts cannot steal them. The browser sends them automatically on every request, which is why Axios uses `withCredentials: true`.

### Auth state via React Query

Since the token is not in JS, the frontend asks the backend whether the user is authenticated via `GET /auth/me`:

```ts
const { data: user = null, isLoading } = useQuery({
  queryKey: authKeys.me(),
  queryFn: fetchMe,
  retry: (failureCount, error) => {
    if (axios.isAxiosError(error) && error.response?.status === 401)
      return false
    return failureCount < 2
  },
  staleTime: Infinity, // does not re-fetch while the app is open
})
```

### Login flow

```
POST /auth/login { email, password }
        ↓
Backend sets httpOnly cookies (access_token + refresh_token)
        ↓
Response includes { user: AuthUser }
        ↓
queryClient.setQueryData(authKeys.me(), user)  ← populates cache without extra request
        ↓
navigate('/')
```

### Automatic token refresh with queue

When the `access_token` expires, the Axios interceptor refreshes it transparently:

```
Request → 401
        ↓
Is a refresh already in progress?
  ├── Yes → join the queue, wait, then retry
  └── No  → POST /auth/refresh
                  ↓ 200 → queue resolved, all requests retry
                  ↓ 401 → refresh_token expired → forced logout
```

Without the queue, 3 simultaneous requests with 401 would trigger 3 refreshes. With the queue, only the first one fires.

### Logout

```ts
const logout = async () => {
  try {
    await logoutService() // backend clears the cookies
  } finally {
    queryClient.setQueryData(authKeys.me(), null)
    navigate('/login')
  }
}
```

The `finally` block ensures local state is cleared even if the backend is unavailable.

---

## Routing

### Feature-based composition

Each feature exports its own routes. `app/routes.tsx` only imports and composes them — **it never grows proportionally to the number of routes**:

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

### Layout routes and Outlet

Instead of repeating `<ProtectedRoute><Layout>...</Layout></ProtectedRoute>` on every route, React Router lets you define **layout routes** — components that render `<Outlet />` where children are injected. A new protected route is just one line:

```tsx
// features/posts/posts.routes.tsx
export const postsRoutes = (
  <>
    <Route path="/posts" element={<PostsListPage />} />
    <Route path="/posts/create" element={<CreatePostPage />} />
    <Route path="/posts/:id" element={<PostsEditPage />} />
  </>
)
// inherits ProtectedRoute + Layout from the ancestor in routes.tsx
```

### Adding a new feature

1. Create `src/features/new-feature/new-feature.routes.tsx`
2. Add two lines to `app/routes.tsx`:

```tsx
import { newFeatureRoutes } from '@/features/new-feature/new-feature.routes'

// inside the protected block:
{
  newFeatureRoutes
}
```

---

## Providers

`src/shared/providers/index.tsx` centralizes all global providers. The order is intentional:

```tsx
<QueryClientProvider>
  {' '}
  {/* React Query — must be outermost */}
  <ThemeProvider>
    {' '}
    {/* Light/dark theme (next-themes) */}
    <BrowserRouter>
      {' '}
      {/* React Router — wraps NuqsAdapter and AuthProvider */}
      <NuqsAdapter>
        {' '}
        {/* URL state (nuqs) — must be inside BrowserRouter */}
        <AuthProvider>
          {' '}
          {/* Auth — uses useQuery and useNavigate */}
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

- `QueryClientProvider` wraps everything because `AuthProvider` uses `useQuery` internally
- `NuqsAdapter` must be inside `BrowserRouter` — outside it, `useQueryStates` won't update the URL
- `AuthProvider` must be inside `BrowserRouter` to use `useNavigate`

---

## Shared Components

`src/shared/components/` has two layers:

### `ui/` — shadcn primitives

Base components with no React Hook Form coupling. **Do not edit directly** — regenerate via the shadcn CLI if needed.

### React Hook Form wrappers

Components in `shared/components/<name>/` integrate the primitive with `field` and `fieldState` from React Hook Form via `Controller`. Always use `Controller`, never `register`:

```tsx
<Controller
  control={form.control}
  name="title"
  render={({ field, fieldState }) => (
    <Input id="title" label="Title" field={field} fieldState={fieldState} />
  )}
/>
```

**Available wrappers:** `Input`, `Select`, `Combobox`, `Textarea`, `Switch`, `DatePickerRange`.

### Component folder pattern

Every feature component lives in a folder named after it:

```
component-name/
  index.tsx     ← always present
  types.ts      ← component-specific prop types
  adapters.ts   ← data conversions (form ↔ DTO, entity ↔ form)
  columns.tsx   ← column definitions (tables only)
  schema.ts     ← local Zod schema (only for filters with shape divergence)
```

Exclusive sub-components live as sibling files next to `index.tsx`. Only create a `components/` subfolder when multiple sub-components accumulate:

```
vehicles-table/
  index.tsx
  types.ts
  adapters.ts
  columns.tsx
  components/             ← justified when there are multiple sub-components
    vehicle-delete-dialog/
      index.tsx
```

---

## Error Handling

### Mutation errors — global via MutationCache

When a mutation fails, the global `MutationCache.onError` automatically shows a translated toast for the **entire application**. Mutation hooks do not need `onError`.

```
Mutation fails → AxiosError with body { errors: [{ code: "POST.DUPLICATE" }] }
        ↓
MutationCache.onError
        ↓
getErrorI18nKey(error) → "errorPostDuplicate"
        ↓
i18n.t("errorPostDuplicate", { ns: "errors" }) → translated message
        ↓
toast.error(message)
```

### Adding a new error code

**1.** Add to the map in `src/shared/utils/error-mapper.ts`:

```ts
'POST.DUPLICATE_TITLE': 'errorPostDuplicateTitle',
```

**2.** Add the translation to the locale files:

```json
// locales/pt/errors.json
{ "errorPostDuplicateTitle": "Já existe um post com esse título" }

// locales/es/errors.json
{ "errorPostDuplicateTitle": "Ya existe un post con ese título" }
```

From that point on, any mutation that receives that code will show the translated toast automatically.

### Query errors

Queries do not use `MutationCache` — the error lives in the query state and the component renders inline:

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

## Internationalization (i18n)

### Namespaces

Translations are organized by domain, not by page:

| Namespace | File                        | Content                                   |
| --------- | --------------------------- | ----------------------------------------- |
| `common`  | `locales/{lng}/common.json` | UI text — buttons, labels, loading states |
| `errors`  | `locales/{lng}/errors.json` | API error messages                        |
| `login`   | `locales/{lng}/login.json`  | Auth feature text                         |

`common` is the default namespace — `useTranslation()` without an argument uses `common`.

### Usage in components

```tsx
// Single namespace
const { t } = useTranslation('login')

// Default namespace (common)
const { t } = useTranslation()

// Two namespaces at the same time
const { t } = useTranslation('posts')
const { t: tCommon } = useTranslation()
<button>{tCommon('save')}</button>
```

### Type safety

`src/@types/i18next.d.ts` declares all namespaces. Invalid keys cause a TypeScript error at build time — not at runtime:

```tsx
t('save') // ✓ key exists in common
t('nonExistent') // ✗ TypeScript error
```

### Adding a new namespace

1. Create `src/locales/pt/posts.json` and `src/locales/es/posts.json`
2. Register in `src/shared/libs/i18n.ts`
3. Declare the type in `src/@types/i18next.d.ts`

### Key conventions

| Pattern                      | Example                                   |
| ---------------------------- | ----------------------------------------- |
| camelCase                    | `createTitle`, `save`                     |
| Errors prefixed with `error` | `errorInvalidCredentials`, `errorDefault` |
| Loading states with suffix   | `submit` / `submitting`                   |
| Plurals with suffix          | `postCount_one` / `postCount_other`       |

---

## Development Mocks (MSW)

The project uses MSW v2 to intercept HTTP requests in the browser during development, without needing a real API.

### How to enable

```env
# .env.local
VITE_API_BASE_URL=http://localhost:3000
VITE_MOCK_API=true
```

With `VITE_MOCK_API=true`, the worker starts automatically when running `pnpm dev`. The console shows `[MSW] Mocking enabled.`

### Mock credentials

| Field    | Value                     |
| -------- | ------------------------- |
| Email    | `admin@creativitynet.com` |
| Password | `123456`                  |

### Mocked endpoints

**Auth:** `POST /auth/login`, `POST /auth/logout`, `POST /auth/refresh`, `GET /auth/me`

**Posts:** Full CRUD on `/posts` with text search and pagination. 30 initial posts.

**Vehicles:** CRUD on `/Vehicle` with filters, paginated history, and CSV export. 20 initial vehicles.

**Catalog:** `/Brand`, `/Gama`, `/GroupFamily`, `/Family`, `/VehicleModel` with cascading filters.

State is kept in memory — create, edit, and delete operations work during the session, but reloading the page restores the initial data.

### Adding handlers for a new feature

```ts
// 1. src/mocks/handlers/my-feature.handlers.ts
import { http, HttpResponse } from 'msw'
const BASE = import.meta.env.VITE_API_BASE_URL

export const myFeatureHandlers = [
  http.get(`${BASE}/my-route`, () => HttpResponse.json({ data: [] })),
]

// 2. src/mocks/handlers.ts
import { myFeatureHandlers } from './handlers/my-feature.handlers'
export const handlers = [...authHandlers, ...myFeatureHandlers]
```

---

## Table and Column Patterns

### `const columns` vs `buildColumns`

**`const columns`** — when columns are purely declarative, no callbacks. Allocated at module level — always a stable reference:

```tsx
export const columns: ColumnDef<MyRow>[] = [
  { accessorKey: 'name', header: 'Name' },
]
```

**`buildColumns(props)`** — when cells need callbacks (actions, navigation):

```tsx
export function buildColumns({
  onEdit,
  onDelete,
}: BuildColumnsProps): ColumnDef<MyRow>[] {
  return [
    {
      id: 'actions',
      cell: ({ row }) => (
        <Button onClick={() => onEdit(row.original.id)}>Edit</Button>
      ),
    },
  ]
}

// in the component — use useMemo to stabilize columns
const columns = useMemo(
  () => buildColumns({ onEdit, onDelete }),
  [onEdit, onDelete],
)
```

### Dialog state in the page, not the table

Keeping dialog state inside the table causes **all rows to re-render** when the dialog opens. The correct pattern is to move state up to the page:

```tsx
// page.tsx
const [postToDelete, setPostToDelete] = useState<Post | null>(null)

return (
  <>
    <PostsTable items={posts} onDelete={setPostToDelete} />
    <DeleteDialog post={postToDelete} onClose={() => setPostToDelete(null)} />
  </>
)
// when the dialog opens, only the page re-renders — the table is not touched
```

### Multiple actions with a type discriminator

For multiple dialogs on the same page, use a unified state:

```tsx
type TableAction =
  | { type: 'delete'; item: Item }
  | { type: 'block'; item: Item }

const [action, setAction] = useState<TableAction | null>(null)

// a single setAction(null) closes whichever dialog is open
```

---

## Badges

Reusable badge components in `@/shared/components/ui`:

### `EnumBadge`

For enum values where each value has a different color:

```tsx
const STATUS_COLOR_MAP = {
  Open:      'bg-blue-50 text-blue-700 border-blue-200',
  Closed:    'bg-emerald-50 text-emerald-700 border-emerald-200',
  Cancelled: 'bg-red-50 text-red-700 border-red-200',
}

const STATUS_LABEL_MAP = {
  Open: 'Open', Closed: 'Closed', Cancelled: 'Cancelled',
}

<EnumBadge value={status} colorMap={STATUS_COLOR_MAP} labelMap={STATUS_LABEL_MAP} />
```

### `BooleanBadge`

For boolean fields with customizable labels:

```tsx
<BooleanBadge
  value={vehicle.active}
  labels={{ true: 'Active', false: 'Inactive' }}
/>
```

### `ValueDiffBadge`

For showing value transitions in history logs (previous → new):

```tsx
<ValueDiffBadge
  previousValue={row.original.previousValue}
  newValue={row.original.newValue}
/>
```

### Default color palette

| Semantic               | Classes                                             |
| ---------------------- | --------------------------------------------------- |
| Success / Active / New | `bg-emerald-50 text-emerald-700 border-emerald-200` |
| Open / Pending         | `bg-blue-50 text-blue-700 border-blue-200`          |
| In progress / Warning  | `bg-amber-50 text-amber-700 border-amber-200`       |
| Error / Cancelled      | `bg-red-50 text-red-700 border-red-200`             |
| Pending approval       | `bg-purple-50 text-purple-700 border-purple-200`    |
| Neutral / Reference    | `bg-zinc-50 text-zinc-700 border-zinc-200`          |

Define `colorMap` and `labelMap` in the feature's constants file (`feature.constants.ts`) — never inline in JSX.

---

## Environment Variables

`src/shared/libs/env.ts` validates required variables at startup via Zod. If any are missing or malformed, the application fails immediately with a clear error.

```ts
const envSchema = z.object({
  VITE_API_BASE_URL: z.url(),
})
export const env = envSchema.parse(import.meta.env)
```

Always import `env` instead of accessing `import.meta.env` directly — this guarantees type safety and early detection of configuration issues.

```env
# .env.example
VITE_API_BASE_URL=https://api.example.com
VITE_MOCK_API=false
```

---

## Getting Started

```bash
# install dependencies
pnpm install

# run in development with API mocks
cp .env.example .env.local
# edit .env.local and set VITE_MOCK_API=true
pnpm dev

# production build
pnpm build

# lint + format
pnpm lint
```
