/**
 * OBSERVER-ONLY — o observador Haven.
 *
 * Capacidades ÚNICAS: validar entrada, normalizar e emitir/registar via sink
 * injetado. NÃO existe — por construção — qualquer método que envie, publique,
 * dispare CAPI, crie template ou mute um sistema externo. A ausência é a
 * garantia: a interface `Observer` expõe apenas `observe`.
 *
 * Ativar qualquer caminho de saída exige autorização explícita + evidência de
 * Lab (ver `config.ts`). Este ficheiro não implementa nenhum caminho de saída.
 */
import { createHash } from 'node:crypto';
import { HAVEN_OBSERVER_MODE, loadObserverConfig, type HavenObserverConfig } from './config.js';
import {
  HavenInboundEventSchema,
  type HavenInboundEvent,
  type HavenObservation,
} from './schema.js';
import { InMemoryObservationSink, type ObservationSink } from './sink.js';

/**
 * Superfície pública do observador. Deliberadamente mínima: um único método de
 * leitura/normalização. Nenhuma assinatura de envio existe aqui.
 */
export interface Observer {
  readonly mode: typeof HAVEN_OBSERVER_MODE;
  /** Valida + normaliza um evento de entrada e regista-o no sink. */
  observe(input: unknown): HavenObservation;
}

export interface ObserverOptions {
  /** Sink de destino. Padrão: em memória (sem rede). */
  sink?: ObservationSink;
  /** Relógio injetável para `observedAt` (testes determinísticos). */
  now?: () => Date;
  config?: HavenObserverConfig;
}

function deriveObservationId(event: HavenInboundEvent): string {
  const digest = createHash('sha256')
    .update(`${event.organizationId}:${event.channel}:${event.externalId}`)
    .digest('hex')
    .slice(0, 32);
  return `obs_${digest}`;
}

function normalize(event: HavenInboundEvent, observedAt: Date): HavenObservation {
  return {
    observationId: deriveObservationId(event),
    organizationId: event.organizationId,
    channel: event.channel,
    externalId: event.externalId,
    contactRef: event.from,
    kind: event.kind,
    occurredAt: event.occurredAt,
    observedAt: observedAt.toISOString(),
    mode: 'observer',
    raw: event.payload,
  };
}

/**
 * Cria um observador. As dependências (sink, relógio) são capturadas em closure
 * — nunca expostas como propriedades — de modo que o objeto devolvido tenha
 * exatamente `mode` e `observe` e nada mais. A garantia de não-envio é, assim,
 * estrutural e verificável por reflexão.
 */
export function createObserver(options: ObserverOptions = {}): Observer {
  // Força a fronteira de segurança no arranque.
  loadObserverConfig();
  const sink: ObservationSink = options.sink ?? new InMemoryObservationSink();
  const now: () => Date = options.now ?? (() => new Date());

  return Object.freeze({
    mode: HAVEN_OBSERVER_MODE,
    observe(input: unknown): HavenObservation {
      // Validação no limite do sistema — nunca confiar em dados externos.
      const event = HavenInboundEventSchema.parse(input);
      const observation = normalize(event, now());
      sink.record(observation);
      return observation;
    },
  });
}
