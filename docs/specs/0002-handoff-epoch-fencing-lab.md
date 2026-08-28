# SPEC 0002 — Protocolo de handoff / epoch / fencing (Lab)

- **Tipo:** spec de execução read-only (nenhum código escrito nesta sessão, nenhuma alteração de runtime/WABA/produção).
- **Estado:** Draft — pronto para execução e prova no Lab quando autorizado.
- **Data:** 28 Ago 2026
- **Origem:** ADR `docs/adr/0002-sos-runtime-blue-vs-nao-dependencia.md` (Accepted — SOS blue e owner único até cutover).
- **Base:** `codex/lean-foundation` (commit base `d5a1eca`).
- **Decisores:** Francisco Taveira (owner) + revisão técnica Codex.

> Esta spec detalha COMO implementar e provar, **no Lab**, o protocolo que permite (no futuro, com autorização) transferir a titularidade de um `phone_number_id` do SOS blue para o Lean. Não executa handoff real.

---

## Objetivo

Especificar e provar no Lab um protocolo de handoff com **um só owner por `phone_number_id` em qualquer instante**, usando `ownership_epoch` monotónico e fencing de workers stale, com rollback que cria epoch novo (nunca reutiliza).

## Não-objetivos (fora do escopo)

- Executar handoff real (número/token/webhook/CAPI reais).
- Enviar mensagem, criar template, disparar CAPI.
- Ativar outbound do Lean. No Lab, Lean recebe apenas **fixtures, replay ou espelhamento observer** (Haven em memória/console, sem envio).

---

## Invariante inegociável `[KNOWN]`

Em qualquer instante, para cada `phone_number_id`:

- **Um só ingress owner** e **uma só cadeia de processamento**.
- Nenhum segundo consumidor concorrente do mesmo webhook/número.
- Rollback **incrementa** o epoch, **nunca** o reutiliza.

---

## Modelo de estado

### `ownership_epoch`
- Inteiro monotónico crescente, mantido numa **autoridade central** (fonte única de verdade do epoch por `phone_number_id`).
- Cada transição de titularidade (avanço ou rollback) incrementa o epoch. Epochs nunca são reutilizados.

### Relação epoch × `control_generation` (fecha lacuna #7)
Precedência de validação definida:

1. **Epoch primeiro.** Um worker cujo `epoch` < epoch central corrente é **stale** e é rejeitado (fencing), independentemente do `control_generation`.
2. **Generation depois.** Só dentro do epoch corrente se avalia `control_generation` (versão optimista da conversa). Generation stale dentro do epoch válido → rejeição da escrita optimista, não do worker.

Resumo: `epoch` fecha a titularidade do número; `control_generation` fecha a concorrência da conversa. Epoch tem precedência.

---

## Protocolo de cutover (sequência, no Lab com fixtures)

1. **Bloquear novas claims no SOS** para o `phone_number_id` (parar de aceitar novo trabalho).
2. **Drenar e reconciliar** o trabalho em curso (outbox/worker durável em Postgres esvazia; nada em `setImmediate`/fire-and-forget).
3. **Incrementar o epoch** na autoridade central (novo epoch = corrente + 1).
4. **Ativar o Lean com o novo epoch** como owner.
5. **Rejeitar todo worker stale** (epoch antigo) — fencing: qualquer efeito tentado por worker do epoch anterior é recusado.

## Rollback

- Cria **outro epoch novo** (incrementa de novo), reativando o SOS sob esse epoch.
- Nunca reverte para o número de epoch anterior. Workers do epoch intermédio ficam fenced.

---

## Fencing (mecanismo)

- Toda operação com efeito (persistência de controlo, tentativa de outbound simulado, marcação de estado) carrega o `epoch` sob o qual foi iniciada.
- A autoridade central valida `epoch == corrente` **antes** de aplicar o efeito; caso contrário rejeita com erro determinístico (worker stale).
- Fail-closed: epoch ausente/indeterminado → rejeição, nunca aplicação por omissão.

---

## Cenários P0 a provar no Lab (fixtures/replay, sem envio real)

- [ ] **Owner único:** durante o handoff simulado, nunca há dois consumidores a aplicar efeito no mesmo `phone_number_id`.
- [ ] **Drenagem:** trabalho em curso no SOS conclui/reconcilia antes de o Lean assumir; zero perdas, zero duplicados.
- [ ] **Fencing de stale:** worker do epoch antigo tenta aplicar efeito após o corte → rejeitado.
- [ ] **Precedência epoch×generation:** worker com epoch stale é rejeitado mesmo com `control_generation` válido; e generation stale dentro do epoch válido rejeita só a escrita optimista.
- [ ] **Rollback com epoch novo:** rollback incrementa o epoch; workers do epoch intermédio ficam fenced; SOS reassume sob o novo epoch.
- [ ] **Sem segundo consumidor:** ativação do Lean não cria consumidor concorrente enquanto o SOS não estiver bloqueado e drenado.
- [ ] Gate de cobertura ≥ 80% nos módulos de epoch/fencing/handoff (fecha lacuna #5 neste escopo).

Todos provados com **observer Haven** (memória/console) e fixtures — nenhum tráfego WABA, nenhum envio.

## Evidência a produzir

- `docs/evidence/sessions/<data>-handoff-epoch-fencing.md`: saída dos P0, log do observer mostrando owner único ao longo do handoff simulado, prova de fencing e de rollback com epoch novo, número de cobertura.

---

## Dependências e ordem

- **CAPI (blocker #3):** correção de outcome vs. dedup/supersession da Meta continua por especificar **antes** de `CAPI_TEST`. Esta spec não o resolve; o handoff no Lab corre com `CAPI_MODE=disabled`.
- **Plano de dados (blocker #4):** separação Lab/produção é pré-condição de qualquer piloto real; não desta prova no Lab.
- **Auth (SPEC 0001):** independente; pode correr em paralelo.

## Consequências (do ADR)

Nenhuma onda que toque WABA, outbound ou CAPI avança até este protocolo ser **implementado e provado no Lab**.

## Limites (não violar)

Executar qualquer handoff real (número/token/webhook/CAPI) exige **autorização explícita + evidência de Lab**. Se qualquer passo mover para credencial/WABA real, **parar e pedir** — não avançar por conta própria.
