# Evidência de sessão — Onda 1, item 3 (portar contratos/adaptadores do SOS)

Data: 27 Ago 2026
Repositório: `Sales-OS-Lean`
Branch: `codex/lean-foundation` (commit base `d5a1eca`)
Natureza: portes de contrato/adaptador em ambiente controlado (Lean). Nenhuma alteração de runtime, credencial, WABA, envio ou CAPI.

## Objetivo

Fechar o **item 3 da sequência obrigatória** da baseline
(`docs/FOUNDATION_BASELINE_2026-08-27.md`): "Portar do SOS apenas
contratos/adaptadores necessários, com revisão de tenancy, idempotência e
ownership". A entrega troca a confiança cega em `x-lab-actor-id` por uma
identidade derivada de um JWT NextAuth verificado (HS256), mantendo o caminho
Lab-only atrás de um gate explícito.

## Escopo portado (mínimo necessário)

- `packages/contracts/src/index.ts` — `SessionClaimsSchema` + tipo
  `SessionClaims` (`sub` uuid, `orgId` uuid, `role` enum `ADMIN`/`VENDEDOR`).
  Contrato Zod reutilizável, sem dependência de runtime nova.
- `apps/api/src/auth.ts` — verificador fail-closed `verifySessionToken`
  (HS256 via `node:crypto`, sem dependência nova) e `deriveIdentity`:
  - Qualquer header `Authorization` presente exige `Bearer <jwt>` válido
    (senão `401 AUTH_REQUIRED`); exige `NEXTAUTH_SECRET` (senão
    `500 INTERNAL_ERROR`); identidade derivada de `orgId`/`sub`/`role` do JWT.
  - Sem header `Authorization`, o caminho Lab (`x-organization-id` +
    `x-lab-actor-id` UUID, role `VENDEDOR`) só é aceito quando
    `isLabHeaderIdentityEnabled` é verdadeiro (`LAB_TRUST_HEADER_IDENTITY==='true'`
    e `NODE_ENV==='test'` ou `APP_ENV` em `lab`/`test`); senão `401`.
- `apps/api/src/server.ts` — rotas de domínio derivam identidade via
  `deriveIdentity(request)`; `POST /v1/conversations/:conversationId/messages`
  permanece bloqueado por design (`409 INTEGRATION_UNAVAILABLE`).

Revisão de tenancy/idempotência/ownership: o escopo da organização passa a vir
de um claim assinado (não de um header não autenticado); o store Lab continua
sem vazar entre organizações; a rota de mensagens continua sempre `409` (nenhum
envio, template, webhook, WABA ou CAPI nesta camada).

## Comandos e resultados

- Comando: `cd apps/api && pnpm test` (vitest)
  - Resultado: **`Test Files 2 passed | 1 skipped (3)`**,
    **`Tests 19 passed | 1 skipped (20)`**.
  - Log Pino do run confirma o contrato Lab: `POST /v1/pipeline/leads` → `201`;
    `GET /v1/conversations` com Bearer inválido → `401`;
    `POST /v1/conversations/:conversationId/messages` → `409`.
  - `test/auth.test.ts` (16 testes) cobre `verifySessionToken` e
    `deriveIdentity`, incluindo Bearer válido → `201` com
    `data.organizationId === ORG_ID` e Bearer inválido → `401 AUTH_REQUIRED`.
- Comando: `cd apps/api && pnpm typecheck` (`tsc --noEmit`)
  - Resultado: **`TypeScript: No errors found`**.
- Comando (raiz): `pnpm typecheck`
  - Resultado: **`TypeScript: No errors found`** (workspace inteiro).
- Comando (raiz): `pnpm build`
  - Resultado: **`EXIT=0`** (build de produção do Next concluído). Apenas
    warnings de ESLint (nenhum erro); `✓ Generating static pages (15/15)`; tabela
    de rotas gerada; `ƒ Middleware 50.5 kB`. Consistente com o `EXIT=0` do item 1
    (`2026-08-27-onda-1-build.md`) — o porte do item 3 não regrediu o build.
    A rota `ƒ /api/webhooks/meta` continua apenas gerada, **não** exercitada:
    nenhuma credencial/token/número/webhook real, nenhuma chamada Meta/WABA/CAPI,
    nenhum envio/template.

## Ambiente

- Node: `v24.11.0`
- pnpm: `10.23.0`
- TypeScript: `5.8.2`
- vitest: `3.2.7`
- Prisma Client: `v5.22.0`
- `git rev-parse --short HEAD`: `d5a1eca`
- Branch: `codex/lean-foundation`

## Conclusão

**Item 3 da sequência obrigatória fechado.** Os contratos/adaptadores
necessários foram portados do SOS com identidade derivada de JWT verificado,
mantendo tenancy por claim assinado, o caminho Lab atrás de gate e a rota de
mensagens bloqueada por design. Suite api verde (`19 passed | 1 skipped`),
typecheck da api e do workspace sem erros.

## Limites ativos respeitados (SECURITY — verbatim da baseline)

- Proibido usar número, token, webhook ou credencial real no Lab.
- Proibido enviar mensagem, criar template, disparar CAPI ou alterar campanhas.
- Qualquer mudança de WABA/produção depende de autorização explícita e evidência de Lab.
