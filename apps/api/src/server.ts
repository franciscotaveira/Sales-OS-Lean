import cors from '@fastify/cors';
import Fastify, { type FastifyInstance } from 'fastify';
import {
  CreateConversationInputSchema,
  CreateLeadInputSchema,
  ErrorEnvelopeSchema,
  HealthResponseSchema,
  UpdateLeadStageInputSchema,
} from '@sales-os-lean/contracts';
import { ZodError } from 'zod';
import { deriveIdentity } from './auth.js';
import { LabStore } from './lab-store.js';
import { PostgresRepository } from './postgres-repository.js';
import type { LeanRepository } from './repository.js';

const SAFE_OUTBOUND_MODE = 'stub' as const;
const SAFE_CAPI_MODE = 'disabled' as const;

function defaultRepository(): LeanRepository {
  const connectionString = process.env.DATABASE_APP_URL;
  if (connectionString) return new PostgresRepository(connectionString);
  if (process.env.NODE_ENV === 'test') return new LabStore();
  throw new Error('DATABASE_APP_URL é obrigatória fora do ambiente de teste. A API não inicia com armazenamento em memória.');
}

export async function buildServer(store: LeanRepository = defaultRepository()): Promise<FastifyInstance> {
  const app = Fastify({ logger: true, requestIdHeader: 'x-request-id' });

  await app.register(cors, {
    origin: process.env.CORS_ORIGIN ?? 'http://localhost:3000',
    credentials: false,
  });

  app.setErrorHandler((error, request, reply) => {
    const appError = error as { statusCode?: number; code?: string; message?: string };
    const isRlsDenied = appError.code === '42501';
    const statusCode = error instanceof ZodError ? 400 : (isRlsDenied ? 403 : (typeof appError.statusCode === 'number' ? appError.statusCode : 500));
    const candidateCode = isRlsDenied ? 'FORBIDDEN' : appError.code;
    const code = error instanceof ZodError
      ? 'VALIDATION_ERROR'
      : ['AUTH_REQUIRED', 'FORBIDDEN', 'NOT_FOUND', 'VALIDATION_ERROR', 'CONFLICT', 'RATE_LIMITED', 'INTEGRATION_UNAVAILABLE', 'INTERNAL_ERROR'].includes(candidateCode ?? '')
        ? candidateCode
        : 'INTERNAL_ERROR';
    const envelope = ErrorEnvelopeSchema.parse({
      error: {
        code,
        message: error instanceof ZodError ? 'Dados inválidos.' : (isRlsDenied ? 'O operador não tem acesso a esta organização.' : (appError.message ?? 'Erro interno.')),
        requestId: request.id,
        details: error instanceof ZodError ? { issues: error.issues } : undefined,
      },
    });
    reply.status(statusCode).send(envelope);
  });

  app.get('/health', async () => HealthResponseSchema.parse({
    status: 'ok',
    service: 'sales-os-lean-api',
    environment: process.env.APP_ENV ?? 'lab',
    outboundMode: SAFE_OUTBOUND_MODE,
    capiMode: SAFE_CAPI_MODE,
  }));

  app.get('/ready', async () => ({
    ready: true,
    dependencies: {
      database: 'not-configured',
      redis: 'not-configured',
      outbound: SAFE_OUTBOUND_MODE,
      capi: SAFE_CAPI_MODE,
    },
  }));

  app.get('/v1/pipeline/leads', async (request) => {
    const { organizationId, actorId } = deriveIdentity(request);
    return { data: await store.listLeads(organizationId, actorId) };
  });

  app.post('/v1/pipeline/leads', async (request, reply) => {
    const { organizationId, actorId } = deriveIdentity(request);
    const lead = await store.createLead(organizationId, actorId, CreateLeadInputSchema.parse(request.body));
    return reply.status(201).send({ data: lead });
  });

  app.patch('/v1/pipeline/leads/:leadId/stage', async (request, reply) => {
    const { organizationId, actorId } = deriveIdentity(request);
    const params = request.params as { leadId: string };
    const { stage } = UpdateLeadStageInputSchema.parse(request.body);
    const lead = await store.updateLeadStage(organizationId, actorId, params.leadId, stage);
    if (!lead) {
      const error = new Error('Lead não encontrado nesta organização.') as Error & { statusCode: number; code: string };
      error.statusCode = 404;
      error.code = 'NOT_FOUND';
      throw error;
    }
    return reply.send({ data: lead });
  });

  app.get('/v1/conversations', async (request) => {
    const { organizationId, actorId } = deriveIdentity(request);
    return { data: await store.listConversations(organizationId, actorId) };
  });

  app.post('/v1/conversations', async (request, reply) => {
    const { organizationId, actorId } = deriveIdentity(request);
    const conversation = await store.createConversation(organizationId, actorId, CreateConversationInputSchema.parse(request.body));
    return reply.status(201).send({ data: conversation });
  });

  app.post('/v1/conversations/:conversationId/messages', async (_request, _reply) => {
    const error = new Error('Envio externo bloqueado no Lab. A saída só será habilitada por worker com autorização explícita.') as Error & { statusCode: number; code: string };
    error.statusCode = 409;
    error.code = 'INTEGRATION_UNAVAILABLE';
    throw error;
  });

  app.addHook('onClose', async () => store.close?.());

  return app;
}
