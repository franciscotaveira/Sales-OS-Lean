# ADR 0001 — Ponte de autenticação NextAuth → Supabase Auth

- **Estado:** Accepted — cutover direto no Lab
- **Data:** 28 Ago 2026
- **Origem:** Risco crítico #1 da revisão `SOS-SALES/docs/audits/SALES_OS_LEAN_MASTER_CONSTRUCTION_REVIEW_2026-08-27.md`
- **Decisores:** Francisco Taveira (owner) + revisão técnica Codex

## Contexto

Existe uma dívida transitória entre a baseline implementada e o alvo canónico:

- **Baseline (fechada e evidenciada)** — `NEXT_SESSION.md` item 2: identidade derivada de **JWT NextAuth verificado (HS256)**, caminho Lab atrás de gate. Evidência: `docs/evidence/sessions/2026-08-27-onda-1-item2-auth.md`.
- **Alvo (canónico)** — §3.2 / ADR 2 do Prompt Mestre: **Supabase Auth/JWT validado pelo Fastify** como fonte de verdade; RBAC + RLS por `workspace_id`. NextAuth classificado `RETIRE_AFTER_PARITY`.

Uma etapa transitória não é uma contradição fatal, mas foi marcada como fechada sem critério falsificável de retirada.

## Problema a decidir

Como transitar de NextAuth (HS256) para Supabase Auth sem quebrar a identidade já portada (`SessionClaims` + `deriveIdentity`, item 3), e qual o critério objetivo para aposentar NextAuth.

## Decisão

Fazer **cutover direto para Supabase Auth no Lab** antes de qualquer ambiente externo. Preservar `SessionClaims` e `deriveIdentity` como contrato de domínio, adaptando emissor e claims. Não aceitar NextAuth e Supabase simultaneamente sem necessidade produtiva concreta.

## Requisitos que qualquer opção tem de satisfazer

- Paridade de claims explícita: que campos NextAuth mapeiam para que campos Supabase, e como o Fastify os valida.
- Estratégia de cutover: sequência, ponto de rollback, e o que acontece a sessões vivas no corte.
- **Critério de retirement falsificável** para sair de `RETIRE_AFTER_PARITY` (ex.: N cenários de identidade P0 verdes sob Supabase Auth em Lab, zero caminhos que ainda emitam/aceitem JWT NextAuth).
- Frontend nunca toca `service_role` nem segredos (invariante do Prompt Mestre).

## Consequências

O trabalho HS256 permanece evidência de contrato/teste, não mecanismo promovível. Nenhuma onda que dependa de identidade além do Lab avança até: cenários P0 verdes com token Supabase real; issuer/audience/assinatura/expiração validados; membership persistida autorizando o tenant; e zero caminhos que emitam/aceitem JWT NextAuth.

## Limites (não violar)

Nada neste ADR autoriza tocar número/token/webhook/CAPI reais. Qualquer passo nesse sentido exige autorização explícita + evidência de Lab.
