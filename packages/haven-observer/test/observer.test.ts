import { describe, expect, it } from 'vitest';
import { ZodError } from 'zod';
import {
  createObserver,
  InMemoryObservationSink,
  HAVEN_OBSERVER_MODE,
  type Observer,
} from '../src/index.js';

const ORG_ID = '11111111-1111-1111-1111-111111111111';

const validEvent = {
  organizationId: ORG_ID,
  channel: 'whatsapp',
  externalId: 'wamid.ABC123',
  from: '+5549999990000',
  kind: 'message',
  occurredAt: '2026-08-27T12:00:00.000Z',
  payload: { text: 'olá' },
};

describe('HavenObserver — normalização', () => {
  it('entrada válida → observação normalizada e registada no sink', () => {
    const sink = new InMemoryObservationSink();
    const observer = createObserver({
      sink,
      now: () => new Date('2026-08-27T12:00:05.000Z'),
    });

    const observation = observer.observe(validEvent);

    expect(observation.mode).toBe('observer');
    expect(observation.organizationId).toBe(ORG_ID);
    expect(observation.channel).toBe('whatsapp');
    expect(observation.contactRef).toBe('+5549999990000');
    expect(observation.observedAt).toBe('2026-08-27T12:00:05.000Z');
    expect(observation.observationId).toMatch(/^obs_[0-9a-f]{32}$/);
    expect(sink.snapshot()).toHaveLength(1);
    expect(sink.snapshot()[0]).toEqual(observation);
  });

  it('entrada inválida → erro de validação (fail-closed)', () => {
    const observer = createObserver();
    expect(() => observer.observe({ organizationId: 'not-a-uuid' })).toThrow(ZodError);
  });
});

describe('HavenObserver — garantia estrutural de não-envio', () => {
  const FORBIDDEN = [
    'send',
    'sendMessage',
    'post',
    'publish',
    'dispatch',
    'emit',
    'reply',
    'createTemplate',
    'capi',
    'fireCapi',
    'reconfigure',
    'configureWaba',
  ];

  it('o observador expõe apenas modo de leitura/observação — nenhum método de envio', () => {
    const observer: Observer = createObserver();

    // Recolhe todas as chaves próprias e do protótipo.
    const keys = new Set<string>();
    for (let obj: object | null = observer; obj && obj !== Object.prototype; obj = Object.getPrototypeOf(obj)) {
      for (const key of Object.getOwnPropertyNames(obj)) keys.add(key);
    }

    for (const forbidden of FORBIDDEN) {
      expect(keys.has(forbidden)).toBe(false);
      // Também assegura que nenhuma função com esse nome é acessível.
      expect((observer as unknown as Record<string, unknown>)[forbidden]).toBeUndefined();
    }

    // A única capacidade funcional pública é `observe` (excluindo `constructor`).
    const callable = [...keys].filter(
      (k) =>
        k !== 'constructor' &&
        typeof (observer as unknown as Record<string, unknown>)[k] === 'function',
    );
    expect(callable).toEqual(['observe']);
    expect(observer.mode).toBe(HAVEN_OBSERVER_MODE);
    expect(HAVEN_OBSERVER_MODE).toBe('observer');
  });
});
