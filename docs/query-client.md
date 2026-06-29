# QueryClient

## Visão geral

O `QueryClient` é o núcleo do TanStack Query — ele gerencia o cache de dados, as políticas de retry, e os handlers globais de erro para todas as queries e mutations da aplicação.

A configuração fica em `src/shared/providers/query-client/config.ts` e é injetada no provider em `src/shared/providers/query-client/index.tsx`.

---

## MutationCache — handler global de erro

```ts
mutationCache: new MutationCache({
  onError: (error) => {
    const key = getErrorI18nKey(error)
    toast.error(i18n.t(key, { ns: 'errors' }))
  },
})
```

**Por que `MutationCache.onError` em vez de `onError` nos hooks:**

O TanStack Query v5 deprecated as callbacks `onSuccess`/`onError` dentro do `useMutation` porque disparam múltiplas vezes em React StrictMode e acoplam side-effects ao hook. O `MutationCache.onError` é o substituto recomendado: executa uma vez, fora do ciclo de vida React, e cobre automaticamente **todas as mutations** da aplicação.

**O que acontece quando uma mutation falha:**

1. Axios lança o erro (AxiosError com body `{ errors: [{ code: "AUTH.UNAUTHORIZED" }] }`)
2. O React Query armazena o erro no estado da mutation
3. `MutationCache.onError` dispara automaticamente
4. `getErrorI18nKey(error)` extrai o código do body e converte em chave i18n
5. `i18n.t(key, { ns: 'errors' })` traduz para o idioma atual
6. `toast.error(mensagem)` exibe o feedback ao usuário

**Comportamento com `onError` nos hooks:**

O `MutationCache.onError` **sempre dispara**, independente de o hook ter ou não `onError` próprio. Se o hook também exibir um toast no `onError`, o usuário verá **2 toasts**. Por isso, hooks não devem ter `onError` para erros de API — o global já cobre.

---

## Queries — `defaultOptions`

### `staleTime: 60 * 1000`

Define por quanto tempo os dados são considerados "frescos". Durante esse período, componentes que montam e compartilham o mesmo `queryKey` reutilizam o cache em vez de disparar uma nova requisição.

Valor padrão: **1 minuto**.

Sobrescreva por query quando necessário:

```ts
useQuery({
  queryKey: userKeys.detail(id),
  queryFn: () => getUser(id),
  staleTime: Infinity, // dados que raramente mudam (ex: dados do usuário logado)
})
```

### `retry`

```ts
retry: (failureCount, error) => {
  if (axios.isAxiosError(error)) {
    const status = error.response?.status
    if (status && status >= 400 && status < 500 && status !== 429) return false
  }
  return failureCount < 2
}
```

Lógica de retry por tipo de erro:

| Situação | Comportamento |
|---|---|
| Erro 4xx (400, 403, 404, 422...) | Sem retry — a resposta não vai mudar |
| Erro 429 (Too Many Requests) | Retenta até 2 vezes |
| Erro 5xx ou falha de rede | Retenta até 2 vezes |

### `refetchOnWindowFocus: true`

Revalida os dados quando o usuário retorna à aba. Mantém o cache sincronizado sem intervenção manual.

Desative em páginas com formulários complexos ou dashboards pesados para evitar refetches inesperados:

```ts
useQuery({
  queryKey: reportKeys.heavy(),
  queryFn: getHeavyReport,
  refetchOnWindowFocus: false,
})
```

---

## Mutations — `defaultOptions`

### `retry: false`

Mutations nunca são retentadas automaticamente. Um `POST` ou `PATCH` retentado pode criar registros duplicados ou aplicar mudanças indesejadas. Se a mutation falhar, o usuário deve decidir se tenta novamente.

---

## Sobrescrevendo comportamentos por hook

Todas as opções acima são defaults — qualquer `useQuery` ou `useMutation` pode sobrescrevê-las:

```ts
// Dados que nunca ficam stale
useQuery({ staleTime: Infinity, ... })

// Query que não deve refazer ao voltar para a aba
useQuery({ refetchOnWindowFocus: false, ... })
```

Para comportamento extra além do toast (ex: marcar campo com erro), passe `onError` direto no `mutate()` — o toast global já disparou, não chamar `toast.error` novamente:

```ts
const { mutate } = useCreatePost()

mutate(data, {
  onError: (error) => {
    // toast já disparou via MutationCache — não chamar toast.error aqui
    if (axios.isAxiosError(error) && error.response?.status === 409) {
      setError('title', { message: 'Já existe um post com esse título' })
    }
  },
})
```
