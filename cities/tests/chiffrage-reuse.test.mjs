import test from 'node:test';
import assert from 'node:assert/strict';
import {sourceForReuse,reusePreview,consolidateTechnique,availableReuseBlocks,reuseFacts} from '../app/chiffrage/reuse.js';
import {calculateQuote} from '../app/chiffrage/calculate.js';
import {publicOfferFromSaved} from '../app/offer/projection.js';
import {comparisonDashboard} from '../app/chiffrage/comparison-dashboard.js';
const item=(vendor,code,product='ERP')=>({vendor,product,item_code:code,label_fr:code,pricing_rule:{kind:'lookup',basis:'population',below_first:'hold',tiers:[{up_to:5000,value:1000}]}});
const catalog={items:[item('innosolv','1','Gemeinde'),item('innosolv','104','Gemeinde'),item('innosolv','129','Gemeinde'),item('innosolv','129VD','Gemeinde'),item('innosolv','21','Gemeinde'),item('innosolv','22','Gemeinde'),item('abacus','a')],parameters:{day_rate:100,publisher_rent:{innosolv:{standard:{pa_rate:.2,pv_rate:.3}},abacus:{standard:{pa_rate:.2,pv_rate:.3}}},sql:{suggestion:{lowerPopulation:0,lowerUsers:1,upperPopulation:10000,upperUsers:10},core_from_population:10000,default_cores:4,user_base:100,price_per_user:20},prime_options:[{item_code:'forms',label_fr:'Formulaires',family:'prime',category:'license',annual_pv:200}],service_presets:{standard:{'innosolv/Gemeinde/21':1,'innosolv/Gemeinde/22':1}},lcm:[{up_to:5000,gold:100,platinium:200}]}};
const service=(code,days,extra={})=>({family:'prestations',item_code:code,label:code,days,...extra});
const draft=()=>({bfs_id:9999,name:'Cible',canton:'VD',dimensions:{population:3500,licensedPopulation:4000,meters:1500,taxes:1500,employees:30},products:[],modules:[],moduleServices:[],services:[service('reprise',3),service('formation',2)],partners:[],primeLines:[],sql:{users:5,override:1000},oracle:{full:4,light:5},pce:{finances:true},lcm:{selection:'none'},hosting:{included:false},investmentDiscount:50,client_comment:'Client cible',internal_notes:'Privé',client_contact:{name:'Contact cible'},offer_date:'2026-12-17'});
const source=(input,id='source')=>sourceForReuse({id,title:id,current_revision:3,snapshot:{input,result:calculateQuote(input,catalog)}},catalog);

