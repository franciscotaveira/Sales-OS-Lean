import { type DefaultSession } from 'next-auth';
import { JWT, DefaultJWT } from 'next-auth/jwt';

declare module 'next-auth' {
  interface Session {
    user: {
      id: string;
      role: string;
      // Escopo de tenant. Opcional por design (fail-closed): ausente quando o
      // utilizador não tem organização associada no Lab.
      orgId?: string;
    } & DefaultSession['user'];
    accessToken?: string;
    refreshToken?: string;
  }

  interface User {
    role: string;
    // Origem do escopo de tenant (Prisma User.organizationId, Lab-only).
    // Nullable: quando null o claim orgId não é emitido no JWT.
    organizationId?: string | null;
    accessToken?: string;
    refreshToken?: string;
  }
}

declare module 'next-auth/jwt' {
  interface JWT extends DefaultJWT {
    id: string;
    role: string;
    // Claim de escopo de tenant. Opcional (fail-closed): só presente quando o
    // utilizador tem organizationId. Verificado pela API via HS256/NEXTAUTH_SECRET.
    orgId?: string;
  }
}
