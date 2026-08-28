# NEXT_SESSION — Handoff Onda 0 → Onda 1

Data: 27 Ago 2026
Repositório: `Sales-OS-Lean`
Branch: `codex/lean-foundation` (commit base `d5a1eca`)
Estado geral: **Sequência obrigatória (itens 1–4) fechada e evidenciada** sobre fundação já construída. Promoção além do Lab continua gated por autorização explícita.

## O que foi feito nesta sessão (Onda 0, leitura apenas)

- `docs/reuse-manifest.md` — manifesto de reuso (SOS Sales como fonte de reuso seletivo, não dependência de runtime).
- `docs/evidence/sessions/2026-08-27-onda-0.md` — inventário técnico read-only para alimentar o gate.
- Este handoff.

Nenhuma alteração de runtime, credencial, WABA, envio ou CAPI foi feita.

## Estado da fundação (confirmado)

- Next.js (app router) + NextAuth `withAuth` + Prisma + PostgreSQL; monorepo pnpm.
- `apps/api` Fastify (`/health`, `/ready`) com repositório Postgres para Lab; não inicia fora de testes sem `DATABASE_APP_URL`.
- `packages/contracts` Zod (envelope de erro rastreável + saúde).
- Docker Lab isolado (`web`, `api`, `postgres`, `redis`), modos seguros `OUTBOUND_MODE=stub` e `CAPI_MODE=disabled`.
- Migration multiempresa em `supabase/migrations/`; provas RLS A/B (`pnpm lab:db:test-rls`) e persistência API→Postgres→RLS (`pnpm lab:test:persistence`).
- `pnpm typecheck` passa com zero erros (dívida de 134 erros resolvida sem `any`/`skip`/exclusão).

## Sequência obrigatória (da baseline) — fechada e evidenciada

- [x] 1. Fechar o build completo do Next em ambiente controlado.
  → `pnpm build` `EXIT=0`; evidência `docs/evidence/sessions/2026-08-27-onda-1-build.md`.
- [x] 2. Trocar `x-lab-actor-id` por sessão/JWT oficial antes de qualquer ambiente além do Lab.
  → identidade derivada de JWT NextAuth verificado (HS256), caminho Lab atrás de gate; evidência `docs/evidence/sessions/2026-08-27-onda-1-item2-auth.md`.
- [x] 3. Portar do SOS apenas contratos/adaptadores necessários (revisão de tenancy, idempotência, ownership).
  → `SessionClaims` + `deriveIdentity`; api `19 passed | 1 skipped`, typecheck e build verdes; evidência `docs/evidence/sessions/2026-08-27-onda-1-item3-api.md`.
- [x] 4. Conectar Haven só em modo observador (sem reconfigurar WABA, sem enviar, sem CAPI).
  → `packages/haven-observer` sem métodos de envio; evidência `docs/evidence/sessions/2026-08-27-onda-1-item4-haven-observer.md`.

Nenhum item promoveu além do Lab. Toda promoção continua gated por autorização explícita + evidência de Lab.

## Limites ativos (não violar)

- Proibido número, token, webhook ou credencial real no Lab.
- Proibido enviar mensagem, criar template, disparar CAPI ou alterar campanhas.
- Qualquer mudança de WABA/produção depende de autorização explícita e evidência de Lab.
- `x-organization-id` só nomeia escopo; não autentica em produção.

## Primeiro passo da próxima sessão

A sequência obrigatória (itens 1–4) está fechada e evidenciada. Não há item pendente da baseline. Qualquer próximo passo que toque WABA/produção (número, token, webhook, envio, template ou CAPI reais) exige **autorização explícita + evidência de Lab** antes de iniciar — parar e pedir autorização, não avançar por conta própria.
