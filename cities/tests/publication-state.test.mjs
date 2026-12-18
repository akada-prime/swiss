import test from 'node:test';
import assert from 'node:assert/strict';
import {comparePublicOffers,latestPublication,safePublicationSlug} from '../app/offer/publication-data.js';
import handler,{signSession} from '../supabase/functions/chiffrage/server.mjs';
import {publicOfferFromSaved} from '../app/offer/projection.js';
const id='00000000-0000-4000-8000-000000000001',cat='00000000-0000-4000-8000-000000000002';
const quote={id,title:'Test',commune_name:'Test',canton:'JU',bfs_id:1,population:1000,current_revision:23};
const snapshot={revision:23,catalog_versions:{innosolv:cat},input:{name:'Test',products:['innosolv'],dimensions:{population:1000}},result:{status:'final',summary:{investment:98000,annual:17000},lines:[{family:'innosolv',investment_pv:98000,annual_pv:17000}]}};
const current=publicOfferFromSaved({...quote,snapshot});
const old=structuredClone(current);old.amounts.investment-=15000;old.revision=17;
const response=data=>new Response(JSON.stringify(data),{headers:{'Content-Type':'application/json'}});
const request=(action,{token=signSession(),body}={})=>new Request('https://example.supabase.co/functions/v1/chiffrage?action='+action+'&id='+id,{method:body?'POST':'GET',headers:{Authorization:'Bearer '+token,Origin:'https://akada-prime.github.io',...(body?{'Content-Type':'application/json'}:{})},...(body?{body:JSON.stringify(body)}:{})});
const oldDeno=globalThis.Deno;
globalThis.Deno={env:{get:name=>({SUPABASE_URL:'https://example.supabase.co',SUPABASE_SERVICE_ROLE_KEY:'synthetic-secret'})[name]}};
test.after(()=>{globalThis.Deno=oldDeno;});
test('public comparison ignores revision, timestamps, private notes and dynamic Prime contact details',()=>{
 const copy={...structuredClone(current),revision:50,issued_at:'tomorrow',public_version:'v2',prime_contact:{name:'Updated live profile'},private_note:'Changed',guidance:{ignored:true}};
 assert.equal(comparePublicOffers(copy,current).state,'same');
 const noDefaults={...structuredClone(current),client_comment:'',optional_options:[],hosting_synergy:false};
 assert.equal(comparePublicOffers(noDefaults,current).state,'same');
});
test('15k investment difference is signed; comment/contact/date/scope changes without money are detected',()=>{
 assert.equal(comparePublicOffers(current,old).delta.investment,15000);
 for(const [key,value,group] of [['client_comment','Plan progressif','comment'],['offer_date','2026-12-18','date'],['prime_contact_id','p-other','contacts'],['scope',[{label:'New module'}],'scope']]){
  const result=comparePublicOffers({...current,[key]:value},current);assert.equal(result.state,'content');assert.ok(result.changes.includes(group));assert.equal(result.delta.investment,0);
 }
 assert.equal(comparePublicOffers(null,old).state,'incomplete');assert.equal(comparePublicOffers(current,{version:1}).state,'unknown');
});
test('newest active publication excludes revoked and expired rows and rejects unsafe URLs',()=>{
 assert.equal(latestPublication([{revision:20,revoked_at:'today'},{revision:19,expires_at:'2020-01-01'},{revision:17}]).revision,17);
 for(const value of ['javascript:alert(1)','https://hostile/','../x/v1.0r2','x/v1.0r0'])assert.equal(safePublicationSlug(value),false);
 assert.equal(safePublicationSlug('test-ju/v1.0r23'),true);
});
test('public old offer only reveals newer active publication metadata; refresh never counts a view or reads drafts',async()=>{
 const original=globalThis.fetch,calls=[];
 globalThis.fetch=async(url,options)=>{
  const u=new URL(url);calls.push({u,method:options.method});
  if(u.pathname.includes('record_chiffrage_named_open'))return response(old);
  assert.equal(options.method,'GET');assert.ok(!u.pathname.includes('chiffrages')&&!u.pathname.includes('revisions'));
  assert.equal(u.searchParams.get('revoked_at'),'is.null');
  if(u.searchParams.has('public_slug')&&u.searchParams.get('public_slug').startsWith('eq.'))return response([{chiffrage_id:id,revision:17}]);
  assert.equal(u.searchParams.get('chiffrage_id'),'eq.'+id);assert.equal(u.searchParams.get('revision'),'gt.17');
  return response([{revision:30,public_slug:'test-ju/v1.0r30',public_version:'v1.0',revoked_at:'revoked'},{revision:29,public_slug:'test-ju/v1.0r29',expires_at:'2020-01-01'},{revision:23,public_slug:'test-ju/v1.0r23',public_version:'v1.0',secret:'do not return'}]);
 };
 try{
  const res=await handler(request('clientOffer',{token:'test-ju/v1.0r17'}));assert.equal(res.status,200);
  const offer=await res.json();assert.equal(offer.amounts.investment,83000);assert.equal(offer.revision,17);
  assert.deepEqual(offer.publication_status,{state:'older',newer:{public_slug:'test-ju/v1.0r23',public_version:'v1.0',revision:23}});
  const before=calls.filter(c=>c.method==='POST').length;
  const status=await handler(request('clientPublicationStatus',{token:'test-ju/v1.0r17'}));assert.equal((await status.json()).state,'older');
  assert.equal(calls.filter(c=>c.method==='POST').length,before);
  assert.ok(!JSON.stringify(offer.publication_status).includes(id));
 }finally{globalThis.fetch=original;}
});
test('public lookup failure keeps old offer readable with unverified status',async()=>{
 const original=globalThis.fetch;
 globalThis.fetch=async url=>{if(String(url).includes('record_chiffrage_named_open'))return response(old);throw Error('unavailable');};
 try{const res=await handler(request('clientOffer',{token:'test-ju/v1.0r17'}));assert.equal(res.status,200);const offer=await res.json();assert.equal(offer.amounts.investment,83000);assert.equal(offer.publication_status.state,'unavailable');}finally{globalThis.fetch=original;}
});
test('publication rejects a stale reviewed revision before reading catalog or writing a link',async()=>{
 const original=globalThis.fetch;let writes=0;
 globalThis.fetch=async(url,options)=>{assert.equal(options.method,'GET');const u=new URL(url);if(u.pathname.endsWith('/chiffrages'))return response([quote]);if(u.pathname.endsWith('/chiffrage_revisions'))return response([snapshot]);writes++;throw Error('unexpected');};
 try{const res=await handler(request('publishOffer',{body:{id,expected_revision:17}}));assert.equal(res.status,409);assert.equal((await res.json()).code,'publicationConflict');assert.equal(writes,0);}finally{globalThis.fetch=original;}
});
test('authenticated status returns public projection comparisons, never snapshots, PA or private inputs',async()=>{
 const original=globalThis.fetch;
 globalThis.fetch=async(url,options)=>{
  assert.equal(options.method,'GET');const u=new URL(url),table=u.pathname.split('/').pop();
  if(table==='chiffrages')return response([quote]);if(table==='chiffrage_revisions')return response([{...snapshot,input:{...snapshot.input,private_note:'KEEP PRIVATE'}}]);
  if(table==='chiffrage_catalog_versions')return response([{id:cat,vendor:'innosolv',active:true}]);
  if(table==='chiffrage_parameters')return response([{catalog_version_id:cat,content:{}}]);
  if(table==='chiffrage_client_links')return response([{id:'old',revision:17,public_slug:'test-ju/v1.0r17',public_version:'v1.0',payload:old}]);
  return response([]);
 };
 try{const res=await handler(request('publicationState'));assert.equal(res.status,200);const data=await res.json();assert.equal(data.saved_revision,23);assert.equal(data.links[0].comparison.delta.investment,15000);assert.ok(!JSON.stringify(data).includes('KEEP PRIVATE'));assert.ok(!JSON.stringify(data).includes('catalog_versions'));}finally{globalThis.fetch=original;}
});
