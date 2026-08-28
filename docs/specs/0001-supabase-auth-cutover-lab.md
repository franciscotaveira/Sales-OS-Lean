# SPEC 0001 — Cutover de autenticação para Supabase Auth (Lab)

- **Tipo:** spec de execução read-only (nenhum código escrito nesta sessão, nenhuma alteração de runtime/WABA/produção).
- **Estado:** Draft — pronto para execução no Lab quando autorizado.
- **Data:** 28 Ago 2026
- **Origem:** ADR `docs/adr/0001-ponte-nextauth-supabase-auth.md` (Accepted — cutover direto no Lab).
- **Base:** `codex/lean-foundation` (commit base `d5a1eca`); baseline HS256 evidenciada em `docs/evidence/sessions/2026-08-27-onda-1-item2-auth.md`.
- **Decisores:** Francisco Taveira (owner) + revisão técnica Codex.

> Esta spec detalha COMO executar a decisão do ADR 0001. Não a reabre. Só se aplica ao Lab.

---

## Objetivo

Substituir o emissor transitório (JWT NextAuth HS256) por **Supabase Auth como fonte de verdade única** no Lab, preservando `SessionClaims` + `deriveIdentity` como contrato de domínio, sem nenhum caminho promovível que aceite ou emita JWT NextAuth ao terminar.

## Não-objetivos (fora do escopo)

- Tocar número/token/webhook/CAPI reais.
- Habilitar Supabase Auth em qualquer ambiente além do Lab.
- Alterar o modelo de tenancy/RLS já provado (`pnpm lab:db:test-rls`); esta spec **consome** RLS por `workspace_id`, não o redesenha.
- Migração de utilizadores reais (Lab usa contas de teste sintéticas).

---

## Estado atual `[KNOWN]`

- Identidade derivada de JWT NextAuth verificado (HS256), caminho Lab atrás de gate.
- `SessionClaims` + `deriveIdentity` portados do SOS (item 3), `api 19 passed | 1 skipped`.
- Frontend Next.js (`withAuth`) + Fastify valida o token e deriva identidade.

## Estado alvo `[KNOWN alvo do ADR]`

- Supabase Auth emite o JWT; Fastify valida **issuer, audience, assinatura (JWKS/`RS256`) e expiração**.
- RBAC por claim + RLS por `workspace_id` (membership persistida autoriza o tenant).
- Zero caminhos que emitam ou aceitem JWT NextAuth.

---

## 1. Mapa de paridade de claims (falsificável)

Produzir uma tabela explícita `NextAuth → Supabase` e mantê-la em evidência. Campos mínimos a mapear:

| Domínio (`SessionClaims`) | Origem NextAuth (HS256) | Origem Supabase Auth | Validação no Fastify |
|---|---|---|---|
| `sub` / actor id | `sub` do JWT NextAuth | `sub` do JWT Supabase | presente, não vazio |
| `workspace_id` / tenant | claim custom emitida pelo NextAuth | `app_metadata` / claim custom Supabase | membership persistida confirma acesso |
| papéis / RBAC | claim custom | `app_metadata.roles` (ou tabela membership) | mapeado para autorização |
| `email` (identificação) | `email` | `email` | opcional, nunca usado como authz sozinho |
| `iss` | interno NextAuth | URL do projeto Supabase | igualdade estrita |
| `aud` | interno | audience configurada | igualdade estrita |
| `exp` / `iat` | HS256 | RS256/JWKS | não expirado, skew mínimo |

Critério da secção: `deriveIdentity` produz o **mesmo `SessionClaims` de domínio** a partir de um token Supabase real que produzia a partir do NextAuth, para os cenários P0 de identidade. Divergência = bloqueio.

## 2. Como o Fastify valida o token Supabase

- Obter chave pública via **JWKS do projeto Supabase** (cache com rotação), não segredo partilhado.
- Validar assinatura + `iss` + `aud` + `exp`/`nbf` antes de qualquer lógica de negócio.
- Rejeitar token cujo `workspace_id`/tenant não tenha **membership persistida** — `x-organization-id` só nomeia escopo, nunca autentica.
- Falha fechada: token ausente/inválido → 401, sem fallback para NextAuth.
- Frontend nunca toca `service_role` nem segredos (invariante do Prompt Mestre).

## 3. Sequência de cutover (Lab) + ponto de rollback

1. Introduzir validador Supabase **em paralelo, atrás de flag**, sem remover NextAuth ainda (permite testar paridade lado a lado).
2. Correr os cenários P0 de identidade com token Supabase real emitido no Lab; comparar `SessionClaims` derivados contra a baseline HS256.
3. **Ponto de corte:** ativar Supabase como único emissor aceite; NextAuth passa a rejeitado em qualquer caminho promovível.
4. Remover o caminho de emissão/aceitação NextAuth do código promovível (o trabalho HS256 fica como evidência de contrato/teste, não mecanismo).
5. **Sessões vivas no corte:** invalidar sessões NextAuth em curso (forçar re-login via Supabase). Definir explicitamente que nenhuma sessão NextAuth sobrevive ao corte.
6. **Ponto de rollback:** enquanto a flag existir (passos 1–3), reverter = desligar validador Supabase e reativar NextAuth. Após o passo 4 (remoção), rollback exige re-introduzir o caminho — por isso o passo 4 só ocorre depois de P0 verde e estável.

## 4. Critério de retirement falsificável (sair de `RETIRE_AFTER_PARITY`)

NextAuth só é considerado aposentado quando **todos** verdadeiros, com evidência:

- [ ] Todos os N cenários P0 de identidade verdes sob token **Supabase real** no Lab.
- [ ] Issuer, audience, assinatura (JWKS) e expiração validados e testados (incluindo casos negativos: token expirado, `aud` errado, assinatura inválida → 401).
- [ ] Membership persistida autoriza o tenant; token sem membership é rejeitado.
- [ ] **Zero** caminhos promovíveis que emitam ou aceitem JWT NextAuth (verificação estática + teste que prova rejeição de um JWT NextAuth válido).
- [ ] Gate de cobertura ≥ 80% nos módulos de auth/identidade (fecha lacuna #5 no escopo auth).

Falha em qualquer item = NextAuth permanece `RETIRE_AFTER_PARITY`; nenhuma onda dependente de identidade além do Lab avança.

## 5. Evidência a produzir

- `docs/evidence/sessions/<data>-supabase-auth-cutover.md`: tabela de paridade preenchida, saída dos P0 com token Supabase, casos negativos, prova de zero-NextAuth, número de cobertura.

## 6. Riscos e mitigação

- **Divergência de claims silenciosa** → teste de paridade lado a lado obrigatório antes do corte.
- **Rotação de JWKS** → cache com refresh; caso negativo testado.
- **Sessão viva órfã** → invalidação explícita no corte (passo 5).

---

## Dependência com a spec de handoff

Independente. O ADR 0002 afirma: "Este ADR não bloqueia o cutover de autenticação, que pode avançar separadamente." As duas specs correm em paralelo sem acoplamento.

## Limites (não violar)

Nada nesta spec autoriza tocar número/token/webhook/CAPI reais. Se qualquer passo mover para credencial/WABA real, **parar e pedir autorização explícita + evidência de Lab** — não avançar por conta própria.
