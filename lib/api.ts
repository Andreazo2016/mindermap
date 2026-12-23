import { getChatGPTUser } from '@/app/chatgpt-auth';
import { env } from 'cloudflare:workers';
export const json=(data:unknown,status=200)=>Response.json(data,{status,headers:{'Cache-Control':'private, no-store'}});
export async function access(request:Request){const user=await getChatGPTUser();if(!user)return {error:json({error:'Sua sessão expirou. Entre novamente para salvar.'},401)};
if(!['GET','HEAD'].includes(request.method)){const origin=request.headers.get('origin');if((origin&&origin!==new URL(request.url).origin)||request.headers.get('sec-fetch-site')==='cross-site')return {error:json({error:'Origem não permitida.'},403)};if(!request.headers.get('content-type')?.startsWith('application/json'))return {error:json({error:'Envie um projeto válido.'},415)};}
if(!env.DB)return {error:json({error:'O armazenamento está temporariamente indisponível.'},503)};return {user,db:env.DB};}
export async function body(request:Request){const raw=await request.text();if(raw.length>1_000_000)throw Error('O arquivo ultrapassa o limite de 1 MB.');try{return JSON.parse(raw);}catch{throw Error('O arquivo não contém um projeto válido.');}}
