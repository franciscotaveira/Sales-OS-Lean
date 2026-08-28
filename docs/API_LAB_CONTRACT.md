# Contrato da API Lean no Lab

Base: `apps/api`. Persistência: memória de processo, exclusivamente para desenvolvimento e testes.

## Guardrails

- Toda rota de domínio exige `x-organization-id` UUID.
- Sem esse cabeçalho, a resposta é `400 VALIDATION_ERROR` com `requestId`.
- Dados de uma organização nunca são retornados para outra no store de Lab.
- `POST /v1/conversations/:conversationId/messages` sempre retorna `409 INTEGRATION_UNAVAILABLE`.
- Não há rota de webhook Meta, token, WABA, CAPI, template ou envio nesta camada.

## Rotas disponíveis

| Método | Caminho | Efeito no Lab |
| --- | --- | --- |
| GET | `/health` | Saúde e modos seguros |
| GET | `/ready` | Estado das dependências planejadas |
| GET/POST | `/v1/pipeline/leads` | Lista/cria lead na organização atual |
| PATCH | `/v1/pipeline/leads/:leadId/stage` | Move etapa do lead da mesma organização |
| GET/POST | `/v1/conversations` | Lista/cria conversa interna vazia |
| POST | `/v1/conversations/:conversationId/messages` | Bloqueado por design |

## Próxima substituição

`LabStore` será trocado por repositórios Supabase somente após a migração multiempresa ser aplicada no Lab e os testes de RLS comprovarem isolamento A/B. A UI continua sem apontar para essas rotas até que autenticação e contexto de organização sejam reais.
