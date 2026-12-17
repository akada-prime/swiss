import {guidanceDecision} from './guidance-data.js?v=20261217-guidance-r1';
import {workspaceEscape as e} from './workspace-ui.js?v=20261215-quote-links-r1';

export function guidancePanel(input,items,group,{label:l=fr=>fr,locked=false}={}){
 const rows=items.filter(item=>item.group===group);if(!rows.length)return `<div class="chiffrage-guidance" data-guidance-group="${e(group)}" hidden></div>`;
 const handled=rows.filter(item=>guidanceDecision(input,item)),pending=rows.filter(item=>!guidanceDecision(input,item));
 const button=(item,decision,title)=>`<button type="button" class="chiffrage-inline" data-guidance-id="${e(item.id)}" data-guidance-decision="${decision}" ${locked?'disabled':''}>${e(title)}</button>`;
 const body=(item,done)=>`<div class="chiffrage-guidance-item"><div><strong>${e(item.title)}</strong><p>${e(item.text)}${item.actionable?' '+e(l('Valeur retenue','Aktueller Wert'))+' : '+e(item.current??'—')+'.':''}</p></div><div class="chiffrage-guidance-actions">${done?`<span>${e(({applied:l('Appliqué','Angewendet'),kept:l('Valeurs conservées','Werte beibehalten'),read:l('Lu','Gelesen')})[guidanceDecision(input,item)])}</span>${button(item,'reopen',l('Revoir','Erneut prüfen'))}`:item.actionable?`${button(item,'applied',l('Appliquer la suggestion','Vorschlag übernehmen'))}${button(item,'kept',l('Garder mes valeurs','Meine Werte behalten'))}`:button(item,'read',l('C’est noté','Gelesen'))}</div></div>`;
 const content=`${pending.map(row=>body(row,false)).join('')}${handled.length?`<details data-disclosure-key="guidance-handled-${group}"><summary>${l('Conseils traités','Bearbeitete Hinweise')} · ${handled.length}</summary>${handled.map(row=>body(row,true)).join('')}</details>`:''}`;
 return `<div class="chiffrage-guidance" data-guidance-group="${e(group)}">${group==='checks'?`<details data-disclosure-key="guidance-checks"><summary>${l('Autres suggestions et rappels','Weitere Vorschläge und Hinweise')} · ${pending.length} ${l('à lire','offen')}</summary>${content}</details>`:content}</div>`;
}
