# Schemas e Filtros

## Dois tipos de schema

O projeto usa Zod em dois contextos distintos com responsabilidades diferentes.

### Schema de domínio — `feature.schemas.ts`

Valida dados de negócio compartilhados entre múltiplos componentes da feature — normalmente o form de criação e edição de um recurso.

Como as mensagens de erro precisam ser traduzidas, o schema é exportado como uma **factory function** que recebe o `t` do namespace `errors`. Isso garante que o schema seja recriado quando o idioma mudar.

```ts
// features/vehicles/vehicle.schemas.ts
import type { TFunction } from 'i18next'
import { z } from 'zod'

export const createVehicleSchema = (t: TFunction<'errors'>) =>
  z.object({
    chassi: z
      .string()
      .length(17, t('errorValidationExactLength', { chars: 17 })),
    brandId: z.string().min(1, t('errorValidationRequired')),
    gamaId: z.string().min(1, t('errorValidationRequired')),
    modelId: z.string().min(1, t('errorValidationRequired')),
  })
```

O tipo do form é derivado do retorno da factory:

```ts
// features/vehicles/vehicle.types.ts
import { createVehicleSchema } from './vehicle.schemas'

export type VehicleFormValues = z.infer<ReturnType<typeof createVehicleSchema>>
```

No componente, instancia o schema com `useMemo` usando o `t` do namespace `errors`:

```tsx
// features/vehicles/components/vehicle-form/index.tsx
import { useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import { createVehicleSchema } from '../../vehicle.schemas'

export function VehicleForm() {
  const { t } = useTranslation('errors')
  const vehicleSchema = useMemo(() => createVehicleSchema(t), [t])

  const form = useForm<VehicleFormValues>({
    resolver: zodResolver(vehicleSchema),
  })
  // ...
}
```

O `t` do `useTranslation` já muda de referência quando o idioma troca, então `[t]` como dependência do `useMemo` é suficiente.

**Quando usar:** o schema é reutilizado por mais de um componente, ou representa uma regra de negócio (tamanho de chassi, campos obrigatórios, etc.).

### Schema de UI — `component/schema.ts`

Define o shape do formulário de um componente específico, sem regras de negócio. Vive dentro da pasta do componente e não é exportado para fora dela.

```ts
// features/vehicles/components/vehicle-history-filter-card/schema.ts
export const vehicleHistoryFilterSchema = z.object({
  eventType: z.string(),
  dateRange: z
    .object({
      from: z.date().optional(),
      to: z.date().optional(),
    })
    .optional(),
})

export type VehicleHistoryFilterForm = z.infer<
  typeof vehicleHistoryFilterSchema
>
```

**Quando usar:** o schema só faz sentido para aquele componente — geralmente filtros, buscas ou formulários de configuração local.

---

## Filtros e divergência de shape

Filtros persistidos na URL via nuqs armazenam apenas **strings**. Componentes de filtro frequentemente trabalham com tipos mais ricos (objetos `Date`, `DateRange`, etc.). Essa divergência entre o shape do form e o shape da URL precisa ser tratada explicitamente.

### Quando não há divergência

Os valores do form têm o mesmo shape dos filtros da URL. O `applyFilters` pode ser passado direto ao `handleSubmit`:

```ts
// Todos os campos são strings — sem transformação necessária
const filterParsers = {
  chassi: parseAsString.withDefault(''),
  brandId: parseAsString.withDefault(''),
}

// No componente:
handleSubmit(applyFilters)
```

### Quando há divergência

O form usa um tipo rico (`DateRange`) mas a URL armazena strings (`from`, `to`). A conversão precisa acontecer em algum lugar — e deve ficar **fora** tanto do hook quanto do componente.

#### Estrutura

```
components/vehicle-history-filter-card/
├── index.tsx       ← componente
├── schema.ts       ← schema Zod + tipo do form
└── adapters.ts     ← funções de conversão form ↔ filtro
```

#### `schema.ts`

```ts
import { z } from 'zod'

export const vehicleHistoryFilterSchema = z.object({
  eventType: z.string(),
  dateRange: z
    .object({
      from: z.date().optional(),
      to: z.date().optional(),
    })
    .optional(),
})

export type VehicleHistoryFilterForm = z.infer<
  typeof vehicleHistoryFilterSchema
>
```

#### `adapters.ts`

```ts
import { VehicleHistoryFilters } from '../../hooks/use-vehicle-history-filters'
import { VehicleHistoryFilterForm } from './schema'

// URL → form (hidrata o form com o estado atual da URL)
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

// form → URL (converte os valores do form para persistir na URL)
export function formToFilters(form: VehicleHistoryFilterForm) {
  return {
    eventType: form.eventType,
    from: form.dateRange?.from?.toISOString() ?? '',
    to: form.dateRange?.to?.toISOString() ?? '',
  }
}
```

#### `index.tsx`

```tsx
import { filtersToForm, formToFilters } from './adapters'

export function VehicleHistoryFilterCard() {
  const { filters, applyFilters } = useVehicleHistoryFilters()

  const { control, handleSubmit } = useForm({
    resolver: zodResolver(vehicleHistoryFilterSchema),
    defaultValues: filtersToForm(filters), // URL → form
  })

  // form → URL via adapter
  return (
    <Button
      onClick={handleSubmit((values) => applyFilters(formToFilters(values)))}
    />
  )
}
```

---

## Configuração do NuqsAdapter

O nuqs exige um adapter no topo da árvore para interceptar leituras e escritas na URL. No React Router v7, o adapter correto é `nuqs/adapters/react-router/v7`, e ele **precisa estar dentro do `BrowserRouter`** — não fora.

```tsx
// ❌ errado — NuqsAdapter fora do BrowserRouter
// useQueryStates não consegue acessar o contexto do router
<NuqsAdapter>
  <BrowserRouter>
    <App />
  </BrowserRouter>
</NuqsAdapter>

// ✅ correto — NuqsAdapter dentro do BrowserRouter
<BrowserRouter>
  <NuqsAdapter>
    <App />
  </NuqsAdapter>
</BrowserRouter>
```

O adapter do React Router usa `useNavigate` e `useLocation` internamente para ler e escrever na URL. Fora do `BrowserRouter`, esses hooks não têm contexto e o `useQueryStates` silencia — os filtros não atualizam a URL e as queries não são refeitas ao pesquisar.

**Sintoma:** clicar em "Pesquisar" não dispara nova requisição nem atualiza nada na tela, mesmo com os valores do form preenchidos.

---

## Por que essa separação

|                              | Schema de domínio    | Schema de UI             |
| ---------------------------- | -------------------- | ------------------------ |
| **Onde vive**                | `feature.schemas.ts` | `component/schema.ts`    |
| **Compartilhado**            | sim (create + edit)  | não (só o componente)    |
| **Contém regras de negócio** | sim                  | não                      |
| **Exemplo**                  | validação de chassi  | shape do filtro de datas |

|                      | Hook             | Adapter                | Componente           |
| -------------------- | ---------------- | ---------------------- | -------------------- |
| **Conhece**          | shape da URL     | ambos os shapes        | shape do form        |
| **Responsabilidade** | persistir na URL | converter entre shapes | renderizar + validar |
