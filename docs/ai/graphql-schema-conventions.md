# Convenções GraphQL

Padrões fixos deste serviço (GraphQL code-first com Apollo).

- Schema gerado em `src/schema.gql` (não editar manualmente)
- Config em `app.module.ts`: `autoSchemaFile`, `sortSchema: true`

## Naming

| Tipo | Convenção | Exemplo |
|------|-----------|---------|
| Query | PascalCase | `Examples`, `Example` |
| Mutation | PascalCase | `Authenticate` |
| Input | PascalCase + `Input` | `ListExamplesInput` |
| Output | PascalCase + `Output` | `ExampleOutput` |

## Auth

- Guard global `JwtAuthGuard` — toda operação exige JWT por padrão
- `@Public()` em queries/mutations abertas (health GraphQL, login, catálogo público)

## DTOs

### Inputs

```typescript
@InputType()
export class ListExamplesInput extends GenericListInput<ExampleListParams> {
  toParams(): ExampleListParams {
    return { page: this.page, limit: this.limit };
  }
}
```

### Outputs com paginação

Classes que estendem `PaginatedOutput` **devem** re-declarar campos com `@Field()`:

```typescript
@ObjectType()
export class ExampleListOutput extends PaginatedOutput {
  @Field(() => [ExampleOutput])
  items: ExampleOutput[];

  @Field(() => Int)
  declare total: number;
  // ... page, limit
}
```

### Tipos nullable

Sempre use tipo explícito no decorator — TypeScript apaga unions em runtime:

```typescript
@Field(() => String, { nullable: true })
description: string | null;
```

## Erros

Lance `ApplicationError` nos use cases. O `GqlApplicationErrorFilter` produz:

```json
{
  "errors": [{
    "message": "...",
    "extensions": { "code": "NOT_FOUND", "status": 404 }
  }]
}
```

## Referências

- Resolver: `src/features/example/presentation/example.resolver.ts`
- DTOs: `src/features/example/presentation/dto/`
- Auth: `src/features/auth/presentation/auth.resolver.ts`
