import { createHmac } from 'node:crypto';
import { afterAll, describe, expect, it } from 'vitest';
import type { FastifyRequest } from 'fastify';
import { deriveIdentity, isLabHeaderIdentityEnabled, verifySessionToken } from '../src/auth.js';
import { LabStore } from '../src/lab-store.js';
import { buildServer } from '../src/server.js';

const SECRET = 'test-secret-not-a-real-credential';
const ORG_ID = '55555555-5555-4555-8555-555555555555';
const SUB_ID = '66666666-6666-4666-8666-666666666666';

function base64Url(input: Buffer | string): string {
  return Buffer.from(input).toString('base64url');
}

/** Mint an HS256 JWT locally for tests. No real secret or credential is used. */
function signJwt(
  payload: Record<string, unknown>,
  secret = SECRET,
  header: Record<string, unknown> = { alg: 'HS256', typ: 'JWT' },
): string {
  const headerSegment = base64Url(JSON.stringify(header));
  const payloadSegment = base64Url(JSON.stringify(payload));
  const signature = createHmac('sha256', secret)
    .update(`${headerSegment}.${payloadSegment}`)
    .digest('base64url');
  return `${headerSegment}.${payloadSegment}.${signature}`;
}

function fakeRequest(headers: Record<string, string>): FastifyRequest {
  return { headers } as unknown as FastifyRequest;
}

const validClaims = { sub: SUB_ID, orgId: ORG_ID, role: 'ADMIN' as const };

describe('verifySessionToken', () => {
  it('returns the claims for a well-formed HS256 token', () => {
    const token = signJwt(validClaims);
    expect(verifySessionToken(token, SECRET)).toEqual(validClaims);
  });

  it('rejects a token signed with the wrong secret', () => {
    const token = signJwt(validClaims, 'attacker-secret');
    expect(() => verifySessionToken(token, SECRET)).toThrowError();
  });

  it('rejects the alg=none confusion attack', () => {
    const token = signJwt(validClaims, SECRET, { alg: 'none', typ: 'JWT' });
    expect(() => verifySessionToken(token, SECRET)).toThrowError();
  });

  it('rejects an expired token', () => {
    const token = signJwt({ ...validClaims, exp: Math.floor(Date.now() / 1000) - 60 });
    expect(() => verifySessionToken(token, SECRET)).toThrowError();
  });

  it('rejects claims that fail the schema (bad role)', () => {
    const token = signJwt({ ...validClaims, role: 'ROOT' });
    expect(() => verifySessionToken(token, SECRET)).toThrowError();
  });

  it('rejects a malformed token', () => {
    expect(() => verifySessionToken('not.a.jwt', SECRET)).toThrowError();
  });
});

