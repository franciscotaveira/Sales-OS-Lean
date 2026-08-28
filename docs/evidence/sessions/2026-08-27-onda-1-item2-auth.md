# Evidência de sessão — Onda 1, item 2 (identidade via sessão/JWT)

Data: 27 Ago 2026
Repositório: `Sales-OS-Lean`
Branch: `codex/lean-foundation` (commit base `d5a1eca`)
Natureza: identidade assinada em ambiente controlado (Lean). Nenhuma alteração
de runtime, credencial, WABA, envio ou CAPI. Nenhuma migração aplicada a base
real.

## Objetivo

Trocar a identidade explícita do Lab (o header em texto plano `x-lab-actor-id`)
por sessão/JWT oficial antes de qualquer ambiente além do Lab. O token de sessão
do NextAuth passa a transportar uma identidade verificável (HS256 via
`NEXTAUTH_SECRET`) para que a API derive identidade de claims assinadas em vez de
confiar num header não autenticado.

Contrato de claims estabelecido (partilhado com o item 3 — API):
`sub` (user id), `role` (`ADMIN`|`VENDEDOR`) e `orgId` (uuid do tenant).

## O que mudou e por quê

- `prisma/schema.prisma` — adicionado `organizationId String?` (nullable, sem
  default) ao `model User`. É a fonte do escopo de tenant no lado do produtor.
  Nullable por design: sustenta o comportamento fail-closed (ausência ⇒ claim
  omitido).
- `src/lib/auth/config.ts` — `authorize()` passa a devolver `organizationId`; o
  callback `jwt` define `token.orgId` **apenas** quando presente (e remove valor
  herdado quando ausente); o callback `session` copia `orgId` para
  `session.user` **apenas** quando presente. `token.id`/`sub` e `role`
  mantidos.
- `src/lib/auth/types.ts` — augmentação dos tipos `Session.user`, `User` e `JWT`
  com `orgId?`/`organizationId?` (opcional, honesto quanto ao fail-closed).
  Removidos os casts `as any` no callback `session` graças aos tipos.
- `docs/contracts/JWT_IDENTITY_CONTRACT.md` — contrato completo (claims, HS256,
  `NEXTAUTH_SECRET`, verificação pela API, comportamento Lab vs produção) para o
  item 3 implementar a verificação de forma independente.

`src/middleware.ts` — **sem alteração**. O middleware apenas exige token para as
rotas de dashboard e deixa `/api/*` tratar a própria autenticação. A imposição
de `orgId` (rejeitar 403 fora do Lab quando ausente) é responsabilidade da API,
conforme o contrato — não do middleware web.

## Reconciliação de tenancy + decisão

Investigação confirmou **dois** sistemas de identidade sem ponte:

- NextAuth/Prisma: `model User` (ids cuid, login por credenciais). Não tinha
  campo de organização; não existe `model Organization`.
- Supabase multitenant: `public.organizations` (uuid) e
  `public.organization_members` referenciam `auth.users` (uuid), com RLS via
  `private.is_organization_member(auth.uid())`
  (`supabase/migrations/202608270001_lean_multitenant_core.sql`).

Não há mapeamento entre o `User` cuid do Prisma e o `auth.users` uuid do
Supabase. **Decisão (Lab-safe):** adicionar `organizationId String?` nullable ao
`model User` do Prisma, exclusivo do Lab, **nunca** semeado com um tenant real e
**nunca** aplicado a uma base real (`prisma generate`, não `migrate deploy`).
Enquanto a ponte Prisma⇄Supabase não existir, o campo fica `null`, o claim
`orgId` é omitido, e a API deve rejeitar fora do Lab (**fail-closed**). Recusou-se
inventar um tenant id hardcoded (proibido pelas regras de segurança).

## Comando(s) de verificação e resultado

- `pnpm prisma generate` → **OK** (Prisma Client v5.22.0 gerado). Não foi
  executado `migrate deploy` nem qualquer aplicação a base real.
- `pnpm typecheck` → **2 erros**, ambos **fora** do escopo deste item e
  pertencentes a workstreams irmãs ainda em curso:
  - `apps/api/src/auth.ts(2,36)`: `Module '"@sales-os-lean/contracts"' has no
    exported member 'SessionClaims'` (item 3 — API/contracts).
  - `packages/haven-observer/src/schema.ts(11,38)`: `Cannot find module
    '@sales-os-lean/contracts'` (item 4 — pacote Haven observer).
  Nenhum erro em `src/**`, `prisma/**` ou `docs/**` (arquivos deste item). As
  alterações do item 2 compilam limpas; os dois erros resolvem-se quando os
  itens 3 e 4 publicarem os exports de `@sales-os-lean/contracts`.

## Ambiente

- Node: `v24.11.0`
- pnpm: `10.23.0`
- `git rev-parse --short HEAD`: `d5a1eca`
- Branch: `codex/lean-foundation`

## Conclusão

Identidade de sessão passa a carregar `sub`/`role`/`orgId` assinados (HS256), com
`orgId` fail-closed. Contrato documentado para a API verificar sem depender do
header `x-lab-actor-id` fora do Lab. Sem alterações de runtime, credenciais,
WABA, envio ou CAPI. Migração de tenancy permanece Lab-only e não foi aplicada a
nenhuma base real.

## Limites ativos respeitados (SECURITY — verbatim)

- Proibido usar número, token, webhook ou credencial real no Lab.
- Proibido enviar mensagem, criar template, disparar CAPI ou alterar campanhas.
- Qualquer mudança de WABA/produção depende de autorização explícita e evidência de Lab.
- `x-organization-id` só nomeia escopo; não autentica em produção.
