/** Redireciona para `location` levando os cookies (Set-Cookie) que o Better Auth definiu em `from`. */
export function redirectWithCookies(location: string, from: Response) {
  const response = new Response(null, { status: 303, headers: { Location: location, 'Cache-Control': 'no-store' } });
  for (const cookie of from.headers.getSetCookie()) response.headers.append('Set-Cookie', cookie);
  return response;
}
