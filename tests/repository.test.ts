import {test} from 'node:test';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {readFileSync,readdirSync} from 'node:fs';
import {newMap} from '../lib/model.ts';
// Exercise real SQL against SQLite with the same D1 prepared-statement contract.
// The production repository import resolves through TS compilation for this test.
import {getMap,createMap,updateMap,deleteMap} from '../lib/repository.ts';
function database(){
 const sqlite=new DatabaseSync(':memory:');
 for(const f of readdirSync('drizzle').filter(f=>f.endsWith('.sql'))) sqlite.exec(readFileSync('drizzle/'+f,'utf8'));
 return {
  prepare(sql:string){
   return {
    bind(...params:unknown[]){
     return {
      async first(){return sqlite.prepare(sql).get(...params as never[])||null;},
      async run(){const result=sqlite.prepare(sql).run(...params as never[]);return {meta:{changes:Number(result.changes)}};}
     };
    }
   };
  }
 } as unknown as D1Database;
}
test('account isolation and optimistic concurrency hold in the database',async()=>{const db=database();const created=await createMap(db,'alice',newMap('Privado'));assert.equal(await getMap(db,'bob',created.id),null);assert.equal(await updateMap(db,'bob',created.id,1,newMap('Invasão')),null);assert.equal(await deleteMap(db,'bob',created.id,1),false);assert.equal((await getMap(db,'alice',created.id))?.title,'Privado');const updated=await updateMap(db,'alice',created.id,1,newMap('Editado'));assert.equal(updated?.version,2);assert.equal(await updateMap(db,'alice',created.id,1,newMap('Antigo')),null);assert.equal(await deleteMap(db,'alice',created.id,1),false);assert.equal((await getMap(db,'alice',created.id))?.title,'Editado');assert.equal(await deleteMap(db,'alice',created.id,2),true);assert.equal(await getMap(db,'alice',created.id),null);});
