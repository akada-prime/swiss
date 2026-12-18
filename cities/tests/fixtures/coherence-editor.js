import {comparePublicOffers,latestPublication} from '../../app/offer/publication-data.js';
// Isolated real editor with synthetic API responses. No live quote data or credential.
import {calculateQuote} from '../../app/chiffrage/calculate.js';
import {publicOfferFromSaved} from '../../supabase/functions/chiffrage/client-projection.mjs';
import {offerFigures,offerScope,offerBreakdown,offerOptions} from '../../app/offer/presentation.js';
import {annualOfferBudget} from '../../app/chiffrage/commercial-breakdown.js';
const query=new URLSearchParams(location.search);
const {setPreference}=await import('../../app/core/preferences.js?v=20261216-ux-r2');
setPreference('skin',query.get('skin')||'prime-darkweb');
setPreference('language',query.get('lang')||'fr');
let columnTitles=['Brouillon','Client','Finale'];
document.documentElement.dataset.skin=query.get('skin')||'prime-darkweb';
document.documentElement.lang=query.get('lang')||'fr';
const item=(vendor,item_code,label_fr)=>({vendor,item_code,label_fr,product:vendor==='innosolv'?'Gemeinde':'ERP',default_selected:true,pricing_rule:{kind:'lookup',basis:'population',below_first:'hold',tiers:[{up_to:10000,value:1000}]}});
const catalog={items:[item('innosolv','1','Système de base'),item('abacus','10510.1','Comptabilité financière'),{...item('abacus','92101.202','Portail MyAbacus ESS medium'),billing_mode:'publisher_direct',rate_class:'direct',pricing_rule:{kind:'monthly_per_user',basis:'employees',users_per_unit:.5,monthly_price:1}},{...item('innosolv','104','Centre d’infos web Habitants'),default_selected:false}],parameters:{day_rate:5000,publisher_rent:{innosolv:{standard:{pa_rate:.2,pv_rate:.27}},abacus:{standard:{pa_rate:.2,pv_rate:.27},direct:{pa_rate:1,pv_rate:1}}},sql:{suggestion:{kind:'per_population',divisor:300,round_to:1,min:1},core_from_population:10000,user_base:100,price_per_user:20,default_cores:4,price_per_core:null},lcm:[{up_to:10000,gold:30,platinium:40}],configuration_profiles:[{id:'standard',label:'Référence Tolochenaz',default:true,module_days:{'innosolv/Gemeinde/104':0}}],service_presets:{standard:{}},prime_options:[{item_code:"prime-extra",label_fr:"Option Prime de démonstration",label_de:"Prime-Beispieloption",days:2,annual_pv:75}]}};
if(query.get('erpReference')==='1')catalog.parameters.erp_defaults={abacus:{id:'synthetic-abacus-v2',label:'Référence ERP de démonstration',source_revision:2,
 modules:catalog.items.filter(row=>row.vendor==='abacus').map(({vendor,product,item_code})=>({vendor,product,item_code})),
 module_services:catalog.items.filter(row=>row.vendor==='abacus').map(row=>({family:'prestations_module',item_code:`${row.vendor}/${row.product}/${row.item_code}`,days:row.item_code==='92101.202'?1:0})),
 services:[{family:'prestations',item_code:'abacus-10510.',label:'Mise en œuvre ERP de démonstration',days:3,requires_products:['abacus']}]}};
