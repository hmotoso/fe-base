# Imutabilidade em `reduce` e acumuladores

Em callbacks de `reduce`, evitamos mutar o acumulador (`acc`) diretamente. Em vez disso, retornamos um novo objeto a cada iteração.

---

## O problema com mutação

```ts
// ❌ muta o parâmetro acc — viola a regra no-param-reassign
.reduce<Record<string, string>>(
  (acc, [key, value]) => {
    acc[key] = String(value)
    return acc
  },
  {},
)
```

Mutar `acc` é problemático porque:

- O ESLint bloqueia via `no-param-reassign` — parâmetros de funções são considerados contratos externos, e modificá-los produz efeitos colaterais difíceis de rastrear.
- Quebra o modelo funcional do `reduce`: o acumulador deveria ser imutável entre iterações.
- Em ambientes com sharing de referência (memoização, React state), mutações silenciosas causam bugs difíceis de reproduzir.

---

## A solução: retornar um novo objeto

```ts
// ✅ retorna novo objeto a cada iteração
.reduce<Record<string, string>>(
  (acc, [key, value]) => ({ ...acc, [key]: String(value) }),
  {},
)
```

O spread `{ ...acc, [key]: value }` cria um novo objeto com as entradas anteriores mais a nova — sem tocar no `acc` original.

---

## Caso de uso no projeto

Em [src/shared/utils/query-params.ts](../src/shared/utils/query-params.ts), filtramos e convertemos as entradas de um DTO para montar uma query string:

```ts
export function buildQueryParams(dto: Record<string, unknown>) {
  const params = Object.entries(dto)
    .filter(
      ([, value]) => value !== undefined && value !== null && value !== '',
    )
    .reduce<Record<string, string>>(
      (acc, [key, value]) => ({ ...acc, [key]: String(value) }),
      {},
    )

  return new URLSearchParams(params).toString()
}
```

---

## Custo de performance

Criar um novo objeto a cada iteração tem custo O(n²) no pior caso (cada spread copia todas as entradas anteriores). Para arrays pequenos — como parâmetros de query — isso é irrelevante. Para coleções grandes, prefira uma abordagem que constrói o objeto fora do reduce:

```ts
const result: Record<string, string> = {}
for (const [key, value] of entries) {
  result[key] = String(value)
}
```

Nesse caso o objeto é local à função — não é um parâmetro recebido — então a mutação é aceitável e o ESLint não reclama.
