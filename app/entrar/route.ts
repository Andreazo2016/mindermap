import { DEV_USER, devLoginEnabled, getAuth } from '@/lib/auth';
import { redirectWithCookies } from '@/lib/redirect';
export const dynamic = 'force-dynamic';

// GET /entrar → começa o login com o Google e manda o navegador para a tela de contas do Google.
// GET /entrar?dev=1 → (só em desenvolvimento com DEV_LOGIN=1) entra com o usuário de teste local.
export async function GET(request: Request) {
  const auth = getAuth();
  if (devLoginEnabled && new URL(request.url).searchParams.get('dev') === '1') {
    const body = { email: DEV_USER.email, password: DEV_USER.password };
    let res = await auth.api.signInEmail({ body, headers: request.headers, asResponse: true });
    if (!res.ok) res = await auth.api.signUpEmail({ body: { ...body, name: DEV_USER.name }, headers: request.headers, asResponse: true });
    return redirectWithCookies('/', res);
  }
  try {
    const res = await auth.api.signInSocial({
      body: { provider: 'google', callbackURL: '/', errorCallbackURL: '/?erro=login' },
      headers: request.headers,
      asResponse: true,
    });
    const { url } = (await res.json()) as { url?: string };
    return redirectWithCookies(url || '/?erro=login', res);
  } catch (error) {
    // Ex.: GOOGLE_CLIENT_ID/GOOGLE_CLIENT_SECRET ausentes.
    console.error('[entrar] não foi possível iniciar o login com o Google:', error);
    return new Response(null, { status: 303, headers: { Location: '/?erro=login' } });
  }
}
