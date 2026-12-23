/** Login de teste (email/senha) só em `next dev` com DEV_LOGIN=1, para quem ainda não tem as credenciais do Google. */
export const devLoginEnabled = process.env.NODE_ENV !== 'production' && process.env.DEV_LOGIN === '1';
export const DEV_USER = { email: 'teste@mindermap.localhost', password: 'senha-de-teste-local', name: 'Teste Local' };

/** Emails liberados (ALLOWED_EMAILS, separados por vírgula, sem diferença de maiúsculas). Lista vazia não libera ninguém. */
export function isAllowed(email: string, list = process.env.ALLOWED_EMAILS ?? '', dev = devLoginEnabled) {
  const allowed = list.split(',').map(e => e.trim().toLowerCase()).filter(Boolean);
  const value = email.trim().toLowerCase();
  return allowed.includes(value) || (dev && value === DEV_USER.email);
}
