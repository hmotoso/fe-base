# Análise: Página EstruturaSite — Padrões e Proposta para o Projeto Base

## 1. Mapa de Dependências

```
EstruturaSitePage
├── useVisibleTabs (hook local)
│   └── usePermission('sites' | 'yards' | 'areas' | 'locations')
│       └── useAuth → permissions.features[feature]
├── Tabs / TabsList / TabsTrigger / TabsContent
│   └── @/shared/components/ui/tabs (shadcn estendido)
│       ├── radix-ui/Tabs
│       └── motion/react (animação do underline)
│
├── SiteTabContent
│   ├── useSites, useSite, useCreateSite, useUpdateSite, useExportSites
│   ├── usePermission('sites').create
│   ├── useAuth().user.admin
│   ├── TableToolbar (status + export)
│   ├── SiteForm
│   └── SitesTable
│
├── YardTabContent
│   ├── useYards, useYard, useCreateYard, useUpdateYard, useExportYards
│   ├── usePermission('yards').create
│   ├── useAuth().user.admin
│   ├── TableToolbar (status + system + export)
│   ├── YardForm
│   └── YardsTable
│
├── AreaTabContent  [mesmo padrão de Yard]
│   └── ...
│
├── LocationTabContent  [mesmo padrão de Yard]
│   └── ...
│
└── LocationWithRelationsTabContent  [padrão diferente — consulta com cascade]
    ├── LocationWithRelationsFilter
    │   ├── useSites, useYards, useAreas (pageSize 9999, cascade)
    │   ├── CustomCombobox (site → yard → area, dependentes)
    │   └── react-hook-form (Controller)
    └── LocationWithRelationsTable
        └── UseLocationsWithRelations (hook com filtros)
```

---

## 2. Padrões Identificados

### 2.1 Tabs Controladas por Permissão

A página define uma interface `TabDefinition` e um array estático `ALL_TABS`. Um hook local `useVisibleTabs` filtra as tabs com base em um mapa de permissões.

```tsx
interface TabDefinition {
  value: string
  labelKey: string       // chave i18n
  featureKey: FeatureKey // mapa de permissão
  content: React.ReactNode
}
```

**Problema atual:** O `permMap` dentro de `useVisibleTabs` hardcoda `true` para todas as features que não precisam de verificação individual, apenas para satisfazer o tipo `Record<FeatureKey, boolean>`. Isso é frágil — novos `FeatureKey` adicionados ao tipo quebram a compilação ou exigem manutenção manual.

### 2.2 CRUD Tab Content — Padrão Repetido 4x

Todos os quatro tab contents (Site, Yard, Area, Location) seguem estrutura **idêntica**:

| Responsabilidade | Implementação |
|---|---|
| Estado de paginação | `page`, `pageSize` (useState) |
| Estado de edição | `editingId` (null = modo criação) |
| Filtros | `activeFilter` (StatusFilterValue), `systemFilter` (SystemFilterValue) |
| Lista | `useXxxs({ pageNumber, pageSize, active, isSystem })` |
| Item único (edição) | `useXxx(id, { enabled: !!id })` |
| Mutações | `useCreateXxx`, `useUpdateXxx`, `useExportXxx` |
| Permissão de criação | `usePermission(feature).create` |
| Admin flag | `useAuth().user.admin` |
| Layout | Card com form + TableToolbar + XxxTable |
| Download de export | Blob → URL object → anchor click → revoke |

### 2.3 Download de Blob — Repetido 4x

```tsx
const url = window.URL.createObjectURL(blob)
const link = document.createElement('a')
link.href = url
link.setAttribute('download', fileName)
document.body.appendChild(link)
link.click()
link.remove()
window.URL.revokeObjectURL(url)
```

### 2.4 Tratamento de Erro em Mutations — Repetido ~12x

```tsx
onError: (error: any) => {
  let messageKey = 'errorCreated'
  if (error instanceof ApiError) {
    messageKey = getErrorMessageKey(error.getErrorCode())
  }
  toast.error(t(messageKey))
}
```

