import {historicalEvidenceFacts,historicalEvidenceDocument} from './historical-evidence.js?v=20261216-billing-r1';
// Imported evidence is deliberately independent of the current pricing engine.
import {workspaceEscape as e} from './workspace-ui.js?v=20261215-quote-links-r1';

export const isHistorical=row=>row?.source_kind==='historical'||row?.input?.historical?.schema_version===1;
export function historicalComparison(project){
 const h=project.input?.historical;if(!h||h.schema_version!==1)throw new Error('Historical snapshot required');
 const values=Object.fromEntries(['population','licensedPopulation','meters','employees','complementary','proposed','investment','annual','tco','hosting','lcm'].map(key=>[key,null]));
 for(const tool of ['innosolv','pce','abacus','prime','partners','shared']){
  values['modules:'+tool]=null;values['tool:'+tool]={days:null,amount:null};
 }
 for(const group of ['implementation','migration','training','management','otherServices'])values['service:'+group]={days:null,amount:null};
 Object.assign(values,h.metrics,{investment:h.official.investment??null,annual:h.official.annual??null,tco:h.official.tco??null});
 values.effort=h.metrics?.effort??{days:null,amount:null};
 const facts=historicalEvidenceFacts(project.historical_evidence);values.billing2026=facts.amount;if(facts.lcmLabel)values.lcm=facts.lcmLabel;
 return {...project,values,energy:typeof values.meters==='number'&&values.meters>0,incomplete:false,source:'historical_pdf',historical:true,budgetLabel:h.official.investment_label??'Investissement HT',scope:h.scope};
}
export function historicalDocument(input,{money=String,number=String,evidence=[]}={}){
 const h=input.historical,o=h.official;
 const list=items=>`<ul>${items.map(s=>`<li>${e(s)}</li>`).join('')}</ul>`;
 const table=(headers,rows)=>`<div class="chiffrage-table-wrap"><table class="chiffrage-table"><thead><tr>${headers.map(s=>`<th>${e(s)}</th>`).join('')}</tr></thead><tbody>${rows.map(row=>`<tr>${row.map(s=>`<td>${e(s??'—')}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
 const sourceLink=s=>/^libfile_[a-z0-9]+$/.test(s.library_id??'')?`<a class="chiffrage-button" href="https://chatgpt.com/library?file_id=${e(s.library_id)}&amp;account_id=personal" target="_blank" rel="noopener noreferrer">${e(s.name)}</a>`:e(s.name);
 return `<section class="chiffrage-section"><h2>Reprise historique · Flammes 🔥</h2><p class="chiffrage-readonly-notice">Chiffres verrouillés. Les montants du PDF sont conservés, y compris ses erreurs de calcul. Aucun tarif actuel n’est appliqué. Le nom du chiffrage reste modifiable.</p><p>${e(h.scope)}</p><div class="chiffrage-grid">${[[o.investment_label??'Investissement HT',o.investment==null?'Non isolé dans le PDF':money(o.investment)],['Annuel HT · PDF d’origine',money(o.annual)],...(o.first_year!=null?[['Première année HT',money(o.first_year)]]:[]),...(o.tco!=null?[['Total sur 5 ans HT · PDF',money(o.tco)]]:[])].map(([label,value])=>`<div><p>${e(label)}</p><h3>${e(value)}</h3></div>`).join('')}</div><p>${e(o.basis)}</p>${o.lines?.length?'<details><summary>Postes du PDF officiel</summary>'+table(['Poste du PDF','Investissement HT','Annuel HT','Source'],o.lines.map(r=>[r.label,r.investment==null?'—':money(r.investment),r.annual==null?'—':money(r.annual),r.source]))+'</details>':''}${o.cashflow?.length?'<details><summary>Échéancier imprimé · base PDF</summary>'+table(['Poste','Première année','Années 2–5 · par an','Total imprimé'],o.cashflow.map(r=>[r.label,r.year1==null?'—':money(r.year1),r.years2to5==null?'—':money(r.years2to5),money(r.total_printed)]))+'</details>':''}</section>
 ${historicalEvidenceDocument(evidence,{money})}
 <details class="chiffrage-section" open><summary>Rapprochement PDF / Excel · ${h.discrepancies.length} observations</summary>${list(h.discrepancies)}</details>
 <details class="chiffrage-section"><summary>Volumes et prestations · référence Excel</summary><p>Les volumes, jours et coûts ci-dessous proviennent du fichier de calcul. Ils ne remplacent pas les montants officiels du PDF.</p>${table(['Indicateur','Valeur'],Object.entries(h.metric_labels??{}).map(([key,label])=>{const v=h.metrics[key];return [label,v&&typeof v==='object'?`${v.days==null?'—':number(v.days)} j · ${v.amount==null?'—':money(v.amount)}`:typeof v==='number'?number(v):v];}))}</details>
 <details class="chiffrage-section"><summary>Tarifs et marges propres au projet</summary><p>Valeurs et formules historiques conservées. Une marge licence n’est pas une marge nette de projet ; les coûts manquants restent inconnus.</p>${h.margin_summary?.length?table(['Référence propre au projet','PA / majoration','PV','Marge CHF','Source'],h.margin_summary.map(r=>[r.label,r.pa??(r.markup==null?'—':number(r.markup*100)+' % de majoration'),r.pv??'—',r.margin??'—',r.source])):''}${table(['Référence Excel','Valeur','Formule d’origine'],h.margin_evidence.map(r=>[r.cell,typeof r.value==='number'?number(r.value):r.value,r.formula]))}</details>
 <details class="chiffrage-section"><summary>Modules et coûts · détail du fichier de calcul</summary>${table(['Ligne source','Module','Jours','PA annuel','PV annuel'],h.modules.map(r=>[r.source,r.label,r.days,r.annual_pa==null?'—':money(r.annual_pa),r.annual_pv==null?'—':money(r.annual_pv)]))}</details>
 <details class="chiffrage-section"><summary>Documents sources et traçabilité</summary><p>Les PDF et fichiers de calcul restent privés dans la bibliothèque. Empreintes SHA-256 conservées avec chaque reprise.</p>${h.sources.map(s=>`<p>${sourceLink(s)} · ${e(s.role)}</p>`).join('')}</details>`;
}
