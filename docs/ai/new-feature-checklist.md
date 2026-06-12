# Checklist: nova feature

Padrão de referência: `src/features/example/` (se ainda existir no repo).

## 1. Domain — `src/features/<feature>/`

- [ ] `entities/` — classe pura, `static create(...)`
- [ ] `ports/` — interface + token string
- [ ] `errors/` — extends `ApplicationError`
- [ ] `use-cases/` — `execute(...)`, `@Inject(TOKEN)`
- [ ] `presentation/` — resolver + `dto/`
- [ ] `<feature>.module.ts`

## 2. Infrastructure — `src/infrastructure/persistence/<feature>/`

- [ ] `*.entry.ts` — TypeORM, `fromEntity` / `toEntity`
- [ ] `db-*.repository.ts` — implements port

## 3. Wiring

- [ ] Entry em `src/config/database.config.ts`
- [ ] Provider em `persistence.module.ts`
- [ ] Import em `app.module.ts`

## 4. GraphQL

- [ ] `@Public()` onde aplicável
- [ ] Nullable: `@Field(() => String, { nullable: true })`
- [ ] Paginação: re-declarar `total`, `page`, `limit` no output

## 5. Testes (se solicitado)

- [ ] Unit: use case + mock do port
- [ ] E2E: `POST /graphql`

Convenções GraphQL: [`graphql-schema-conventions.md`](graphql-schema-conventions.md).
