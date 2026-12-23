import { getUser } from '@/lib/auth';
import { getDb } from '@/lib/db';
export const json=(data:unknown,status=200)=>Response.json(data,{status,headers:{'Cache-Control':'private, no-store'}});
export const isDbError=(e:unknown)=>String((e as {code?:unknown})?.code??'').startsWith('ERR_SQLITE');
export async function access(request:Request){const user=await getUser(request.headers);if(!user)return {error:json({error:'Sua sessão expirou. Entre novamente para salvar.'},401)};
if(!['GET','HEAD'].includes(request.method)){const origin=request.headers.get('origin');if((origin&&origin!==new URL(request.url).origin&&origin!==process.env.BETTER_AUTH_URL)||request.headers.get('sec-fetch-site')==='cross-site')return {error:json({error:'Origem não permitida.'},403)};if(!request.headers.get('content-type')?.startsWith('application/json'))return {error:json({error:'Envie um projeto válido.'},415)};}
return {user,db:getDb()};}
export async function body(request:Request){const raw=await request.text();if(raw.length>1_000_000)throw Error('O arquivo ultrapassa o limite de 1 MB.');try{return JSON.parse(raw);}catch{throw Error('O arquivo não contém um projeto válido.');}}
