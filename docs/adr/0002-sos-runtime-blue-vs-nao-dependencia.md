# ADR 0002 — SOS como runtime blue vs. não-dependência de runtime

- **Estado:** Accepted — SOS blue e owner único até cutover
- **Data:** 28 Ago 2026
- **Origem:** Risco crítico #2 da revisão `SOS-SALES/docs/audits/SALES_OS_LEAN_MASTER_CONSTRUCTION_REVIEW_2026-08-27.md`
- **Decisores:** Francisco Taveira (owner) + revisão técnica Codex

## Contexto

Duas afirmações do spec precisam de um protocolo comum, mas não são mutuamente exclusivas:

- **`reuse-manifest.md` + Prompt Mestre:** SOS-SALES é **fonte de reuso seletivo, não dependência de runtime**.
- **GSTACK UNRESOLVED #1:** admite **manter SOS como runtime blue durante o strangler**.

O Lean pode não depender do SOS enquanto o SOS permanece blue atendendo produção. O risco real é o handoff entre sistemas permitir dupla titularidade ou duplo processamento do mesmo `phone_number_id`.

## Problema a decidir

O SOS-SALES é um sistema em runtime durante o strangler (blue real), ou apenas um repositório-fonte de onde se portam contratos/adaptadores para um único runtime novo (Sales OS Lean)?

## Decisão

O SOS permanece temporariamente como **runtime blue e único owner real** do webhook/WABA. O Lean não depende do SOS e recebe somente fixtures, replay ou espelhamento observer sem outbound/CAPI. No cutover autorizado: bloquear novas claims no SOS, drenar e reconciliar trabalho em curso, incrementar o epoch numa autoridade central, ativar o Lean com o novo epoch e rejeitar todo worker stale. Rollback cria outro epoch novo.

## Requisitos que qualquer opção tem de satisfazer

- Um só ingress owner e uma só cadeia de processamento por `phone_number_id`, em qualquer instante (invariante inegociável).
- Rollback incrementa o epoch, nunca o reutiliza.
- Nenhum segundo consumidor concorrente para o mesmo webhook/número.

## Consequências

Nenhuma onda que toque WABA, outbound ou CAPI avança até o protocolo ser implementado e provado no Lab. Este ADR não bloqueia o cutover de autenticação, que pode avançar separadamente.

## Limites (não violar)

Decidir isto é trabalho de documentação/arquitetura. Executar qualquer handoff real (número/token/webhook/CAPI) exige autorização explícita + evidência de Lab.
