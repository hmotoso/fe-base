# Relatório de Análise — fe-base-structure

> Gerado em: 2026-06-17 | Última atualização: 2026-06-22

---

## Resumo Geral

Estrutura base para todos os projetos frontend da CreativityNet. A arquitetura está **sólida e madura**: separação de responsabilidades clara, stack moderna (React 19, Vite 8, TypeScript 5.9 strict), autenticação com httpOnly cookies + refresh automático, internacionalização PT/ES e documentação bilíngue completa.

Desde a última revisão (22/06), foram feitas correções de dependências e uma duplicação de lógica foi eliminada. O principal pendente ainda é **testes**.

---

## Stack

| Camada            | Tecnologia                     | Versão  |
| ----------------- | ------------------------------ | ------- |
| Framework         | React                          | 19      |
| Linguagem         | TypeScript                     | 5.9     |
| Build             | Vite                           | 8       |
| Roteamento        | React Router                   | 7       |
| Estado assíncrono | TanStack React Query           | 5       |
| Tabelas           | TanStack React Table           | 8       |
| Formulários       | React Hook Form                | 7       |
| Validação         | Zod                            | 4       |
| HTTP Client       | Axios                          | 1       |
| URL State         | nuqs                           | 2       |
| UI Primitivos     | radix-ui (unificado) + Base UI | —       |
| Estilização       | Tailwind CSS                   | 4       |
| Animações         | Motion                         | 12      |
| Mocks             | MSW                            | 2       |
| i18n              | i18next + react-i18next        | 26 / 17 |
| Notificações      | Sonner                         | 2       |
| Temas             | next-themes                    | 0.4     |

---

## O que está bom

### Arquitetura e Organização

- Separação clara entre `src/app/` (roteamento/layout), `src/features/` (domínios de negócio) e `src/shared/` (reutilizável)
- Padrão de feature module bem definido e consistente: `types → schemas → keys → service → hooks → components → pages`
- Componentes UI em duas camadas: primitivos em `shared/components/ui/` sem acoplamento a formulários; wrappers genéricos para React Hook Form em `shared/components/{input,select,textarea,combobox,...}/`
- Componentes de formulário tipados genericamente (`<TFieldValues, TName>`) — type safety completo com RHF
- Adapter pattern isolado em `adapters.ts` dentro de cada componente — sem transformações espalhadas pelo código

### Segurança e Autenticação

- Tokens nunca acessíveis via JavaScript — httpOnly cookies configurados no backend
- Refresh token com fila de requisições pendentes — sem race condition em chamadas simultâneas com 401
- Variáveis de ambiente validadas com Zod em `shared/libs/env.ts` — falha explícita na inicialização se ausente
- `.env` protegido no `.gitignore`; `.env.example` documenta o que é necessário

### Qualidade de Código

- `strict: true`, `noUnusedLocals`, `noUnusedParameters` — configuração TypeScript rigorosa
- Serviços (`*.service.ts`) são funções puras assíncronas sem dependências de hooks — testáveis de forma isolada
- Query key factories (`*.keys.ts`) — invalidação de cache previsível e sem hardcoded strings
- `buildQueryParams` sanitiza parâmetros de query (filtra `undefined`, `null`, `""`)
- `cn()` (clsx + tailwind-merge) para composição segura de classes Tailwind
- Husky + lint-staged garantem formatação e lint antes de cada commit
- `yarn lint` roda `eslint --fix` + `prettier --write` em conjunto

### DX e Desenvolvimento

- MSW 2 com handlers organizados por feature e dados de mock fixture — desenvolvimento sem backend real
- ReactQueryDevtools ativo apenas em `import.meta.env.DEV` — não vai para produção
- URL State via nuqs — filtros de listagem persistidos na URL, deep links funcionam
- i18n PT/ES com namespace por domínio (`common`, `errors`, `login`)
- Documentação bilíngue (PT-BR e EN) cobrindo: arquitetura, auth, roteamento, forms, queries, tabelas, erros

### Utilitários Compartilhados

- `downloadBlob(blob, fileName)` — encapsula a criação de link temporário para download de arquivos
- `buildQueryParams` — sanitiza e serializa parâmetros de query
- `StatusFilter` / `SystemFilter` + helpers de conversão (`statusToBoolean`, `systemToBoolean`) em `filters.ts`
- `toCodeOptions()` — converte itens de catálogo em opções para Select/Combobox

### Componentes UI Notáveis

- `ValueDiffBadge` — exibe diff de valor (anterior riscado em vermelho → novo em verde), útil em telas de histórico
- `TableActionButton` — botão de ação de tabela padronizado com variantes `default` e `destructive`
- `InputGroup` / `InputGroupAddon` — container para inputs com addons inline (usado pelo Combobox)

---

## O que falta / O que melhorar

### 1. Sem testes — crítico para uma base

**Problema:** Nenhum framework de teste configurado. Não há Vitest, nem arquivos `.test.ts` / `.spec.ts` no projeto.
**Impacto:** Uma estrutura base sem testes torna mais difícil validar regressões ao evoluir os padrões. Os adapters (`vehicleToForm`, `formToCreateDto`, `formToFilters`) são lógica pura — candidatos óbvios para testes unitários.

**Ação:**

