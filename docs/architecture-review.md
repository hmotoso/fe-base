# Revisão de Arquitetura — Frontend Base Structure

> Análise técnica da estrutura, padrões de projeto e oportunidades de melhoria.

---

## Stack

| Camada | Tecnologia | Versão |
|---|---|---|
| Framework | React | 19 |
| Linguagem | TypeScript | 5.9 |
| Roteamento | React Router | 7 |
| Estado assíncrono | TanStack React Query | 5 |
| Formulários | React Hook Form | 7 |
| Validação | Zod | 4 |
| HTTP Client | Axios | 1 |
| URL State | nuqs | 2 |
| UI Primitivos | Radix UI + Base UI | — |
| Estilização | Tailwind CSS | 4 |
| Build | Vite | 8 |
| Notificações | Sonner | 2 |

---

## Estrutura de Diretórios

```
src/
├── app/
│   ├── pages/          # Páginas sem feature dona (home, not-found, route-error, demo)
│   └── routes.tsx      # Roteador raiz com proteção de rotas
├── features/
│   ├── auth/
│   ├── posts/
│   └── vehicles/
└── shared/
    ├── components/     # Componentes reutilizáveis (Input, Combobox, Table…)
    ├── contexts/       # AuthContext
    ├── hooks/          # Hooks de catálogos (useBrands, useGamas…)
    ├── libs/           # Configurações (axios, env, utils)
    ├── providers/      # QueryClient, ThemeProvider
    ├── services/       # Serviços compartilhados (vehicle-catalog)
    └── types.ts        # Tipos globais
```

### Estrutura interna de cada feature

```
features/[feature]/
├── [feature].keys.ts      # Query key factory
├── [feature].schemas.ts   # Schemas Zod
├── [feature].types.ts     # Tipos TypeScript
├── [feature].service.ts   # Chamadas HTTP
├── [feature].utils.ts     # Utilitários (quando necessário)
├── [feature].routes.tsx   # Definição de rotas
├── hooks/                 # Custom hooks (queries + mutations)
├── components/            # Componentes da feature
└── pages/                 # Páginas da feature + barrel export (index.ts)
```

### Páginas dentro das features

Cada feature gerencia suas próprias páginas. O arquivo de rotas importa pelo barrel `./pages`, não por caminhos individuais:

```ts
// features/vehicles/vehicles.routes.tsx
import { VehiclesListPage, VehiclesCreatePage, VehiclesEditPage, VehiclesHistoryPage } from './pages'
```

```
features/vehicles/pages/
├── index.ts                    # barrel export
├── vehicles-list-page.tsx
├── vehicles-create-page.tsx
├── vehicles-edit-page.tsx
└── vehicles-history-page.tsx
```

Páginas que não pertencem a nenhuma feature ficam em `app/pages/` — `home`, `not-found`, `route-error`. Não vão em `shared/` porque não são reutilizáveis; são renderizadas uma vez por rota.

