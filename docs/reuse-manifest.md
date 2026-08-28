# Reuse Manifest — Sales OS Lean

> **Onda 0 · Sessão A (audit-only).** Este documento é diagnóstico. **Nenhum
> código foi editado.** A implementação está bloqueada até a autorização textual
> `GO ONDA 1`. Este manifesto **não** constitui essa autorização.

- **Fonte (SOS-SALES):** commit `dd5bae7` — `~/Projetos/SOS-SALES` (READ-ONLY).
- **Destino (Sales-OS-Lean):** commit `d5a1eca`, branch `codex/lean-foundation`.
- **Data:** 2026-08-27.
- **Taxonomia (§4):** `REUSE_DIRECT · ADAPT · REFERENCE_ONLY · DEFER ·
  RETIRE_AFTER_PARITY · BLOCKED_EXTERNAL · IMMUTABLE_BASELINE · SELECTIVE_PORT`.
- **Tags de verdade:** `[KNOWN]` verificado em código · `[INFERRED]` deduzido ·
  `[SPECULATIVE]` hipótese · `[UNVERIFIED EXTERNAL]` depende de terceiros.

---

## 1. Sumário de decisões

| # | Ativo (origem SOS) | Decisão | Destino Lean | Confiança |
|---|--------------------|---------|--------------|-----------|
| 1 | Porta `channel-webhook-adapter.ts` | REUSE_DIRECT | `packages/contracts` + `apps/api/ports` | [KNOWN] |
| 2 | `IngestWahaWebhookUseCase` | ADAPT | `apps/api/application/usecases` | [KNOWN] |
| 3 | Rota `webhooks/waha.ts` (thin, 202) | ADAPT | `apps/api/interfaces/http/routes` | [KNOWN] |
| 4 | `IdempotencyGate` (Redis+memória) | REUSE_DIRECT | `apps/api/infrastructure/cache` | [KNOWN] |
| 5 | Rota `webhooks/waba-webhook.ts` (monolítica) | REFERENCE_ONLY | — (padrão HMAC-256 + hub.challenge) | [KNOWN] |
| 6 | Migração `20260814000001_initial_domain_schema.sql` (tabelas núcleo) | SELECTIVE_PORT | `supabase/migrations` | [KNOWN] |
| 7 | RPCs outbox (`claim/complete/renew/fail`) | SELECTIVE_PORT | `supabase/migrations` | [KNOWN] |
| 8 | `WahaInboundWorker` (polling/lease) | ADAPT | `apps/api/infrastructure/workers` | [KNOWN] |
| 9 | `postgres-outbox-processing-gateway.ts` | ADAPT | `apps/api/infrastructure/database` | [KNOWN] |
| 10 | Rota `cockpit-read.ts` + porta + pg impl | ADAPT | `apps/api/interfaces/http` | [KNOWN] |
| 11 | `SalesOsGateway` + `MockSalesOsGateway` | REUSE_DIRECT | `apps/web/src/services` | [KNOWN] |
| 12 | `src/components/cockpit/*` | ADAPT | `apps/web` / `packages/ui` | [KNOWN] |
| 13 | `waba-client.ts` + outbound migration `...00005` | DEFER | — (fora do slice inbound) | [KNOWN] |
| 14 | Lean `202608270001_lean_multitenant_core.sql` (RLS já testado) | IMMUTABLE_BASELINE | `supabase/migrations` (existente) | [KNOWN] |
| 15 | Lean `prisma/schema.prisma` + NextAuth (Stack B) | RETIRE_AFTER_PARITY | — (nunca em paralelo) | [KNOWN] |
| 16 | Conta/nº WABA da Haven, tokens Meta | BLOCKED_EXTERNAL | — (autorização humana) | [UNVERIFIED EXTERNAL] |

---

## 2. Fichas detalhadas

### #1 · Porta `channel-webhook-adapter.ts` — REUSE_DIRECT
- **Origem:** `apps/api/src/application/ports/channel-webhook-adapter.ts` @ `dd5bae7`.
- **Dependências:** nenhuma (interface pura). `[KNOWN]`
- **Destino:** autoria de contrato em `packages/contracts`; porta consumida em `apps/api`.
- **Testes:** contract test do adapter (verificar assinatura extractEvent/verify).
- **Nota:** é o ponto de extensão port-driven; permite stub de provider em Lab.

### #2 · `IngestWahaWebhookUseCase` — ADAPT
- **Origem:** `apps/api/src/application/usecases/ingest-waha-webhook.ts` @ `dd5bae7`.
- **Fluxo `[KNOWN]`:** resolve secret → HMAC-SHA512 → `extractEvent` →
  `IdempotencyGate` (chave `waha:event:${channelConnectionId}:${providerEventId}`, 120s)
  → persiste raw via `InboundIngestionGateway`.
