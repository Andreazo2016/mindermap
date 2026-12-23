import { betterAuth } from 'better-auth';
import { APIError } from 'better-auth/api';
import { nextCookies } from 'better-auth/next-js';
import { getDb } from './db';
import { devLoginEnabled, isAllowed } from './allowlist';
export { DEV_USER, devLoginEnabled, isAllowed } from './allowlist';

function createAuth() {
  return betterAuth({
    database: getDb(),
    baseURL: process.env.BETTER_AUTH_URL,
    secret: process.env.BETTER_AUTH_SECRET,
    socialProviders: {
      google: {
        clientId: process.env.GOOGLE_CLIENT_ID ?? '',
        clientSecret: process.env.GOOGLE_CLIENT_SECRET ?? '',
        prompt: 'select_account',
      },
    },
    emailAndPassword: { enabled: devLoginEnabled },
    session: { expiresIn: 60 * 60 * 24 * 30, updateAge: 60 * 60 * 24 },
    databaseHooks: {
      // Quem não está na lista não ganha conta nem sessão (vale também para quem saiu da lista depois).
      user: {
        create: {
          before: async user => {
            if (!isAllowed(user.email)) throw new APIError('FORBIDDEN', { message: 'Acesso não liberado.' });
            return { data: user };
          },
        },
      },
      session: {
        create: {
          before: async session => {
            const row = getDb().prepare('SELECT email FROM user WHERE id = ?').get(session.userId) as { email: string } | undefined;
            if (!row || !isAllowed(row.email)) throw new APIError('FORBIDDEN', { message: 'Acesso não liberado.' });
            return { data: session };
          },
        },
      },
    },
    telemetry: { enabled: false },
    plugins: [nextCookies()],
  });
}

// Criado na primeira requisição, e não no import, para o `next build` não abrir o banco.
const cache = globalThis as unknown as { __minderAuth?: ReturnType<typeof createAuth> };
export function getAuth() {
  return (cache.__minderAuth ??= createAuth());
}

export type SessionUser = { userId: string; name: string; email: string };
export async function getUser(headers: Headers): Promise<SessionUser | null> {
  const session = await getAuth().api.getSession({ headers });
  if (!session || !isAllowed(session.user.email)) return null;
  return { userId: session.user.id, name: session.user.name || session.user.email, email: session.user.email };
}
