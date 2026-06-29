# Padrão de colunas para Table

## `const columns` vs `buildColumns`

A escolha entre os dois padrões depende de **se as colunas precisam de parâmetros externos**.

---

### `const columns` — colunas estáticas

Use quando as colunas são puramente declarativas: sem callbacks, sem config injetada em runtime.

```tsx
// columns.tsx
export const columns: ColumnDef<MyRow>[] = [
  {
    accessorKey: 'name',
    header: 'Nome',
  },
  // ...
]

// index.tsx
import { columns } from './columns'

export function MyTable({ items, ...paginationProps }: MyTableProps) {
  return <Table items={itemsToRows(items)} columns={columns} {...paginationProps} />
}
```

**Vantagem:** alocado uma vez no nível do módulo — referência sempre estável, zero custo por render.

---

### `buildColumns(props)` — colunas com dependências externas

Use quando células precisam de callbacks (ações, navegação, estado externo).

```tsx
// columns.tsx
export function buildColumns({ onEdit, onDelete }: BuildColumnsProps): ColumnDef<MyRow>[] {
  return [
    {
      id: 'actions',
      cell: ({ row }) => (
        <Button onClick={() => onEdit(row.original.id)}>Editar</Button>
      ),
    },
    // ...
  ]
}

// index.tsx
import { buildColumns } from './columns'

export function MyTable({ items, onEdit, onDelete, ...paginationProps }: MyTableProps) {
  const [itemToDelete, setItemToDelete] = useState<Item | null>(null)

  const columns = buildColumns({ onEdit, onDelete: setItemToDelete })

  return (
    <>
      <Table items={itemsToRows(items)} columns={columns} {...paginationProps} />
      <DeleteDialog item={itemToDelete} onClose={() => setItemToDelete(null)} />
    </>
  )
}
```

**Atenção:** chamado dentro do componente, `buildColumns` cria um novo array a cada render.

---

### `buildColumns` com ou sem `useMemo`

A decisão depende da estabilidade dos callbacks passados.

**Sem `useMemo`** — quando os callbacks são estáveis por natureza:
- `setState` local (`setItemToDelete`) — React garante referência estável
- Callbacks que vêm de props e já são estabilizados com `useCallback` no pai

```tsx
// seguro sem useMemo — setItemToDelete é estável
const columns = buildColumns({ onEdit, onDelete: setItemToDelete })
```

**Com `useMemo`** — quando os callbacks podem ser recriados a cada render do pai:
- Funções inline no JSX do pai: `onEdit={() => doSomething(id)}`
- Funções que dependem de estado/props sem `useCallback` no pai

```tsx
const columns = useMemo(
  () => buildColumns({ onEdit, onDelete: setItemToDelete }),
  [onEdit]
)
```

**Regra prática:**

| Callbacks | `useMemo` |
|---|---|
| `setState` local ou `useCallback` no pai | Não precisa |
| Funções inline ou sem `useCallback` no pai | Necessário |

O padrão mais seguro no geral é sempre usar `useMemo` — protege contra instabilidade no pai sem custo significativo. Se você não controla como o pai define os callbacks, prefira com `useMemo`.

---

### Resumo

| Situação | Padrão |
|---|---|
| Colunas sem callbacks ou config externa | `const columns` |
| Colunas com ações, callbacks ou config runtime | `buildColumns(props)` |

---

## Ações de linha que abrem dialogs

### O problema de estado dentro da tabela

É tentador manter o estado do dialog dentro do componente da tabela:

```tsx
// EVITAR — estado do dialog dentro da tabela
export function MyTable({ items, onEdit, ...props }: MyTableProps) {
  const [itemToDelete, setItemToDelete] = useState<Item | null>(null)

  const columns = buildColumns({ onEdit, onDelete: setItemToDelete })

  return (
    <>
      <Table items={itemsToRows(items)} columns={columns} {...props} />
      <DeleteDialog item={itemToDelete} onClose={() => setItemToDelete(null)} />
    </>
  )
}
```

O problema: ao abrir o dialog, `itemToDelete` muda → a tabela re-renderiza → `buildColumns` é chamado de novo → TanStack Table recebe novas colunas → todas as linhas re-renderizam. O dialog está forçando a tabela inteira a re-renderizar.

### A abordagem correta: estado do dialog na página

Mover o estado para a página isola completamente a tabela das mudanças de estado do dialog.

```tsx
// page.tsx
export function MyListPage() {
  const [itemToDelete, setItemToDelete] = useState<Item | null>(null)

  return (
    <>
      <MyTable
        items={items}
        onDelete={setItemToDelete}  // passa só o callback, sem estado
        // ...
      />

      <DeleteDialog
        item={itemToDelete}
        onClose={() => setItemToDelete(null)}
      />
    </>
  )
}

// table/index.tsx — sem estado de dialog, sem re-render desnecessário
export function MyTable({ items, onDelete, ...props }: MyTableProps) {
  const columns = useMemo(
    () => buildColumns({ onDelete }),
    [onDelete]
  )

  return <Table items={itemsToRows(items)} columns={columns} {...props} />
}
```

Agora ao abrir o dialog, **só a página re-renderiza** — a tabela não é tocada.

### Múltiplas ações com dialog

Com mais de uma ação que abre dialog, use um estado unificado com discriminador em vez de um `useState` por ação:

