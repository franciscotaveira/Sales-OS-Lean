import { afterAll, describe, expect, it } from 'vitest';
import { LabStore } from '../src/lab-store.js';
import { buildServer } from '../src/server.js';

const app = await buildServer(new LabStore());

afterAll(async () => {
  await app.close();
});

describe('API safety baseline', () => {
  it('exposes a traceable local health contract', async () => {
    const response = await app.inject({ method: 'GET', url: '/health' });

    expect(response.statusCode).toBe(200);
    expect(response.json()).toMatchObject({
      status: 'ok',
      outboundMode: 'stub',
      capiMode: 'disabled',
    });
  });

  it('isolates leads by organization and allows only explicit pipeline transitions', async () => {
    const organizationA = '11111111-1111-4111-8111-111111111111';
    const organizationB = '22222222-2222-4222-8222-222222222222';
    const headers = { 'x-organization-id': organizationA, 'x-lab-actor-id': '33333333-3333-4333-8333-333333333333' };

    const created = await app.inject({
      method: 'POST',
      url: '/v1/pipeline/leads',
      headers,
      payload: { name: 'Lead de teste', phone: '+55 49 99999-9999', source: 'manual' },
    });
    expect(created.statusCode).toBe(201);
    const lead = created.json().data;

    const isolatedList = await app.inject({
      method: 'GET',
      url: '/v1/pipeline/leads',
      headers: { 'x-organization-id': organizationB, 'x-lab-actor-id': '44444444-4444-4444-8444-444444444444' },
    });
    expect(isolatedList.json().data).toEqual([]);

    const updated = await app.inject({
      method: 'PATCH',
      url: `/v1/pipeline/leads/${lead.id}/stage`,
      headers,
      payload: { stage: 'qualified' },
    });
    expect(updated.statusCode).toBe(200);
    expect(updated.json().data.stage).toBe('qualified');
  });

  it('returns traceable validation errors and blocks all outbound messages', async () => {
    const noOrganization = await app.inject({ method: 'GET', url: '/v1/pipeline/leads' });
    expect(noOrganization.statusCode).toBe(400);
    expect(noOrganization.json().error).toMatchObject({ code: 'VALIDATION_ERROR', requestId: expect.any(String) });

    const outboundAttempt = await app.inject({
      method: 'POST',
      url: '/v1/conversations/11111111-1111-4111-8111-111111111111/messages',
      headers: { 'x-organization-id': '11111111-1111-4111-8111-111111111111' },
      payload: { body: 'Não enviar' },
    });
    expect(outboundAttempt.statusCode).toBe(409);
    expect(outboundAttempt.json().error.code).toBe('INTEGRATION_UNAVAILABLE');
  });
});
