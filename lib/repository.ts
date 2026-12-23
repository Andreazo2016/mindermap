import type { DatabaseSync } from 'node:sqlite';
import { validateMap } from './model.ts';
import type { MindMap } from './model.ts';
export type Row={id:string;owner_id:string;title:string;document:string;version:number;created_at:string;updated_at:string};
export function record(r:Row){return {id:r.id,title:r.title,document:JSON.parse(r.document),version:r.version,createdAt:r.created_at,updatedAt:r.updated_at};}
export function listMaps(db:DatabaseSync,owner:string){return db.prepare('SELECT * FROM maps WHERE owner_id = ? ORDER BY updated_at DESC').all(owner) as Row[];}
export function getMap(db:DatabaseSync,owner:string,id:string){return (db.prepare('SELECT * FROM maps WHERE id = ? AND owner_id = ?').get(id,owner) as Row|undefined)??null;}
export function createMap(db:DatabaseSync,owner:string,value:MindMap){const doc=validateMap(value),id=crypto.randomUUID(),now=new Date().toISOString();db.prepare('INSERT INTO maps (id,owner_id,title,document,version,created_at,updated_at) VALUES (?,?,?,?,1,?,?)').run(id,owner,doc.title,JSON.stringify(doc),now,now);return {id,title:doc.title,document:doc,version:1,createdAt:now,updatedAt:now};}
export function updateMap(db:DatabaseSync,owner:string,id:string,version:number,value:MindMap){const doc=validateMap(value),now=new Date().toISOString();const r=db.prepare('UPDATE maps SET title = ?, document = ?, version = version + 1, updated_at = ? WHERE id = ? AND owner_id = ? AND version = ?').run(doc.title,JSON.stringify(doc),now,id,owner,version);return r.changes?{id,title:doc.title,document:doc,version:version+1,updatedAt:now}:null;}
export function deleteMap(db:DatabaseSync,owner:string,id:string,version:number){return !!db.prepare('DELETE FROM maps WHERE id = ? AND owner_id = ? AND version = ?').run(id,owner,version).changes;}