describe('deriveIdentity', () => {
  it('derives org from the orgId claim and actor from sub for a verified Bearer', () => {
    const token = signJwt({ ...validClaims, exp: Math.floor(Date.now() / 1000) + 3600 });
    const identity = deriveIdentity(fakeRequest({ authorization: `Bearer ${token}` }), {
      NEXTAUTH_SECRET: SECRET,
    } as NodeJS.ProcessEnv);
    expect(identity).toEqual({ organizationId: ORG_ID, actorId: SUB_ID, role: 'ADMIN' });
  });

  it('ignores a spoofed x-organization-id header outside the Lab', () => {
    const token = signJwt({ ...validClaims, exp: Math.floor(Date.now() / 1000) + 3600 });
    const identity = deriveIdentity(
      fakeRequest({
        authorization: `Bearer ${token}`,
        'x-organization-id': '00000000-0000-4000-8000-000000000000',
      }),
      { NEXTAUTH_SECRET: SECRET } as NodeJS.ProcessEnv,
    );
    // Org scope comes from the signed claim, never from the client header.
    expect(identity.organizationId).toBe(ORG_ID);
  });

  it('returns 401 AUTH_REQUIRED when no Bearer and the Lab flag is off', () => {
    try {
      deriveIdentity(fakeRequest({ 'x-organization-id': ORG_ID, 'x-lab-actor-id': SUB_ID }), {
        NEXTAUTH_SECRET: SECRET,
      } as NodeJS.ProcessEnv);
      throw new Error('should have thrown');
    } catch (error) {
      expect((error as { statusCode?: number }).statusCode).toBe(401);
      expect((error as { code?: string }).code).toBe('AUTH_REQUIRED');
    }
  });

  it('returns 500 INTERNAL_ERROR (fail closed) when the secret is missing', () => {
    const token = signJwt({ ...validClaims, exp: Math.floor(Date.now() / 1000) + 3600 });
    try {
      deriveIdentity(fakeRequest({ authorization: `Bearer ${token}` }), {} as NodeJS.ProcessEnv);
      throw new Error('should have thrown');
    } catch (error) {
      expect((error as { statusCode?: number }).statusCode).toBe(500);
    }
  });

  it('honors the header double only when the Lab flag is explicitly enabled', () => {
    const labEnv = {
      LAB_TRUST_HEADER_IDENTITY: 'true',
      NODE_ENV: 'test',
    } as NodeJS.ProcessEnv;
    const identity = deriveIdentity(
      fakeRequest({ 'x-organization-id': ORG_ID, 'x-lab-actor-id': SUB_ID }),
      labEnv,
    );
    expect(identity).toEqual({ organizationId: ORG_ID, actorId: SUB_ID, role: 'VENDEDOR' });
  });
});

describe('isLabHeaderIdentityEnabled', () => {
  it('is false unless the flag is set', () => {
    expect(isLabHeaderIdentityEnabled({ NODE_ENV: 'test' } as NodeJS.ProcessEnv)).toBe(false);
  });

  it('is false in production even with the flag set', () => {
    expect(
      isLabHeaderIdentityEnabled({
        LAB_TRUST_HEADER_IDENTITY: 'true',
        NODE_ENV: 'production',
        APP_ENV: 'production',
      } as NodeJS.ProcessEnv),
    ).toBe(false);
  });

  it('is true in a Lab/test environment with the flag set', () => {
    expect(
      isLabHeaderIdentityEnabled({
        LAB_TRUST_HEADER_IDENTITY: 'true',
        NODE_ENV: 'test',
      } as NodeJS.ProcessEnv),
    ).toBe(true);
  });
});

describe('server accepts a verified Bearer identity end to end', () => {
  const previousSecret = process.env.NEXTAUTH_SECRET;
  process.env.NEXTAUTH_SECRET = SECRET;
  const appPromise = buildServer(new LabStore());

  afterAll(async () => {
    const app = await appPromise;
    await app.close();
    if (previousSecret === undefined) delete process.env.NEXTAUTH_SECRET;
    else process.env.NEXTAUTH_SECRET = previousSecret;
  });

  it('creates a lead scoped to the JWT orgId claim', async () => {
    const app = await appPromise;
    const token = signJwt({ ...validClaims, exp: Math.floor(Date.now() / 1000) + 3600 });
    const created = await app.inject({
      method: 'POST',
      url: '/v1/pipeline/leads',
      headers: { authorization: `Bearer ${token}` },
      payload: { name: 'Lead via JWT', phone: '+55 49 98888-7777', source: 'manual' },
    });
    expect(created.statusCode).toBe(201);
    expect(created.json().data.organizationId).toBe(ORG_ID);
  });

  it('rejects an invalid Bearer identity as 401 AUTH_REQUIRED', async () => {
    const app = await appPromise;
    // A present-but-invalid Bearer takes the JWT path regardless of the Lab
    // flag, proving the server fails closed on an unverifiable identity.
    const denied = await app.inject({
      method: 'GET',
      url: '/v1/conversations',
      headers: { authorization: 'Bearer not.a.valid.jwt' },
    });
    expect(denied.statusCode).toBe(401);
    expect(denied.json().error.code).toBe('AUTH_REQUIRED');
  });
});
