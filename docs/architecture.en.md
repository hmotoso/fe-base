# Architecture

## Stack

| Layer        | Technology                                                      |
| ------------ | --------------------------------------------------------------- |
| Framework    | React 19 + Vite + TypeScript                                    |
| Routing      | React Router 7                                                  |
| Server state | TanStack Query                                                  |
| Forms        | React Hook Form + Zod                                           |
| HTTP         | Axios                                                           |
| Styling      | Tailwind CSS + shadcn (components in src/shared/components/ui/) |

---

## Folder structure

```
src/
├── app/
│   ├── pages/           # Root pages (home, not-found, route-error)
│   └── routes.tsx       # Route tree composition
├── features/
│   └── <feature>/       # Feature module (e.g. posts, vehicles)
├── mocks/               # MSW handlers and mock data
├── locales/             # i18n translation files (pt, es)
└── shared/
    ├── components/      # Reusable components
    ├── contexts/        # React contexts (auth)
    ├── hooks/           # Shared hooks
    ├── libs/            # Instances and configs (axios, env, i18n)
    ├── providers/       # Global providers (QueryClient, ThemeProvider)
    ├── services/        # Shared services (vehicle catalog)
    ├── utils/           # Pure utilities (buildQueryParams, downloadBlob, etc.)
    └── types.ts
```

---

## Feature module

Each feature lives under `src/features/<name>/` and follows the same file convention:

```
features/posts/
├── post.types.ts        # TypeScript types (DTOs, form values)
├── post.schemas.ts      # Zod schemas (validation)
├── post.keys.ts         # Query key factory
├── post.service.ts      # API functions (pure async/await)
├── post.utils.ts        # Pure domain functions (no hooks, no API)
├── posts.routes.tsx     # Feature route definitions
├── hooks/               # React Query hooks
│   ├── use-posts.ts         # listing
│   ├── use-post.ts          # detail by id
│   ├── use-create-post.ts   # create mutation
│   ├── use-update-post.ts   # update mutation
│   ├── use-delete-post.ts   # delete mutation
│   └── use-post-filters.ts  # URL filter state (nuqs)
├── pages/               # Feature pages
│   ├── posts-list-page.tsx
│   ├── create-post-page.tsx
│   └── posts-edit-page.tsx
└── components/          # Feature-specific UI components
    ├── post-form/
    │   ├── index.tsx
    │   ├── types.ts
    │   └── adapters.ts  # FormValues ↔ DTO transformations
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

**`post.types.ts`** — TypeScript contracts. Each suffix has a distinct role:

| Suffix       | Used in                             | Direction           | Example                |
| ------------ | ----------------------------------- | ------------------- | ---------------------- |
| `DTO`        | write request body (POST/PUT/PATCH) | client → API        | `CreatePostDTO`        |
| `Params`     | read request query string (GET)     | client → API        | `GetPostsParams`       |
| `FormValues` | internal form state                 | form → handleSubmit | `CreatePostFormValues` |

```ts
// DTO — payload sent in the request body (POST/PUT/PATCH)
// Represents what the API needs to create or modify a resource
export type CreatePostDTO = {
  title: string
  body: string
  userId: number
  tags: string[]
}

// Params — filters and pagination sent as query string (GET)
// All optional because the listing works without any filter
export type GetPostsParams = { q?: string; limit?: number; skip?: number }

// FormValues — internal form shape, inferred from the Zod schema
// May differ from the DTO (e.g. tags as a string in the form, string[] in the DTO)
export type CreatePostFormValues = z.infer<typeof createPostSchema>
```

**`post.schemas.ts`** — Zod validation. The single source of truth for the form:

```ts
export const createPostSchema = z.object({
  title: z.string().min(1),
  body: z.string().min(10),
  userId: z.number().min(1),
  tags: z.string().optional(),
})
```

**`post.keys.ts`** — React Query cache key factory. Ensures precise invalidation without loose strings:

```ts
export const postKeys = {
  all: ['posts'] as const,
  lists: () => [...postKeys.all, 'list'] as const,
  list: (params) => [...postKeys.lists(), params] as const,
  detail: (id) => [...postKeys.details(), id] as const,
}
```

**`post.service.ts`** — pure API functions. No state, no hooks:

```ts
export async function createPost(dto: CreatePostDTO): Promise<Post> {
  const response = await api.post<Post>('/posts/add', dto)
  return response.data
}
```

**`hooks/`** — wrap React Query. Each feature has hooks for listing, detail, mutations and filters:

`usePosts(params)` — paginated list. The query key includes the params, so different filters and pagination values get separate cache entries:

```ts
export function usePosts(params: GetPostsParams) {
  return useQuery({
    queryKey: postKeys.list(params), // cached per params combination
    queryFn: () => getPosts(params),
  })
}
// returns: { data: PaginatedResponse<Post>, isLoading, error, ... }
```

`usePost(id)` — single post detail. Uses the detail key to avoid colliding with the list:

```ts
export function usePost(id: number) {
  return useQuery({
    queryKey: postKeys.detail(id),
    queryFn: () => getPostById(id),
    enabled: !!id, // guard against 0 and NaN (result of Number(undefined))
  })
}
```

`useCreatePost()` — mutation that invalidates all lists on success, triggering a refetch:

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

## Shared component layers

`src/shared/components/` has two layers:

### `ui/` — primitives (shadcn)

No coupling with React Hook Form. Receive standard HTML props.

```
shared/components/ui/
├── input.tsx
├── select.tsx
├── button.tsx
└── field.tsx   ← composes label + error
```

### `<name>/` — RHF wrappers

Integrate the primitive with `field` and `fieldState` from React Hook Form. Generic component via TypeScript:

```tsx
// Accepts any schema — types inferred from useForm
export function Input<TFieldValues, TName>({
  field,
  fieldState,
  label,
  ...props
}) {
  // connects RHF field with the UI primitive
}
```

---

## Form data flow

```
User fills the form
        ↓
