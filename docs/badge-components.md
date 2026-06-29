# Badge Components

Componentes de badge reutilizáveis disponíveis em `@/shared/components/ui`. Todos são wrappers semânticos sobre o `Badge` base do shadcn.

---

## `EnumBadge`

Badge para valores de enum onde cada valor tem uma cor diferente. Ideal para status de workflows, tipos de eventos e classificações.

### Props

| Prop | Tipo | Obrigatório | Descrição |
|---|---|---|---|
| `value` | `T extends string` | Sim | Valor atual do enum |
| `colorMap` | `Record<T, string>` | Sim | Mapa de valor → classes Tailwind |
| `labelMap` | `Record<T, string>` | Não | Mapa de valor → label exibido |
| `label` | `string` | Não | Override pontual do label (prioridade máxima) |
| `className` | `string` | Não | Classes adicionais |

### Resolução do label

```
label → labelMap[value] → value (fallback)
```

### Uso básico

```tsx
const STATUS_COLOR_MAP = {
  Open:      'bg-blue-50 text-blue-700 border-blue-200',
  InProgress:'bg-amber-50 text-amber-700 border-amber-200',
  Closed:    'bg-emerald-50 text-emerald-700 border-emerald-200',
  Cancelled: 'bg-red-50 text-red-700 border-red-200',
}

<EnumBadge value={status} colorMap={STATUS_COLOR_MAP} />
```

### Com `labelMap`

```tsx
const STATUS_LABEL_MAP = {
  Open:      'Aberto',
  InProgress:'Em andamento',
  Closed:    'Fechado',
  Cancelled: 'Cancelado',
}

<EnumBadge value={status} colorMap={STATUS_COLOR_MAP} labelMap={STATUS_LABEL_MAP} />
```

### Com TypeScript estrito

Defina o tipo do enum para que o TypeScript valide as chaves dos maps:

```tsx
type OrderStatus = 'Open' | 'InProgress' | 'Closed' | 'Cancelled'

const STATUS_COLOR_MAP: Record<OrderStatus, string> = {
  Open:      'bg-blue-50 text-blue-700 border-blue-200',
  InProgress:'bg-amber-50 text-amber-700 border-amber-200',
  Closed:    'bg-emerald-50 text-emerald-700 border-emerald-200',
  Cancelled: 'bg-red-50 text-red-700 border-red-200',
}

const STATUS_LABEL_MAP: Record<OrderStatus, string> = {
  Open:      'Aberto',
  InProgress:'Em andamento',
  Closed:    'Fechado',
  Cancelled: 'Cancelado',
}

// value é inferido como OrderStatus — erro de compilação se faltar uma chave no map
<EnumBadge<OrderStatus> value={status} colorMap={STATUS_COLOR_MAP} labelMap={STATUS_LABEL_MAP} />
```

### Paleta de cores padrão do projeto

| Semântica | Classes |
|---|---|
| Aberto / Novo | `bg-blue-50 text-blue-700 border-blue-200` |
| Em andamento / Atenção | `bg-amber-50 text-amber-700 border-amber-200` |
| Concluído / Confirmado | `bg-emerald-50 text-emerald-700 border-emerald-200` |
| Cancelado / Erro | `bg-red-50 text-red-700 border-red-200` |
| Pendente aprovação | `bg-purple-50 text-purple-700 border-purple-200` |
| Neutro / Referência | `bg-zinc-50 text-zinc-700 border-zinc-200` |

### Onde definir os maps

Defina os maps no mesmo arquivo que as colunas ou no arquivo de constantes da feature — nunca inline no JSX. Isso facilita reutilização dentro da mesma feature.

```
features/orders/
  order.constants.ts   ← STATUS_COLOR_MAP, STATUS_LABEL_MAP
  components/
    orders-table/
      columns.tsx      ← importa de order.constants.ts
    order-detail/
      index.tsx        ← importa de order.constants.ts
```

---

## `BooleanBadge`

Badge para valores booleanos com cor semântica fixa: verde para `true`, vermelho para `false`.

### Props

| Prop | Tipo | Obrigatório | Default | Descrição |
|---|---|---|---|---|
| `value` | `boolean` | Sim | — | Valor booleano |
| `labels` | `{ true: string; false: string }` | Não | `{ true: 'Sim', false: 'Não' }` | Labels exibidos |
| `className` | `string` | Não | — | Classes adicionais |

### Uso

```tsx
// Default: "Sim" / "Não"
<BooleanBadge value={user.isDriver} />

// Labels customizados
<BooleanBadge value={vehicle.active} labels={{ true: 'Ativo', false: 'Inativo' }} />
<BooleanBadge value={printer.isDefault} labels={{ true: 'Padrão', false: 'Secundário' }} />
<BooleanBadge value={item.required} labels={{ true: 'Obrigatório', false: 'Opcional' }} />
```

### Diferença para `StatusBadge`

| | `StatusBadge` | `BooleanBadge` |
|---|---|---|
| Labels | Fixos: "Ativo" / "Inativo" | Customizáveis |
| Cores | Verde / Vermelho | Verde / Vermelho |
| Uso | Coluna de status de entidade | Qualquer campo booleano |

Use `StatusBadge` para o status principal de uma entidade (ativo/inativo). Use `BooleanBadge` para campos booleanos auxiliares com labels variáveis.

---

## `ValueDiffBadge`

Badge para exibir a transição de um valor anterior para um novo em logs de histórico e auditoria. Renderiza o valor anterior riscado em vermelho e o novo em verde, separados por `→`.

### Props

| Prop | Tipo | Obrigatório | Descrição |
|---|---|---|---|
| `previousValue` | `string \| null` | Sim | Valor antes da alteração |
| `newValue` | `string \| null` | Sim | Valor após a alteração |

### Comportamento

| Cenário | Renderização |
|---|---|
| Ambos `null` | `—` |
| Só `previousValue` | Badge vermelho riscado |
| Só `newValue` | Badge verde |
| Ambos preenchidos | Badge vermelho riscado `→` Badge verde |

### Uso

```tsx
// Em colunas de histórico
<ValueDiffBadge
  previousValue={row.original.previousValue}
  newValue={row.original.newValue}
/>
```

### Onde usar

Colunas de histórico de alterações, logs de auditoria, comparação de versões de um registro.

---

## Paleta resumida

```
emerald  →  sucesso, confirmado, ativo, novo valor
blue     →  aberto, pendente, novo
amber    →  em andamento, atenção, divergente
red      →  erro, cancelado, bloqueado, valor anterior
purple   →  pendente aprovação, inesperado
zinc     →  neutro, referência, tipo de evento
```
