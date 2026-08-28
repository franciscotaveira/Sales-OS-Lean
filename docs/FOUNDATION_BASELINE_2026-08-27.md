# Sales OS Lean — baseline da fundação

Data: 27 Ago 2026  
Status: Onda 1A/1B em execução

## Decisão de execução

O Lean é o checkout de implementação. SOS Sales é uma fonte de referência e reuso seletivo, não uma dependência de runtime, e não recebe alterações nesta onda.

## O que já está operacional nesta baseline

- `pnpm install` reproduzível com `pnpm-lock.yaml` versionado.
- Ambiente de desenvolvimento explicitamente seguro: `OUTBOUND_MODE=stub` e `CAPI_MODE=disabled`.
- API Fastify mínima em `apps/api`, com `/health` e `/ready`.
- API Fastify com repositório Postgres para Lab; fora de testes ela não inicia sem `DATABASE_APP_URL`. O `LabStore` sobrevive apenas como dublê de testes unitários.
- Contratos Zod em `packages/contracts`, incluindo envelope de erro rastreável e resposta de saúde.
- Docker Lab isolado (`web`, `api`, `postgres`, `redis`), sem credencial, envio, webhook ou chamada Meta.
- Migration multiempresa versionada em `supabase/migrations/`, aplicada e exercitada exclusivamente no Postgres do Docker Lab.
- Prova local de RLS A/B: um operador de A vê somente o lead de A e não altera o lead de B (`pnpm lab:db:test-rls`).
- Prova API → Postgres → RLS: criação em A persiste, leitura cruzada é vazia e escrita cruzada devolve `403 FORBIDDEN` (`pnpm lab:test:persistence`).

## Dívida herdada resolvida

O typecheck inicial da UI falhava com 134 erros. A causa era código gerado/incompleto: imports ausentes, símbolos inexistentes, tipos incompatíveis e stores referenciadas mas não presentes. Os reparos foram aplicados sem `any` global, `skip` ou exclusão permanente de arquivos.

Resultado: `pnpm typecheck` passa com zero erros. A promoção ainda depende de fechar o build completo e substituir os mocks por dados reais protegidos por RLS.

## Sequência obrigatória

1. Fechar o build completo do Next em ambiente controlado.
2. Trocar a identidade explícita do Lab (`x-lab-actor-id`) por sessão/JWT oficial antes de qualquer ambiente além do Lab.
3. Portar do SOS apenas contratos/adaptadores necessários, com revisão de tenancy, idempotência e ownership.
4. Conectar Haven somente no modo observador, sem reconfigurar WABA, sem enviar mensagens e sem CAPI.

## Limites ativos

- Proibido usar número, token, webhook ou credencial real no Lab.
- Proibido enviar mensagem, criar template, disparar CAPI ou alterar campanhas.
- Qualquer mudança de WABA/produção depende de autorização explícita e evidência de Lab.
- O schema `auth` em `docker/postgres/init/` é um stub exclusivo do Docker Lab para provar RLS; não é uma migração nem um substituto de Supabase Auth.
- `x-organization-id` apenas aponta o escopo solicitado; ele não concede acesso. No Lab, o banco valida a relação de `x-lab-actor-id` com a organização via RLS. Esse header não é um mecanismo de autenticação de produção.
