import { NextAuthOptions } from 'next-auth';
import CredentialsProvider from 'next-auth/providers/credentials';
import { PrismaAdapter } from '@auth/prisma-adapter';
import { PrismaClient } from '@prisma/client';
import { compare } from 'bcryptjs';

const prisma = new PrismaClient();

export const authOptions: NextAuthOptions = {
  adapter: PrismaAdapter(prisma) as any,
  providers: [
    CredentialsProvider({
      name: 'credentials',
      credentials: {
        email: { label: 'Email', type: 'email' },
        password: { label: 'Senha', type: 'password' },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) {
          throw new Error('Email e senha são obrigatórios');
        }
        
        const user = await prisma.user.findUnique({
          where: { email: credentials.email },
        });
        
        if (!user || !user.passwordHash) {
          throw new Error('Credenciais inválidas');
        }
        
        const isValid = await compare(credentials.password, user.passwordHash);
        
        if (!isValid) {
          throw new Error('Credenciais inválidas');
        }
        
        return {
          id: user.id,
          email: user.email,
          name: user.name,
          image: user.image,
          role: user.role,
          // Escopo de tenant (Lab-only). Pode ser null: nesse caso o claim
          // `orgId` NÃO é emitido no JWT (fail-closed). Ver
          // docs/contracts/JWT_IDENTITY_CONTRACT.md.
          organizationId: user.organizationId,
        };
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.role = (user as { role: string }).role;
        // Fail-closed: só carrega o claim quando existe escopo de tenant.
        // Ausência de orgId ⇒ claim omitido ⇒ API rejeita fora do Lab.
        const organizationId = (user as { organizationId?: string | null }).organizationId;
        if (organizationId) {
          token.orgId = organizationId;
        } else {
          delete token.orgId;
        }
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.id;
        session.user.role = token.role;
        // Só expõe orgId na sessão quando o claim está presente no JWT.
        if (token.orgId) {
          session.user.orgId = token.orgId;
        }
      }
      return session;
    },
  },
  pages: {
    signIn: '/login',
    error: '/login',
  },
  session: {
    strategy: 'jwt',
    maxAge: 30 * 24 * 60 * 60, // 30 days
  },
  secret: process.env.NEXTAUTH_SECRET,
};