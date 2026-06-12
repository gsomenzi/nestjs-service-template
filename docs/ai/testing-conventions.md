# Convenções de testes

Configuração Jest deste repositório.

- Jest + ts-jest
- Unit: `src/**/*.spec.ts` (rootDir: `src`)
- E2E: `test/**/*.e2e-spec.ts` (`test/jest-e2e.json`)

## Path alias

Jest mapeia `@/` → `src/` via `moduleNameMapper` no `package.json`.

## Unit tests

- Testar use cases e lógica isolada
- Mockar ports com `{ provide: TOKEN, useValue: mockRepo }`
- Controllers/resolvers: testar delegação, não reimplementar regras

Exemplo: `src/app.controller.spec.ts`

## E2E tests

Configuração em `test/app.e2e-spec.ts`:

```typescript
beforeAll(async () => {
  process.env.DB_PATH = ':memory:';
  process.env.NODE_ENV = 'test';
  // bootstrap AppModule...
});
```

- SQLite in-memory evita side effects entre runs
- Testar `GET /health` e operações GraphQL públicas
- GraphQL via `POST /graphql` com `{ query: '...' }`

## Quando adicionar testes

- Solicitado explicitamente pelo usuário
- Cobertura de comportamento real (use case, fluxo GraphQL)
- **Evitar** testes que só assertam mocks ou getters triviais

## Comandos

```bash
yarn test           # unit
yarn test:e2e       # e2e
yarn test:cov       # coverage
```

## CI

Pipeline roda `yarn test` + `yarn build` em PRs para `main` (`.github/workflows/deploy.yml`).
