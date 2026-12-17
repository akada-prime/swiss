import {isHistorical,historicalComparison} from './historical.js?v=20261216-billing-r1';
import {archiveReason,archiveLabel} from './archive.js?v=20261215-feedback-r1';
import {commercialPriceGroup} from './commercial-breakdown.js?v=20261119-annual-left-r2';
import {includedForParent} from './module-catalog.js?v=20261119-dossier-date-r2';
import {innosolvStandard,innosolvMeters} from './module-classification.js?v=20261119-decomptes-options-r1';

// Facts are derived from the selected saved snapshots, never repriced with today's tariffs.
const finite=value=>typeof value==='number'&&Number.isFinite(value);
const total=values=>values.some(value=>!finite(value))?null:values.reduce((sum,value)=>sum+value,0);
const tools=['innosolv','pce','abacus','prime','partners','shared'];
const names={innosolv:'innosolvcity',pce:'ProConcept',abacus:'Abacus',prime:'Prime',partners:'Partenaires',shared:'Transversal'};
const serviceGroups=['implementation','migration','training','management','otherServices'];
const idOf=row=>`${row.vendor}/${row.product}/${row.item_code}`;
const text=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export const comparisonLimit=6;
export const comparisonMetrics=[
 {id:'population',group:'context',fr:'Habitants',de:'Einwohner',unit:'hab.'},
 {id:'licensedPopulation',group:'context',fr:'Habitants retenus pour les licences',de:'Einwohner für Lizenzen',unit:'hab.'},
 {id:'meters',group:'context',fr:'Compteurs dans le périmètre',de:'Zähler im Umfang',unit:'compteurs'},
 {id:'employees',group:'context',fr:'Collaborateurs',de:'Mitarbeitende',unit:'personnes'},
 ...['innosolv','pce','abacus','prime','partners'].map(tool=>({id:`modules:${tool}`,group:'scope',fr:`Modules retenus · ${names[tool]}`,de:`Gewählte Module · ${names[tool]}`,unit:'modules',tool})),
 {id:'complementary',group:'scope',fr:'Dont modules complémentaires innosolv retenus',de:'Davon gewählte zusätzliche innosolv-Module',unit:'modules'},
 {id:'proposed',group:'scope',fr:'Options proposées · hors totaux',de:'Vorgeschlagene Optionen · nicht in Summen',unit:'options'},
 ...tools.map(tool=>({id:`tool:${tool}`,group:'tools',fr:`${names[tool]} · prestations`,de:`${names[tool]} · Leistungen`,kind:'effort',tool})),
 ...[
  ['implementation','Mise en œuvre','Implementierung'],['migration','Reprise de données','Datenübernahme'],
  ['training','Formation et aide au démarrage','Schulung und Unterstützung beim Start'],
  ['management','Gestion de projet','Projektleitung'],['otherServices','Prestations complémentaires','Zusätzliche Leistungen']
 ].map(([key,fr,de])=>({id:`service:${key}`,group:'services',fr,de,kind:'effort'})),
 {id:'investment',group:'budget',fr:'Investissement net HT',de:'Nettoinvestition exkl. MWST',kind:'money'},
 {id:'billing2026',group:'budget',fr:'Facturation 2026 · montants source',de:'Fakturaexport 2026 · Quellbeträge',kind:'money'},
 {id:'annual',group:'budget',fr:'Budget annuel HT',de:'Jahresbudget exkl. MWST',kind:'money'},
 {id:'tco',group:'budget',fr:'Budget sur 5 ans HT',de:'Budget über 5 Jahre exkl. MWST',kind:'money'},
 {id:'hosting',group:'context',fr:'Hébergement',de:'Hosting',kind:'text'},
 {id:'lcm',group:'context',fr:'Accompagnement LCM',de:'LCM-Begleitung',kind:'text'}
];
export const defaultComparisonMetrics=comparisonMetrics.map(row=>row.id);

