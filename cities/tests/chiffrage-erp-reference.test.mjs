import test from 'node:test';
import assert from 'node:assert/strict';
import {erpSelection,applyErpReference} from '../app/chiffrage/erp-reference.js';
import {catalogParameters} from '../supabase/functions/chiffrage/catalog-parameters.mjs';
import {calculateQuote} from '../app/chiffrage/calculate.js';
const module=(vendor,code)=>({vendor,product:vendor==='innosolv'?'Gemeinde':'ERP',item_code:code});
const ref={id:'synthetic-reference-v2',label:'Synthetic ERP',source_revision:4,
 modules:[module('abacus','A'),module('abacus','B')],
 module_services:[{family:'prestations_module',item_code:'abacus/ERP/A',days:0},{family:'prestations_module',item_code:'abacus/ERP/B',days:1}],
 services:[{family:'prestations',item_code:'abacus-finance',days:3,requires_products:['abacus']}]};
const base={day_rate:100,lcm:[],sql:{suggestion:{lowerPopulation:0,lowerUsers:0,upperPopulation:5000,upperUsers:1},core_from_population:6000,user_base:0,price_per_user:0,default_cores:1,price_per_core:0},publisher_rent:{innosolv:{standard:{pa_rate:.1,pv_rate:.2}},abacus:{standard:{pa_rate:.1,pv_rate:.2}}},service_presets:{standard:{'innosolv/Gemeinde/1':2}}};
const extra={publisher_rent:{abacus:{standard:{pa_rate:.15,pv_rate:.3}}},service_presets:{standard:{'abacus/ERP/A':0,'abacus/ERP/B':1}},erp_defaults:{abacus:ref}};
const versions=[{id:'commercial',vendor:'commercial'},{id:'abacus',vendor:'abacus'}];
const rows=[{catalog_version_id:'commercial',content:base},{catalog_version_id:'abacus',content:extra}];
const catalog={parameters:catalogParameters(rows,versions),items:[module('innosolv','1'),module('innosolv','21'),module('abacus','OLD'),...ref.modules].map(row=>({...row,default_selected:true,rate_class:'standard',pricing_rule:{kind:'coefficient',basis:'population',chf_per_unit:1}}))};
const draft=()=>({name:'Synthetic',products:['innosolv'],sql:{},dimensions:{population:3500,licensedPopulation:3500,employees:30},modules:[module('innosolv','1')],moduleServices:[{family:'prestations_module',item_code:'innosolv/Gemeinde/1',days:2}],services:[{family:'prestations',item_code:'formation',days:7},{family:'prestations',item_code:'abacus-old',days:99}],primeLines:[],partners:[],hosting:{included:false},lcm:{selection:'none'},retainedModules:{'abacus/ERP/A':{module:module('abacus','A'),service:{item_code:'abacus/ERP/A',days:99}}}});

test('new ERP reference replaces only its scope, clearing an older retained preset and keeping project volumes',()=>{
 const input=draft(),before=structuredClone(input),selected=erpSelection(input,catalog,'abacus');
 assert.deepEqual(selected.modules.filter(m=>m.vendor==='abacus'),ref.modules);
 assert.equal(selected.moduleServices.find(r=>r.item_code==='abacus/ERP/A').days,0);
 assert.equal(selected.moduleServices.find(r=>r.item_code==='innosolv/Gemeinde/1').days,2);
 assert.equal(selected.services.find(r=>r.item_code==='formation').days,7);
 assert.equal(selected.services.some(r=>r.item_code==='abacus-old'),false);
 assert.deepEqual(selected.dimensions,input.dimensions);assert.deepEqual(input,before);
 assert.equal(selected.erpReferences.abacus.id,ref.id);assert.equal(selected.modules.some(r=>r.item_code==='21'),true);
});
test('a later remove/re-add keeps human edits for the same pinned ERP reference',()=>{
 let selected=erpSelection(draft(),catalog,'abacus');selected.moduleServices.find(r=>r.item_code==='abacus/ERP/B').days=8;
 selected.services.find(r=>r.item_code==='abacus-finance').days=9;
 selected=erpSelection(selected,catalog,'none');selected=erpSelection(selected,catalog,'abacus');
 assert.equal(selected.moduleServices.find(r=>r.item_code==='abacus/ERP/B').days,8);
 assert.equal(selected.services.find(r=>r.item_code==='abacus-finance').days,9);
});
test('invalid or unavailable reference modules fail before mutation',()=>{
 const input={...draft(),products:['innosolv','abacus']},before=structuredClone(input);
 assert.throws(()=>applyErpReference(input,{...catalog,items:catalog.items.filter(row=>row.item_code!=='B')}),/unavailable/);
 assert.deepEqual(input,before);
 const bad=structuredClone(catalog);bad.parameters.erp_defaults.abacus.module_services[0].days=null;
 assert.throws(()=>applyErpReference(input,bad),/days/);assert.deepEqual(input,before);
});
test('vendor parameter bundles keep commercial and other products unchanged and remain independent copies',()=>{
 const saved=structuredClone(rows),merged=catalogParameters(rows,versions);
 assert.deepEqual(merged.lcm,base.lcm);assert.deepEqual(merged.publisher_rent.innosolv,base.publisher_rent.innosolv);
 assert.deepEqual(merged.publisher_rent.abacus,extra.publisher_rent.abacus);
 merged.erp_defaults.abacus.services[0].days=100;assert.deepEqual(rows,saved);
 assert.deepEqual(catalogParameters([rows[0]],versions),base);
 assert.throws(()=>catalogParameters([rows[1]],[versions[1]]),/Incomplete/);
 const bad=structuredClone(rows);bad[1].content.service_presets.standard['innosolv/Gemeinde/1']=99;
 assert.throws(()=>catalogParameters(bad,versions),/scope/);
});
test('selected ERP subscriptions recalculate against target population rather than copying source totals',()=>{
 const input=erpSelection(draft(),catalog,'abacus');
 // Pricing fixtures are invented, unrelated to any real customer or reference tariff.
 for(const item of catalog.items)item.pricing_rule={kind:'lookup',basis:'population',below_first:'hold',tiers:[{up_to:2000,value:100},{up_to:4000,value:200}]};
 const at3500=calculateQuote(input,catalog);
 const smaller=structuredClone(input);smaller.dimensions.population=1500;smaller.dimensions.licensedPopulation=1500;
 const at1500=calculateQuote(smaller,catalog);
 const annual=result=>result.lines.filter(line=>line.family==='abacus').reduce((sum,line)=>sum+line.annual_pv,0);
 assert.equal(annual(at3500),120);assert.equal(annual(at1500),60);
 assert.equal(at3500.lines.filter(line=>line.item_code?.startsWith('abacus')&&line.selected_days!=null).reduce((sum,line)=>sum+line.selected_days,0),4);
});