- **Adaptação:** injetar `workspace_id`/`organization_id` do Lean; trocar
  `InboundIngestionGateway` por RPC service_role (ver #6/#7). **Não** reutilizar
  resolução de secret hard-coded — parametrizar por `channel_connection`.
- **Dependências:** #1, #4, #6. **Testes:** unit (dedupe hit/miss, HMAC inválido → 401/observed).

### #3 · Rota `webhooks/waha.ts` — ADAPT
- **Origem:** `apps/api/src/interfaces/http/routes/webhooks/waha.ts` @ `dd5bae7`.
- **Padrão `[KNOWN]`:** handler fino, responde **202** e delega ao use-case.
- **Adaptação:** um único owner de ingress por `phone_number_id` (invariante WABA).
  Em Lab: `APP_ENV=lab`, sem subscrição real de webhook.
- **Testes:** integração (assinatura válida → 202; corpo malformado → 4xx sem 5xx leak).

### #4 · `IdempotencyGate` — REUSE_DIRECT
- **Origem:** `apps/api/src/infrastructure/cache/idempotency-gate.ts` @ `dd5bae7`.
- **`[KNOWN]`:** Redis `SET NX EX` + fallback em memória (Redis é aceleração, não autoridade).
- **Testes:** unit com Redis ausente (deve cair para memória sem lançar).

### #5 · `waba-webhook.ts` (Meta/WABA) — REFERENCE_ONLY
- **Origem:** `apps/api/src/interfaces/http/routes/webhooks/waba-webhook.ts` @ `dd5bae7`.
- **Motivo:** monolítica (hub.challenge + HMAC-SHA256 inline). Serve de **referência**
  do handshake Meta e verificação de assinatura, não de código a copiar.
- **Ação:** portar o *padrão* para a forma port-driven de #1–#3 quando a Onda WABA chegar.

### #6 · Schema de domínio (tabelas núcleo) — SELECTIVE_PORT
- **Origem:** `apps/api/supabase/migrations/20260814000001_initial_domain_schema.sql` @ `dd5bae7`.
- **Portar apenas `[KNOWN]`:** `inbound_channel_events` (imutável, unique
  `(workspace_id,provider,provider_event_id)`), `outbox_events` (status
  PENDING/PROCESSING/PUBLISHED/FAILED/DEAD_LETTER, `attempts/max_attempts=5`,
  `claim_token`, `scheduled_for`, unique `(workspace_id,idempotency_key)`),
  `conversation_messages` (imutável, unique `(channel_connection_id,provider_message_id)`),
  `commercial_journeys`, `contacts`. RLS em todas; `service_role_*` (FOR ALL) +
  `tenant_select_*` (FOR SELECT authenticated); inserts só via RPC service_role; `anon` revogado.
- **Conflito a resolver `[INFERRED]`:** convergir com o núcleo Lean já existente
  (#14) — reconciliar nomes `conversations`/`messages` (Lean) vs
  `conversation_messages` (SOS). **Decisão de convergência fica para o gate.**
- **Dependência crítica `[KNOWN]`:** o núcleo Lean atual **não tem policy de INSERT
  em `outbox_events`** → `lean_app` não consegue enfileirar via RLS. Portar o par
  RPC service_role resolve isso (ver #7).

### #7 · RPCs de outbox — SELECTIVE_PORT
- **Origem:** `claim_outbox_batch`, `complete_outbox_event`, `renew_outbox_lease`,
  `fail_outbox_event` (+ `normalize_waha_inbound_message`, migração `...00002`) @ `dd5bae7`.
- **`[KNOWN]`:** claim com `FOR UPDATE SKIP LOCKED`, lease renovável, fencing via
  `claim_token`, retry limitado + backoff (`scheduled_for`), DLQ.
- **Testes:** SQL/integração — dois workers concorrentes não pegam o mesmo evento.

### #8 · `WahaInboundWorker` — ADAPT
- **Origem:** `apps/api/src/infrastructure/workers/waha-inbound-worker.ts` @ `dd5bae7`.
- **`[KNOWN]`:** polling 1000ms, batch 10, lease 60s, start/stop/isHealthy, gateway injetado (stub-friendly).
- **Adaptação:** um único consumer por número (invariante). Em Lab, gateway fake.

### #9 · `postgres-outbox-processing-gateway.ts` — ADAPT
- **Origem:** `apps/api/src/infrastructure/database/postgres-outbox-processing-gateway.ts` @ `dd5bae7`.
- **`[KNOWN]`:** `BEGIN → SET LOCAL ROLE service_role → RPC`; lança em produção sem pool.
- **Adaptação:** apontar para pool Supabase do Lean; stub em Lab.

### #10 · Cockpit read-side — ADAPT
- **Origem:** `interfaces/http/routes/cockpit-read.ts` + `application/ports/cockpit-read-gateway.ts`
  + `infrastructure/database/postgres-cockpit-read-gateway.ts` @ `dd5bae7`.
- **`[KNOWN]`:** bearer-auth, Zod, paginação por cursor; 404 idêntico para ausente vs
  cross-tenant; erros colapsam para 503. RPCs de leitura em `...00004_cockpit_operations.sql`.
- **Adaptação:** substituir o `POST /v1/conversations/:id/messages` que hoje devolve 409
  no Lean; ligar leitura real de `messages`.

### #11 · `SalesOsGateway` + `MockSalesOsGateway` — REUSE_DIRECT
- **Origem:** `src/services/salesOsGateway.ts` @ `dd5bae7`.
- **`[KNOWN]`:** interface + `MockSalesOsGateway` (sem rede) + `HttpSalesOsGateway`.
- **Uso:** substituir o mock puro do inbox Lean por este contrato; Lab usa o Mock.

### #12 · Componentes de cockpit — ADAPT
- **Origem:** `src/components/cockpit/*` (CockpitView, MessageBubble, SupervisedComposer,
  HandoffControls, OutcomeModal, …) @ `dd5bae7`.
- **Adaptação:** alinhar ao design system Lean; extrair primitivos para `packages/ui`.

### #13 · Outbound sender — DEFER
- **Origem:** `waba-client.ts` + `...00005_supervised_waha_outbound.sql` @ `dd5bae7`.
- **Motivo:** fora do slice inbound. `OUTBOUND_MODE=stub` em Lab; nenhum envio real.

### #14 · Núcleo multitenant Lean — IMMUTABLE_BASELINE
- **Origem:** `supabase/migrations/202608270001_lean_multitenant_core.sql` (Lean, já testado).
- **`[KNOWN]`:** 11 tabelas RLS incl. `conversations`+`messages`;
  `private.is_organization_member()`; roles owner/manager/operator/analyst/viewer.
- **Regra:** baseline imutável; portes de #6/#7 devem **convergir** com ele, não substituí-lo.

### #15 · Stack B (Prisma/NextAuth) — RETIRE_AFTER_PARITY
- **Origem:** `prisma/schema.prisma`, `src/middleware.ts` (NextAuth) — Lean.
- **`[KNOWN]`:** sem coluna de tenant, sem Conversation/Message, IDs cuid, enums PT,
  `AppSettings` singleton guarda chaves Meta/OpenAI/Anthropic/etc.
- **Regra:** **nunca correr em paralelo** com Stack A. Aposentar só após paridade. Não apagar agora.

### #16 · Ativos externos da Haven — BLOCKED_EXTERNAL
- **`[UNVERIFIED EXTERNAL]`:** nº/WABA, tokens Meta, Embedded Signup, campanhas.
- **Regra:** nenhuma ação sem autorização humana específica. Não reconectar, não enviar, não alterar.

---

## 3. Riscos e lacunas (para o gate)

1. **Convergência de esquema `conversations`/`messages` (Lean) vs
   `conversation_messages` (SOS)** — precisa de decisão antes de portar #6. `[KNOWN]`
2. **Falta policy INSERT em `outbox_events` no núcleo Lean** — bloqueia enfileiramento
   até portar as RPCs service_role (#7). `[KNOWN]`
3. **Nenhum worker existe hoje no Lean** — outbox nunca é produzido nem consumido. `[KNOWN]`
4. **Inbox Lean é mock puro; webhook só faz `console.log`** — slice ponta-a-ponta quebrado. `[KNOWN]`
5. **Duas stacks (A Supabase/Fastify vs B Prisma/NextAuth) coexistem** — risco de
   execução paralela; manter B congelada. `[KNOWN]`

---

## 4. Conjunto mínimo recomendado para o primeiro slice inbound

Ports #1, #2, #3, #4 (webhook→ingest→dedupe) + #6/#7 (tabelas núcleo + RPCs) +
#8/#9 (worker + gateway pg, com gateway fake em Lab) + #10 (leitura cockpit) +
#11/#12 (gateway mock + componentes). Tudo stubbable, `OUTBOUND_MODE=stub`,
`CAPI_MODE=disabled`. **Aguarda `GO ONDA 1`.**