### 2.5 Tabs Animadas (shadcn estendido)

O componente `Tabs` em `shared/components/ui/tabs.tsx` adiciona ao shadcn padrão:
- Prop `animated` no `TabsList`
- Underline animado via `framer-motion` + `MutationObserver` para rastrear a tab ativa
- Context `TabsListContext` para o `TabsTrigger` adaptar seu estilo

### 2.6 Filtro Cascade (LocationWithRelationsFilter)

Padrão de dropdowns dependentes: Site → Yard → Area. Cada nível só habilita quando o anterior está selecionado, e a mudança em qualquer nível reseta os subsequentes. Usa `react-hook-form` + `CustomCombobox`.

---

## 3. Problemas Identificados

### 3.1 `useVisibleTabs` com permMap frágil

```tsx
// Atual: hardcoda ~20 features como true
const permMap: Record<FeatureKey, boolean> = {
  companies: true,
  'estrutura-site': true,
  sites: sitePerm.read,
  // ...todos os outros FeatureKeys com true...
}
```

Qualquer novo `FeatureKey` no tipo quebra este código. A lógica real só precisa de 4 features.

### 3.2 Strings hardcoded no filtro de consulta

`LocationWithRelationsFilter` tem strings em português direto no JSX ("Consulta geral", "Limpar", "Pesquisar", "Site", "Pátio", "Área", "Vaga"). Não usa i18n.

### 3.3 `TableToolbar` com prop `isAdmin` como guarda de filtros

Semanticamente ruim: a lógica é "mostrar filtros", não "é admin". Se um não-admin precisar ver filtros futuramente, o nome da prop esconde a intenção real.

### 3.4 Código comentado em produção

Todos os tab contents têm blocos `{/* <XxxTableOld ... /> */}` comentados, indicando refatoração incompleta.

---

## 4. Proposta de Extração para o Projeto Base

### 4.1 Utilitário `downloadBlob`

**Local:** `src/shared/utils/download-blob.ts`

```ts
export function downloadBlob(blob: Blob, fileName: string): void {
  const url = window.URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.setAttribute('download', fileName)
  document.body.appendChild(link)
  link.click()
  link.remove()
  window.URL.revokeObjectURL(url)
}
```

**Impacto:** elimina 4 duplicações idênticas, facilita teste unitário.

### 4.2 Hook `useMutationToast`

**Local:** `src/shared/hooks/use-mutation-toast.ts`

```ts
export function useMutationToast(t: TFunction) {
  return {
    onSuccess: (messageKey: string) => () => toast.success(t(messageKey)),
    onError: (fallbackKey: string) => (error: unknown) => {
      const key =
        error instanceof ApiError
          ? getErrorMessageKey(error.getErrorCode())
          : fallbackKey
      toast.error(t(key))
    },
  }
}
```

**Impacto:** elimina ~12 blocos `onError` idênticos.

### 4.3 Hook `useCrudTab`

**Local:** `src/shared/hooks/use-crud-tab.ts`

```ts
interface UseCrudTabOptions {
  defaultPageSize?: number
}

export function useCrudTab({ defaultPageSize = 10 }: UseCrudTabOptions = {}) {
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(defaultPageSize)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [activeFilter, setActiveFilter] = useState<StatusFilterValue>('all')
  const [systemFilter, setSystemFilter] = useState<SystemFilterValue>('all')

  return {
    page, setPage,
    pageSize, setPageSize,
    editingId, setEditingId,
    activeFilter, setActiveFilter,
    systemFilter, setSystemFilter,
    active: statusFilterToBoolean(activeFilter),
    isSystem: systemFilter === 'all' ? undefined : systemFilter === 'system',
    resetPagination: () => setPage(1),
    paginationHandlers: (totalPages: number) => ({
      onPrevPage: () => setPage(p => Math.max(p - 1, 1)),
      onNextPage: () => setPage(p => Math.min(p + 1, totalPages)),
      onPageSizeChange: (v: string) => { setPageSize(Number(v)); setPage(1) },
    }),
  }
}
```

