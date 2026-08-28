# Contrato de Identidade via JWT (NextAuth ⇄ API)

> Estado: proposta ativa (Onda 1, item 2). Ambiente: **Lab/Lean**.
> Repositório: `Sales-OS-Lean`. Branch base: `codex/lean-foundation` (`d5a1eca`).
> Natureza: apenas identidade assinada. Nenhuma credencial, número, WABA, envio
> ou CAPI é tocado por este contrato.

## Objetivo

Substituir a identidade explícita do Lab (o header em texto plano
`x-lab-actor-id`) por uma identidade **verificável** derivada da sessão oficial
do NextAuth. O token de sessão passa a transportar claims assinadas (HS256) que
a API verifica com o segredo partilhado `NEXTAUTH_SECRET`, em vez de confiar num
header não autenticado.

O header `x-lab-actor-id` (e o `x-organization-id`) permanecem **exclusivamente**
como _test double_ dentro do Docker Lab. Fora do Lab a API **deve** exigir o JWT
verificado e ignorar/rejeitar esses headers.

## Claims

O JWT é o token de sessão do NextAuth (estratégia `jwt`), assinado em **HS256**
com `NEXTAUTH_SECRET`. Claims relevantes para identidade:

| Claim   | Tipo     | Origem                              | Obrigatória | Notas |
|---------|----------|-------------------------------------|-------------|-------|
| `sub`   | `string` | NextAuth (default) = `User.id` (cuid) | Sim       | Identificador do utilizador. `token.id` é mantido em paralelo por retro-compatibilidade e tem o mesmo valor. |
| `id`    | `string` | `token.id` (espelha `sub`)          | Sim         | Mantido para código existente que lê `token.id`. |
| `role`  | `string` | `User.role`                         | Sim         | `ADMIN` \| `VENDEDOR`. |
| `orgId` | `string` (uuid) | `User.organizationId` (Prisma, Lab-only) | **Não** (fail-closed) | Emitida **apenas** quando o utilizador tem `organizationId`. Quando ausente, o claim é **omitido** do token. |

Claims padrão do NextAuth (`iat`, `exp`, `jti`, `name`, `email`, `picture`)
continuam presentes. `maxAge` da sessão: 30 dias.

### Contrato de comportamento do `orgId` (fail-closed)

- Se `User.organizationId` for `null`/ausente → o callback `jwt` **não** define
  `token.orgId` (e remove qualquer valor herdado).
- Um JWT **sem** `orgId` é um token válido para autenticação de utilizador, mas
  **não** carrega escopo de tenant.
- A API, fora do Lab, **deve rejeitar** (403) qualquer pedido a recurso
  multitenant cujo JWT não contenha `orgId`. Nunca deve inferir, adivinhar ou
  usar um tenant por omissão.

## Como a API verifica (lado do consumidor — Item 3)

1. Ler o token da sessão NextAuth. Em ambiente Next, `getToken({ req, secret })`
   de `next-auth/jwt` desencripta/verifica e devolve as claims. Numa API
   independente (Fastify), verificar o JWT HS256 com `NEXTAUTH_SECRET`
   (mesma chave; algoritmo `HS256`).
2. Validar assinatura e `exp`. Rejeitar (401) se inválido/expirado.
3. Extrair identidade: `sub` (user id) e `role`.
4. Extrair escopo: `orgId`.
   - **Fora do Lab:** se `orgId` ausente → **403** (fail-closed). Usar `orgId`
     do token como único escopo de tenant. Ignorar headers `x-organization-id`
     e `x-lab-actor-id`.
   - **No Lab** (flag explícita, ex. `LAB_MODE=true`/`APP_ENV=lab`): é permitido
     aceitar `x-lab-actor-id` + `x-organization-id` como _test double_ quando não
     há JWT, exclusivamente para os testes de isolamento do repositório. Esta
     porta **nunca** deve estar ativa fora do Lab.
5. Aplicar o escopo na camada de dados (ex.: `set_config('request.jwt.claim.sub', …)`
   / filtro por `organization_id`) usando os valores **verificados**, não os
   headers.

> `x-organization-id` só **nomeia** escopo; não autentica em produção. A
> autenticação de escopo vem sempre do `orgId` assinado.

## Variáveis de ambiente

| Variável          | Uso                                                       |
|-------------------|-----------------------------------------------------------|
| `NEXTAUTH_SECRET` | Chave HS256 partilhada entre o app Next e a API. Lida **apenas** de ambiente; nunca hardcoded. `.env.example` traz apenas um placeholder de desenvolvimento. |

## Reconciliação de tenancy (por que `orgId` é Lab-only e nullable)

Existem **dois** sistemas de identidade sem ponte:

- **NextAuth/Prisma** — `model User` (ids cuid, login por credenciais). **Não**
  tinha campo de organização e **não** existe `model Organization`.
- **Supabase multitenant** — `public.organizations` (uuid) e
  `public.organization_members` referenciam `auth.users` (uuid), com RLS via
  `private.is_organization_member(auth.uid())`.

Não há mapeamento existente entre o `User` cuid do Prisma e o `auth.users` uuid
do Supabase. Para não inventar um tenant id real (proibido), adicionou-se um
campo **nullable** `organizationId String?` ao `model User` do Prisma,
**exclusivo do Lab**: nunca semeado com um tenant real, nunca aplicado a uma base
real (`prisma generate`, **não** `migrate deploy`). Enquanto a ponte
Prisma⇄Supabase não existir, `organizationId` fica `null` e o claim `orgId` é
omitido — mantendo o comportamento **fail-closed** descrito acima.

## Fonte da verdade (lado do produtor — Item 2, este contrato)

- `prisma/schema.prisma` → `model User.organizationId String?` (Lab-only).
- `src/lib/auth/config.ts` → `authorize()` devolve `organizationId`; callback
  `jwt` define `token.orgId` só quando presente; callback `session` copia
  `orgId` para `session.user` só quando presente.
- `src/lib/auth/types.ts` → augmenta `Session.user`, `User` e `JWT` com os
  campos acima (`orgId` opcional).

## Limites ativos respeitados (SECURITY — verbatim da baseline)

- Proibido usar número, token, webhook ou credencial real no Lab.
- Proibido enviar mensagem, criar template, disparar CAPI ou alterar campanhas.
- Qualquer mudança de WABA/produção depende de autorização explícita e evidência de Lab.
