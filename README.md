# app-food

Cardápio + pedidos, pra praticar o deploy manual no lab HashiCorp. O
código já vem pronto e instrumentado; **o deploy é com você**, de
propósito — é a parte que você quer aprender na mão.

## O que já está pronto

- `backend/` — Node.js + Express, dados em memória (sem banco ainda,
  de propósito — ver "Próximo passo" no final).
  - `GET/POST/PUT/DELETE /pratos`, `GET/POST /pedidos`
  - `GET /healthz` — health check
  - `GET /metrics` — formato Prometheus (`prom-client`), já com
    `http_request_duration_seconds`, `app_food_pratos_total`,
    `app_food_pedidos_criados_total` além das métricas padrão de runtime
    do Node
  - Logs estruturados em JSON no stdout (Promtail lê automático, sem
    configurar nada a mais)
  - Traces via OpenTelemetry, exportados por OTLP/HTTP — lê
    `OTEL_SERVICE_NAME` e `OTEL_EXPORTER_OTLP_ENDPOINT` do ambiente (mesmo
    padrão do `lab-docs`/`tasks-api`)
- `frontend/` — nginx servindo HTML/CSS/JS estático, chama a API sempre
  em `/api/...` (caminho relativo), com `/nginx_status` liberado só pro
  sidecar `nginx-prometheus-exporter` (mesmo padrão do `blog-demo`/
  `ecommerce-demo`).

## O que fica com você (deploy manual)

Não escrevi `.nomad.hcl`, rota de APISIX nem scrape do Prometheus de
propósito — é a parte que você pediu pra fazer na mão. Roteiro sugerido:

1. **Build + push das imagens** — decidir registry (GHCR, igual as
   outras apps do lab, ou Harbor se preferir) e criar um pipeline de CI
   (ou buildar na mão via SSH pra começar, o CI vem depois).
2. **`.nomad.hcl`** — 2 tasks (`backend` + `frontend`, esse com o sidecar
   `nginx-prometheus-exporter` igual). Copie a estrutura de
   `ecommerce-demo/loja.nomad.hcl` como referência de como declarar o
   sidecar. **Sem tag de Traefik** — registra só o serviço simples no
   Consul (nome + porta + health check), o roteamento é 100% via APISIX,
   igual todo o resto do lab.
   - No `env` da task `backend`, seta `OTEL_SERVICE_NAME=app-food-backend`
     e `OTEL_EXPORTER_OTLP_ENDPOINT=http://10.20.4.10:4318` (IP da VM de
     monitoramento) — sem isso os traces não saem do processo.
3. **Rota no APISIX** — um upstream novo (`discovery_type: dns`,
   `service_name: app-food.service.consul`) + uma rota por `Host()`,
   igual o padrão dos outros 9 já configurados (`stack-hashicorp-apps/
   .github/workflows/deploy.yml` tem o script que faz isso via Admin API,
   bom de usar como referência).
4. **Scrape no Prometheus** — adicionar um `job_name: app-food` no
   `prometheus.yml` do `monitoring-stack`, apontando pro `/metrics` do
   backend (via Consul DNS, mesmo esquema dos outros `job_name` já lá).
5. **Conferir observabilidade**:
   - Logs: no Grafana, Explore → Loki → `{container=~"app-food-backend.*"}`
   - Métricas: Explore → Prometheus → `app_food_pratos_total`
   - Traces: Explore → Tempo → buscar por `{resource.service.name="app-food-backend"}`
6. **(Opcional) Painel no dashboard** — adicionar um painel novo no
   `lab-overview.json` do `monitoring-stack`, mesmo padrão dos painéis já
   existentes de tasks-api/lab-docs.

## Próximo passo (depois que o básico estiver rodando)

Trocar o `store.js` (memória) por Postgres, com a senha vindo do Vault
via workload identity — copiar exatamente o padrão do `tasks-app`
(`vault { role = "nomad-app-food" }` + `template` lendo
`secret/data/app-food`, mais a policy/role no `bootstrap/1-vault.sh`).
Boa segunda rodada de prática, depois que o deploy básico já estiver
validado end-to-end.
