# Configurações do React Query

Referência das opções mais úteis do React Query e como são usadas neste projeto.

---

## Configuração global (`QueryClient`)

Definida em `src/shared/providers/query-client/config.ts`. Todas as queries e mutations herdam essas opções, podendo sobrescrever individualmente.

---

## `staleTime`

Define por quanto tempo o dado em cache é considerado fresco. Enquanto fresco, o React Query **não faz novo request** — mesmo se o componente remontar ou o usuário trocar de aba.

```ts
// global: 60 segundos
staleTime: 60 * 1000

// dados estáticos (catálogos): nunca refaz fetch
staleTime: Infinity
```

**Quando usar `Infinity`:** dados que raramente ou nunca mudam enquanto a aplicação está aberta — listas de marcas, gamas, famílias, modelos. No projeto, todos os hooks de catálogo (`useBrands`, `useGamas`, `useFamilies`, etc.) usam `staleTime: Infinity`.

**Quando reduzir:** dados que precisam estar sempre atualizados — saldo, notificações, status em tempo real. Nesses casos, pode ser `0` (sempre refaz) ou um valor curto.

---

## `retry`

Controla quantas vezes o React Query retenta uma query após falha.

```ts
// global: lógica customizada
retry: (failureCount, error) => {
  if (axios.isAxiosError(error)) {
    const status = error.response?.status
    // não retenta erros 4xx (exceto 429 — rate limit)
    if (status && status >= 400 && status < 500 && status !== 429) return false
  }
  return failureCount < 2 // retenta até 2x para falhas de rede e 5xx
},

// mutations: sem retry
retry: false
```

**Por que não retentar 4xx:** um erro 400, 401, 403 ou 404 é uma resposta definitiva do servidor — retentar não vai mudar o resultado. O 429 é exceção porque é temporário (rate limiting).

**Por que mutations não retentam:** uma mutation com side effect (POST, PUT, DELETE) retentada pode criar registros duplicados ou aplicar a mesma ação duas vezes.

---

## `refetchOnWindowFocus`

Quando `true`, o React Query refaz fetch das queries ativas quando o usuário volta para a aba do browser.

```ts
// global
refetchOnWindowFocus: true
```

Útil para manter dados atualizados sem polling. O usuário abre outra aba, faz uma alteração em outro sistema, volta — os dados já aparecem atualizados.

**Quando desativar:** em páginas com muitas queries simultâneas ou formulários longos, onde um refetch inesperado pode causar confusão. Desativa por query:

```ts
useQuery({
  queryKey: ...,
  queryFn: ...,
  refetchOnWindowFocus: false,
})
```

---

## `enabled`

Controla se a query deve executar. Útil para queries dependentes — que só fazem sentido quando outro dado está disponível.

### Regra de quando usar

| Tipo de hook                              | `enabled` necessário? | Motivo                                 |
| ----------------------------------------- | --------------------- | -------------------------------------- |
| Listagem (`usePosts`, `useVehicles`)      | ❌ Não                | Qualquer combinação de params é válida |
| Detalhe por ID (`usePost`, `useVehicle`)  | ✅ Sim                | `0` ou `NaN` geram request inválido    |
| Dependente de outro campo (`useFamilies`) | ✅ Sim                | Sem o campo, o request não faz sentido |
| Sem params (`useBrands`, `useGamas`)      | ❌ Não                | Sempre válido                          |

### Padrões usados no projeto

**ID obrigatório** — guard contra `0` e `NaN` (resultado de `Number(undefined)`):

```ts
export function usePost(id: number) {
  return useQuery({
    queryKey: postKeys.detail(id),
    queryFn: async () => await getPostById(id),
    enabled: !!id,
  })
}
```

**ID com override externo** — permite que o componente pai desative a query mesmo com id válido:

```ts
export function useVehicle(id: string, options?: { enabled?: boolean }) {
  return useQuery({
    queryKey: vehicleKeys.detail(id),
    queryFn: async () => await fetchVehicleById(id),
    enabled: options?.enabled ?? Boolean(id),
  })
}
```

**Param obrigatório em cascata** — dropdown que depende de outro dropdown:

```ts
export function useFamilies(gamaId: string) {
  return useQuery({
    queryKey: sharedKeys.vehicle.families(gamaId),
    queryFn: async () => await fetchFamilies(gamaId),
    enabled: !!gamaId,
    staleTime: Infinity,
  })
}
```

**Param opcional** — quando sem param carrega tudo, com param filtra:

```ts
export function useVehicleModels(gamaId?: string) {
  return useQuery({
    queryKey: sharedKeys.vehicle.vehicleModels(gamaId),
    queryFn: async () => await fetchVehicleModels(gamaId),
    // sem gamaId → carrega todos; com gamaId → só executa se não for string vazia
    enabled: gamaId === undefined || !!gamaId,
    staleTime: Infinity,
  })
}
```

---

## `invalidateQueries`

Marca queries como stale e força refetch na próxima vez que forem observadas. Usado após mutations para sincronizar o cache.

```ts
onSuccess: () => {
  // invalida todas as queries de listagem de veículos
  void queryClient.invalidateQueries({ queryKey: vehicleKeys.lists() })
}
```

A hierarquia do query key factory permite invalidações em diferentes níveis:

```ts
vehicleKeys.all // invalida tudo de vehicles
vehicleKeys.lists() // invalida só as listagens
vehicleKeys.list(p) // invalida uma listagem específica
vehicleKeys.detail(id) // invalida o detalhe de um veículo
```

O `void` antes do `invalidateQueries` é intencional — a Promise não precisa ser aguardada, e o `void` evita warnings do TypeScript sobre Promise não tratada.

---

## `gcTime` (antigo `cacheTime`)

Tempo que o dado permanece em memória após não ter mais nenhum componente observando. Após esse tempo, é removido do cache.

Não configurado explicitamente no projeto — usa o padrão de 5 minutos. Relevante apenas se houver necessidade de manter dados em cache entre navegações sem refetch.

---

## Resumo rápido

| Opção                  | Padrão global | Quando sobrescrever                   |
| ---------------------- | ------------- | ------------------------------------- |
| `staleTime`            | 60s           | `Infinity` para dados estáticos       |
| `retry`                | 2x (não 4xx)  | `false` para mutations                |
| `refetchOnWindowFocus` | `true`        | `false` em páginas pesadas            |
| `enabled`              | `true`        | Quando a query depende de outro valor |
