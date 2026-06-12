# Arquitetura

Serviço NestJS com **arquitetura hexagonal** (ports & adapters), organizado por features em `src/features/`.

> Setup único após clonar o template: [`POST_CLONE.md`](POST_CLONE.md). Este documento descreve a arquitetura do serviço já configurado.

## Visão geral

```mermaid
flowchart TB
  subgraph presentation [Presentation]
    Resolver[GraphQL Resolver]
    DTO[Input/Output DTOs]
  end

  subgraph application [Application]
    UseCase[Use Cases]
    DomainEntity[Domain Entities]
    DomainError[ApplicationError]
  end

  subgraph ports [Ports]
    RepoPort[Repository Interface]
  end

  subgraph infrastructure [Infrastructure]
    DBRepo[DB Repository]
    TypeORMEntry[TypeORM Entry]
    StorageAdapter[Storage local/S3]
  end

  Client[Client] -->|POST /graphql| Resolver
  Resolver --> UseCase
  UseCase --> DomainEntity
  UseCase --> RepoPort
  UseCase --> DomainError
  RepoPort -.->|implements| DBRepo
  DBRepo --> TypeORMEntry
```

## Camadas

| Camada | Local | Responsabilidade |
|--------|-------|------------------|
| Presentation | `features/*/presentation/` | Resolvers GraphQL, DTOs |
| Application | `features/*/use-cases/` | Regras de negócio |
| Domain | `features/*/entities/`, `errors/` | Modelo puro, erros tipados |
| Ports | `features/*/ports/` | Contratos + tokens DI |
| Adapters | `infrastructure/` | TypeORM, S3, messaging |

## Bootstrap (`app.module.ts`)

1. `ConfigModule` + `databaseConfig`
2. `ServeStaticModule` se `STORAGE_TYPE=local`
3. `MessagingModule` se `EVENTBRIDGE_QUEUE_URL` definida
4. `TypeOrmModule`, `GraphQLModule`, `TelemetryModule`
5. Feature modules

Globais: `JwtAuthGuard`, `GqlApplicationErrorFilter`.

## Referência de código

`src/features/example/` demonstra o padrão completo (pode ser removida quando o domínio real existir). Checklist: [`docs/ai/new-feature-checklist.md`](ai/new-feature-checklist.md).

## Autenticação

- Guard JWT global; `@Public()` libera operação
- Mutation `Authenticate` pública; demais ops exigem `Authorization: Bearer <token>`

## Persistência

- Domain entity em `features/*/entities/` (sem ORM)
- TypeORM entry em `infrastructure/persistence/*/*.entry.ts`
- Registrar novas entries em `database.config.ts` e `PersistenceModule`

## Observabilidade e mensageria

- Telemetria: `@gsomenzi/nodejs-telemetry` (`LOG_ADAPTER=console` em dev)
- Mensageria: opcional; desligada sem `EVENTBRIDGE_QUEUE_URL`
