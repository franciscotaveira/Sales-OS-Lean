# Evidência de sessão — Onda 1, item 4 (Haven em modo observador)

Data: 27 Ago 2026
Repositório: `Sales-OS-Lean`
Branch: `codex/lean-foundation` (commit base `d5a1eca`)
Natureza: scaffold em ambiente controlado (Lean). Nenhuma alteração de runtime,
credencial, WABA, envio ou CAPI.

## Objetivo

Fechar o **item 4 da sequência obrigatória**: "Conectar Haven somente no modo
observador, sem reconfigurar WABA, sem enviar mensagens e sem CAPI". O escopo é
estritamente **observer-only**: ler/ingerir/normalizar/registar sinais de
entrada — nunca enviar, publicar, criar template, disparar CAPI ou reconfigurar
WABA. A incapacidade de envio é uma garantia **estrutural**, não apenas uma
convenção.

## O que foi criado

Novo pacote `packages/haven-observer/` (`@sales-os-lean/haven-observer`,
privado, ESM):

- `package.json` — dependências: `@sales-os-lean/contracts` (`workspace:*`) e
  `zod`; devDeps `typescript` + `vitest`. Scripts `typecheck` (`tsc --noEmit`) e
  `test` (`vitest run`). Sem qualquer cliente HTTP/SDK de envio.
- `tsconfig.json` — espelha `packages/contracts` (ES2022, NodeNext, `strict`,
  `noEmit`).
- `src/config.ts` — fronteira de segurança. `HAVEN_OBSERVER_MODE = 'observer'`
  (const); `loadObserverConfig()` lança se o modo não for `observer` (guarda de
  regressão). A conexão é apenas um **placeholder de env**
  (`HAVEN_OBSERVER_SOURCE_URL`), referenciado e **nunca populado**. Comentário de
  topo documenta que qualquer caminho de saída exige autorização explícita +
  evidência de Lab.
- `src/schema.ts` — schemas Zod de **entrada** (`HavenInboundEventSchema`) e de
  **saída normalizada** (`HavenObservationSchema`, com `mode: z.literal('observer')`).
  Reutiliza `OrganizationIdSchema` de `@sales-os-lean/contracts` (sem duplicar
  contratos). Não existe nenhum schema de comando de saída.
- `src/sink.ts` — `ObservationSink` expõe apenas `record()`. Implementações
  padrão `InMemoryObservationSink` (memória) e `ConsoleObservationSink`
  (console). **Sem egress de rede.**
- `src/observer.ts` — `createObserver()` devolve um objeto `Object.freeze`d com
  exatamente `mode` e `observe`. As dependências (sink, relógio) ficam em
  closure, nunca expostas. `observe()` valida no limite (fail-closed via Zod),
  normaliza e regista no sink. **Nenhum método de envio existe.**
- `src/index.ts` — ponto de entrada; re-exporta config/schema/sink/observer.
  Comentário de topo afirma que o pacote não exporta nenhuma função de envio,
  template, CAPI ou reconfiguração de WABA.
- `test/observer.test.ts` — 3 testes (ver abaixo).

## Por que é observador-apenas (garantia estrutural de não-envio)

A superfície pública do observador é reflexivamente mínima. `createObserver()`
não é uma classe (cujos campos de instância vazariam como propriedades), mas uma
_factory_ que devolve `Object.freeze({ mode, observe })` — o sink e o relógio
são capturados em closure e nunca acessíveis a partir do objeto. Portanto:

- O objeto expõe **exatamente** `mode` (leitura) e `observe` (validar +
  normalizar + registar). Nada mais.
- Não existe — por construção — `send`, `sendMessage`, `post`, `publish`,
  `dispatch`, `emit`, `reply`, `createTemplate`, `capi`, `fireCapi`,
  `reconfigure` ou `configureWaba`.
- O sink só sabe `record()`; as implementações padrão não fazem rede.
- O modo é fixado em `'observer'` e `loadObserverConfig()` lança em qualquer
  desvio (guarda de regressão).

O teste estrutural percorre toda a cadeia de protótipos e afirma que a única
chave chamável (excluindo `constructor`) é `observe`, tornando a garantia
verificável por reflexão — não apenas documental.

## Placeholders de configuração (sem valores reais)

- `HAVEN_OBSERVER_SOURCE_URL` — **placeholder de env**, referenciado em
  `src/config.ts` mas **não populado**. Nenhum endpoint, token, número, webhook
  ou credencial real entrou no Lab.

## Comandos e resultados de teste

- `pnpm --filter @sales-os-lean/haven-observer typecheck`
  → **`TypeScript: No errors found`** (zero erros).
- `pnpm --filter @sales-os-lean/haven-observer test`
  → **Test Files 1 passed (1) / Tests 3 passed (3)**:
  1. entrada válida → observação normalizada e registada no sink
     (`mode === 'observer'`, `contactRef`, `observedAt`,
     `observationId` casando `/^obs_[0-9a-f]{32}$/`, snapshot com 1 item);
  2. entrada inválida (`organizationId: 'not-a-uuid'`) → `ZodError` (fail-closed);
  3. garantia estrutural de não-envio: nenhuma das chaves proibidas existe e a
     única capacidade chamável é `observe`.

## Ambiente

- Node: `v24.11.0`
- pnpm: `10.23.0`
- `git rev-parse --short HEAD`: `d5a1eca`
- Branch: `codex/lean-foundation`

## Impacto no lockfile

`pnpm install` (escopo do pacote) atualizou `pnpm-lock.yaml`: adicionou os blocos
de resolução de `packages/haven-observer` (incl. `@sales-os-lean/contracts` →
`link:../contracts`) e populou os blocos de dependências de `packages/contracts`
(zod/typescript/vitest), além de simplificações cosméticas de descritores de
peer de eslint. Nenhuma alteração a `pnpm-workspace.yaml` foi necessária — o glob
`packages/*` já existia. Não foi executado `pnpm build` de repositório inteiro.

## Conclusão

**Item 4 da sequência obrigatória fechado no nível de scaffold Lean.** O Haven
está ligado apenas em modo observador: valida, normaliza e regista sinais de
entrada, sendo estruturalmente incapaz de enviar. Nenhuma reconfiguração de
WABA, envio de mensagem, criação de template ou disparo de CAPI foi implementado
ou exercitado. Qualquer caminho de saída permanece gated por autorização
explícita e evidência de Lab.

## Limites ativos respeitados (SECURITY — verbatim)

- Proibido usar número, token, webhook ou credencial real no Lab.
- Proibido enviar mensagem, criar template, disparar CAPI ou alterar campanhas.
- Qualquer mudança de WABA/produção depende de autorização explícita e evidência de Lab.
- Nenhum valor real de credencial (Meta/Notion/AssemblyAI/OpenAI/Anthropic keys, `wsUrl`, tokens, phone number id, webhook url) pode entrar no Lab.
- Os campos de segredo estilo AppSettings nunca recebem valores reais. Toda a configuração vem apenas de placeholders de env.
