import { createHmac, timingSafeEqual } from 'node:crypto';
import { SessionClaimsSchema, type SessionClaims } from '@sales-os-lean/contracts';
import type { FastifyRequest } from 'fastify';

/**
 * Verified identity derived from a trusted source (a signed session JWT, or the
 * explicit Lab header double). `organizationId` is the tenant scope and
 * `actorId` is the RLS subject (`request.jwt.claim.sub`).
 */
export interface VerifiedIdentity {
  organizationId: string;
  actorId: string;
  role: SessionClaims['role'];
}

class AuthError extends Error {
  statusCode: number;
  code: string;

  constructor(message: string, statusCode: number, code: string) {
    super(message);
    this.name = 'AuthError';
    this.statusCode = statusCode;
    this.code = code;
  }
}

function authRequired(message: string): AuthError {
  return new AuthError(message, 401, 'AUTH_REQUIRED');
}

/**
 * base64url decode without depending on the environment's atob. Rejects input
 * that is not valid base64url so a malformed token never reaches JSON.parse.
 */
function base64UrlDecode(segment: string): Buffer {
  if (!/^[A-Za-z0-9_-]+$/.test(segment)) {
    throw authRequired('Token de sessão malformado.');
  }
  return Buffer.from(segment, 'base64url');
}

function base64UrlSignature(input: string, secret: string): Buffer {
  return createHmac('sha256', secret).update(input).digest();
}

/**
 * Verify a NextAuth-issued HS256 JWT with the shared `NEXTAUTH_SECRET`.
 *
 * We intentionally implement the minimal HS256 check with Node's built-in
 * crypto instead of pulling in `jose`: it avoids a lockfile change that could
 * collide with sibling workstreams, works fully offline, and the surface we
 * need (fixed alg, HMAC verify, constant-time compare, exp check) is small and
 * auditable. The signature is compared with `timingSafeEqual` to avoid leaking
 * timing information. On any failure we fail closed with 401 AUTH_REQUIRED.
 */
export function verifySessionToken(token: string, secret: string): SessionClaims {
  const parts = token.split('.');
  if (parts.length !== 3) {
    throw authRequired('Token de sessão inválido.');
  }
  const [headerSegment, payloadSegment, signatureSegment] = parts;

  let header: unknown;
  try {
    header = JSON.parse(base64UrlDecode(headerSegment).toString('utf8'));
  } catch {
    throw authRequired('Cabeçalho do token de sessão inválido.');
  }
  if (
    typeof header !== 'object' ||
    header === null ||
    (header as { alg?: unknown }).alg !== 'HS256' ||
    ((header as { typ?: unknown }).typ !== undefined && (header as { typ?: unknown }).typ !== 'JWT')
  ) {
    // Reject anything but HS256 to prevent alg-confusion (e.g. `none`, RS256).
    throw authRequired('Algoritmo do token de sessão não suportado.');
  }

  const expectedSignature = base64UrlSignature(`${headerSegment}.${payloadSegment}`, secret);
  const providedSignature = base64UrlDecode(signatureSegment);
  if (
    providedSignature.length !== expectedSignature.length ||
    !timingSafeEqual(providedSignature, expectedSignature)
  ) {
    throw authRequired('Assinatura do token de sessão inválida.');
  }

  let payload: unknown;
  try {
    payload = JSON.parse(base64UrlDecode(payloadSegment).toString('utf8'));
  } catch {
    throw authRequired('Corpo do token de sessão inválido.');
  }

  // Reject expired tokens (exp is seconds since epoch, per JWT spec).
  if (typeof payload === 'object' && payload !== null) {
    const exp = (payload as { exp?: unknown }).exp;
    if (typeof exp === 'number' && Number.isFinite(exp) && exp * 1000 <= Date.now()) {
      throw authRequired('Token de sessão expirado.');
    }
  }

  const parsed = SessionClaimsSchema.safeParse(payload);
  if (!parsed.success) {
    throw authRequired('Reivindicações do token de sessão inválidas.');
  }
  return parsed.data;
}

/**
 * True only when the Lab header double is explicitly enabled AND the process is
 * running in a Lab/test environment. Production can never satisfy this, so the
 * plaintext header path is unreachable outside the Lab.
 */
export function isLabHeaderIdentityEnabled(env: NodeJS.ProcessEnv = process.env): boolean {
  if (env.LAB_TRUST_HEADER_IDENTITY !== 'true') return false;
  const appEnv = (env.APP_ENV ?? '').toLowerCase();
  const nodeEnv = (env.NODE_ENV ?? '').toLowerCase();
  const isLabLike = nodeEnv === 'test' || appEnv === 'lab' || appEnv === 'test';
  return isLabLike;
}

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function readHeader(request: FastifyRequest, name: string): string | undefined {
  const value = request.headers[name];
  return typeof value === 'string' ? value : undefined;
}

/**
 * Derive the request identity. Outside the Lab this REQUIRES a verified
 * `Authorization: Bearer <jwt>`; the org scope comes from the verified `orgId`
 * claim, never from a client-supplied header. Inside the Lab (flag on) the
 * legacy header double is honored so existing RLS proofs keep passing.
 */
export function deriveIdentity(
  request: FastifyRequest,
  env: NodeJS.ProcessEnv = process.env,
): VerifiedIdentity {
  const authorization = readHeader(request, 'authorization');
  if (authorization) {
    const match = /^Bearer\s+(.+)$/i.exec(authorization.trim());
    if (!match) {
      throw authRequired('Cabeçalho Authorization deve usar o esquema Bearer.');
    }
    const secret = env.NEXTAUTH_SECRET;
    if (!secret) {
      // Fail closed: without the shared secret we cannot verify identity.
      throw new AuthError('Verificação de identidade indisponível.', 500, 'INTERNAL_ERROR');
    }
    const claims = verifySessionToken(match[1], secret);
    return { organizationId: claims.orgId, actorId: claims.sub, role: claims.role };
  }

  if (isLabHeaderIdentityEnabled(env)) {
    const organizationId = readHeader(request, 'x-organization-id');
    if (!organizationId || !UUID_RE.test(organizationId)) {
      const error = new Error('O cabeçalho x-organization-id é obrigatório.') as Error & {
        statusCode: number;
        code: string;
      };
      error.statusCode = 400;
      error.code = 'VALIDATION_ERROR';
      throw error;
    }
    const actorId = readHeader(request, 'x-lab-actor-id');
    if (!actorId || !UUID_RE.test(actorId)) {
      throw authRequired('A identidade do operador é obrigatória no Lab.');
    }
    return { organizationId, actorId, role: 'VENDEDOR' };
  }

  throw authRequired('Autenticação por Bearer token é obrigatória.');
}
