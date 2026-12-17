import test from 'node:test';
import assert from 'node:assert/strict';
import {quoteGuidance,guidanceDecision,reviewGuidance,keptGuidanceFields} from '../app/chiffrage/guidance-data.js';
import {guidancePanel} from '../app/chiffrage/guidance.js';
import {validateDossier} from '../app/chiffrage/dossier-data.js';
import {calculateQuote,licensedPopulation} from '../app/chiffrage/calculate.js';
import {updatePopulation} from '../app/chiffrage/configuration.js';
import {offerFromDraft,publicOfferFromSaved} from '../app/offer/projection.js';
import handler,{signSession} from '../supabase/functions/chiffrage/server.mjs';
const draft=()=>({products:[],dimensions:{population:961,licensedPopulation:1000,meters:500,taxes:500,employees:10},sql:{},oracle:{},lcm:{selection:'none'},modules:[],primeLines:[],partners:[]});
const options={licensedPopulation,populationReference:{value:953,year:2025},sqlSuggestion:4};
const item=(input,id,extra={})=>quoteGuidance(input,{...options,...extra}).find(row=>row.id===id);
const review=(input,id,decision,extra={})=>reviewGuidance(input,item(input,id,extra),decision,{roundPopulation:licensedPopulation});

test('each advice can be kept/read, saved, reopened and applied without incidental repricing',()=>{
 const input=draft(),before=calculateQuote(input,{parameters:{}});
 review(input,'population','kept');review(input,'meters','kept');review(input,'client-users','read');
 assert.deepEqual(calculateQuote(input,{parameters:{}}),before);
 const restored=JSON.parse(JSON.stringify(input));validateDossier(restored);
 assert.equal(guidanceDecision(restored,item(restored,'meters')),'kept');
 assert.equal(guidanceDecision(restored,item(restored,'client-users')),'read');
 review(restored,'population','reopen');assert.equal(guidanceDecision(restored,item(restored,'population')),null);
 review(restored,'population','applied');assert.equal(restored.dimensions.population,953);
 assert.equal(guidanceDecision(restored,item(restored,'population')),'applied');
 review(restored,'population','reopen');assert.ok(item(restored,'population'));
 review(restored,'meters','reopen');restored.dimensions.meters=17;review(restored,'meters','applied');
 assert.equal(restored.dimensions.meters,500);
});
test('explicit keep protects a default-valued field when population changes; new advice returns',()=>{
 const input=draft();review(input,'meters','kept');review(input,'employees','kept');
 updatePopulation(input.dimensions,4501,licensedPopulation,{keep:keptGuidanceFields(input)});
 assert.equal(input.dimensions.meters,500);assert.equal(input.dimensions.taxes,2000);assert.equal(input.dimensions.employees,10);
 assert.equal(guidanceDecision(input,item(input,'meters')),null);
 review(input,'meters','applied');assert.equal(input.dimensions.meters,2000);
 assert.equal(input.dimensions.taxes,2000);
});
test('official population apply respects separately kept quantities and licensing tiers',()=>{
 const input=draft();review(input,'meters','kept');
 review(input,'population','applied',{populationReference:{value:4501,year:2025}});
 assert.equal(input.dimensions.population,4501);assert.equal(input.dimensions.meters,500);
 assert.equal(input.dimensions.taxes,2000);assert.equal(input.dimensions.licensedPopulation,5000);
});
test('reviews survive language changes but reopen after values, source or rule changes',()=>{
 const input=draft();review(input,'population','kept');
 assert.equal(guidanceDecision(input,item(input,'population',{label:(fr,de)=>de})),'kept');
 assert.equal(guidanceDecision(input,item(input,'population',{populationReference:{value:953,year:2026}})),null);
 review(input,'licensedPopulation','kept');
 assert.equal(guidanceDecision(input,item(input,'licensedPopulation',{licensedPopulation:()=>2000})),null);
 input.dimensions.population=960;assert.equal(guidanceDecision(input,item(input,'population')),null);
});
test('keep pins derived SQL and portal values including zero; locked inputs refuse every decision',()=>{
 const input=draft();input.products=['innosolv','abacus'];input.dimensions.employees=0;
 review(input,'sql','kept');review(input,'portal','kept');assert.equal(input.sql.users,4);assert.equal(input.dimensions.portalUsers,0);
 input.sql.users=0;review(input,'sql','kept');assert.equal(input.sql.users,0);
 const before=structuredClone(input);
 for(const decision of ['read','kept','applied','reopen'])assert.equal(reviewGuidance(input,item(input,'population'),decision,{locked:true}),false);
 assert.deepEqual(input,before);
});
test('invalid review metadata is rejected by the saved dossier boundary',()=>{
 for(const guidance_reviews of [[],null,42,{meters:{decision:'oops',fingerprint:'x'}},{meters:{decision:'kept',fingerprint:'x',value:-1}},{meters:{decision:'read',fingerprint:'x',unsafe:true}},{meters:{decision:'read',fingerprint:'x'.repeat(8001)}}])assert.throws(()=>validateDossier({guidance_reviews}),/Invalid guidance/);
});
test('private reviews never enter live or published client projection; acknowledgments do not complete missing prices',()=>{
 const input=draft();input.hosting={included:true};review(input,'client-users','read');
 const result=calculateQuote(input,{parameters:{}});assert.equal(result.status,'incomplete');
 const live=offerFromDraft(input,result,{items:[],parameters:{}});
 assert.doesNotMatch(JSON.stringify(live),/guidance_reviews|fingerprint|client-users/);
 assert.equal(publicOfferFromSaved({snapshot:{input,result,revision:1}},{parameters:{}}),null);
 input.hosting.included=false;const complete=calculateQuote(input,{parameters:{}});
 assert.doesNotMatch(JSON.stringify(publicOfferFromSaved({snapshot:{input,result:complete,revision:1}},{parameters:{}})),/guidance_reviews|fingerprint|client-users/);
});
test('handled suggestions collapse with Revoir and all action controls are disabled when locked',()=>{
 const input=draft();review(input,'meters','kept');const items=quoteGuidance(input,options);
 const html=guidancePanel(input,items,'dimensions');assert.match(html,/Conseils traités/);assert.match(html,/Revoir/);assert.match(html,/953/);
 const locked=guidancePanel(input,items,'dimensions',{locked:true});
 for(const button of locked.matchAll(/<button[^>]*>/g))assert.match(button[0],/disabled/);
});
test('authenticated save carries private decisions unchanged; invalid metadata never reaches storage',async()=>{
 const oldDeno=globalThis.Deno,oldFetch=globalThis.fetch;let stored=null,calls=0;
 globalThis.Deno={env:{get:key=>({SUPABASE_URL:'https://synthetic.supabase.co',SUPABASE_SERVICE_ROLE_KEY:'synthetic'})[key]}};
 globalThis.fetch=async(url,options)=>{calls++;if(String(url).includes('/rpc/chiffrage_write_v2')){stored=JSON.parse(options.body);return new Response(JSON.stringify({id:'synthetic',revision:1}));}return new Response(String(url).includes('/chiffrage_catalog_versions?')?JSON.stringify([{id:'00000000-0000-0000-0000-000000000001',vendor:'commercial',active:true}]):String(url).includes('/chiffrage_parameters?')?JSON.stringify([{catalog_version_id:'00000000-0000-0000-0000-000000000001',content:{}}]):'[]');};
 try{
  const input={...draft(),bfs_id:9999,name:'Synthetic',canton:'VD'};review(input,'meters','kept');review(input,'client-users','read');
  const request=()=>new Request('https://synthetic.test?action=save',{method:'POST',headers:{Authorization:`Bearer ${signSession()}`,'Content-Type':'application/json',Origin:'https://akada-prime.github.io'},body:JSON.stringify({input,catalog_versions:{commercial:'00000000-0000-0000-0000-000000000001'},manual_save:true})});
  const response=await handler(request());assert.equal(response.status,200,await response.text());
  assert.deepEqual(stored.p_input.guidance_reviews,input.guidance_reviews);
  const before=calls;input.guidance_reviews.meters.decision='invalid';const invalid=await handler(request());
  assert.equal(invalid.status,400);assert.equal(calls,before);
 }finally{globalThis.Deno=oldDeno;globalThis.fetch=oldFetch;}
});
