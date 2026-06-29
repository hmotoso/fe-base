# Tratamento de Erros de API

## Arquivos envolvidos

| Arquivo | O que faz |
|---|---|
| `src/shared/libs/api-error.ts` | Shape do body da API e classe `ApiError` |
| `src/shared/utils/error-mapper.ts` | Mapa código → chave i18n e função `getErrorI18nKey` |
| `src/shared/providers/query-client/config.ts` | `MutationCache.onError` — exibe o toast automaticamente |
| `src/locales/{lng}/errors.json` | Traduções exclusivas de erros de API |

---

## Fluxo completo

```
Requisição falha (ex: POST /posts → 422)
  │
  ▼
Axios lança AxiosError
  • body: { errors: [{ code: "POST.DUPLICATE", field: "title" }] }
  │
  ▼
React Query armazena o erro
  │
  ▼
MutationCache.onError (query-client/config.ts)
  • getErrorI18nKey(error)  →  "errorPostDuplicate"
  • i18n.t("errorPostDuplicate", { ns: "errors" })  →  "Já existe um post com esse título"
  • toast.error(mensagem)
```

---

## 1. ApiError — `src/shared/libs/api-error.ts`

Define a shape que o backend envia e uma classe opcional para encapsular o erro quando há um interceptor.

### `ApiErrorBody`

```ts
interface ApiErrorBody {
  errors?: Array<{
    code: string          // código enviado pelo backend: "AUTH.UNAUTHORIZED"
    field: string | null  // campo com problema: "email", ou null
    message?: string      // mensagem legível (opcional)
  }>
  error?: string
  message?: string
  title?: string
}
```

### `ApiError`

```ts
class ApiError extends Error {
  readonly statusCode: number  // HTTP status: 400, 422, 500...
  readonly body: ApiErrorBody  // body completo da resposta

  getErrorCode(): string | null  // → body.errors[0].code
  getErrorField(): string | null // → body.errors[0].field
}
```

Estende `Error` nativo — funciona com `instanceof`, `catch`, e o sistema de erros do React Query. Use quando houver um interceptor Axios que converta `AxiosError` em `ApiError`.

---

## 2. Error mapper — `src/shared/utils/error-mapper.ts`

### `ERROR_CODE_MAP`

Mapa estático que converte o código enviado pelo backend para a chave de tradução no i18n:

```ts
const ERROR_CODE_MAP: Record<string, string> = {
  // Auth
  'AUTH.UNAUTHORIZED':   'errorAuthUnauthorized',
  'AUTH.INVALID_TOKEN':  'errorAuthInvalidToken',
  'AUTH.ACCESS_DENIED':  'errorAuthAccessDenied',
  'AUTH.USER_NOT_FOUND': 'errorAuthUserNotFound',

  // Validation
  'VALIDATION.REQUIRED':      'errorValidationRequired',
  'VALIDATION.INVALID_EMAIL': 'errorValidationInvalidEmail',

  // Server
  'SERVER.INTERNAL_ERROR':       'errorServerInternalError',
  'SERVER.NOT_FOUND':            'errorServerNotFound',
  'SERVER.INVALID_REQUEST':      'errorServerInvalidRequest',
  'SERVER.UNPROCESSABLE_ENTITY': 'errorServerUnprocessableEntity',
}
```

### `getErrorI18nKey`

```ts
export function getErrorI18nKey(error: unknown): string {
  if (error instanceof ApiError) {
    const code = error.getErrorCode()
    if (code) return ERROR_CODE_MAP[code] ?? 'errorDefault'
    return 'errorDefault'
  }

  if (axios.isAxiosError(error)) {
    const data = error.response?.data as ApiErrorBody | undefined
    const code = data?.errors?.[0]?.code
    if (code) return ERROR_CODE_MAP[code] ?? 'errorDefault'
    return 'errorDefault'
  }

  return 'errorDefault'
}
```

