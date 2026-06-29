# Nullish Coalescing (`??`) vs OR lógico (`||`)

O operador `??` retorna o lado direito apenas quando o lado esquerdo é `null` ou `undefined`. O `||` retorna o lado direito para qualquer valor **falsy** — o que inclui `0`, `""`, `false`, `NaN`.

---

## O problema com `||`

```ts
const pageSize = userPreference || 10
```

Se `userPreference` for `0`, o resultado será `10` — o zero é tratado como "ausente", o que é um bug silencioso. O `||` não distingue "não foi informado" de "foi informado como zero".

---

## A solução com `??`

```ts
const pageSize = userPreference ?? 10
```

Agora `0` é respeitado. O fallback `10` só entra quando `userPreference` é `null` ou `undefined`.

---

## Comparativo

| Valor de `a` | `a \|\| 'default'` | `a ?? 'default'` |
| ------------ | ------------------ | ---------------- |
| `null`       | `'default'`        | `'default'`      |
| `undefined`  | `'default'`        | `'default'`      |
| `0`          | `'default'`        | `0`              |
| `""`         | `'default'`        | `""`             |
| `false`      | `'default'`        | `false`          |
| `"valor"`    | `"valor"`          | `"valor"`        |

---

## Quando usar cada um

**`??`** — quando o fallback deve entrar só na ausência real do valor (`null`/`undefined`):

```ts
// ✅ placeholder só aparece quando value não existe
<Input value={value ?? ''} />

// ✅ mensagem padrão só quando não há mensagem definida
{notFoundMessage ?? 'Itens não encontrados.'}

// ✅ zero é um pageSize válido
const size = filters.pageSize ?? 20
```

**`||`** — quando qualquer valor falsy deve acionar o fallback (casos mais raros):

```ts
// ✅ string vazia também é inválida aqui — queremos o fallback
const label = name || 'Sem nome'
```

---

## Com atribuição: `??=`

O `??=` atribui só se o valor atual for `null` ou `undefined`:

```ts
// Equivalente a: if (cache == null) cache = fetchData()
cache ??= fetchData()
```

Veja uso real em [src/shared/libs/axios.ts](../src/shared/libs/axios.ts), onde `refreshPromise ??=` garante que só uma requisição de refresh seja criada.
