import {test} from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import path from 'node:path';
import {newMap} from '../lib/model.ts';
import {openDatabase,migrate} from '../lib/db.ts';
import {getMap,createMap,updateMap,deleteMap,listMaps} from '../lib/repository.ts';

test('account isolation and optimistic concurrency hold in the database',()=>{const db=openDatabase(':memory:');const created=createMap(db,'alice',newMap('Privado'));assert.equal(getMap(db,'bob',created.id),null);assert.equal(updateMap(db,'bob',created.id,1,newMap('Invasão')),null);assert.equal(deleteMap(db,'bob',created.id,1),false);assert.equal(getMap(db,'alice',created.id)?.title,'Privado');assert.deepEqual(listMaps(db,'bob'),[]);assert.equal(listMaps(db,'alice').length,1);const updated=updateMap(db,'alice',created.id,1,newMap('Editado'));assert.equal(updated?.version,2);assert.equal(updateMap(db,'alice',created.id,1,newMap('Antigo')),null);assert.equal(deleteMap(db,'alice',created.id,1),false);assert.equal(getMap(db,'alice',created.id)?.title,'Editado');assert.equal(deleteMap(db,'alice',created.id,2),true);assert.equal(getMap(db,'alice',created.id),null);});

test('migrations run once and create the auth and map tables',()=>{const dir=mkdtempSync(path.join(tmpdir(),'minder-'));try{const file=path.join(dir,'sub','db.sqlite');const db=openDatabase(file);migrate(db);const tables=(db.prepare("SELECT name FROM sqlite_master WHERE type='table' ORDER BY name").all() as {name:string}[]).map(r=>r.name);for(const t of ['maps','user','session','account','verification'])assert.ok(tables.includes(t),t);assert.equal((db.prepare('SELECT count(*) AS n FROM schema_migrations').get() as {n:number}).n,2);db.close();}finally{rmSync(dir,{recursive:true,force:true});}});

import {isAllowed,DEV_USER} from '../lib/allowlist.ts';
test('only listed emails may sign in',()=>{assert.equal(isAllowed('Ana@Gmail.com',' ana@gmail.com, bia@x.com ',false),true);assert.equal(isAllowed('bia@x.com','ana@gmail.com,bia@x.com',false),true);assert.equal(isAllowed('eve@gmail.com','ana@gmail.com',false),false);assert.equal(isAllowed('ana@gmail.com','',false),false);assert.equal(isAllowed(DEV_USER.email,'',false),false);assert.equal(isAllowed(DEV_USER.email,'',true),true);});