Comportamento:
- `ApiError` com código mapeado → chave correspondente
- `AxiosError` com código no body mapeado → chave correspondente
- Sem código ou código não mapeado → `'errorDefault'`
- Erro que não é nem `ApiError` nem `AxiosError` → `'errorDefault'`

O `'errorDefault'` garante que sempre haja uma mensagem genérica para o usuário, nunca uma tela silenciosa.

---

## 3. Namespace `errors` — `src/locales/{lng}/errors.json`

Namespace dedicado exclusivamente a mensagens de erro de API. Separado do `common` para deixar clara a responsabilidade de cada arquivo:

| Namespace | Conteúdo |
|---|---|
| `common` | Textos de UI — botões, labels, loading states |
| `errors` | Mensagens de erro vindas da API |
| `login`, `posts`... | Textos específicos de cada feature |

```json
// src/locales/pt/errors.json
{
  "errorDefault": "Ocorreu um erro inesperado",
  "errorAuthUnauthorized": "Não autorizado",
  "errorValidationRequired": "Este campo é obrigatório",
  "errorServerInternalError": "Erro interno do servidor"
}
```

---

## 4. MutationCache.onError — `src/shared/providers/query-client/config.ts`

```ts
mutationCache: new MutationCache({
  onError: (error) => {
    const key = getErrorI18nKey(error)
    toast.error(i18n.t(key, { ns: 'errors' }))
  },
})
```

Este handler executa automaticamente sempre que qualquer `useMutation` da aplicação falhar. Nenhum hook individual precisa de `onError` para exibir o toast — isso já está coberto globalmente.

**Por que `MutationCache` e não `onError` nos hooks:** o TanStack Query v5 deprecated callbacks `onSuccess`/`onError` dentro do `useMutation` porque disparam múltiplas vezes em React StrictMode. O `MutationCache.onError` é o substituto oficial — executa uma vez, fora do ciclo React, e cobre todas as mutations.

**Double toast:** o `MutationCache.onError` **sempre dispara**, mesmo que o hook tenha `onError` próprio. Se ambos exibirem toast, o usuário verá 2. Por isso, hooks não devem chamar `toast.error` no `onError`.

---

## Uso nos hooks

Hooks ficam limpos — sem `onError`, sem `useTranslation` para erros:

```ts
export function useCreatePost() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: createPost,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: postKeys.lists() })
    },
    // sem onError — MutationCache.onError cobre automaticamente
  })
}
```

---

## Comportamento específico por componente

Quando um componente precisa de comportamento extra além do toast (ex: marcar um campo com erro), passe `onError` direto no `mutate()`:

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

O `onError` do `mutate()` executa **além** do `MutationCache.onError`, não no lugar.

---

## Como adicionar um novo código de erro

**1.** O backend define o código (ex: `POST.DUPLICATE_TITLE`)

**2.** Adicione no mapa em `src/shared/utils/error-mapper.ts`:
```ts
'POST.DUPLICATE_TITLE': 'errorPostDuplicateTitle',
```

**3.** Adicione a tradução nos locales de erros:
```json
// src/locales/pt/errors.json
{ "errorPostDuplicateTitle": "Já existe um post com esse título" }

// src/locales/es/errors.json
{ "errorPostDuplicateTitle": "Ya existe un post con ese título" }
```

A partir daí, qualquer mutation que receber `POST.DUPLICATE_TITLE` do backend exibirá o toast traduzido automaticamente, sem tocar em nenhum hook.

---

## Erros em queries (`useQuery`)

Queries não usam o `MutationCache` — o erro fica no estado da query e o componente renderiza inline:

```tsx
import { useTranslation } from 'react-i18next'
import { getErrorI18nKey } from '@/shared/utils/error-mapper'

const { data, error, isError } = usePosts()
const { t } = useTranslation('errors')

if (isError) {
  return (
    <p className="text-destructive">
      {t(getErrorI18nKey(error) as never)}
    </p>
  )
}
```
