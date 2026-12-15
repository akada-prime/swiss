import test from 'node:test';
import assert from 'node:assert/strict';
import {quoteRoute,quoteUrl,syncQuoteRoute} from '../app/chiffrage/quote-route.js';
import {workspaceIdentity} from '../app/chiffrage/workspace-ui.js';
import handler,{signSession} from '../supabase/functions/chiffrage/server.mjs';

test('quote links restore public tabs, preserve other filters and default older or invalid links to Projet',()=>{
 const original='https://example.test/swiss/cities/?view=chiffrage&quote=demo&canton=VD#scope';
 for(const [key,value] of Object.entries({composer:'projet',modules:'modules',offer:'offre',compare:'comparaison',rates:'tarifs'})){
  const url=quoteUrl(original,'demo',key);
  assert.equal(url.searchParams.get('tab'),value);assert.equal(url.searchParams.get('canton'),'VD');assert.equal(url.hash,'#scope');
  assert.deepEqual(quoteRoute(url.href),{id:'demo',tab:key});
 }
 assert.deepEqual(quoteRoute(original),{id:'demo',tab:'composer'});
 assert.equal(quoteRoute(original.replace('#scope','&tab=unknown')).tab,'composer');
 const list=quoteUrl(original+'&tab=offre',null);assert.equal(list.searchParams.has('quote'),false);assert.equal(list.searchParams.has('tab'),false);
});

test('tab history adds one entry per change and replace handles canonical links without duplicating history',()=>{
 let href='https://example.test/?view=chiffrage&quote=demo';const entries=[href],state={primeCommunes:true};
 const history={state,pushState(s,_,url){assert.equal(s,state);entries.push(href=url.href);},replaceState(s,_,url){assert.equal(s,state);entries[entries.length-1]=href=url.href;}};
 syncQuoteRoute(history,href,'demo','composer');assert.equal(entries.length,1);
 syncQuoteRoute(history,href,'demo','modules',{push:true});syncQuoteRoute(history,href,'demo','modules',{push:true});
 syncQuoteRoute(history,href,'demo','offer',{push:true});assert.equal(entries.length,3);
 assert.equal(quoteRoute(entries[1]).tab,'modules');assert.equal(quoteRoute(entries[0]).tab,'composer');
});

test('a locked dossier still exposes inline renaming and escapes its title',()=>{
 const html=workspaceIdentity({locked:true,title:'Final <test>',label:fr=>fr});
 assert.match(html,/data-action="renameQuote"/);assert.match(html,/Final &lt;test&gt;/);
 assert.doesNotMatch(html,/aria-disabled| disabled/);
});

test('renaming is authenticated, metadata-only and checked against both revision and previous title',async()=>{
 const oldDeno=globalThis.Deno,oldFetch=globalThis.fetch,writes=[];
 globalThis.Deno={env:{get:key=>({SUPABASE_URL:'https://synthetic.supabase.co',SUPABASE_SERVICE_ROLE_KEY:'synthetic-key'})[key]}};
 const id='00000000-0000-4000-8000-000000000001',title='Finale "été", archive',payload={id,title:'  Nouveau nom  ',expected_title:title,expected_revision:7};
 const headers={Origin:'https://akada-prime.github.io',Authorization:`Bearer ${signSession()}`,'Content-Type':'application/json'};
 const post=(p,h=headers)=>handler(new Request('https://synthetic.supabase.co?action=renameQuote',{method:'POST',headers:h,body:JSON.stringify(p)}));
 globalThis.fetch=async(url,init)=>{writes.push({url:new URL(url),method:init.method,body:JSON.parse(init.body)});return new Response(JSON.stringify([{id,title:'Nouveau nom',current_revision:7}]));};
 try{
  assert.equal((await post(payload,{'Content-Type':'application/json',Origin:headers.Origin})).status,401);assert.equal(writes.length,0);
  for(const extra of [{title:' '},{title:'x'.repeat(181)},{expected_revision:0},{expected_title:null},{input:{modules:[]}},{archived:false},{workflow_stage:0}])assert.equal((await post({...payload,...extra})).status,400);
  assert.equal(writes.length,0);
  const response=await post(payload);assert.equal(response.status,200);assert.equal((await response.json()).current_revision,7);
  assert.equal(writes.length,1);const write=writes[0];
  assert.equal(write.method,'PATCH');assert.equal(write.url.pathname,'/rest/v1/chiffrages');
  assert.equal(write.url.searchParams.get('current_revision'),'eq.7');assert.equal(write.url.searchParams.get('title'),'eq.'+title);
  assert.equal(write.url.searchParams.has('archived'),false);assert.equal(write.url.searchParams.has('workflow_stage'),false);
  assert.deepEqual(Object.keys(write.body).sort(),['title','updated_at']);assert.equal(write.body.title,'Nouveau nom');
  globalThis.fetch=async()=>new Response('[]');assert.equal((await post(payload)).status,409);
 }finally{globalThis.Deno=oldDeno;globalThis.fetch=oldFetch;}
});
