# Padrões com React Hook Form

## Campos dependentes em cascata

Quando um campo controla as opções de outro (ex: Gama → Família → Modelo), o campo pai precisa limpar os campos filhos ao mudar. Use `resetField` — **não** `setValue('campo', '')`.

### Por quê `resetField` e não `setValue('')`

`setValue` atualiza apenas o valor. `resetField` reseta valor **e** estado — limpa `error`, `isDirty` e `isTouched` junto. Sem isso, o usuário troca a Gama e o campo Família pode continuar marcado como inválido ou "tocado" do estado anterior.

### Padrão

```tsx
const { control, handleSubmit, resetField } = useForm({ ... })

<Controller
  control={control}
  name="gamaId"
  render={({ field, fieldState }) => (
    <Combobox
      field={{
        ...field,
        onChange: (v: string) => {
          field.onChange(v)
          resetField('familyId')
          resetField('modelId')
        },
      }}
      fieldState={fieldState}
    />
  )}
/>
```

### Regra de cascata

Ao mudar o campo pai, resete **todos** os descendentes:

- `gamaId` muda → reseta `familyId` e `modelId`
- `familyId` muda → reseta `modelId`

---

## `defaultValues` vs `values` vs `reset`

### `defaultValues` — lido uma única vez

Lido apenas na montagem do componente. Se os dados chegam depois (async), o form já foi inicializado com `undefined`.

```tsx
// vehicle é undefined na primeira renderização — form fica vazio
const { data: vehicle } = useQuery(...)

const form = useForm({
  defaultValues: vehicleToForm(vehicle), // lido antes dos dados chegarem
})
```

**Use quando:** os dados já estão disponíveis antes de renderizar o form. Se não estiverem, guarde no pai:

```tsx
// no componente pai — não renderiza o form enquanto não tiver dados
if (!vehicle) return <Skeleton />

return <VehicleForm vehicle={vehicle} />

// no VehicleForm — vehicle garantido, defaultValues funciona
const form = useForm({
  defaultValues: vehicleToForm(vehicle),
})
```

### `values` — reativo, sincroniza com fonte externa

Atualiza o form automaticamente sempre que a fonte de dados muda. Correto para forms controlados por estado externo como URL (nuqs), store, etc.

```tsx
const { filters } = useVehicleFilters() // lê da URL via nuqs

const form = useForm({
  values: filterState, // form sincroniza automaticamente quando URL muda
})
```

Com `values`, o back button do browser atualiza a URL → nuqs atualiza `filters` → form reflete o estado correto, sem `useEffect`.

**Use quando:** o form precisa permanecer em sincronia com uma fonte externa que pode mudar enquanto o componente está montado — filtros com URL, estado global, etc.

### `reset` — intenção explícita

Reservado para ações do usuário, não como workaround para sincronização:

```tsx
// após submit bem-sucedido
mutation.mutate(data, {
  onSuccess: () => form.reset(),
})

// ao clicar "Limpar filtros" — reseta imediatamente antes da URL atualizar
function handleClear() {
  reset(EMPTY_FILTERS)
  clearFilters() // atualiza a URL
}
```

### Resumo

| Situação | Abordagem |
|---|---|
| Dados disponíveis na montagem | `defaultValues` |
| Dados assíncronos (API, query) | Guard no pai + `defaultValues` |
| Form controlado por URL / estado externo | `values` |
| Limpar após submit ou ação explícita | `reset` |

---

## Quando usar `zodResolver`

Nem todo form precisa de schema Zod. O critério é objetivo:

**Use `zodResolver` quando houver:**
- Regras de validação de negócio (tamanho mínimo, formato, obrigatoriedade)
- Transformação de tipo entre o shape do form e o shape da API (ex: `Date` ↔ string ISO)

**Não use quando:**
- O form é um filtro com campos opcionais sem regras — qualquer combinação de valores é válida
- O shape do form é idêntico ao shape da API, sem conversão necessária

```tsx
// VehicleHistoryFilterCard — tem transformação Date ↔ string, usa zodResolver
useForm({
  resolver: zodResolver(vehicleHistoryFilterSchema),
  values: filtersToForm(filters),
})

// VehicleFilterCard — campos são strings simples, sem validação, sem transformação
useForm({
  values: filterState, // sem resolver
})
```