**Referência:** esse padrão é o adotado pelo [Bulletproof React](https://github.com/alan2207/bulletproof-react), guia de arquitetura React amplamente utilizado como referência de mercado. O [Feature-Sliced Design](https://feature-sliced.design) segue outra abordagem — `pages/` como camada separada no topo — mas o Bulletproof React é mais alinhado ao modelo deste projeto (features auto-contidas com roteamento próprio).

---

## Padrões Identificados

### Query Key Factory

Todas as queries seguem o padrão de factory de keys hierárquicas, permitindo invalidações granulares:

```ts
const vehicleKeys = {
  all: ['vehicles'] as const,
  lists: () => [...vehicleKeys.all, 'list'] as const,
  list: (params) => [...vehicleKeys.lists(), params] as const,
  details: () => [...vehicleKeys.all, 'detail'] as const,
  detail: (id) => [...vehicleKeys.details(), id] as const,
}
```

Ao criar ou atualizar um veículo, invalida-se `vehicleKeys.lists()` — todas as queries de listagem, independente dos parâmetros de paginação/filtro.

---

### Service Layer

Cada feature isola todas as chamadas HTTP em um arquivo `.service.ts`. Componentes e hooks nunca chamam axios diretamente.

```ts
// features/vehicles/vehicle.service.ts
export async function fetchVehicles(params: GetVehiclesParams): Promise<VehiclesResponse>
export async function createVehicle(dto: CreateVehicleDTO): Promise<Vehicle>
export async function updateVehicle(id: string, dto: UpdateVehicleDTO): Promise<Vehicle>
export async function deleteVehicle(id: string): Promise<void>
```

---

### Adapter Pattern

Conversões entre shapes são isoladas em funções adapter, nunca espalhadas nos componentes:

```
API Response  →  vehicleToForm()    →  Form Values
Form Values   →  formToCreateDto()  →  CreateVehicleDTO
Form Values   →  formToUpdateDto()  →  UpdateVehicleDTO
URL State     →  filtersToForm()    →  Form Values
Form Values   →  formToFilters()    →  URL State
```

Isso mantém componentes e hooks agnósticos ao shape da API.

---

### Tipo por camada

Os tipos seguem uma nomenclatura que expressa sua responsabilidade:

| Sufixo | Camada | Exemplo |
|---|---|---|
| (sem sufixo) | Entidade de domínio | `Vehicle`, `Brand` |
| `Params` | Parâmetros de query | `GetVehiclesParams` |
| `DTO` | Payload de escrita | `CreateVehicleDTO` |
| `Response` | Shape da API | `VehiclesResponse` |
| `FormValues` | Shape do formulário | `VehicleFormValues` |

`FormValues` é sempre inferido do schema Zod — nunca duplicado à mão:

```ts
export type VehicleFormValues = z.infer<typeof vehicleSchema>
```

---

### Mutations com feedback

Todas as mutations seguem o mesmo contrato: toast de sucesso, toast de erro, invalidação de cache.

```ts
useMutation({
  mutationFn: createVehicle,
  onSuccess: () => {
    toast.success('Veículo criado com sucesso')
    void queryClient.invalidateQueries({ queryKey: vehicleKeys.lists() })
  },
  onError: () => {
    toast.error('Erro ao criar veículo')
  },
})
```

---

### URL State com nuqs

Filtros de listagem são persistidos na URL via `nuqs`. O hook de filtros encapsula toda a lógica de leitura e escrita da query string:

```ts
// features/vehicles/hooks/use-vehicle-filters.ts
export function useVehicleFilters() {
  const [filters, setFilters] = useQueryStates(vehicleFilterParsers)
  return { filters, applyFilters, clearFilters }
}
```

Isso garante que filtros sobrevivem a recarregamentos e que deep links funcionam.

Os componentes de filtro usam `values` (não `defaultValues`) no `useForm`, para que o form permaneça em sincronia com a URL mesmo com navegação via back/forward do browser.

---

### Refresh token automático

O interceptador axios implementa refresh token com debounce para evitar race conditions:

```
Request → 401 → refresh em progresso?
  └─ sim → enfileira e aguarda
  └─ não → chama /auth/refresh → retry request original
            └─ falha → setUnauthorizedHandler() → /login
```

---

### Componentes de formulário

Todos os campos do form usam `Controller` com uma interface `field` + `fieldState`. Os componentes (`Input`, `Combobox`, `Select`, `Textarea`, `Switch`) aceitam tanto uso controlado pelo RHF quanto standalone.

Filtros controlados por URL usam `values` no `useForm`. Forms de criação/edição usam `defaultValues` com guard no componente pai.

`zodResolver` é usado apenas quando há validação de negócio ou transformação de tipo (ex: `Date` ↔ string ISO). Filtros simples de string não usam resolver.

---

## Fluxo de dados — Criar Veículo

```
VehiclesCreatePage
  ├─ useCreateVehicle() → { mutate, isPending }
  └─ <VehicleForm onSubmit={...} />
       ├─ useForm(zodResolver(vehicleSchema))
       ├─ useBrands / useGamas / useFamilies / useVehicleModels
       └─ handleSubmit
            ├─ formToCreateDto(values)
            └─ mutate(dto)
                 ├─ POST /Vehicle
                 ├─ toast.success
                 └─ invalidateQueries(vehicleKeys.lists())
```

## Fluxo de dados — Listar com Filtros

```
VehiclesListPage
  ├─ useVehicleFilters() → { filters, applyFilters }
  ├─ useVehicles(filters) → dados paginados
  ├─ <VehicleFilterCard />
  │     ├─ useForm({ values: filterState })   ← reativo à URL
  │     └─ handleSubmit → applyFilters() → setQueryStates() → URL
  └─ <VehiclesTable />
        └─ Paginação → applyFilters({ pageNumber })
```

---

## Pontos Fortes

- **Separação de responsabilidades clara** — service, types, schema, hooks, components nunca misturam responsabilidades.
- **Type safety de ponta a ponta** — TypeScript + Zod cobrem desde o schema da API até o formulário, sem tipos duplicados à mão.
- **Caching inteligente** — React Query com invalidação hierárquica e retry customizado por tipo de erro (não retenta 4xx, retenta 5xx).
- **URL state sincronizado** — nuqs garante deep linking e persistência de filtros.
- **Formulários polidos** — cascata de resets (`resetField`), componentes controlados reutilizáveis, validação em tempo real.
- **Autenticação robusta** — refresh token com debounce, sem race condition.

---

## Inconsistências e Oportunidades


### Feature posts incompleta

Posts tem estrutura (hooks, components) mas sem hooks implementados. Não segue o mesmo padrão de vehicles.

**Recomendação:** Implementar `usePosts`, `usePost`, `useCreatePost` seguindo o padrão de vehicles, ou documentar que a feature está em construção.

---

### Mensagens de erro genéricas

Mutations exibem toast com mensagem fixa, sem usar a mensagem de erro da API.

```ts
// atual
onError: () => toast.error('Erro ao criar veículo')

// melhor
onError: (error) => {
  const message = isAxiosError(error)
    ? error.response?.data?.message ?? 'Erro ao criar veículo'
    : 'Erro ao criar veículo'
  toast.error(message)
}
```

---

### Ausência de testes

Nenhum arquivo de teste identificado no projeto.

Prioridade sugerida:
1. Adapters (`vehicleToForm`, `formToCreateDto`, `formToFilters`) — lógica pura, fácil de testar
2. Hooks de query/mutation com `renderHook` + msw
3. Componentes críticos (`VehicleForm`, `VehicleFilterCard`)

---

## Conclusão

A arquitetura está sólida para um projeto em crescimento. Os padrões (service layer, adapter, query key factory, URL state) são aplicados de forma consistente na feature de veículos — que é a mais madura — e o código em geral é legível e extensível.

Os pontos de atenção restantes são: feature posts incompleta e ausência de testes. Nenhum deles compromete o funcionamento atual, mas endereçá-los antes de adicionar novas features evita que virem padrão acidental.
