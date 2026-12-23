import { getAuth } from '@/lib/auth';
import { redirectWithCookies } from '@/lib/redirect';
export const dynamic = 'force-dynamic';

// POST /sair (formulário do menu da conta). Só aceita envio vindo do próprio site.
export async function POST(request: Request) {
  const origin = request.headers.get('origin');
  if (origin && origin !== new URL(request.url).origin && origin !== process.env.BETTER_AUTH_URL) return new Response('Origem não permitida.', { status: 403 });
  const res = await getAuth().api.signOut({ headers: request.headers, asResponse: true });
  return redirectWithCookies('/', res);
}