test('several sources copy only checked blocks, using target population, prices and personal fields',()=>{
 const target=draft(),a=draft(),b=draft();a.services=[service('reprise',12),service('formation',5)];a.projectManagement={basis:'prime_service_days',percent:10,round_days:1};
 b.products=['innosolv'];b.modules=[{vendor:'innosolv',product:'Gemeinde',item_code:'1',pv_override:999}];b.moduleServices=[{family:'prestations_module',item_code:'innosolv/Gemeinde/1',days:4,unit_day_rate:500}];
 const beforeA=structuredClone(a),beforeB=structuredClone(b),p=reusePreview(target,{shared:source(a,'a'),innosolv:source(b,'b')},catalog);
 assert.equal(p.canApply,true);assert.equal(p.input.services.find(x=>x.item_code==='reprise').days,12);
 assert.equal(p.after.lines.find(x=>x.family==='innosolv').annual_pv,300);assert.equal(p.after.lines.find(x=>x.family==='prestations_module').investment_pv,400);
 for(const key of ['bfs_id','name','canton','dimensions','oracle','sql','client_comment','client_contact','internal_notes','offer_date','investmentDiscount'])assert.deepEqual(p.input[key],target[key]);
 assert.deepEqual(a,beforeA);assert.deepEqual(b,beforeB);assert.deepEqual(p.provenance.map(x=>x.quote_id),['a','b']);
});
test('copying source amounts is explicit and freezes module and service snapshot prices',()=>{
 const s=draft();s.products=['innosolv'];s.modules=[{vendor:'innosolv',product:'Gemeinde',item_code:'1',pv_override:999}];s.moduleServices=[{family:'prestations_module',item_code:'innosolv/Gemeinde/1',days:2,unit_day_rate:500}];
 const result=reusePreview(draft(),{innosolv:source(s)},catalog,{copyPrices:true});assert.equal(result.after.lines.find(x=>x.family==='innosolv').annual_pv,999);assert.equal(result.after.lines.find(x=>x.family==='prestations_module').investment_pv,1000);
});
test('add missing retains matching human values and does not duplicate rows',()=>{
 const target=draft(),s=draft();s.services=[service('reprise',12),service('interfaces',2)];
 const p=reusePreview(target,{shared:source(s)},catalog,{mode:'merge'});assert.equal(p.input.services.find(x=>x.item_code==='reprise').days,3);assert.equal(p.input.services.find(x=>x.item_code==='interfaces').days,2);assert.equal(p.input.services.filter(x=>x.item_code==='reprise').length,1);
 const repeated=reusePreview(p.input,{shared:source(s)},catalog,{mode:'merge'});assert.equal(repeated.canApply,false);
});
test('flat partner prices without a target tariff require explicit source price consent',()=>{
 const s=draft();s.partners=[{family:'partenaires',item_code:'custom',label:'Partenaire',days:2,annual_pv:500}];
 assert.equal(reusePreview(draft(),{partners:source(s)},catalog).canApply,false);
 const p=reusePreview(draft(),{partners:source(s)},catalog,{copyPrices:true});assert.equal(p.canApply,true);assert.equal(p.input.partners[0].annual_pv,500);
});
test('Prime modules keep their days and quantity but use approved target tariff by default',()=>{
 const s=draft();s.primeLines=[{family:'prime',category:'license',item_code:'forms',label:'Formulaires',days:3,quantity:2,annual_pv:999}];
 const p=reusePreview(draft(),{prime:source(s)},catalog);assert.equal(p.canApply,true);assert.equal(p.input.primeLines[0].annual_pv,200);assert.equal(p.input.primeLines[0].days,3);assert.equal(p.input.primeLines[0].quantity,2);
});
test('canton variants and ERP integration follow destination, with obsolete retained overrides cleared',()=>{
 const s=draft();s.products=['innosolv'];s.modules=[{vendor:'innosolv',product:'Gemeinde',item_code:'129'}];s.moduleServices=[{family:'prestations_module',item_code:'innosolv/Gemeinde/129',days:2}];
 const target=draft();target.products=['abacus'];target.retainedModules={'innosolv/Gemeinde/129VD':{module:{pv_override:999}}};
 const p=reusePreview(target,{innosolv:source(s)},catalog);assert.equal(p.canApply,true);assert.ok(p.input.modules.some(x=>x.item_code==='129VD'));assert.ok(p.input.modules.some(x=>x.item_code==='21'));assert.equal(Object.keys(p.input.retainedModules).length,0);assert.equal(p.input.moduleServices.find(x=>x.item_code==='innosolv/Gemeinde/129VD').days,2);
});
test('historical mapping requires a unique article or an explicit correspondence, never a guessed zero',()=>{
 const record={id:'history',title:'Historique',snapshot:{input:{historical:{scope:'ERP',modules:[{tool:'innosolv',code:'unknown',label:'Ancien module',days:null}],metrics:{'service:migration':{days:12,amount:2400},'service:training':{days:4,amount:800}}}}}};
 const s=sourceForReuse(record,catalog);assert.ok(availableReuseBlocks(s).includes('innosolv'));assert.equal(reusePreview(draft(),{innosolv:s},catalog).canApply,false);
 const mapped=sourceForReuse(record,catalog,{mappings:{'history-0':'innosolv/Gemeinde/104'}});const p=reusePreview(draft(),{innosolv:mapped,shared:mapped},catalog);assert.equal(p.input.moduleServices[0].days,null);assert.equal(p.input.services.find(x=>x.item_code==='reprise').days,12);assert.equal(p.input.services.find(x=>x.item_code==='formation').label,'Formation et aide au démarrage');assert.ok(p.warnings.length);assert.equal(record.snapshot.input.historical.modules[0].code,'unknown');
});
test('ambiguous historical ERP scope cannot silently empty a populated ERP block',()=>{
 const s=sourceForReuse({id:'history',snapshot:{input:{historical:{scope:'innosolv + Abacus',modules:[],metrics:{}}}}},catalog);assert.equal(reusePreview(draft(),{abacus:s},catalog).canApply,false);
});
test('source article unavailable and locked destination refuse application',()=>{
 const s=draft();s.products=['innosolv'];s.modules=[{vendor:'innosolv',product:'Gemeinde',item_code:'unavailable',pa_override:0,pv_override:0}];
 const prepared=sourceForReuse({id:'s',snapshot:{input:s}},catalog);assert.equal(reusePreview(draft(),{innosolv:prepared},catalog).canApply,false);
 assert.equal(reusePreview(draft(),{shared:source(draft())},catalog,{locked:true}).canApply,false);
});
test('Technique is consolidated with Hergé without losing days, overrides, recurring costs or GP',()=>{
 const input=draft();input.services=[service('technique',2,{investment_override:450}),service('installation',1),service('formation',2)];input.projectManagement={basis:'prime_service_days',percent:10,round_days:1};
 const before=calculateQuote(input,catalog);assert.equal(consolidateTechnique(input,catalog),true);assert.equal(input.services.some(x=>x.item_code==='technique'),false);const installation=input.services.find(x=>x.item_code==='installation');assert.equal(installation.days,3);assert.equal(installation.investment_override,550);const after=calculateQuote(input,catalog);for(const key of ['investment','annual','tco5y','known_costs5y'])assert.equal(after.summary[key],before.summary[key]);assert.equal(after.lines.find(row=>row.item_code==='projet').selected_days,before.lines.find(row=>row.item_code==='projet').selected_days);assert.equal(consolidateTechnique(input,catalog),false);
});
test('Technique keeps explicit zero and unknown pricing/scopes stay untouched',()=>{
 const input=draft();input.services=[service('technique',0),service('installation',1)];assert.equal(consolidateTechnique(input,catalog),true);assert.equal(input.services[0].days,1);
 for(const rows of [[service('technique',null),service('installation',1)],[service('technique',1,{requires_products:['pce']}),service('installation',1)],[service('technique',1,{investment_pa:100}),service('installation',1)]]){const next=draft();next.services=rows;const before=structuredClone(next);assert.equal(consolidateTechnique(next,catalog),false);assert.deepEqual(next,before);}
 const h={historical:{},services:[service('technique',2)]};assert.equal(consolidateTechnique(h,catalog),false);
});
test('reuse metadata is private and comparator only offers reuse for an editable destination',()=>{
 const input=draft();input.reuse_history=[{blocks:[{quote_id:'PRIVATE_SOURCE_ID',title:'PRIVATE_SOURCE_NAME'}]}];const result=calculateQuote(input,catalog);assert.doesNotMatch(JSON.stringify(publicOfferFromSaved({snapshot:{input,result,revision:1}},{parameters:{}})),/PRIVATE_SOURCE|reuse_history/);
 const project={id:'one',title:'One',input,result,catalog,revision:1};assert.doesNotMatch(comparisonDashboard([project]),/data-action="reuse"/);assert.match(comparisonDashboard([project],{canReuse:true}),/data-source="one"/);
 assert.equal(reuseFacts(source(input),'shared').days,5);
});
test('source days and source CHF cover the same active rows, including percentage GP',()=>{
 const input=draft();input.projectManagement={basis:'prime_service_days',percent:20,round_days:1};input.services.push(service('pce-salaires',8,{requires_products:['pce']}));
 const facts=reuseFacts(source(input),'shared');assert.equal(facts.days,6);assert.equal(facts.investment,600);assert.equal(facts.annual,0);
});
test('reusing shared services never changes unselected software, Oracle, SQL or target travel gift',()=>{
 const target=draft();target.products=['innosolv'];target.modules=[{vendor:'innosolv',product:'Gemeinde',item_code:'1',pv_override:777}];target.moduleServices=[{family:'prestations_module',item_code:'innosolv/Gemeinde/1',days:7}];target.travel={basis:'project_days_including_partners_gp',rate:100,percent:10,round_to:10,waived:false};
 const s=draft();s.services=[service('reprise',10)];s.travel={...target.travel,rate:900,waived:true};
 const p=reusePreview(target,{shared:source(s)},catalog);assert.equal(p.canApply,true);for(const key of ['modules','moduleServices','sql','oracle','dimensions','pce'])assert.deepEqual(p.input[key],target[key]);assert.equal(p.input.travel.rate,100);assert.equal(p.input.travel.waived,false);
});
test('adding an already selected LCM or custom partner never overwrites its values',()=>{
 const target=draft();target.lcm={selection:'gold',gold:123};target.partners=[{family:'partenaires',item_code:'x',days:1,annual_pv:200}];
 const s=draft();s.lcm={selection:'platinium'};s.partners=[{family:'partenaires',item_code:'x',days:9,annual_pv:900}];
 const p=reusePreview(target,{lcm:source(s),partners:source(s)},catalog,{mode:'merge'});assert.equal(p.canApply,false);assert.deepEqual(p.input.lcm,target.lcm);assert.deepEqual(p.input.partners,target.partners);assert.equal(p.issues.length,0);
});
test('duplicate historical correspondences refuse to duplicate the invoice',()=>{
 const record={id:'h',snapshot:{input:{historical:{scope:'innosolv',modules:[{tool:'innosolv',code:1,label:'Base',days:1},{tool:'innosolv',code:'old',label:'Autre base',days:2}],metrics:{}}}}};
 const mapped=sourceForReuse(record,catalog,{mappings:{'history-1':'innosolv/Gemeinde/1'}});const p=reusePreview(draft(),{innosolv:mapped},catalog);assert.equal(p.canApply,false);assert.match(p.issues.join(' '),/même article/);
});
