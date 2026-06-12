# Deploy & Infraestrutura

Deploy da aplicação em **AWS ECS (Fargate)** via **ECR** e **GitHub Actions**.

> **Primeira vez?** Complete [`POST_CLONE.md`](POST_CLONE.md) antes do primeiro deploy.

Infraestrutura AWS (VPC, cluster, ECR, SSM, secrets) fica em **repositório separado** (CDK/Terraform). Este repo contém app + pipeline.

## Fluxo

```
push main → CI → build ECR → deploy staging → tag v*.*.*
tag v*.*.* → verify image → deploy production
```

## Ambientes

| Ambiente | Trigger | Approval |
|----------|---------|----------|
| Staging | Push em `main` | Automático |
| Production | Tag `v*.*.*` | GitHub Environment gate |

## Pipeline (resumo)

**Staging:** lint + test + build → valida versão nova → push Docker → merge `infra/staging/env.json` na task definition → update ECS → tag git.

**Production:** tag dispara workflow → verifica imagem no ECR → merge `infra/production/env.json` → update ECS.

Arquivos: `.github/workflows/deploy.yml`, `deploy-production.yml`.

## SSM

O pipeline lê `SSM_PREFIX` do workflow (ex.: `/my-service`):

```
<SSM_PREFIX>/<env>/task-definition-family
<SSM_PREFIX>/<env>/cluster-name
<SSM_PREFIX>/<env>/service-name
```

## Variáveis

| Tipo | Onde |
|------|------|
| Não-secretas (deploy) | `infra/staging/env.json`, `infra/production/env.json` |
| Secretas | Task definition ECS (IaC externo): `JWT_SECRET`, `OTLP_AUTH_HEADER`, `DB_PASSWORD` |
| CI | GitHub secrets: `AWS_ROLE_ARN`, `GH_PAT` |

Detalhes: [`docs/ai/env-and-secrets.md`](ai/env-and-secrets.md).

## Docker local

```bash
cp .env.example .env
yarn install && yarn start:dev
# ou
docker compose up -d
docker build --build-arg NODE_AUTH_TOKEN=<token> -t <service-name> .
```

Healthcheck: `GET /health`

## Rollback

```bash
aws ecs list-task-definitions --family-prefix <task-family> --sort DESC

aws ecs update-service \
  --cluster <cluster> \
  --service <service> \
  --task-definition <family>:<revision-anterior>
```
