// Later evidence supplements a frozen offer; it never rewrites its prices or margins.
import {workspaceEscape as escape} from './workspace-ui.js?v=20261215-quote-links-r1';

export function historicalEvidenceFacts(evidence=[],year=2026){
 const rows=evidence.filter(row=>row.content?.schema_version===1).toSorted((a,b)=>String(b.observed_at??'').localeCompare(String(a.observed_at??''))||String(b.id??'').localeCompare(String(a.id??'')));
 const billing=rows.find(row=>row.kind==='billing_export'&&row.content.year===year)?.content??null;
 const confirmation=rows.find(row=>row.kind==='lcm_confirmation')?.content??null;
 const lcm=billing?.positions?.filter(row=>row.vendor==='LCM')??[];
 const amount=billing?.match_status==='present'&&billing.summary?.missing_amounts===0?billing.summary.period_value_total:null;
 const plans=[...new Set(lcm.map(row=>row.plan).filter(Boolean))];
 const planLabel=plan=>({gold:'Gold',platinum:'Platinum',gold_plus:'Gold+'})[plan]??plan;
 const lcmLabel=confirmation?`${planLabel(confirmation.selection)} · choix confirmé`:
  plans.length===1?`${planLabel(plans[0])} · export ${year}`:plans.length>1?`Plusieurs LCM · export ${year} à vérifier`:null;
 return {billing,confirmation,amount,lcmLabel};
}

export function historicalEvidenceDocument(evidence=[],{money=String}={}){
 const {billing,confirmation}=historicalEvidenceFacts(evidence);
 if(!billing&&!confirmation)return '';
 const e=escape;
 const table=(heads,rows)=>`<div class="chiffrage-table-wrap"><table class="chiffrage-table"><thead><tr>${heads.map(h=>`<th>${e(h)}</th>`).join('')}</tr></thead><tbody>${rows.map(row=>`<tr>${row.map(c=>`<td>${e(c??'—')}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
 const fmt=v=>v==null?'—':money(v);
 const list=items=>`<ul>${items.map(s=>`<li>${e(s)}</li>`).join('')}</ul>`;
 return `<section class="chiffrage-section"><h2>Facturation 2026 et choix confirmés</h2><p>Ces preuves complètent l’offre d’origine. Ses montants, ses révisions et ses marges restent verrouillés.</p>
 ${confirmation?`<p><strong>LCM ${e(({platinum:'Platinum',gold:'Gold'})[confirmation.selection]??confirmation.selection)} · choix confirmé</strong></p><p>${e(confirmation.note)}</p>`:''}
 ${billing?`<p>${e(billing.match_status==='present'?`${billing.positions.length} positions · ${billing.contracts.join(' · ')}`:'Commune absente de cet export : facturation non documentée, montant inconnu.')}</p>
 ${billing.match_status==='present'?`<div class="chiffrage-grid"><div><p>Somme « Prix période initiale » · export ${e(billing.year)}</p><h3>${fmt(billing.summary.period_value_total)}</h3></div></div><p>${e(billing.amount_basis_note)}</p>
 ${table(['Famille de la source','Positions','Prix période initiale'],billing.summary.by_vendor.map(row=>[row.vendor,row.count,fmt(row.total)]))}
 ${billing.pdf_bridge?.length?`<details><summary>Pourquoi le total diffère-t-il de l’offre PDF ?</summary><p>Comparaison brute de deux sources, pas de deux tarifs annuels normalisés. Les montants absents de l’export restent inconnus hors de ce fichier. Prorata et facturation directe restent à vérifier.</p>${table(['Famille','Annuel PDF d’origine','Montant export 2026','Contribution à l’écart brut','Lecture'],billing.pdf_bridge.map(row=>[row.family,row.pdf_amount==null?'Hors total PDF':fmt(row.pdf_amount),row.export_amount==null?'Non retrouvé':fmt(row.export_amount),fmt(row.raw_delta),row.status]))}<p>Écart brut total : ${fmt(billing.raw_delta_to_pdf)}. Cet écart peut résulter d’options retenues, de changements de périmètre, de période ou de prix.</p></details>`:''}
 <details><summary>Quel module est facturé et à quel prix ?</summary><p>Chaque position est conservée séparément. Un même code peut désigner plusieurs mandats ou prestations ; il ne suffit pas à supprimer une ligne.</p>${table(['Enregistrement source','Contrat / statut','Famille','Code / référence','Libellé facturé','Prix de vente · source','Prix période initiale · source','Début du contrat'],billing.positions.map(row=>[`${row.record_number} · lignes ${row.line_start}–${row.line_end}`,`${row.contract} · ${row.status}`,row.vendor,`${row.secondary_reference} / ${row.main_reference}`,row.label,fmt(row.sale_price),fmt(row.period_price),row.contract_start]))}</details>
 ${billing.innosolv_comparison?.length?`<details><summary>Rapprochement des modules innosolv avec le calcul historique</summary><p>Code identique uniquement. Les prix historiques viennent de l’Excel ; un écart entre deux dates ne constitue pas à lui seul une erreur de facture.</p>${table(['Code','Module historique / facturé','Prix annuel Excel historique','Prix période initiale · export 2026','Constat'],billing.innosolv_comparison.map(row=>[row.code,row.label,fmt(row.historical_price),fmt(row.export_price),row.status_label]))}</details>`:''}`:''}
 ${billing.notes?.length?list(billing.notes):''}
 <p>Source : ${e(billing.source.name)} · export fourni pour ${e(billing.year)}.</p>`:''}</section>`;
}
