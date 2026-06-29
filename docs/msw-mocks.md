# Mock Service Worker (MSW)

O projeto usa [MSW v2](https://mswjs.io/) para interceptar requisições HTTP no browser durante o desenvolvimento, sem precisar de uma API real.

## Arquivos envolvidos

| Arquivo | O que faz |
|---|---|
| `public/mockServiceWorker.js` | Service worker gerado pelo MSW (não editar) |
| `src/mocks/browser.ts` | Registra o worker com todos os handlers |
| `src/mocks/handlers.ts` | Ponto de entrada que combina todos os handlers |
| `src/mocks/handlers/auth.handlers.ts` | Handlers de autenticação |
| `src/mocks/handlers/catalog.handlers.ts` | Handlers do catálogo de veículos |
| `src/mocks/handlers/posts.handlers.ts` | Handlers de posts (CRUD + busca) |
| `src/mocks/handlers/vehicles.handlers.ts` | Handlers de veículos (CRUD + histórico + export) |
| `src/mocks/data/auth.data.ts` | Usuário e credenciais fake |
| `src/mocks/data/catalog.data.ts` | Brands, Gamas, Famílias e Modelos fake |
| `src/mocks/data/posts.data.ts` | 30 posts fake |
| `src/mocks/data/vehicles.data.ts` | 20 veículos e histórico fake |
| `src/main.tsx` | Inicializa o worker antes de montar o app |
| `.env.local` | Define `VITE_MOCK_API=true` para ativar |

---

## Como ativar

O MSW é controlado pela variável de ambiente `VITE_MOCK_API`:

```env
# .env.local
VITE_API_BASE_URL=http://localhost:3000
VITE_MOCK_API=true
```

Com `VITE_MOCK_API=true`, o worker sobe automaticamente ao rodar `npm run dev`. Com `false` (ou ausente), o app faz requisições reais para `VITE_API_BASE_URL`.

---

## Como funciona

```
npm run dev
  │
  ▼
main.tsx verifica import.meta.env.VITE_MOCK_API
  │
  ├─ true  → importa browser.ts → worker.start()
  │            Service Worker registrado no browser
  │            Todas as requisições axios são interceptadas
  │
  └─ false → app sobe normalmente sem interceptação
```

Após o worker subir, o console do browser exibe:

```
[MSW] Mocking enabled.
```

Cada requisição interceptada aparece no console como:

```
[MSW] GET /auth/me (200 OK)
[MSW] POST /posts/add (201 Created)
```

Requests que não possuem handler passam direto para a rede (`onUnhandledRequest: 'bypass'`).

---

## Credenciais de acesso

| Campo | Valor |
|---|---|
| E-mail | `admin@creativitynet.com` |
| Senha | `123456` |

---

## Endpoints mockados

### Auth — `auth.handlers.ts`

| Método | Endpoint | Comportamento |
|---|---|---|
| `POST` | `/auth/login` | Valida credenciais; retorna `{ user }` ou 401 |
| `POST` | `/auth/logout` | Desloga; retorna 204 |
| `POST` | `/auth/refresh` | Sempre retorna 204 |
| `GET` | `/auth/me` | Retorna usuário logado ou 401 |

O estado de autenticação é mantido em memória (`isLoggedIn`). Recarregar a página reseta para deslogado.

---

### Posts — `posts.handlers.ts`

| Método | Endpoint | Comportamento |
|---|---|---|
| `GET` | `/posts/search?q=&limit=&skip=` | Busca textual em `title` e `body`; pagina por `skip`/`limit` |
| `GET` | `/posts/:id` | Retorna post por id ou 404 |
| `POST` | `/posts/add` | Cria post; adiciona ao topo da lista |
| `PUT` | `/posts/:id` | Atualiza `title`, `body`, `tags` |
| `DELETE` | `/posts/:id` | Remove da lista in-memory |

Dados iniciais: **30 posts** com títulos, tags e reações determinísticos.

---

### Veículos — `vehicles.handlers.ts`

| Método | Endpoint | Comportamento |
|---|---|---|
| `GET` | `/Vehicle?pageNumber=&pageSize=&...` | Lista com paginação e filtros |
| `GET` | `/Vehicle/:id` | Retorna `VehicleDetailResponse` ou 404 |
| `POST` | `/Vehicle` | Cria veículo; retorna 201 |
| `PUT` | `/Vehicle/:id` | Atualiza veículo; retorna 204 |
| `DELETE` | `/Vehicle/:id` | Remove veículo e seu histórico |
| `GET` | `/Vehicle/:id/history?pageNumber=&pageSize=&eventType=` | Histórico paginado |
| `GET` | `/Vehicle/export?...` | Retorna CSV com os veículos filtrados |

Filtros suportados na listagem: `chassi`, `vp`, `van`, `brandId`, `gamaId`, `familyId`, `modelId`, `registerType`, `active`.

Dados iniciais: **20 veículos** + **4 eventos de histórico** por veículo.

---

### Catálogo — `catalog.handlers.ts`

| Método | Endpoint | Filtro |
|---|---|---|
| `GET` | `/Brand` | — |
| `GET` | `/Gama` | — |
| `GET` | `/GroupFamily` | — |
| `GET` | `/Family?idGama=` | Filtra famílias pela gama |
| `GET` | `/VehicleModel?idFamily=` | Filtra modelos pela família |

---

## Estado in-memory e mutações

Os handlers de posts e veículos mantêm arrays mutáveis em memória, inicializados a partir dos dados fake. Isso significa que:

- Criar, editar e deletar **realmente funcionam** durante a sessão
- **Recarregar a página restaura** os dados para o estado inicial dos arquivos `*.data.ts`
- Não há persistência entre sessões

---

## Adicionando novos handlers

1. Crie o arquivo `src/mocks/handlers/minha-feature.handlers.ts`:

```ts
import { http, HttpResponse } from 'msw'

const BASE = import.meta.env.VITE_API_BASE_URL

export const minhaFeatureHandlers = [
  http.get(`${BASE}/minha-rota`, () => {
    return HttpResponse.json({ data: [] })
  }),
]
```

2. Importe e adicione em `src/mocks/handlers.ts`:

```ts
import { minhaFeatureHandlers } from './handlers/minha-feature.handlers'

export const handlers = [
  ...authHandlers,
  ...minhaFeatureHandlers, // adicione aqui
]
```
