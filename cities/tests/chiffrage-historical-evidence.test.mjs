import test from 'node:test';
import assert from 'node:assert/strict';
import {historicalEvidenceFacts,historicalEvidenceDocument} from '../app/chiffrage/historical-evidence.js';
import {historicalComparison,historicalDocument} from '../app/chiffrage/historical.js';
import {comparisonDashboard} from '../app/chiffrage/comparison-dashboard.js';
import handler,{signSession} from '../supabase/functions/chiffrage/server.mjs';

const content={schema_version:1,year:2026,match_status:'present',amount_basis:'declared_2026_proration_unverified',amount_basis_note:'Prorata non vérifié',source:{name:'export-synthetique.txt'},contracts:['CM-TEST'],summary:{period_value_total:120,missing_amounts:0,by_vendor:[{vendor:'Abacus',count:2,total:120}]},notes:['Deux positions conservées'],positions:[{record_number:2,line_start:2,line_end:2,status:'Actif',vendor:'Abacus',contract:'CM-TEST',label:'Premier mandat',secondary_reference:'TEST-1',main_reference:'TEST',period_price:50,sale_price:500,contract_start:'01.07.2026'},{record_number:3,line_start:3,line_end:3,status:'Actif',vendor:'Abacus',contract:'CM-TEST',label:'Autre mandat',secondary_reference:'TEST-1',main_reference:'TEST',period_price:70,sale_price:null,contract_start:'01.07.2026'}]};
const evidence=[{id:'bill',kind:'billing_export',observed_at:'2026-12-16T00:00:00Z',content}];
const historical={schema_version:1,official:{investment:123,annual:45},metrics:{lcm:'Gold + Platinum · PDF',effort:{days:2,amount:100}},modules:[],margin_evidence:[],sources:[],discrepancies:[],scope:'PDF d’origine'};

test('later billing evidence preserves offer totals and counts both same-code positions without annualising from contract start',()=>{
 const input={historical:structuredClone(historical)};const before=structuredClone(input);
 const p=historicalComparison({input,historical_evidence:evidence});
 assert.equal(p.values.annual,45);assert.equal(p.values.billing2026,120);assert.deepEqual(input,before);
 const doc=historicalDocument(input,{evidence});assert.match(doc,/Premier mandat/);assert.match(doc,/Autre mandat/);assert.match(doc,/Prorata non vérifié/);assert.match(doc,/Annuel HT · PDF d’origine/);
 const dash=comparisonDashboard([{title:'Historique',input,historical_evidence:evidence}]);assert.match(dash,/Facturation 2026 · montants source/);
});
test('missing commune and missing prices remain unknown; a Platinum confirmation does not invent an amount',()=>{
 const absent=[{kind:'billing_export',content:{...content,match_status:'absent',positions:[],summary:{period_value_total:null,missing_amounts:0}}},{kind:'lcm_confirmation',content:{schema_version:1,selection:'platinum',billed_price:null,note:'Montant à documenter'}}];
 const facts=historicalEvidenceFacts(absent);assert.equal(facts.amount,null);assert.equal(facts.lcmLabel,'Platinum · choix confirmé');
 const doc=historicalEvidenceDocument(absent);assert.match(doc,/facturation non documentée/);assert.match(doc,/Montant à documenter/);assert.doesNotMatch(doc,/25.?000|0 CHF/);
 assert.equal(historicalEvidenceFacts([{...evidence[0],content:{...content,summary:{period_value_total:70,missing_amounts:1}}}]).amount,null);
});
test('billing evidence is read only behind editor authorization and only for historical quotes',async()=>{
 const before={Deno:globalThis.Deno,fetch:globalThis.fetch};const id='00000000-0000-4000-8000-000000000001';let history=true;const calls=[];
 globalThis.Deno={env:{get:key=>({SUPABASE_URL:'https://synthetic.supabase.co',SUPABASE_SERVICE_ROLE_KEY:'synthetic-key'})[key]}};
 globalThis.fetch=async(url,init)=>{calls.push({url:new URL(url),init});return new Response(JSON.stringify(String(url).includes('historical_evidence')?evidence:String(url).includes('chiffrage_revisions')?[{input:{historical},revision:1}]:[{id,source_kind:history?'historical':'native',current_revision:1}]));};
 const request=headers=>new Request(`https://synthetic.supabase.co?action=quote&id=${id}`,{headers});
 try{
  assert.equal((await handler(request({}))).status,401);assert.equal(calls.length,0);
  const r=await handler(request({Authorization:`Bearer ${signSession()}`}));assert.equal(r.status,200);assert.deepEqual((await r.json()).historical_evidence,evidence);
  assert.equal(calls.at(-1).url.searchParams.get('chiffrage_id'),'eq.'+id);assert.ok(calls.every(c=>c.init.method==='GET'));
  calls.length=0;history=false;const n=await handler(request({Authorization:`Bearer ${signSession()}`}));assert.equal(n.status,200);assert.ok(!Object.hasOwn(await n.json(),'historical_evidence'));assert.ok(calls.every(c=>!c.url.pathname.includes('historical_evidence')));
 }finally{globalThis.Deno=before.Deno;globalThis.fetch=before.fetch;}
});