**Impacto:** consolida ~30 linhas de estado repetido em cada tab content.

### 4.4 Hook `usePermissionedTabs`

**Local:** `src/shared/hooks/use-permissioned-tabs.ts`

```ts
interface TabDef<K extends FeatureKey> {
  value: string
  labelKey: string
  featureKey: K
  content: React.ReactNode
  permissionCheck?: (perm: FeaturePermissions) => boolean
}

export function usePermissionedTabs<K extends FeatureKey>(tabs: TabDef<K>[]) {
  const { permissions } = useAuth()

  return tabs.filter(tab => {
    const perm = permissions?.features[tab.featureKey]
    if (!perm) return false
    return tab.permissionCheck ? tab.permissionCheck(perm) : perm.read
  })
}
```

**Impacto:** elimina o `permMap` frágil, funciona com qualquer conjunto de tabs, não requer atualização manual quando novos `FeatureKey` são adicionados.

**Uso:**
```tsx
const visibleTabs = usePermissionedTabs([
  { value: 'site', labelKey: 'tabSite', featureKey: 'sites', content: <SiteTabContent /> },
  { value: 'yard', labelKey: 'tabYard', featureKey: 'yards', content: <YardTabContent /> },
])
```

### 4.5 Tabs Animadas — Já está no shared, promover como padrão

O componente `Tabs` em `src/shared/components/ui/tabs.tsx` já implementa a animação de underline. Documentar o uso da prop `animated` no CLAUDE.md ou em `docs/tabs-pattern.md` para ser o padrão adotado em novas páginas com tabs.

### 4.6 Padrão de Filtro Cascade

Não extrair em componente genérico agora (alto risco de over-engineering). Em vez disso, documentar o padrão:

- Cada nível de dropdown usa `watch` do react-hook-form para habilitar o próximo
- Mudança em um nível reseta os subsequentes via `reset()`
- Os hooks de dados são chamados com `pageSize: 9999` e filtro do nível acima

Este padrão pode ser extraído para um `useCascadeFilter` hook quando surgir um segundo caso de uso.

---

## 5. Resumo de Prioridades

| # | Extração | Esforço | Impacto |
|---|---|---|---|
| 1 | `downloadBlob` utility | Baixo | 4 duplicações eliminadas |
| 2 | `usePermissionedTabs` hook | Baixo | Corrige fragilidade do permMap |
| 3 | `useMutationToast` hook | Médio | ~12 blocos repetidos eliminados |
| 4 | `useCrudTab` hook | Médio | Consolida estado de 4 componentes |
| 5 | Documentar padrão de Tabs animadas | Baixo | Garante adoção consistente |
| 6 | Corrigir i18n no LocationWithRelationsFilter | Baixo | Consistência de internacionalização |
| 7 | Renomear `isAdmin` → `showFilters` no TableToolbar | Baixo | Semântica mais clara |

### O que NÃO extrair ainda
- `CrudTabLayout` como componente — cada tab tem variações sutis no form e na tabela que tornam uma abstração genérica prematura
- `useCascadeFilter` — só existe um caso de uso; aguardar segundo caso
- Refatorar `TableToolbar` em peças menores — a API atual é boa o suficiente

---

## 6. Estrutura de Arquivos Sugerida no Projeto Base

```
src/shared/
├── hooks/
│   ├── use-permission.ts          ✅ já existe
│   ├── use-permissioned-tabs.ts   🆕 a criar
│   ├── use-crud-tab.ts            🆕 a criar
│   └── use-mutation-toast.ts      🆕 a criar
├── utils/
│   └── download-blob.ts           🆕 a criar
└── components/
    ├── table-toolbar.tsx           ✅ já existe (renomear prop isAdmin)
    ├── status-filter-select.tsx    ✅ já existe
    └── ui/
        └── tabs.tsx                ✅ já existe com animated
```