catalog.parameters.prime_options.push(...Array.from({length:12},(_,i)=>({item_code:'prime-option-'+i,label_fr:'Module Prime '+(i+1),label_de:'Prime-Modul '+(i+1),days:1,annual_pv:100+i*25})));
// Known SQL count avoids dependence on suggestion metadata in this synthetic profile.
catalog.parameters.sql.suggestion={lowerPopulation:0,lowerUsers:1,upperPopulation:10000,upperUsers:20};
const input={bfs_id:5744,name:'Commune de démonstration',canton:'VD',products:['innosolv','abacus'],dimensions:{population:1200,licensedPopulation:1500,meters:500,taxes:500,employees:20,portalUsers:10},reference:{id:'standard'},modules:catalog.items.filter(x=>x.default_selected).map(x=>({vendor:x.vendor,product:x.product,item_code:x.item_code})),moduleServices:catalog.items.filter(x=>x.default_selected).map(x=>({family:'prestations_module',item_code:`${x.vendor}/${x.product}/${x.item_code}`,days:1})),services:[{family:'prestations',item_code:'reprise',label:'Reprise de données',days:15},{family:'prestations',item_code:'formation',label:'Formation',days:4}],projectManagement:{basis:'prime_service_days',percent:9,round_days:1},primeLines:[{family:'prime',category:'license',item_code:'prime-demo',label:'Formules de démonstration',days:2,annual_pv:50},{family:'prime',category:'hosting',item_code:'hosting-demo',label:'Hébergement',investment_pv:100,annual_pv:300}],partners:[],sql:{users:5,override:200},oracle:{full:0,light:0},pce:{finances:false,salaires:false},lcm:{selection:'gold'},hosting:{included:true},investmentDiscount:100,client_options:[]};
catalog.parameters.pce={finance_ratio:.4,finance_adjustment:100,finance_round_to:100,salary_round_to:50,pv_margin:.2,pv_round_to:50};
catalog.parameters.oracle={full_price:25,light_price:5,full_maintenance:3,light_maintenance:1};
input.products.push('pce');input.oracle={full:4,light:0};input.services.push({family:'prestations',item_code:'pce-finances',requires_products:['pce'],requires_pce_option:'finances',days:2},{family:'prestations',item_code:'pce-salaires',requires_products:['pce'],requires_pce_option:'salaires',days:1});
input.pce.finances=true;
input.partners=[{family:'partenaires',category:'license',item_code:'partner-demo',label:'Logiciel partenaire de démonstration',investment_pv:250,annual_pv:40}];
if(query.get('surface')==='client'){input.hosting.synergy=true;input.investmentTarget=100000;}
input.client_options=catalog.parameters.prime_options.slice(1).map(row=>({key:'prime/Options/'+row.item_code,label_fr:row.label_fr,label_de:row.label_de,days:row.days,benefit_fr:'',description_fr:''}));
input.module_groups={'prime/Options/prime-demo':'Options interfaces','prime/Options/prime-option-0':'Options interfaces','prime/Options/prime-option-1':'Options ProConcept'};
let saved={id:'synthetic',title:'Commune de démonstration — Variante de recette',commune_name:input.name,bfs_id:5744,population:input.dimensions.population,canton:'VD',current_revision:1,workflow_stage:0,save_number:0,snapshot:{revision:1,input,catalog_versions:{commercial:'synthetic'},result:calculateQuote(input,catalog)}};
if(query.get('surface')==='history'){
 saved={...saved,source_kind:'historical',historical_key:'synthetic-won',archived:true,archive_reason:'won',workflow_stage:2};
 input.historical={schema_version:1,scope:'ERP de démonstration · options hors périmètre',official:{investment:123456,annual:23456,tco:null,basis:'Totaux officiels synthétiques.'},metrics:{population:1200,licensedPopulation:1500,meters:500,employees:20,effort:{days:23.5,amount:100000}},metric_labels:{population:'Habitants',effort:'Toutes prestations'},margin_evidence:[{cell:'Calcul!M5',value:.25,formula:'=1/4'}],modules:[{source:'Calcul!25',label:'Module de démonstration',days:1,annual_pa:500,annual_pv:800}],discrepancies:['Total PDF conservé malgré un écart de calcul.'],sources:[{name:'offre-historique.pdf',library_id:'libfile_synthetic',role:'PDF officiel'}]};
 saved.snapshot={...saved.snapshot,catalog_versions:{},result:{source:'historical_pdf',summary:{investment:123456,annual:23456},lines:[]}};
}
if(query.get('surface')==='history')saved.historical_evidence=[{id:'synthetic-billing',kind:'billing_export',observed_at:'2026-12-16T00:00:00Z',content:{schema_version:1,year:2026,match_status:'present',source:{name:'export-synthetique.txt'},amount_basis_note:'Prorata non vérifié. Montants source uniquement.',contracts:['CM-SYNTHETIC'],positions:[{record_number:2,line_start:2,line_end:2,contract:'CM-SYNTHETIC',status:'Actif',vendor:'LCM',label:'Life Cycle Management',secondary_reference:'SUP-LCM Platinum',main_reference:'SYNTHETIC-LCM',contract_start:'01.07.2026',period_price:20000,sale_price:null,plan:'platinum'}],summary:{period_value_total:20000,missing_amounts:0,by_vendor:[{vendor:'LCM',count:1,total:20000}]},notes:['Référence répétée : ne pas dédupliquer sans vérifier le mandat.'],innosolv_comparison:[]}}];
if(query.get('guidance')==='1')input.dimensions.population=961;
const reuseSources=[];
if(query.get('reuse')==='1'){
 input.services.push({family:'prestations',item_code:'technique',label:'Technique',days:2},{family:'prestations',item_code:'installation',label:'Technique (Hergé)',days:1});
 saved.snapshot.result=calculateQuote(input,catalog);
 const a=structuredClone(saved);a.id='reuse-a';a.title='Commune des Pins — variante récente';a.commune_name='Commune des Pins';a.population=2100;a.updated_at='2026-12-16T15:00:00Z';a.snapshot.input.name=a.commune_name;a.snapshot.input.dimensions.population=2100;a.snapshot.input.dimensions.licensedPopulation=2500;a.snapshot.input.services.find(x=>x.item_code==='reprise').days=8;a.snapshot.input.services.find(x=>x.item_code==='formation').days=6;a.snapshot.result=calculateQuote(a.snapshot.input,catalog);
 const b=structuredClone(a);b.id='reuse-b';b.title='Commune des Lacs — projet gagné';b.commune_name='Commune des Lacs';b.archived=true;b.archive_reason='won';b.updated_at='2026-12-15T15:00:00Z';b.snapshot.input.modules.push({vendor:'innosolv',product:'Gemeinde',item_code:'104'});b.snapshot.input.moduleServices.push({family:'prestations_module',item_code:'innosolv/Gemeinde/104',days:4});b.snapshot.result=calculateQuote(b.snapshot.input,catalog);
 const h={id:'reuse-history',title:'Commune des Monts — historique',commune_name:'Commune des Monts',population:900,archived:true,archive_reason:'won',source_kind:'historical',current_revision:1,updated_at:'2026-12-14T15:00:00Z',snapshot:{input:{historical:{schema_version:1,scope:'innosolv',modules:[{tool:'innosolv',code:'old',label:'Article ancien à identifier',days:2,annual_pv:100}],metrics:{'service:migration':{days:4,amount:7000}}}}}};
 reuseSources.push(a,b,h);
}
if(query.get('locked')==='client')saved.workflow_stage=2;
if(query.get('locked')==='archive'){saved.archived=true;saved.archive_reason='won';}
const publicationPayload=publicOfferFromSaved(saved,catalog);
if(query.get('publication')==='stale'){publicationPayload.amounts.investment-=15000;saved.current_revision=23;saved.snapshot.revision=23;}
const publications=[{id:'synthetic-link',public_slug:'ballaigues-vd/v1.0r17',public_version:'v1.0',revision:17,open_count:0,payload:publicationPayload}];
window.SUPABASE_URL='https://synthetic.invalid';
window.PrimeCommunesRuntime={escapeHtml:value=>String(value??'').replace(/[&<>"']/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x])),rows:[{id:5744,name:input.name,canton:'VD',...(query.get('guidance')==='1'?{populationReference:{value:953,source:'OFS / STATPOP',year:2025,referenceDate:'2025-12-31'}}:{})}]};
window.openDrawer=()=>{};
const originalFetch=window.fetch.bind(window);
window.fetch=async(url,options={})=>{
 const u=new URL(url,location.href);
 if(u.hostname==='synthetic.invalid'){
  const action=u.searchParams.get('action');let data;
  if(action==='status')data={authenticated:true};
  else if(action==='teamContacts')data=[{id:'alex',name:'Alex Démonstration',position:'Marchés',email:'alex@example.test',phone:'079 000 00 00',updated_at:'2026-11-19T00:00:00Z'},{id:'nicolas',name:'Nicolas',position:'',email:'',phone:'',updated_at:'2026-11-19T00:00:00Z'},{id:'oceane',name:'Océane',position:'',email:'',phone:'',updated_at:'2026-11-19T00:00:00Z'}];
  else if(action==='createTeamContact')data={...JSON.parse(options.body),id:'p-synthetic',updated_at:new Date().toISOString()};
  else if(action==='saveTeamContact')data={...JSON.parse(options.body),updated_at:new Date().toISOString()};
  else if(action==='catalog')data={catalog,active:{commercial:'synthetic',abacus:'synthetic-abacus-v2'}};
  else if(action==='moduleCatalog')data={version:'synthetic',catalog,parents:[],module_contents:[],prime_options:catalog.parameters.prime_options};
  else if(action==='saveModuleCatalog'){const body=JSON.parse(options.body);catalog.parameters.prime_options=body.prime_options;catalog.parameters.module_contents=body.module_contents;data={version:'synthetic-2',catalog,parents:[],module_contents:body.module_contents,prime_options:body.prime_options};}
  else if(action==='savePrimeLayout'){const body=JSON.parse(options.body);catalog.parameters.prime_layout={...body.layout,revision:crypto.randomUUID()};data={version:'synthetic',catalog,parents:[],module_contents:[],prime_options:catalog.parameters.prime_options};}
  else if(action==='renameQuote'){const body=JSON.parse(options.body);if(body.expected_title!==saved.title||body.expected_revision!==saved.current_revision)return new Response(JSON.stringify({error:'Revision conflict'}),{status:409});saved.title=body.title.trim();data={id:saved.id,title:saved.title,current_revision:saved.current_revision};}
  else if(action==='list')data=u.searchParams.get('scope')==='all'?[saved,...reuseSources]:[saved];
  else if(action==='quote')data=structuredClone(reuseSources.find(row=>row.id===u.searchParams.get('id'))??saved);
  else if(action==='board')data={version:saved.workflow_version??1,column_titles:columnTitles,quotes:[saved]};
  else if(action==='moveQuote'){const body=JSON.parse(options.body);saved.workflow_stage=body.stage;saved.workflow_version=(saved.workflow_version??1)+1;data={version:saved.workflow_version,column_titles:columnTitles};}
  else if(action==='renameColumn'){const body=JSON.parse(options.body);columnTitles[body.column]=body.title;saved.workflow_version=(saved.workflow_version??1)+1;data={version:saved.workflow_version,column_titles:columnTitles};}
  else if(action==='sharedOffers')data=publications;
  else if(action==='publicationState'){const current=publicOfferFromSaved(saved,catalog),latest=latestPublication(publications);data={saved_revision:saved.current_revision,saved_offer:current,links:publications.map(row=>({...row,comparison:comparePublicOffers(current,row.payload)})),reference:latest?{link_id:latest.id,offer:latest.payload}:null};}
  else if(action==='publishOffer'){const body=JSON.parse(options.body);if(body.expected_revision!==saved.current_revision)return new Response(JSON.stringify({error:'Revision conflict',code:'publicationConflict'}),{status:409});const row={id:'link-'+saved.current_revision,revision:saved.current_revision,public_slug:'ballaigues-vd/v1.0r'+saved.current_revision,public_version:'v1.0',open_count:0,payload:publicOfferFromSaved(saved,catalog)};publications.unshift(row);data=row;}
  else if(action==='setOfferActive'){const body=JSON.parse(options.body),row=publications.find(row=>row.id===body.link_id);row.revoked_at=body.active?null:new Date().toISOString();data=row;}
  else if(action==='save'){const body=JSON.parse(options.body);saved.snapshot={...saved.snapshot,input:body.input,result:calculateQuote(body.input,catalog)};saved.population=body.input.dimensions.population;saved.current_revision++;saved.snapshot.revision=saved.current_revision;saved.save_number++;data={id:saved.id,revision:saved.current_revision,save_number:saved.save_number};}
  else return new Response(JSON.stringify({error:'Fixture action unavailable'}),{status:400});
  return new Response(JSON.stringify(data),{headers:{'Content-Type':'application/json'}});
 }
 if(u.origin===location.origin)return originalFetch(url,options);
 return new Response('{}',{status:404});
};
if(query.get('surface')==='client'){
 const o=publicOfferFromSaved(saved,catalog),l=(fr,de)=>query.get('lang')==='de'?de:fr,money=n=>`${Math.round(n).toLocaleString('de-CH')} CHF HT`;
 const options=Array.from({length:12},(_,i)=>({label_fr:['Gestion des chiens','eFacture','GED — Dématérialisation et archivage des documents','Portail des fiches et certificats Salaires','Formules ISAG','Interface communale'][i%6]+(i>=6?' '+(i+1):''),group_fr:i<6?'Options interfaces':'Options ProConcept',label_de:['Hundeverwaltung','eRechnung','GED — Dokumentenverwaltung und Archivierung','Lohnbescheinigungen','Formulare ISAG','Gemeindeschnittstelle'][i%6]+(i>=6?' '+(i+1):''),benefit_fr:i===5?'':'Présentation synthétique du bénéfice pour la commune.',benefit_de:i===5?'':'Ein kurzer Überblick über den Nutzen für die Gemeinde.',description_fr:i===5?'':'Un descriptif détaillé, accessible uniquement en dépliant cette option.\nLes prix de cette option restent hors des totaux de votre offre.',description_de:i===5?'':'Die Beschreibung wird nur beim Öffnen angezeigt.\nDie Preise bleiben ausserhalb der Angebotssummen.',investment:1760*(i+1),annual:500+i*50}));
 document.getElementById('chiffrageRoot').innerHTML=`<article class="chiffrage-offer"><div class="prime-offer-banner">${offerFigures(o.amounts,{label:l,money,municipal:true,synergy:o.hosting_synergy===true,annualBudget:annualOfferBudget(o.amounts,o.annual_breakdown,o.publisher_billing)})}</div><div class="chiffrage-offer-body prime-offer-commercial"><section>${offerScope(o.scope.map(g=>({product:g.product,items:g.items.map(x=>({label:l(x.fr,x.de),section:x.section_fr,included:(x.included??[]).map(y=>({label:y.fr}))}))})),{asset:p=>'public/'+p,label:l,services:{az:true,lcm:'Gold',money}})}</section><section class="client-offer-breakdown"><h3>${l('Ce que comprend votre offre','Was Ihr Angebot umfasst')}</h3>${offerBreakdown(o.cost_details.map(x=>({...x,label:l(x.label_fr,x.label_de)})),{label:l,money,publisherRows:o.publisher_billing})}</section>${offerOptions(options,{label:l,money})}</div></article>`;
 const {bindOfferScope}=await import('../../app/offer/interactions.js');bindOfferScope(document.getElementById('chiffrageRoot'));
 await import('../../app/core/navigation.js');
}else await import('../../app/chiffrage/view.js');

document.documentElement.dataset.skin=query.get('skin')||'prime-darkweb';
