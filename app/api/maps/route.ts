import { access,body,json } from '@/lib/api';
import { createMap } from '@/lib/repository';
import type { Row } from '@/lib/repository';
import { COLORS } from '@/lib/model';
import type { Topic } from '@/lib/model';
export async function GET(request:Request){const a=await access(request);if(a.error)return a.error;try{const rows=await a.db!.prepare('SELECT * FROM maps WHERE owner_id = ? ORDER BY updated_at DESC').bind(a.user!.userId).all<Row>();return json(rows.results.map(r=>{const d=JSON.parse(r.document);const root=d.nodes.find((n:Topic)=>n.parentId===null);return {id:r.id,title:r.title,version:r.version,updatedAt:r.updated_at,nodeCount:d.nodes.length,preview:d.nodes.filter((n:Topic)=>n.parentId===root.id).slice(0,4).map((n:Topic,i:number)=>({text:n.text,color:n.color||COLORS[i%COLORS.length]}))};}));}catch{return json({error:'Não foi possível carregar seus mapas. Tente novamente.'},500);}}
export async function POST(request:Request){const a=await access(request);if(a.error)return a.error;let data;try{data=await body(request);}catch(e){return json({error:(e as Error).message},400);}try{return json(await createMap(a.db!,a.user!.userId,data.document),201);}catch(e){if((e as Error).message.includes('D1'))return json({error:'Não foi possível salvar o mapa. Tente novamente.'},500);return json({error:(e as Error).message},400);}}
