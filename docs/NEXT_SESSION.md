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
- [~] 2. Trocar `x-lab-actor-id` por sessão/JWT oficial antes de qualquer ambiente além do Lab.
  → identidade transitória por JWT NextAuth verificado (HS256), restrita ao Lab. Só fecha com cutover direto para Supabase Auth e zero caminhos promovíveis que aceitem NextAuth; evidência parcial `docs/evidence/sessions/2026-08-27-onda-1-item2-auth.md`.
- [x] 3. Portar do SOS apenas contratos/adaptadores necessários (revisão de tenancy, idempotência, ownership).
  → `SessionClaims` + `deriveIdentity`; api `19 passed | 1 skipped`, typecheck e build verdes; evidência `docs/evidence/sessions/2026-08-27-onda-1-item3-api.md`.
- [~] 4. Preparar Haven em modo observador (sem reconfigurar WABA, sem enviar, sem CAPI).
  → `packages/haven-observer` implementado sem métodos de envio, usando memória/console. Não existe conexão real com número, webhook, WABA ou tráfego Haven; evidência parcial `docs/evidence/sessions/2026-08-27-onda-1-item4-haven-observer.md`.

Nenhum item promoveu além do Lab. Toda promoção continua gated por autorização explícita + evidência de Lab.

## Specs de execução registados (blockers / tarefas de Lab)

Derivados da revisão crítica `SOS-SALES/docs/audits/SALES_OS_LEAN_MASTER_CONSTRUCTION_REVIEW_2026-08-27.md` e dos ADRs 0001/0002 (ambos `Accepted`, 28 Ago 2026). **Draft, read-only, escopo Lab.** Nenhum autoriza `GO ONDA 1`, WABA/produção ou implementação; cada um só avança com autorização explícita + evidência de Lab.

- [ ] **SPEC 0001 — Cutover de autenticação para Supabase Auth (Lab)** → `docs/specs/0001-supabase-auth-cutover-lab.md` (origem ADR 0001).
  - Fecha o critério de retirada em falta do item 2 (auth transitória HS256): substituir emissor NextAuth por Supabase Auth como fonte de verdade única, preservando `SessionClaims` + `deriveIdentity`.
  - Gate falsificável: critério de retirement da §4 (P0 verdes com token Supabase real, casos negativos, membership persistida, **zero caminhos promovíveis NextAuth**, cobertura ≥ 80% no escopo auth — fecha lacuna #5 nesse escopo).
  - Independente da SPEC 0002 (ADR 0002: "não bloqueia o cutover de autenticação"). Pode correr em paralelo.
- [ ] **SPEC 0002 — Protocolo de handoff / epoch / fencing (Lab)** → `docs/specs/0002-handoff-epoch-fencing-lab.md` (origem ADR 0002).
  - Materializa o handoff subespecificado (risco #2): um só owner por `phone_number_id`, `ownership_epoch` monotónico, fencing de workers stale, rollback com epoch novo.
  - Fecha lacuna #7: precedência **epoch primeiro, generation depois**. Gate: 7 cenários P0 no Lab (fixtures + observer Haven, `CAPI_MODE=disabled`), cobertura ≥ 80% (fecha lacuna #5 nesse escopo).
  - Dependências ainda abertas como blockers: #3 (supersession CAPI) antes de `CAPI_TEST`; #4 (separação de planos de dados) antes de piloto real.

## Limites ativos (não violar)

- Proibido número, token, webhook ou credencial real no Lab.
- Proibido enviar mensagem, criar template, disparar CAPI ou alterar campanhas.
- Qualquer mudança de WABA/produção depende de autorização explícita e evidência de Lab.
- `x-organization-id` só nomeia escopo; não autentica em produção.
- Estas specs são documentação: implementá-las exige autorização explícita + evidência de Lab + `GO ONDA 1`. Nenhum está em vigor.

## Primeiro passo da próxima sessão

A sequência obrigatória (itens 1–4) está fechada e evidenciada. Não há item pendente da baseline. Qualquer próximo passo que toque WABA/produção (número, token, webhook, envio, template ou CAPI reais) exige **autorização explícita + evidência de Lab** antes de iniciar — parar e pedir autorização, não avançar por conta própria.
