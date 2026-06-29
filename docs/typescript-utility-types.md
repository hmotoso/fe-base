# Utility Types do TypeScript

Tipos utilitários que extraem informação de outros tipos, evitando duplicação e mantendo consistência automática quando o tipo de origem muda.

---

## `Parameters<T>`

Extrai os parâmetros de uma função como uma tupla.

```ts
function greet(name: string, age: number) {}

type Args = Parameters<typeof greet>
// [name: string, age: number]

type FirstArg = Parameters<typeof greet>[0]
// string
```

### Caso de uso: tipar o argumento de uma função que você não controla

```ts
const [filters, setFilters] = useQueryStates(vehicleHistoryFilterParsers)

// Extrai o tipo do primeiro argumento de setFilters
type SetFiltersArg = Parameters<typeof setFilters>[0]
```

`setFilters` é uma função gerada pelo nuqs. Usar `Parameters` evita redefinir manualmente o shape que ela aceita.

> **Atenção:** `setFilters` do nuqs aceita tanto um objeto quanto uma função updater `(old) => newValues`. Por isso `Parameters<typeof setFilters>[0]` é uma union que inclui um tipo função — fazer spread (`{ ...next }`) sobre ela causa o erro ESLint `no-misused-spread`.
>
> Prefira `Partial<typeof filters>` quando o argumento for sempre um objeto:
>
> ```ts
> // ❌ next pode ser função — ESLint reclama do spread
> function applyFilters(next: Parameters<typeof setFilters>[0]) {
>   void setFilters({ ...next, pageNumber: 1 })
> }
>
> // ✅ next é sempre objeto — spread seguro
> function applyFilters(next: Partial<typeof filters>) {
>   void setFilters({ ...next, pageNumber: 1 })
> }
> ```

---

## `ReturnType<T>`

Extrai o tipo de retorno de uma função.

```ts
function getUser() {
  return { id: 1, name: 'Ana' }
}

type User = ReturnType<typeof getUser>
// { id: number; name: string }
```

### Caso de uso: reutilizar o tipo de retorno de um hook

```ts
type FiltersState = ReturnType<typeof useVehicleHistoryFilters>['filters']
```

---

## `Pick<T, K>`

Cria um tipo com apenas as chaves selecionadas de outro tipo.

```ts
type User = { id: number; name: string; email: string; role: string }

type UserPreview = Pick<User, 'id' | 'name'>
// { id: number; name: string }
```

### Caso de uso: adapters que só precisam de parte do tipo

```ts
// O adapter só precisa de eventType, from e to — não de pageNumber/pageSize
function filtersToForm(filters: Pick<VehicleHistoryFilters, 'eventType' | 'from' | 'to'>) { ... }
```

---

## `Partial<T>`

Torna todas as propriedades opcionais.

```ts
type User = { id: number; name: string }

type PartialUser = Partial<User>
// { id?: number; name?: string }
```

### Caso de uso: updates parciais

```ts
function updateFilters(next: Partial<VehicleHistoryFilters>) {
  void setFilters({ ...next, pageNumber: 1 })
}
```

---

## `Omit<T, K>`

Cria um tipo excluindo as chaves especificadas.

```ts
type User = { id: number; name: string; password: string }

type PublicUser = Omit<User, 'password'>
// { id: number; name: string }
```

### Caso de uso: expor tipos sem campos internos

```ts
// Remove pageNumber e pageSize da interface pública do adapter
type FilterFormInput = Omit<VehicleHistoryFilters, 'pageNumber' | 'pageSize'>
```

---

## Comparativo

| Utility            | O que faz                        | Quando usar                        |
| ------------------ | -------------------------------- | ---------------------------------- |
| `Parameters<T>[N]` | Extrai parâmetro N de uma função | Tipar wrappers de funções externas |
| `ReturnType<T>`    | Extrai o retorno de uma função   | Reutilizar tipos de hooks/funções  |
| `Pick<T, K>`       | Seleciona chaves de um tipo      | Subsets explícitos                 |
| `Omit<T, K>`       | Remove chaves de um tipo         | Esconder campos internos           |
| `Partial<T>`       | Torna tudo opcional              | Updates e defaults                 |
