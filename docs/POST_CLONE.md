# Pós-clone — configurar um novo serviço

Este repositório é um **template**. Depois de clonar ou gerar a partir dele, execute este checklist **uma vez** antes de desenvolver ou fazer deploy.

Os arquivos de contexto para IA ([`AGENTS.md`](../AGENTS.md), [`.cursor/rules/`](../.cursor/rules/), [`docs/ai/`](ai/)) **não precisam ser alterados** — eles descrevem a arquitetura e convenções do projeto; após o setup abaixo, já valem para o serviço clonado.

---

## 1. Identidade do serviço

| O quê | Onde |
|-------|------|
| Nome do pacote npm | `package.json` → `name` |
| Nome da aplicação (logs, telemetria, messaging) | `.env` → `APP_NAME` (e `.env.example` como referência) |
| Resposta do endpoint raiz | `src/app.service.ts` → `getHello()` |
| Nome do container Docker | `docker-compose.yml` → `container_name` |
| Repositório ECR | `.github/workflows/deploy.yml` e `deploy-production.yml` → `ECR_REPOSITORY` |
| Prefixo SSM | mesmos workflows → `SSM_PREFIX` (ex.: `/meu-servico`) |

---

## 2. Ambiente local

```bash
cp .env.example .env
# Edite APP_NAME, JWT_SECRET, etc.

export NODE_AUTH_TOKEN=<github-pat>   # pacotes @gsomenzi/*
yarn install
yarn start:dev
```

Validar:

- `GET /health` → `{ "status": "ok" }`
- `POST /graphql` → queries `Examples` e mutation `Authenticate` (seed de dev)

---

## 3. Deploy (GitHub + AWS)

### Repositório GitHub

- [ ] Environments `staging` e `production` (Settings → Environments)
- [ ] Secrets por environment: `AWS_ROLE_ARN`, `GH_PAT`

### Arquivos deste repo

- [ ] `infra/staging/env.json` — variáveis não-secretas de staging
- [ ] `infra/production/env.json` — variáveis não-secretas de production
- [ ] Workflows: `ECR_REPOSITORY`, `SSM_PREFIX`, `CONTAINER_NAME` alinhados ao serviço

### Infra externa (outro repositório — CDK/Terraform)

- [ ] Repositório ECR
- [ ] ECS cluster + service + task definition base
- [ ] Parâmetros SSM:
  ```
  /<SSM_PREFIX>/staging/task-definition-family
  /<SSM_PREFIX>/staging/cluster-name
  /<SSM_PREFIX>/staging/service-name
  /<SSM_PREFIX>/production/...  (idem)
  ```
- [ ] Secrets na task definition: `JWT_SECRET`, `OTLP_AUTH_HEADER`, `DB_PASSWORD` (se MySQL)

Detalhes do pipeline: [`DEPLOY.md`](DEPLOY.md).

---

## 4. Limpeza opcional (código de referência)

O template inclui artefatos **só para demonstrar padrões**. Remova ou substitua quando iniciar o domínio real:

| Artefato | Ação sugerida |
|----------|----------------|
| `src/features/example/` | Remover após criar primeira feature real, ou manter como referência |
| Seed em `database-seed.service.ts` | Adaptar usuário/itens ou remover |
| Usuário `admin@template.local` | Trocar credenciais ou fluxo de auth |
| `infra/*/env.json` placeholders `REPLACE_WITH_*` | Substituir por valores reais |

**Manter** (infraestrutura reutilizável):

- `src/features/shared/`, `src/features/auth/` (ajustar se necessário)
- `src/infrastructure/storage/`, padrão de `persistence/`
- `app.module.ts`, configs, Docker, workflows

---

## 5. Desenvolvimento contínuo

| Preciso de… | Documento |
|-------------|-----------|
| Criar feature | [`docs/ai/new-feature-checklist.md`](ai/new-feature-checklist.md) |
| Entender camadas | [`docs/architecture.md`](architecture.md) |
| GraphQL / DTOs | [`docs/ai/graphql-schema-conventions.md`](ai/graphql-schema-conventions.md) |
| Variáveis e secrets | [`docs/ai/env-and-secrets.md`](ai/env-and-secrets.md) |
| Assistente de IA | [`AGENTS.md`](../AGENTS.md) |

---

## Ordem sugerida

```
1. Identidade (package.json, APP_NAME, workflows)
2. .env + yarn install + yarn start:dev
3. infra/env.json + GitHub secrets
4. Provisionar AWS (repo de infra)
5. Primeiro deploy staging
6. Remover/adaptar example + seed (quando souber o domínio)
```
