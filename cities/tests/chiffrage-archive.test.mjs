import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import handler,{signSession} from '../supabase/functions/chiffrage/server.mjs';
const id='00000000-0000-4000-8000-000000000001';
test('archive and restore require editor authorization, validate booleans and use revision-checked metadata-only writes',async()=>{
 const oldDeno=globalThis.Deno,oldFetch=globalThis.fetch;const writes=[];
 globalThis.Deno={env:{get:key=>({SUPABASE_URL:'https://synthetic.supabase.co',SUPABASE_SERVICE_ROLE_KEY:'synthetic-key'})[key]}};
 globalThis.fetch=async(url,init)=>{writes.push({url:new URL(url),method:init.method,payload:init.body&&JSON.parse(init.body)});return new Response(JSON.stringify([{id,archived:writes.at(-1).payload?.archived,current_revision:2}]));};
 const headers={Origin:'https://akada-prime.github.io',Authorization:`Bearer ${signSession()}`,'Content-Type':'application/json'};
 const post=(payload,custom=headers)=>handler(new Request('https://synthetic.supabase.co?action=setArchived',{method:'POST',headers:custom,body:JSON.stringify(payload)}));
 try{
  assert.equal((await post({id,archived:true,expected_revision:2},{Origin:headers.Origin,'Content-Type':'application/json'})).status,401);
  assert.equal((await post({id,archived:'true',expected_revision:2})).status,400);assert.equal(writes.length,0);
  assert.equal((await post({id,archived:true,expected_revision:2})).status,200);
  assert.equal(writes[0].url.searchParams.get('current_revision'),'eq.2');assert.equal(writes[0].method,'PATCH');
  assert.deepEqual(Object.keys(writes[0].payload).sort(),['archive_reason','archived','updated_at']);
  assert.equal((await post({id,archived:false,expected_revision:2})).status,200);assert.equal(writes[1].payload.archived,false);assert.equal(writes[1].payload.archive_reason,null);
  for(const reason of ['paske','won','lost']){assert.equal((await post({id,archived:true,reason,expected_revision:2,expected_archived:true,expected_reason:null})).status,200);assert.equal(writes.at(-1).payload.archive_reason,reason);assert.equal(writes.at(-1).url.searchParams.get('archive_reason'),'is.null');assert.equal(writes.at(-1).url.searchParams.get('archived'),'eq.true');}
  assert.equal((await post({id,archived:true,reason:'mystery',expected_revision:2})).status,400);
  writes.length=0;
  for(const scope of ['active','archived','all']){await handler(new Request(`https://synthetic.supabase.co?action=list&scope=${scope}`,{headers}));}
  assert.equal(writes[0].url.searchParams.get('archived'),'eq.false');assert.equal(writes[1].url.searchParams.get('archived'),'eq.true');assert.equal(writes[2].url.searchParams.has('archived'),false);
  globalThis.fetch=async()=>new Response('[]');assert.equal((await post({id,archived:true,expected_revision:1})).status,409);
 }finally{globalThis.Deno=oldDeno;globalThis.fetch=oldFetch;}
});


test('stale saves take the row lock and reject archived dossiers before any snapshot write',()=>{
 const sql=readFileSync(new URL('../supabase/migrations/20261215093116_chiffrage_archive_write_guard.sql',import.meta.url),'utf8');
 assert.match(sql,/select workflow_stage,archived[\s\S]*for update/);
 assert.ok(sql.indexOf("raise exception 'Quote archived'")<sql.indexOf('v_result:=public.chiffrage_write'));
 assert.match(sql,/using errcode='55000'/);
 assert.doesNotMatch(sql,/SECURITY DEFINER|GRANT|DROP TABLE|DELETE FROM/i);
});
