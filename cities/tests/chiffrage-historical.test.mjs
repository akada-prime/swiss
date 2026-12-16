import test from 'node:test';
import assert from 'node:assert/strict';
import {historicalDocument,historicalComparison} from '../app/chiffrage/historical.js';
import {comparisonProject,comparisonDashboard} from '../app/chiffrage/comparison-dashboard.js';
import handler,{signSession} from '../supabase/functions/chiffrage/server.mjs';
const input={historical:{schema_version:1,scope:'ERP uniquement',official:{investment:123,annual:45,tco:null,basis:'PDF fait foi'},metrics:{population:100,effort:{days:4,amount:50}},metric_labels:{population:'Habitants'},modules:[],margin_evidence:[{cell:'Calcul!M5',value:.123,formula:'=1/9'}],sources:[{name:'preuve.pdf',library_id:'libfile_synthetic',role:'PDF officiel'}],discrepancies:['Total PDF différent des détails']}};
test('historical comparisons bypass catalogs, retain PDF totals and leave missing evidence unknown',()=>{
 const project=comparisonProject({input,result:{summary:{investment:999,annual:888,revenue5y:777}},catalog:{get items(){throw Error('No catalog access allowed');}}});
 assert.equal(project.values.investment,123);assert.equal(project.values.annual,45);assert.equal(project.values.tco,null);assert.equal(project.values['tool:innosolv'].days,null);assert.equal(project.values['modules:abacus'],null);assert.equal(project.source,'historical_pdf');
 const html=comparisonDashboard([{id:'old',title:'Import',input}]);assert.match(html,/Reprise historique/);assert.match(html,/ERP uniquement/);assert.doesNotMatch(html,/NaN|undefined/);
});
test('historical first year is not treated as one-time investment; documents escape imported labels and formulas',()=>{
 const copy=structuredClone(input);copy.historical.official.investment=null;copy.historical.official.first_year=234;copy.historical.scope='<script>unsafe</script>';
 assert.equal(historicalComparison({input:copy}).values.investment,null);
 const html=historicalDocument(copy);assert.match(html,/Première année/);assert.match(html,/234/);assert.match(html,/&lt;script&gt;/);assert.doesNotMatch(html,/<script>/);assert.match(html,/Chiffres verrouillés/);
});
test('server rejects historical save, forged history creation, publication and export before calculation',async()=>{
 const before={Deno:globalThis.Deno,fetch:globalThis.fetch};const calls=[];
 globalThis.Deno={env:{get:key=>({SUPABASE_URL:'https://synthetic.supabase.co',SUPABASE_SERVICE_ROLE_KEY:'synthetic-key'})[key]}};
 const id='00000000-0000-4000-8000-000000000001';
 globalThis.fetch=async(url,init)=>{calls.push({url:String(url),method:init.method});return new Response(JSON.stringify(String(url).includes('chiffrage_revisions')?[{revision:1,input,result:{source:'historical_pdf'}}]:[{id,source_kind:'historical',current_revision:1}]));};
 const headers={Origin:'https://akada-prime.github.io',Authorization:`Bearer ${signSession()}`,'Content-Type':'application/json'};
 try{
  for(const [action,payload] of [['save',{input}],['save',{id,input:{}}],['publishOffer',{id}]]){
   const r=await handler(new Request('https://synthetic.supabase.co?action='+action,{method:'POST',headers,body:JSON.stringify(payload)}));assert.equal(r.status,423);assert.equal((await r.json()).code,'historicalLocked');
  }
  assert.equal((await handler(new Request(`https://synthetic.supabase.co?action=export&id=${id}`,{headers}))).status,423);
  assert.ok(calls.every(c=>c.method==='GET'));assert.ok(calls.every(c=>!c.url.includes('catalog')));
 }finally{globalThis.Deno=before.Deno;globalThis.fetch=before.fetch;}
});