React Hook Form (validation via zodResolver)
        ↓
handleSubmit(data: CreatePostFormValues)   ← in the page/route
        ↓
transform: FormValues → DTO               ← when shapes differ
        ↓
mutate(dto)                               ← React Query hook
        ↓
post.service.ts → API
        ↓
onSuccess: invalidate cache → automatic refetch
```

### When FormValues ≠ DTO

When what the user types in the form does not match what the API expects, the transformation happens in the page's `handleSubmit` — not in the schema, not in the form component:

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

The form owns its shape (UX, validation). The DTO is the API contract. The page is responsible for bridging the two.

---

## Shared types

`src/shared/types.ts` holds generic types used across multiple features.

**`PaginatedResponse<T>`** — standard envelope for any paginated list. The service normalizes the API response into this shape before returning:

```ts
export type PaginatedResponse<T> = {
  data: T[]
  total: number
  skip: number
  limit: number
}

// usage in the service:
export async function getPosts(params): Promise<PaginatedResponse<Post>> {
  const response = await api.get(`/posts/search?${query}`)
  return {
    data: response.data.posts, // normalizing the API shape
    total: response.data.total,
    skip: response.data.skip,
    limit: response.data.limit,
  }
}
```

`usePosts` returns this type as `data`, so in the page:

```ts
const { data } = usePosts(params)
// data.data   → Post[]
// data.total  → number (to calculate pages)
```

---

## Providers

`src/shared/providers/index.tsx` centralizes all global providers. Order matters:

```tsx
<QueryClientProvider>
  {' '}
  // React Query — must be outermost (AuthProvider uses useQuery)
  <ThemeProvider>
    {' '}
    // Light/dark theme (next-themes)
    <BrowserRouter>
      {' '}
      // React Router — must wrap NuqsAdapter and AuthProvider
      <NuqsAdapter>
        {' '}
        // URL state (nuqs) — must be inside BrowserRouter
        <AuthProvider>
          {' '}
          // Authentication — uses useQuery and useNavigate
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

**Why this order:**

- `QueryClientProvider` wraps everything because `AuthProvider` uses `useQuery` internally
- `NuqsAdapter` must be inside `BrowserRouter` to access navigation history
- `AuthProvider` must be inside `BrowserRouter` to use `useNavigate`

---

## Environment variables

`src/shared/libs/env.ts` validates required environment variables at startup via Zod. If any are missing or invalid, the app fails immediately with a clear error — rather than failing silently at runtime:

```ts
const envSchema = z.object({
  VITE_API_BASE_URL: z.url(),
})

export const env = envSchema.parse(import.meta.env)
```

Importing `env` instead of `import.meta.env` directly ensures type safety and early detection of configuration issues.

---

## URL State (filters and pagination)

Filters and pagination for listings are stored in the URL via `nuqs`. This ensures deep links work, the back button preserves filters, and reloading the page doesn't lose state.

Each listing feature has a filters hook:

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
    void setFilters({ ...next, page: 1 }) // reset to page 1 when filtering
  }

  return { filters, applyFilters, ... }
}
```

URL filters are passed directly to the listing hook:

```ts
// posts-list-page.tsx
const { filters } = usePostFilters()
const { data } = usePosts(filters) // queryKey changes with URL → automatic refetch
```

> See `docs/schemas-e-filtros.md` for details on filter schemas and the adapter pattern.

---

## HTTP client

`src/shared/libs/axios.ts` exports a single instance with `baseURL` read from the validated environment variable:

```ts
export const api = axios.create({
  baseURL: env.VITE_API_BASE_URL,
  headers: { 'Content-Type': 'application/json' },
  withCredentials: true,
})
```

Already includes a response interceptor for automatic token refresh: when a request returns 401, it attempts renewal via `POST /auth/refresh` before retrying. Concurrent 401s are queued — only one refresh is fired.

---

## Routing

`src/app/routes.tsx` composes the route tree using React Router 7. Each feature exports its own routes — `routes.tsx` only imports and combines them:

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

The page (route file) is responsible for:

1. Calling the data fetching/mutation hooks
2. Transforming FormValues → DTO
3. Rendering the form component passing `onSubmit`, `isLoading`, and `serverError`
