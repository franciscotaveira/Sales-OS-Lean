import { describe, expect, it } from 'vitest';
import { ErrorEnvelopeSchema, HealthResponseSchema } from '../src/index.js';

describe('platform contracts', () => {
  it('accepts the API health envelope only in safe local modes', () => {
    expect(HealthResponseSchema.parse({
      status: 'ok',
      service: 'sales-os-lean-api',
      environment: 'lab',
      outboundMode: 'stub',
      capiMode: 'disabled',
    })).toBeDefined();
  });

  it('requires a traceable error envelope', () => {
    expect(ErrorEnvelopeSchema.parse({
      error: { code: 'VALIDATION_ERROR', message: 'Campo obrigatório', requestId: 'req_123' },
    }).error.requestId).toBe('req_123');
  });
});