export function comparisonProject(project) {
 if(isHistorical(project))return historicalComparison(project);
 const input=project.input??{},catalog=project.catalog??{},result=project.result;
 const modules=input.modules??[],lines=result?.lines??[];
 const values={},counts=Object.fromEntries(tools.map(tool=>[tool,0]));
 const selected=(vendor)=>[...new Map(modules.filter(row=>row.vendor===vendor).map(row=>[idOf(row),row])).values()];
 for(const vendor of ['innosolv','abacus'])counts[vendor]=selected(vendor).length;
 counts.pce=['finances','salaires'].filter(key=>input.products?.includes('pce')&&input.pce?.[key]).reduce((sum,key)=>sum+Math.max(1,includedForParent(input,catalog,`pce/ERP/${key}`).length),0);
 counts.prime=new Set(lines.filter(row=>row.family==='prime'&&row.category==='license').map(row=>row.item_code??row.label)).size;
 counts.partners=new Set(lines.filter(row=>row.family==='partenaires'&&row.category!=='hosting').map(row=>row.item_code??row.label)).size;
 values.population=input.dimensions?.population??null;
 values.licensedPopulation=input.dimensions?.licensedPopulation??input.dimensions?.population??null;
 const energy=selected('innosolv').some(row=>innosolvMeters.includes(String(row.item_code)));
 values.meters=energy?(input.dimensions?.meters??null):0;
 values.employees=input.dimensions?.employees??null;
 values.complementary=selected('innosolv').filter(row=>!innosolvStandard.includes(String(row.item_code))).length;
 values.proposed=input.client_options?.length??0;
 for(const tool of Object.keys(counts))values[`modules:${tool}`]=counts[tool];
 const effort=[];
 for(const line of lines){
  if(line.explanation?.kind==='travel'||line.explanation?.kind==='travel_waiver'||String(line.item_code??'').startsWith('deplacements'))continue;
  const group=commercialPriceGroup(line);
  const ownDays=Object.hasOwn(line,'selected_days');
  const service=['prestations_module','prestations'].includes(line.family)||(['prime','partenaires'].includes(line.family)&&ownDays&&line.selected_days!=null);
  if(!service)continue;
  const quantity=['prime','partenaires'].includes(line.family)?(finite(line.quantity)?line.quantity:1):1;
  const days=ownDays?(finite(line.selected_days)?line.selected_days*quantity:null):null;
  let tool=line.family==='prime'?'prime':line.family==='partenaires'?'partners':String(line.item_code??'').split(/[/-]/)[0];
  if(!tools.includes(tool))tool='shared';
  const source=(input[line.family==='prime'?'primeLines':'partners']??[]).find(row=>line.item_code?row.item_code===line.item_code:row.label===line.label);
  const fixed=source?.investment_fixed_pv??0;
  const amount=finite(line.investment_pv)&&finite(fixed)&&line.investment_pv>=fixed*quantity?line.investment_pv-fixed*quantity:null;
  effort.push({tool,group:serviceGroups.includes(group)?group:'implementation',days,amount});
 }
 const pair=rows=>({days:result?total(rows.map(row=>row.days)):null,amount:result?total(rows.map(row=>row.amount)):null});
 for(const tool of tools)values[`tool:${tool}`]=pair(effort.filter(row=>row.tool===tool));
 for(const group of serviceGroups)values[`service:${group}`]=pair(effort.filter(row=>row.group===group));
 values.effort=pair(effort);
 values.investment=result?.summary?.investment??null;
 values.annual=result?.summary?.annual??null;
 values.tco=result?.summary?.revenue5y??(finite(values.investment)&&finite(values.annual)?values.investment+4*values.annual:null);
 values.hosting=input.hosting?.included===true?'Inclus':'Non inclus';
 values.lcm=({gold:'Gold',platinium:'Platinum',none:'Non retenu'})[input.lcm?.selection??'none']??input.lcm.selection;
 return {...project,values,energy,incomplete:!result||result.status==='incomplete',source:project.live?'current_draft':'saved_snapshot'};
}
export function availableComparisonMetrics(projects) {
 return comparisonMetrics.filter(metric=>metric.id==='billing2026'?projects.some(project=>finite(project.values.billing2026)):!metric.tool||projects.some(project=>{
  const value=project.values[metric.id];return metric.kind==='effort'?value?.days!==0||value?.amount!==0:value>0;
 }));
}
const unitNames=(unit,l)=>({ 'hab.':l('hab.','Einw.'),compteurs:l('compteurs','Zähler'),personnes:l('personnes','Personen'),modules:l('modules','Module'),options:l('options','Optionen')})[unit]??unit;
function metricValue(value,metric,mode,l,number){
 const fmt=(v,unit)=>finite(v)?`${number(v)} ${unit}`:l('À préciser','Noch offen');
 if(metric.kind==='effort')return `<span class="comparison-pair">${mode!=='money'?`<strong>${fmt(value?.days,l('j','T.'))}</strong>`:''}${mode!=='days'?`<span>${fmt(value?.amount,'CHF')}</span>`:''}</span>`;
 if(metric.kind==='money')return `<strong>${fmt(value,'CHF')}</strong>`;
 if(metric.kind==='text')return `<strong>${text(value==='Inclus'?l('Inclus','Enthalten'):value==='Non inclus'?l('Non inclus','Nicht enthalten'):value==='Non retenu'?l('Non retenu','Nicht gewählt'):value??'—')}</strong>`;
 return `<strong>${fmt(value,unitNames(metric.unit,l))}</strong>`;
}
function metricMagnitude(value,metric,mode){
 if(metric.kind==='text')return null;
 if(metric.kind==='effort')return mode==='money'?value?.amount:value?.days;
 return value;
}
export function comparisonDashboard(rawProjects,{label:l=fr=>fr,number=String,metrics=defaultComparisonMetrics,mode='both',loading=false,canReuse=false}={}) {
 const projects=rawProjects.map(comparisonProject),chosen=new Set(metrics);
 if(!projects.length)return `<div class="comparison-empty"><h3>${l('Compose ta comparaison','Vergleich zusammenstellen')}</h3><p>${l('Coche les dossiers à comparer. Le tableau de bord utilise uniquement ta sélection.','Dossiers auswählen. Das Dashboard verwendet ausschliesslich deine Auswahl.')}</p></div>`;
 const available=availableComparisonMetrics(projects);
 const reference=projects.find(project=>project.isReference===true);
 const signed=(value,unit)=>`${value>0?'+':''}${number(value)} ${unit}`;
 const overview=`<section class="comparison-overview"><div class="comparison-overview-heading"><h3>${l('En un coup d’œil','Auf einen Blick')}</h3><span>${projects.length} ${l('dossiers sélectionnés','ausgewählte Dossiers')}</span></div><div class="comparison-projects">${projects.map((project,index)=>{
  const reason=archiveReason(project),values=project.values;
  const delta=(key,unit)=>reference&&reference.id!==project.id&&finite(values[key])&&finite(reference.values[key])?signed(values[key]-reference.values[key],unit):null;
  const difference=reference&&reference.id!==project.id?[
    mode!=='money'&&finite(values.effort.days)&&finite(reference.values.effort.days)?signed(values.effort.days-reference.values.effort.days,l('j de prestations','T. Leistungen')):null,
    chosen.has('investment')?delta('investment',l('CHF invest.','CHF Invest.')):null,
    chosen.has('annual')?delta('annual',l('CHF/an','CHF/Jahr')):null
  ].filter(Boolean):[];
  return `<article class="comparison-project" data-comparison-color="${index}" data-archive-reason="${reason??''}"><div class="comparison-project-heading"><header><span class="comparison-swatch"></span><div><strong>${text(project.title)}</strong><small>${project.live?l(project.dirty?'Projet courant · modifications non enregistrées':'Projet courant','Aktuelles Projekt'+(project.dirty?' · ungespeicherte Änderungen':'')):`${l('Révision','Version')} ${text(project.revision??'—')} · ${project.incomplete?l('Partiel','Teilweise'):l('Enregistré','Gespeichert')}`}</small></div><button class="chiffrage-inline" type="button" data-compare-remove="${text(project.id)}" aria-label="${text(l('Retirer de la comparaison','Aus Vergleich entfernen')+' '+project.title)}">×</button></header><div class="comparison-project-badges">${project.historical?'<span>Reprise historique · 🔒</span>':''}${project.isReference===true?`<span class="comparison-reference-badge">${l('Référence','Referenz')}</span>`:''}${reason?`<span>${archiveLabel(reason,l)}</span>`:''}</div></div>
    ${canReuse&&!project.isReference?`<button type="button" class="chiffrage-button quiet" data-action="reuse" data-source="${text(project.id)}">${l('Piocher dans ce chiffrage','Aus dieser Kalkulation übernehmen')}</button>`:''}<div class="comparison-project-finances">${[['investment',l('Investissement net HT','Nettoinvestition')],['annual',l('Annuel HT','Jährlich')]].filter(([key])=>chosen.has(key)).map(([key,title])=>`<div><span>${key==='investment'&&project.historical?text(project.budgetLabel):title}</span><strong>${finite(values[key])?number(values[key]):'—'}</strong><small>${key==='annual'?l('CHF / an','CHF / Jahr'):'CHF'}</small></div>`).join('')}</div>
    <div class="comparison-effort-hero"><span>${l('Charge du projet · prestations','Projektaufwand · Leistungen')}</span>${metricValue(values.effort,{kind:'effort'},mode,l,number)}</div>
    <div class="comparison-project-facts">${chosen.has('population')?`<span>${finite(values.population)?number(values.population):'—'} ${l('habitants','Einwohner')}</span>`:''}${chosen.has('meters')?`<span>${project.energy?`${number(values.meters)} ${l('compteurs','Zähler')}`:l('Sans compteurs retenus','Ohne gewählte Zähler')}</span>`:''}<span>${['innosolv','pce','abacus','prime','partners'].every(tool=>finite(values['modules:'+tool]))?number(['innosolv','pce','abacus','prime','partners'].reduce((sum,tool)=>sum+values['modules:'+tool],0)):'—'} ${l('modules retenus','gewählte Module')}</span></div>
    <div class="comparison-project-notes">${project.historical?`<p class="chiffrage-helper">${text(project.scope)} · Montants PDF ; jours et modules Excel. Les périmètres et options peuvent différer.</p>${finite(values.billing2026)?`<p class="chiffrage-helper"><strong>Export facturation 2026 : ${number(values.billing2026)} CHF</strong> · prorata non vérifié.</p>`:''}`:''}${difference.length?`<div class="comparison-reference-delta"><span>${l('Écart à la référence','Abweichung zur Referenz')}</span><strong>${difference.map(text).join(' · ')}</strong></div>`:''}</div>
  </article>`;
 }).join('')}</div></section>`;
 const controls=`<div class="comparison-controls"><fieldset class="comparison-mode"><legend>${l('Lecture des prestations','Leistungsansicht')}</legend>${[['both',l('Jours + CHF','Tage + CHF')],['days',l('Jours','Tage')],['money','CHF']].map(([key,title])=>`<label><input type="radio" name="comparison-unit" data-comparison-unit value="${key}" ${mode===key?'checked':''}><span>${title}</span></label>`).join('')}</fieldset><details class="comparison-metric-picker" data-disclosure-key="comparison-metrics"><summary>${l('Indicateurs à afficher','Anzuzeigende Kennzahlen')} · ${available.filter(row=>chosen.has(row.id)).length}</summary><div>${available.map(metric=>`<label><input type="checkbox" data-comparison-metric="${metric.id}" ${chosen.has(metric.id)?'checked':''}><span>${l(metric.fr,metric.de)}</span></label>`).join('')}</div></details></div>`;
 const groups=[['context',l('Contexte du projet','Projektkontext')],['scope',l('Périmètre retenu','Gewählter Umfang')],['tools',l('Prestations par outil','Leistungen nach Software')],['services',l('Prestations par nature','Leistungen nach Art')],['budget',l('Budgets','Budgets')]];
 const panels=groups.map(([key,title])=>{
  const rows=available.filter(metric=>metric.group===key&&chosen.has(metric.id));if(!rows.length)return '';
  return `<section class="comparison-group"><h3>${title}</h3>${['tools','services'].includes(key)?`<p class="chiffrage-helper">${l('Deux lectures de la même charge : par outil ou par nature. Ne pas additionner ces deux groupes. CHF = prestations ; achats de licences fixes exclus.','Zwei Ansichten desselben Aufwands: nach Software oder Art. Gruppen nicht addieren. CHF = Leistungen ohne feste Lizenzkäufe.')}</p>`:''}<div class="comparison-charts">${rows.map(metric=>{
   const magnitudes=projects.map(project=>metricMagnitude(project.values[metric.id],metric,mode)).filter(finite),max=Math.max(0,...magnitudes);
   return `<article class="comparison-metric"><h4>${l(metric.fr,metric.de)}</h4>${projects.map((project,index)=>{
    const value=project.values[metric.id],n=metricMagnitude(value,metric,mode),width=finite(n)&&max>0?Math.max(0,Math.min(100,n/max*100)):0;
    return `<div class="comparison-measure" data-comparison-color="${index}"><span class="comparison-measure-name" title="${text(project.title)}">${text(project.title)}</span>${metricValue(value,metric,mode,l,number)}${metric.kind==='text'?'':`<div class="comparison-track" aria-hidden="true"><span style="width:${width.toFixed(2)}%"></span></div>`}</div>`;
   }).join('')}</article>`;
  }).join('')}</div></section>`;
 }).join('');
 const versionsDiffer=new Set(projects.map(project=>JSON.stringify(Object.entries(project.versions??{}).sort(([a],[b])=>a.localeCompare(b))))).size>1;
 const notices=`${projects.some(project=>project.incomplete)?`<p class="chiffrage-warning">${l('Certains dossiers sont partiels. Les valeurs manquantes restent « à préciser » ; les budgets ne sont pas des totaux définitifs.','Einzelne Dossiers sind unvollständig. Fehlende Werte bleiben offen; Budgets sind nicht endgültig.')}</p>`:''}${versionsDiffer?`<p class="chiffrage-helper">${l('Références tarifaires différentes : chaque dossier conserve ses montants enregistrés.','Unterschiedliche Tarifstände: Jedes Dossier behält seine gespeicherten Beträge.')}</p>`:''}`;
 return `<div class="comparison-dashboard">${controls}${overview}<p class="chiffrage-helper">${mode==='both'?l('Prestations : barres en jours, montants CHF à côté. Chaque autre graphique garde son unité.','Leistungen: Balken in Tagen, CHF-Beträge daneben. Andere Diagramme behalten ihre Einheit.'):l('Chaque graphique garde son unité et sa propre échelle.','Jedes Diagramm behält seine Einheit und eigene Skala.')}</p>${loading?`<p role="status">${l('Actualisation de la sélection…','Auswahl wird aktualisiert…')}</p>`:''}${notices}<details class="comparison-detail" data-disclosure-key="comparison-detail"><summary>${l('Détail par outil et prestation','Details nach Software und Leistung')}</summary>${panels||`<p>${l('Coche un indicateur pour commencer.','Eine Kennzahl auswählen.')}</p>`}</details></div>`;
}
