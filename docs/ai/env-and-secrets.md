# Variáveis de ambiente e secrets

Estrutura fixa deste serviço. Valores concretos vêm dos arquivos já configurados no repo.

## Três níveis

| Nível | Arquivo | Conteúdo |
|-------|---------|----------|
| Dev local | `.env` (gitignored) | Copiar de `.env.example`; secrets de dev |
| Deploy | `infra/staging/env.json`, `infra/production/env.json` | Config não-secreta injetada pelo CI na task ECS |
| Produção (secrets) | ECS task definition / Secrets Manager | Nunca commitar |

## Variáveis comuns

Consulte `.env.example` como fonte de verdade local. Principais grupos:

- **App:** `APP_NAME`, `NODE_ENV`, `PORT`
- **Auth:** `JWT_SECRET`
- **DB:** `DB_TYPE`, `DB_PATH` ou credenciais MySQL
- **Storage:** `STORAGE_TYPE`, `UPLOAD_DEST` ou `AWS_S3_*`
- **Messaging:** `EVENTBRIDGE_*` — omitir `EVENTBRIDGE_QUEUE_URL` desliga consumer
- **Telemetry:** `OTLP_*`, `LOG_ADAPTER`, `NEST_LOG_JSON`

## Deploy (`infra/*/env.json`)

Formato ECS: array `{ "name", "value" }`. O workflow faz merge na task definition via `jq`.

Secrets **não** entram nesses JSON — ficam na task definition base (repo de infra).

## CI (GitHub)

| Secret | Uso |
|--------|-----|
| `AWS_ROLE_ARN` | OIDC → deploy ECS |
| `GH_PAT` | Build com pacotes `@gsomenzi/*` |

## Comportamento condicional

- Sem `EVENTBRIDGE_QUEUE_URL`: sem `MessagingModule`, sem consumer SQS
- `STORAGE_TYPE=local`: arquivos em `./uploads`, servidos em `/uploads`
- Dev/test: telemetry via `LOG_ADAPTER=console` por padrão

Mais contexto de deploy: [`DEPLOY.md`](../DEPLOY.md).