```bash
npm install -D vitest @testing-library/react @testing-library/user-event @testing-library/jest-dom jsdom
```

Adicionar ao `vite.config.ts`:

```ts
test: {
  environment: 'jsdom',
  setupFiles: './src/test-setup.ts',
  globals: true,
}
```

`src/test-setup.ts`:

```ts
import '@testing-library/jest-dom'
```

**Prioridade de testes sugerida:**

1. Adapters (lógica pura — sem mock, sem DOM)
2. Hooks de query/mutation com `renderHook` + MSW
3. Componentes críticos de formulário

---

### 2. Sem CI/CD — importante para um template base

**Problema:** Nenhum pipeline de CI configurado (sem `.github/workflows/`, sem `azure-pipelines.yml`). Qualquer projeto derivado precisará criar isso do zero.
**Impacto:** Reduz o valor do template como ponto de partida; cada derivação reinventa a roda do CI.

**Ação sugerida** (GitHub Actions — ajustar ao ambiente real):

```yaml
# .github/workflows/ci.yml
name: CI
on: [push, pull_request]
jobs:
  check:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with: { node-version: 22, cache: npm }
      - run: npm ci
      - run: npm run lint
      - run: npm run build
```

---

### 3. Sem README.md na raiz

**Problema:** Não existe `README.md` na raiz do projeto.
**Impacto:** Quem clona o repositório não tem ponto de partida — como rodar, como criar uma nova feature, como usar os mocks.

**Conteúdo mínimo sugerido:**

- Setup local (clone → `npm install` → configurar `.env.local` → `npm run dev`)
- Variáveis de ambiente necessárias
- Comandos disponíveis (`dev`, `build`, `lint`)
- Link para docs de arquitetura (`docs/architecture.md`)
- Como adicionar uma nova feature (link para `docs/architecture.md#feature-module`)

---

### 4. `@base-ui/react` e `radix-ui` coexistindo — decisão documentada

**Resultado da auditoria:**

- `radix-ui` (pacote unificado) → `badge`, `button`, `checkbox`, `switch`, `popover`, `select`, `separator`, `alert-dialog`, `label`, `tooltip`
- `@radix-ui/react-tabs` → `tabs.tsx` (shadcn — atualizado via CLI)
- `@base-ui/react` → `combobox.tsx` (Combobox primitivo, sem equivalente no Radix)
- `@radix-ui/react-slot` — removido: era dependência direta desnecessária; o pacote `radix-ui` já o inclui

**Decisão:** manter `radix-ui` + `@base-ui/react`. Migrar Tabs para Base UI seria desfeito a cada `npx shadcn@latest add tabs`. Coexistência intencional — responsabilidades distintas, sem conflito.

---

### 5. `motion` — falso positivo, mantida

`motion` é usada em `shared/components/ui/tabs.tsx` para o underline animado do `TabsList` (prop `animated`). A dependência tem uso real no template.

---

## Status dos itens

| #   | Item                                           | Prioridade | Status | Nota                                               |
| --- | ---------------------------------------------- | ---------- | ------ | -------------------------------------------------- |
| 1   | Adicionar Vitest + Testing Library             | Alta       | ❌     |                                                    |
| 2   | Configurar husky + lint-staged                 | Alta       | ✅     |                                                    |
| 3   | Pipeline CI/CD                                 | Alta       | ❌     |                                                    |
| 4   | Usar `VITE_API_BASE_URL` no Axios              | Média      | ✅     |                                                    |
| 5   | Validar variáveis de ambiente com Zod          | Média      | ✅     |                                                    |
| 6   | Error Boundary global                          | Média      | ✅     |                                                    |
| 7   | Interceptors no Axios (auth + erros globais)   | Média      | ✅     |                                                    |
| 8   | Adicionar Prettier                             | Baixa      | ✅     |                                                    |
| 9   | Remover `App.tsx`                              | Baixa      | ✅     |                                                    |
| 10  | Adicionar ReactQueryDevtools                   | Baixa      | ✅     |                                                    |
| 11  | Garantir `.env` no `.gitignore`                | Baixa      | ✅     |                                                    |
| 12  | Implementar hooks da feature posts             | Média      | ✅     |                                                    |
| 13  | Criar README.md na raiz                        | Alta       | ❌     |                                                    |
| 14  | Auditar `@base-ui/react` vs `radix-ui`         | Média      | ✅     | manter ambas; `@radix-ui/react-slot` removido      |
| 15  | Avaliar remoção de `motion`                    | Baixa      | ✅     | falso positivo — usada em `tabs.tsx`               |
| 16  | `yarn lint` combinar ESLint + Prettier         | Baixa      | ✅     |                                                    |
| 17  | `use-export-vehicles` duplicava `downloadBlob` | Baixa      | ✅     | corrigido — agora usa `shared/utils/download-blob` |

---

## Conclusão

O projeto serve bem ao propósito de estrutura base. A arquitetura, os padrões de código e a documentação técnica estão em boa forma. O que falta é infraestrutura de qualidade (testes, CI) e visibilidade de entrada (README.md).

**Próximos passos recomendados por ordem de impacto:**

1. `README.md` na raiz — custo baixo, impacto imediato para quem usa o template
2. CI mínimo (lint + build) — detecta problemas cedo
3. Vitest + exemplos de teste — componente, hook, adapter