```tsx
type TableAction =
  | { type: 'delete'; item: Item }
  | { type: 'block'; item: Item }

const [action, setAction] = useState<TableAction | null>(null)
```

```tsx
<MyTable onAction={setAction} />

<DeleteDialog
  item={action?.type === 'delete' ? action.item : null}
  onClose={() => setAction(null)}
/>
<BlockDialog
  item={action?.type === 'block' ? action.item : null}
  onClose={() => setAction(null)}
/>
```

**Vantagem:** um único `setAction(null)` fecha qualquer dialog, e é impossível ter dois abertos ao mesmo tempo.

### Context + Compound Component

Mantém o encapsulamento interno da feature **e** isola o estado do dialog da tabela. Útil quando a tabela tem muitas ações e o pai não deve conhecer os detalhes internos.

A ideia: um `Root` fornece um context com o estado de ação. A tabela dispara ações via context. Os dialogs consomem o context separadamente — mudanças no estado do dialog não re-renderizam a tabela.

```
<VehiclesTableRoot>       ← context com estado de ação
  <VehiclesTable />       ← só lê dispatch do context
  <VehiclesTableDialogs />← só lê estado do context
</VehiclesTableRoot>
```

**`vehicles-table/context.tsx`**

```tsx
import { createContext, useContext, useState, ReactNode } from 'react'
import { Vehicle } from '../../vehicle.types'

type VehiclesTableAction =
  | { type: 'delete'; vehicle: Vehicle }
  | { type: 'block'; vehicle: Vehicle }
  | null

type VehiclesTableContextValue = {
  action: VehiclesTableAction
  dispatch: (action: VehiclesTableAction) => void
}

const VehiclesTableContext = createContext<VehiclesTableContextValue | null>(null)

export function VehiclesTableRoot({ children }: { children: ReactNode }) {
  const [action, setAction] = useState<VehiclesTableAction>(null)

  return (
    <VehiclesTableContext value={{ action, dispatch: setAction }}>
      {children}
    </VehiclesTableContext>
  )
}

export function useVehiclesTableContext() {
  const ctx = useContext(VehiclesTableContext)
  if (!ctx) throw new Error('useVehiclesTableContext must be used inside VehiclesTableRoot')
  return ctx
}
```

**`vehicles-table/index.tsx`**

```tsx
import { useMemo } from 'react'
import { Table } from '@/shared/components'
import { buildColumns } from './columns'
import { vehiclesToRows } from './adapters'
import { useVehiclesTableContext } from './context'
import { VehiclesTableProps } from './types'

export function VehiclesTable({
  items,
  isLoading,
  page,
  pageSize,
  totalPages,
  onUpdate,
  onViewHistory,
  onPageSizeChange,
  onPrevPage,
  onNextPage,
}: VehiclesTableProps) {
  const { dispatch } = useVehiclesTableContext()

  const columns = useMemo(
    () => buildColumns({
      onUpdate,
      onViewHistory,
      onDelete: vehicle => dispatch({ type: 'delete', vehicle }),
    }),
    [onUpdate, onViewHistory, dispatch]
  )

  return (
    <Table
      items={vehiclesToRows(items)}
      columns={columns}
      isLoading={isLoading}
      page={page}
      pageSize={pageSize}
      totalPages={data?.totalPages ?? 1}
      onPageSizeChange={onPageSizeChange}
      onPrevPage={onPrevPage}
      onNextPage={onNextPage}
      maxHeight="400px"
    />
  )
}
```

**`vehicles-table/dialogs.tsx`**

```tsx
import { useVehiclesTableContext } from './context'
import { VehicleDeleteDialog } from './components/vehicle-delete-dialog'

export function VehiclesTableDialogs() {
  const { action, dispatch } = useVehiclesTableContext()
  const close = () => dispatch(null)

  return (
    <VehicleDeleteDialog
      vehicle={action?.type === 'delete' ? action.vehicle : null}
      onClose={close}
    />
  )
}
```

**`page.tsx`** — a página não conhece nenhum detalhe interno

```tsx
import { VehiclesTableRoot, VehiclesTable, VehiclesTableDialogs } from '@/features/vehicles/components/vehicles-table'

export function VehiclesListPage() {
  return (
    <VehiclesTableRoot>
      <VehiclesTable items={items} onUpdate={...} onViewHistory={...} ... />
      <VehiclesTableDialogs />
    </VehiclesTableRoot>
  )
}
```

Mudar o estado do dialog re-renderiza apenas `VehiclesTableDialogs` — `VehiclesTable` não é tocada.

---

### Quando cada abordagem faz sentido

| Abordagem | Quando usar |
|---|---|
| Estado na página + `useMemo` | Recomendado — resolve performance sem adicionar complexidade |
| Context + Compound Component | Tabelas complexas com muitas ações onde encapsulamento é crítico |
| Estado dentro da tabela | Apenas protótipos — evitar em produção |

---

## Exemplos no projeto

| Componente | Padrão | Motivo |
|---|---|---|
| `vehicles-table` | `buildColumns` + `useMemo` | Tem ações de editar, excluir e ver histórico |
| `vehicle-history-table` | `const columns` | Apenas exibição, sem callbacks |
| `vehicles-list-page` | Estado do dialog na página | `VehicleDeleteDialog` renderizado fora da tabela |
