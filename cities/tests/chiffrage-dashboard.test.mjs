import test from 'node:test';
import assert from 'node:assert/strict';
import {comparisonProject,comparisonDashboard,comparisonMetrics} from '../app/chiffrage/comparison-dashboard.js';
const make=()=>({id:'first',title:'Projet de démonstration A',revision:2,versions:{commercial:'old'},catalog:{parameters:{module_contents:[{parent:'pce/ERP/finances',label_fr:'Comptabilité',enabled:true},{parent:'pce/ERP/finances',label_fr:'Débiteurs',enabled:true}]},items:[]},input:{products:['innosolv','pce'],dimensions:{population:2100,licensedPopulation:2500,meters:5000,employees:25},modules:[{vendor:'innosolv',product:'Gemeinde',item_code:'1'}],pce:{finances:true},client_options:[{},{}],primeLines:[{item_code:'prime-module',investment_fixed_pv:100}],lcm:{selection:'gold'},hosting:{included:false}},result:{summary:{investment:43000,annual:9000},lines:[
 {family:'innosolv',item_code:'1',investment_pv:0,annual_pv:100,annual_pa:999999},
 {family:'prestations_module',item_code:'innosolv/Gemeinde/1',selected_days:2,investment_pv:4000},
 {family:'prestations',item_code:'pce-finances',selected_days:3,investment_pv:6000},
 {family:'prestations',item_code:'formation',selected_days:4,investment_pv:8000},
 {family:'prestations',item_code:'demarrage',selected_days:1,investment_pv:2000},
 {family:'prestations',item_code:'reprise',selected_days:2,investment_pv:4000},
 {family:'prestations',item_code:'projet',selected_days:1,investment_pv:2000,explanation:{kind:'project_management'}},
 {family:'prime',category:'license',item_code:'prime-module',quantity:3,selected_days:2,investment_pv:12300},
 {family:'prestations',item_code:'deplacements',selected_days:99,investment_pv:500,explanation:{kind:'travel'}},
 {family:'prestations',item_code:'deplacements-offerts',investment_pv:-500,explanation:{kind:'travel_waiver'}}
]}});

test('dashboard separates selling amounts, service days and fixed purchases without counting travel as work',()=>{
 const source=make(),before=structuredClone(source),p=comparisonProject(source);
 assert.deepEqual(p.values.effort,{days:19,amount:38000});
 assert.deepEqual(p.values['tool:innosolv'],{days:2,amount:4000});
 assert.deepEqual(p.values['tool:pce'],{days:3,amount:6000});
 assert.deepEqual(p.values['tool:prime'],{days:6,amount:12000});
 assert.deepEqual(p.values['service:training'],{days:5,amount:10000});
 assert.equal(p.values['modules:pce'],2);assert.equal(p.values.proposed,2);
 assert.equal(p.values.investment,43000);assert.equal(p.values.annual,9000);
 assert.equal(p.values.tco,79000);assert.deepEqual(source,before);
});
test('prefilled meters are outside the comparison scope until an energy module is retained',()=>{
 const source=make();assert.equal(comparisonProject(source).values.meters,0);
 source.input.modules.push({vendor:'innosolv',product:'Versorger',item_code:'502'});
 const p=comparisonProject(source);assert.equal(p.values.meters,5000);assert.equal(p.energy,true);
 assert.equal(p.values.complementary,1);assert.equal(p.values['modules:innosolv'],2);
});
test('unknown days remain unknown; zero days remain zero; missing results do not become zero budgets',()=>{
 const source=make();source.result.lines[1].selected_days=null;
 assert.equal(comparisonProject(source).values['tool:innosolv'].days,null);
 assert.equal(comparisonProject(source).values.effort.days,null);
 source.result.lines[1].selected_days=0;assert.equal(comparisonProject(source).values['tool:innosolv'].days,0);
 source.result=null;const p=comparisonProject(source);assert.equal(p.values.investment,null);assert.equal(p.incomplete,true);
});
test('only explicitly supplied selected dossiers contribute to the dashboard and filters keep distinct units',()=>{
 const first=make(),second={...make(),id:'second',title:'Projet B <script>',versions:{commercial:'new'}};
 const ids=['tool:innosolv'];
 const both=comparisonDashboard([first,second],{metrics:ids,mode:'both'});
 assert.match(both,/2 j/);assert.match(both,/4000 CHF/);assert.match(both,/tarifaires différentes/);
 assert.match(both,/Projet B &lt;script&gt;/);assert.doesNotMatch(both,/<script>|999999|NaN|Infinity/);
 const days=comparisonDashboard([first],{metrics:ids,mode:'days'});
 assert.doesNotMatch(days,/Projet B|comparison-pair[^]*?4000 CHF/);
 const money=comparisonDashboard([first],{metrics:ids,mode:'money'});
 assert.match(money,/4000 CHF/);assert.doesNotMatch(money,/2 j<\/strong>/);
 const empty=comparisonDashboard([]);assert.match(empty,/Coche les dossiers/);assert.doesNotMatch(empty,/comparison-kpis/);
 assert.equal(new Set(comparisonMetrics.map(row=>row.id)).size,comparisonMetrics.length);
});


test('quick comparison identifies the live reference, shows deltas and preserves won/lost archive reasons',()=>{
 const a={...make(),isReference:true,live:true,dirty:true},b={...make(),id:'second',archived:true,archive_reason:'lost',result:{...make().result,summary:{investment:50000,annual:10000}}};
 const html=comparisonDashboard([a,b]);
 assert.match(html,/En un coup d’œil/);assert.match(html,/modifications non enregistrées/);assert.match(html,/Référence/);
 assert.match(html,/Écart à la référence/);assert.match(html,/\+7000 CHF invest/);assert.match(html,/data-archive-reason="lost"/);assert.match(html,/On peut pas tout gagner/);
 assert.match(html,/<details class="comparison-detail" data-disclosure-key="comparison-detail">/);
 assert.equal(comparisonProject(a).source,'current_draft');
 b.archive_reason='won';assert.match(comparisonDashboard([b]),/Flammes/);
 b.archive_reason=null;assert.match(comparisonDashboard([b]),/Paske/);
 b.archived=false;assert.doesNotMatch(comparisonDashboard([b]),/Flammes|Paske|On peut pas/);
});


test('a saved configuration reference label never turns a Kanban selection into a comparison baseline',()=>{
 const first={...make(),reference:'Standard Prime'},second={...make(),id:'second',reference:'Standard Prime'};
 const html=comparisonDashboard([first,second]);assert.doesNotMatch(html,/comparison-reference-badge|Écart à la référence/);
});

test('comparison overview uses aligned heading, finance, effort, facts and notes regions',async()=>{
 const {readFile}=await import('node:fs/promises');
 const css=await readFile(new URL('../app/styles/chiffrage-workspace.css',import.meta.url),'utf8');
 const first={...make(),archived:true,archive_reason:'won'},second={...make(),id:'second'};
 const html=comparisonDashboard([first,second]);
 assert.equal((html.match(/class="comparison-project-heading"/g)||[]).length,2);
 assert.equal((html.match(/class="comparison-project-notes"/g)||[]).length,2);
 assert.match(html,/data-archive-reason="won"[\s\S]*?Flammes/);
 assert.match(css,/\[data-archive-reason="won"\]\{--archive-tint:var\(--quote-success\)/);
 assert.match(css,/\.comparison-project\{grid-row:span var\(--comparison-card-rows\);grid-template-rows:subgrid/);
 assert.match(css,/\.comparison-pick:has\(input:checked\)\{outline:2px solid var\(--comparison-selection,var\(--quote-number\)\)/);
});
