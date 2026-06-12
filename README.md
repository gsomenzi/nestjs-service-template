# NestJS Service Template

> **Isto é um template**, não um serviço de produção pronto. Use-o como base para novos microsserviços NestJS com GraphQL, TypeORM, telemetria OTLP e deploy ECS.

Depois de clonar, siga **[`docs/POST_CLONE.md`](docs/POST_CLONE.md)** — checklist único de identidade, env, deploy e limpeza do código de referência.

---

## O que vem pronto

| Área | Incluído |
|------|----------|
| API | GraphQL (Apollo) + `GET /health` |
| Arquitetura | Hexagonal por feature (`features/` + `infrastructure/`) |
| Auth | JWT global, `@Public()`, mutation `Authenticate` |
| Dados | TypeORM — SQLite (dev) / MySQL (prod) |
| Observabilidade | `@gsomenzi/nodejs-telemetry` |
| Mensageria | `@gsomenzi/nodejs-messaging` (opcional, via env) |
| Storage | Local ou S3 |
| Qualidade | Biome, Husky, commitlint, Jest |
| Deploy | Docker multi-stage + GitHub Actions → ECR → ECS |

Código de **referência** (remova ou adapte após definir o domínio): `src/features/example/`, seed em `database-seed.service.ts`.

---

## Início rápido (após pós-clone)

### Pré-requisitos

- Node.js 22+, Yarn
- `NODE_AUTH_TOKEN` para pacotes `@gsomenzi/*` (GitHub Packages)

```bash
cp .env.example .env
export NODE_AUTH_TOKEN=<seu-github-pat>
yarn install
yarn start:dev
```

| Endpoint | Descrição |
|----------|-----------|
| `GET /health` | Healthcheck (Docker/ECS) |
| `GET /` | Nome do serviço |
| `POST /graphql` | API GraphQL |

### Seed de desenvolvimento (SQLite)

Até adaptar o seed: usuário `admin@template.local` / `changeme` e itens na query `Examples`.

```graphql
query { Examples { total items { id title } } }

mutation {
  Authenticate(credentials: { email: "admin@template.local", password: "changeme" }) {
    accessToken
  }
}
```

---

## Estrutura

```
src/
├── config/
├── features/          # auth, example (ref.), shared
├── infrastructure/    # persistence, storage
└── app.module.ts
```

Nova feature → copiar padrão de `features/example/` → [`docs/ai/new-feature-checklist.md`](docs/ai/new-feature-checklist.md).

---

## Scripts

| Script | Descrição |
|--------|-----------|
| `yarn start:dev` | Dev com watch |
| `yarn build` | Build |
| `yarn test` / `yarn test:e2e` | Testes |
| `yarn lint` | Biome |
| `yarn check-version` | Valida bump antes de push em `main` |

Variáveis: [`.env.example`](.env.example) · Env de deploy: [`infra/`](infra/) · Detalhes: [`docs/ai/env-and-secrets.md`](docs/ai/env-and-secrets.md)

---

## Documentação

| Documento | Público | Conteúdo |
|-----------|---------|----------|
| [`docs/POST_CLONE.md`](docs/POST_CLONE.md) | Humano | **Setup único após clonar** |
| [`docs/architecture.md`](docs/architecture.md) | Humano | Camadas e fluxos |
| [`docs/DEPLOY.md`](docs/DEPLOY.md) | Humano | Pipeline ECS, SSM, rollback |
| [`docs/ai/`](docs/ai/) | Humano + IA | Playbooks (feature, GraphQL, testes, env) |
| [`AGENTS.md`](AGENTS.md) | IA | Convenções permanentes do repo |
| [`.cursor/rules/`](.cursor/rules/) | IA (Cursor) | Regras por tema — **não editar após clone** |

---

## Docker

```bash
docker compose up -d
docker compose --profile with-mysql up -d   # MySQL opcional
```

Deploy automatizado: [`docs/DEPLOY.md`](docs/DEPLOY.md).
