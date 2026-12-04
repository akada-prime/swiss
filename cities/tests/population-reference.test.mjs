import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import vm from 'node:vm';
import {POPULATION_SOURCE,POPULATION_DEFINITION,POPULATION_API,POPULATION_URL,attachPopulationReference,validatePopulationReference,populationForQuote,minimumPopulationYear} from '../app/core/population.js';
import {municipalityTsv} from '../app/core/municipality-export.js';
import {licensedPopulation} from '../app/chiffrage/calculate.js';
import {buildPopulationReference,populationQuery,TRANSITIONS_2026} from '../scripts/population-sync.mjs';
const now=new Date('2026-12-04T12:00:00Z');
const fixture=()=>({meta:{source:POPULATION_SOURCE,definition:POPULATION_DEFINITION,api:POPULATION_API,url:POPULATION_URL,year:2025,referenceDate:'2025-12-31',nationalTotal:2094,rowCount:1},municipalities:[{bfs_id:2208,population:2094}]});
const matran={id:2208,name:'Matran',expectedPopulation:1774,receivedPopulation:2435};
const read=p=>fs.readFile(new URL(`../${p}`,import.meta.url),'utf8');

test('Matran: delivery count never replaces the official population or the old Delimo diagnostics',()=>{
 const [row]=attachPopulationReference([matran],fixture(),{now});
 assert.equal(row.population,2094);assert.equal(row.expectedPopulation,2094);
 assert.equal(row.delimoExpectedPopulation,1774);assert.equal(row.receivedPopulation,2435);
 assert.equal(populationForQuote(row,{now}),2094);
 assert.equal(licensedPopulation(populationForQuote(row,{now})),2500);
 assert.equal(licensedPopulation(matran.expectedPopulation),2000);
 assert.equal(row.populationReference.year,2025);
 assert.throws(()=>populationForQuote(matran,{now}),/absente/);
 assert.throws(()=>populationForQuote({...row,population:2435},{now}),/incohérente/);
});
test('TSV uses the official figure, identifies its year and separates both Delimo counts',()=>{
 const [row]=attachPopulationReference([{...matran,notes:'=HYPERLINK("bad")\nnext'}],fixture(),{now});
 const [header,line]=municipalityTsv([row],{now}).split('\n').map(s=>s.split('\t'));
 const cells=Object.fromEntries(header.map((k,i)=>[k,line[i]]));
 assert.equal(cells.Population,'2094');assert.equal(cells['Date de référence population'],'2025-12-31');
 assert.equal(cells['Source population'],'OFS / STATPOP 2025');
 assert.equal(cells['Population attendue (Delimo)'],'1774');assert.equal(cells['Personnes livrées (Delimo)'],'2435');
 assert.ok(cells.Notes.startsWith("'=HYPERLINK"));assert.equal(header.length,line.length);
});
test('freshness guard fails closed after the annual publication window',()=>{
 assert.equal(minimumPopulationYear(now),2025);
 assert.equal(minimumPopulationYear(new Date('2027-09-30Z')),2025);
 assert.equal(minimumPopulationYear(new Date('2027-10-01Z')),2026);
 const data=fixture();assert.throws(()=>validatePopulationReference(data,{now:new Date('2027-10-01Z')}),/périmée/);
 assert.throws(()=>populationForQuote(attachPopulationReference([matran],data,{now})[0],{now:new Date('2027-10-01Z')}),/périmée/);
});
test('invalid, missing, duplicated or inconsistent official data never falls back to Delimo or zero',()=>{
 const mutations=[d=>{d.meta.definition='delivery-count';},d=>{d.meta.year=2026;},d=>{delete d.municipalities[0].population;},d=>{d.municipalities[0].population=-1;},d=>{d.municipalities.push({...d.municipalities[0]});},d=>{d.meta.nationalTotal++;},d=>{d.municipalities[0].bfs_id=1;}];
 for(const mutate of mutations){const data=fixture();mutate(data);assert.throws(()=>attachPopulationReference([matran],data,{now}));}
 assert.throws(()=>attachPopulationReference([matran],undefined,{now}));
 assert.throws(()=>attachPopulationReference([],fixture(),{now}),/incomplet/);
});
test('committed snapshot covers the entire current register and reconciles exactly to the Swiss total',async()=>{
 const data=JSON.parse(await read('public/data/population-statpop.json'));
 const register=JSON.parse(await read('public/data/municipalities-v4.json')).municipalities;
 const {byId}=validatePopulationReference(data,{now:new Date(`${data.meta.year+1}-12-04Z`),ids:register.map(r=>r.id)});
 assert.equal(byId.size,register.length);
 if(data.meta.year===2025){assert.equal(byId.get(2208).population,2094);assert.equal(data.meta.nationalTotal,9127125);}
 for(const rule of TRANSITIONS_2026)assert.ok(byId.has(rule.target));
});
function apiFixture(){
 const variables=[{code:'Jahr',values:['2024','2025']},{code:'Kanton (-) / Bezirk (>>) / Gemeinde (......)',values:['8100','2208','0700','2016','2027','2262','2278','2525','2520','2529','4095','4122'],valueTexts:['Suisse',...['2208','0700','2016','2027','2262','2278','2525','2520','2529','4095','4122'].map(id=>`......${id} Commune`)]},{code:'Bevölkerungstyp',values:['1','2']},...['Staatsangehörigkeit (Kategorie)','Geburtsort','Geschlecht','Altersklasse'].map(code=>({code,values:['-99999']}))];
 const values=[2094,7053,1295,443,1000,429,1000,824,887,1000,1702];
 const data=variables[1].values.map((id,i)=>({key:['2025',id,'1','-99999','-99999','-99999','-99999'],values:[String(i===0?values.reduce((a,b)=>a+b,0):values[i-1])]}));
 return {metadata:{variables},response:{data},register:[2208,...TRANSITIONS_2026.map(r=>r.target)].map(id=>({id}))};
}
test('official extraction selects permanent residents and aggregates mergers without losing or duplicating a person',()=>{
 const f=apiFixture(),query=populationQuery(f.metadata,now);
 assert.deepEqual(query.query[2].selection.values,['1']);assert.equal(query.year,2025);
 const data=buildPopulationReference(f.metadata,f.response,f.register,now),byId=validatePopulationReference(data,{now}).byId;
 assert.equal(byId.get(6831).population,7053);assert.equal(byId.get(2056).population,1738);
 assert.equal(byId.get(2262).population,1429);assert.equal(byId.get(2525).population,2711);assert.equal(byId.get(4095).population,2702);
 const invalid=structuredClone(f);invalid.response.data[1].key[2]='2';
 assert.throws(()=>buildPopulationReference(invalid.metadata,invalid.response,invalid.register,now),/population type/);
 assert.throws(()=>buildPopulationReference(f.metadata,f.response,[...f.register,{id:9999}],now),/Unmapped/);
 assert.throws(()=>buildPopulationReference(f.metadata,f.response,f.register.slice(1),now),/loses/);
});
test('canonical live AND local fallback loaders publish normalized rows before consumers can create a quote',async()=>{
 const source=(await read('app/prime-communes-data-1.5.js')).replace(/^import .*;\n/gm,'');
 for(const fallback of [false,true]){
  const nodes=new Map(),get=id=>{if(!nodes.has(id))nodes.set(id,{textContent:'',innerHTML:'',dataset:{},remove(){}});return nodes.get(id);};
  const context={all:[],SUPABASE_URL:'https://example.test',SUPABASE_KEY:'public',attachPopulationReference:(rows,data)=>attachPopulationReference(rows,data,{now}),populationReferenceText:()=>'',t:k=>k,number:String,date:String,performance:{now:()=>0},CustomEvent:class {},document:{getElementById:get,documentElement:{lang:'fr'},createElement:()=>({set innerHTML(v){this.value=v;}}),addEventListener(){}},window:{dispatchEvent(){}},applyData:null,loadData:null,mapDb:null,fetch:async url=>{
   if(url.includes('population-statpop'))return {ok:true,json:async()=>fixture()};
   if(url.includes('GemeindeAktuell')){if(fallback)throw new Error('offline');return {ok:true,json:async()=>[{bfs_id:2208,name:'Matran',expected_population:1774,received_population:2435}]};}
   return {ok:true,json:async()=>({meta:{expectedPopulation:1774},municipalities:[matran]})};
  }};
  vm.runInNewContext(source,context);
  assert.equal(context.window.PrimeCommunesData.getSnapshot(),null);
  await context.window.PrimeCommunesData.reload();
  const snapshot=context.window.PrimeCommunesData.getSnapshot();
  assert.equal(snapshot.rows[0].population,2094);assert.equal(snapshot.meta.expectedPopulation,2094);
  assert.equal(snapshot.meta.populationReference.year,2025);assert.equal(snapshot.source,fallback?'copie locale':'base live');
 }
 const runtime=await read('app/core/runtime.js'),main=await read('app/main.js'),view=await read('app/chiffrage/view.js');
 assert.doesNotMatch(runtime,/loadData\(\)\.catch/); // no competing raw legacy startup
 assert.ok(main.indexOf('window.loadData()')>main.indexOf("import './chiffrage/view.js"));
 const first=view.slice(view.indexOf('async function firstDraft'),view.indexOf('async function firstDraft')+1700);
 assert.ok(first.indexOf('populationForQuote(row)')<first.indexOf("api('catalog')"));
 assert.doesNotMatch(first,/expectedPopulation\s*\?\?\s*0/);
 assert.match(first,/population_reference/);
});
