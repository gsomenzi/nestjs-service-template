# AGENTS.md

Convenções permanentes deste repositório. Válido após o setup inicial do serviço (ver [`docs/POST_CLONE.md`](docs/POST_CLONE.md) — checklist humano, não repetido aqui).

## Stack

- NestJS 11, GraphQL code-first (Apollo), TypeORM (SQLite dev / MySQL prod)
- `@gsomenzi/nodejs-telemetry` (OTLP), `@gsomenzi/nodejs-messaging` (EventBridge + SQS, opcional)
- Biome (lint/format), Husky + commitlint, Jest, Docker + GitHub Actions → ECS

## Estrutura

```
src/
├── config/           # database, logger, telemetry (@nestjs/config)
├── features/         # domínio (hexagonal)
│   ├── auth/         # JWT + mutation Authenticate
│   ├── example/      # referência de implementação (pode existir ou já ter sido removida)
│   └── shared/       # ApplicationError, filters, decorators, DTOs
├── infrastructure/   # adapters (persistence, storage)
├── app.module.ts     # wiring global
└── main.ts           # ValidationPipe, cookieParser
```

## Onde buscar contexto

| Tarefa | Documento / código |
|--------|-------------------|
| Nova feature | `src/features/example/` + `docs/ai/new-feature-checklist.md` |
| GraphQL / DTOs | `docs/ai/graphql-schema-conventions.md` |
| Erros | `src/features/shared/errors/application-error.ts` |
| Persistência | `src/infrastructure/persistence/` + `src/config/database.config.ts` |
| Env / deploy | `docs/ai/env-and-secrets.md`, `docs/DEPLOY.md` |
| Arquitetura | `docs/architecture.md` |

## Comandos

```bash
yarn start:dev
yarn lint          # biome check --write
yarn test
yarn test:e2e
yarn build
```

## Convenções (sempre aplicar)

- Path alias `@/` → `src/`
- Arquivos em **kebab-case**; sufixos: `.use-case.ts`, `.repository.ts`, `.resolver.ts`, `.entry.ts`
- Entidades de domínio **sem** decorators TypeORM — entries em `infrastructure/persistence/`
- Ports: `export const X_REPOSITORY = 'XRepository'` + `@Inject(X_REPOSITORY)`
- Use cases com `execute(...)`; resolvers só delegam
- Erros de domínio estendem `ApplicationError` — nunca `HttpException` no domínio
- API principal: GraphQL (`POST /graphql`); REST apenas `/health` e `/`
- Operações públicas: `@Public()` (guard JWT global)
- Mensageria ativa somente se `EVENTBRIDGE_QUEUE_URL` estiver definida
- Lint/format: **Biome** — não ESLint/Prettier
- Pacotes `@gsomenzi/*`: registry em `.npmrc`, token `NODE_AUTH_TOKEN` no install/build

## O que NÃO fazer

- Lógica de negócio em resolvers ou controllers
- ORM decorators em `features/*/entities/`
- Secrets no repositório (usar ECS / Secrets Manager)
- Testes triviais sem solicitação explícita
- Editar `src/schema.gql` manualmente (gerado pelo GraphQL code-first)