A ausência de `zodResolver` em filtros simples não é inconsistência — é uma escolha consciente. O type safety vem do TypeScript diretamente via o tipo inferido do `useForm`.

---

## Componentes controlados com `Controller`

O componente `Input` customizado espera `ControllerRenderProps` (inclui `value`) — use sempre `Controller`, não `register`.

```tsx
// correto
<Controller
  control={form.control}
  name="chassi"
  render={({ field, fieldState }) => (
    <Input id="chassi" label="Chassi" field={field} fieldState={fieldState} />
  )}
/>

// incorreto — register não retorna value, incompatível com o tipo do Input
<Input {...form.register('chassi')} />
```

---

## Campos numéricos opcionais

Inputs `type="number"` precisam de conversão manual no `onChange` para evitar que o valor fique como string no form:

```tsx
<Controller
  control={form.control}
  name="van"
  render={({ field, fieldState }) => (
    <Input
      type="number"
      field={{
        ...field,
        value: field.value ?? '',
        onChange: e => field.onChange(e.target.value ? Number(e.target.value) : null),
      }}
      fieldState={fieldState}
    />
  )}
/>
```

O `value ?? ''` evita que o input fique uncontrolled quando o valor é `null`.

---

## Select com valor numérico e `z.coerce`

### O problema

Elementos `<select>` do HTML sempre entregam strings, mesmo quando as opções representam números. Se o schema define o campo como `z.number()`, o Zod rejeita o valor com `"Invalid input: expected number, received string"`.

```ts
// ❌ quebra — Select entrega '3', Zod espera number
userId: z.number().min(1, 'Selecione um autor'),

// ✅ correto — z.coerce converte '3' → 3 antes de validar
userId: z.coerce.number().min(1, 'Selecione um autor'),
```

### Como `z.coerce` funciona

`z.coerce` não é um tipo especial — ele envolve o valor de entrada com o construtor JavaScript nativo antes de passar para a validação Zod:

| Schema | Transformação aplicada |
|---|---|
| `z.coerce.number()` | `Number(value)` |
| `z.coerce.string()` | `String(value)` |
| `z.coerce.boolean()` | `Boolean(value)` |
| `z.coerce.date()` | `new Date(value)` |

Ou seja, `z.coerce.number().min(1)` equivale a:

```ts
z.preprocess(val => Number(val), z.number().min(1))
```

A diferença é que `z.coerce` é declarativo e fica no schema. `z.preprocess` é para quando a lógica de conversão é mais complexa do que o construtor nativo.

### Comportamentos que surpreendem

**`z.coerce.number()`**

```ts
Number('')        // → 0  (não falha — string vazia vira zero)
Number(null)      // → 0
Number(undefined) // → NaN → falha na validação
Number('abc')     // → NaN → falha na validação
```

Campo obrigatório com string vazia passa na coerção mas pode falhar com `.min(1)`. Use `.min(1)` para garantir que `0` seja rejeitado quando o campo é obrigatório.

**`z.coerce.boolean()`**

```ts
Boolean('false') // → true  ⚠ string não-vazia é sempre truthy
Boolean(0)       // → false
Boolean('')      // → false
```

Nunca use `z.coerce.boolean()` para checkboxes que persistem na URL como `'true'`/`'false'` — o resultado será sempre `true`. Use `z.preprocess` com comparação explícita:

```ts
z.preprocess(val => val === 'true' || val === true, z.boolean())
```

**`z.coerce.date()`**

```ts
new Date('2024-01-15') // → Date válido
new Date(1705276800000) // → Date válido (timestamp)
new Date('invalid')    // → Invalid Date → falha na validação
```

Útil para campos `<input type="date">` que entregam strings ISO, evitando a conversão manual no `onChange`.

### Quando usar cada abordagem

| Situação | Solução |
|---|---|
| Select/Combobox com `value` numérico | `z.coerce.number()` no schema |
| `<input type="number">` que pode ser nulo | Converter no `onChange` (ver seção anterior) |
| `<input type="date">` → campo `Date` | `z.coerce.date()` no schema |
| String `'true'`/`'false'` da URL → boolean | `z.preprocess(v => v === 'true', z.boolean())` |
| Lógica de conversão customizada | `z.preprocess()` |
