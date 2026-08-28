/**
 * OBSERVER-ONLY — schemas de entrada (inbound) e de saída normalizada.
 *
 * Modela apenas sinais RECEBIDOS. Não há qualquer schema de comando de saída
 * (envio/template/CAPI): a ausência é intencional e estrutural.
 *
 * Reutiliza tipos de `@sales-os-lean/contracts` onde encaixam (OrganizationId,
 * canal de origem) para não duplicar contratos.
 */
import { z } from 'zod';
import { OrganizationIdSchema } from '@sales-os-lean/contracts';

/** Canal observado — subconjunto do enum de `source` dos contratos. */
export const HavenChannelSchema = z.enum(['meta_ads', 'instagram', 'whatsapp']);
export type HavenChannel = z.infer<typeof HavenChannelSchema>;

/** Tipo de sinal observado. Somente leitura de eventos de entrada. */
export const HavenSignalKindSchema = z.enum(['message', 'status', 'reaction']);
export type HavenSignalKind = z.infer<typeof HavenSignalKindSchema>;

/**
 * Evento de entrada bruto a ser observado. Espelha a forma de um webhook
 * inbound (WhatsApp Business Account / Meta) sem acoplar a nenhum endpoint real.
 */
export const HavenInboundEventSchema = z.object({
  organizationId: OrganizationIdSchema,
  channel: HavenChannelSchema,
  /** Id externo do evento/mensagem na plataforma de origem. */
  externalId: z.string().min(1).max(256),
  /** Identificador do contacto de origem (telefone/handle), como recebido. */
  from: z.string().min(1).max(256),
  kind: HavenSignalKindSchema,
  /** Instante reportado pela origem (ISO-8601). */
  occurredAt: z.string().datetime(),
  /** Carga bruta preservada tal como recebida (não interpretada). */
  payload: z.record(z.unknown()).default({}),
});
export type HavenInboundEvent = z.infer<typeof HavenInboundEventSchema>;

/**
 * Observação normalizada — o output do observador. Apenas dados; nenhum campo
 * representa uma ação ou intenção de resposta.
 */
export const HavenObservationSchema = z.object({
  /** Identificador estável da observação (derivado de forma determinística). */
  observationId: z.string().min(1).max(320),
  organizationId: OrganizationIdSchema,
  channel: HavenChannelSchema,
  externalId: z.string().min(1).max(256),
  contactRef: z.string().min(1).max(256),
  kind: HavenSignalKindSchema,
  occurredAt: z.string().datetime(),
  /** Instante em que a observação foi normalizada (ISO-8601). */
  observedAt: z.string().datetime(),
  /** Marca imutável de proveniência: este dado nasce em modo observador. */
  mode: z.literal('observer'),
  raw: z.record(z.unknown()),
});
export type HavenObservation = z.infer<typeof HavenObservationSchema>;
