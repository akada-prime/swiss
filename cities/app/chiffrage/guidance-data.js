// Advice decisions belong to one quote. They never constitute pricing/completeness rules.
import {suggestedVolume,suggestedEmployees,updatePopulation} from './configuration.js';
import {portalUsers,suggestedPortalUsers} from './subscriptions.js';

const fields={population:'population',licensedPopulation:'licensedPopulation',meters:'meters',taxes:'taxes',employees:'employees',portal:'portalUsers',sql:'users'};
const current=(input,id)=>id==='sql'?input.sql?.users??null:id==='portal'?portalUsers(input.dimensions):input.dimensions?.[fields[id]]??null;
const fingerprint=(item,value)=>JSON.stringify({context:item.context,suggestion:item.actionable?item.target:null,current:value});
export function quoteGuidance(input,{populationReference=null,licensedPopulation,sqlSuggestion=null,publisherRows=[],reminders=[],label:l=fr=>fr,number=String}={}){
 const d=input.dimensions??{},pop=d.population??0,items=[];
 const add=(id,group,title,text,{target=null,context={},actionable=false}={})=>{
  const item={id,group,title,text,target,context,actionable,current:current(input,id)};
  item.fingerprint=fingerprint(item,item.current);items.push(item);
 };
 if(populationReference&&Number.isSafeInteger(populationReference.value)&&populationReference.value>=0){
  add('population','dimensions',l('Habitants retenus','Verwendete Einwohnerzahl'),l('Population du dossier','Bevölkerung im Dossier')+` : ${number(pop)} · `+l('référence officielle','offizielle Referenz')+` : ${number(populationReference.value)}.`,{target:populationReference.value,actionable:true,context:populationReference});
 }else add('population-reference','dimensions',l('Référence démographique','Bevölkerungsreferenz'),l('Population officielle indisponible : vérifier les habitants retenus avant de finaliser.','Offizielle Bevölkerung nicht verfügbar: Einwohnerzahl vor Abschluss prüfen.'),{context:{population:pop}});
 for(const [id,title] of [['meters',l('Compteurs / places de mesure','Zähler / Messstellen')],['taxes',l('Taxes','Gebühren')]])add(id,'dimensions',title,l('Suggestion','Vorschlag')+` : ${number(suggestedVolume(pop))} · `+l('habitants ÷ 3, arrondi au multiple de 500 supérieur.','Einwohner ÷ 3, auf die nächsten 500 aufgerundet.'),{target:suggestedVolume(pop),actionable:true,context:{population:pop}});
 if(licensedPopulation)add('licensedPopulation','checks',l('Habitants soumis aux licences','Einwohner für Lizenzen'),l('Volume proposé pour les licences','Vorgeschlagene Lizenzmenge')+` : ${number(licensedPopulation(pop))}.`,{target:licensedPopulation(pop),actionable:true,context:{population:pop}});
 add('employees','checks',l('Collaborateurs estimés','Geschätzte Mitarbeitende'),l('Suggestion à vérifier avec le client','Vorschlag mit dem Kunden prüfen')+` : ${number(suggestedEmployees(pop))}.`,{target:suggestedEmployees(pop),actionable:true,context:{population:pop}});
 if(input.products?.includes('abacus'))add('portal','checks',l('Utilisateurs du portail Abacus','Benutzer Abacus-Portal'),l('Moitié des collaborateurs proposée, arrondie au supérieur','Vorgeschlagen ist die halbe Mitarbeiterzahl, aufgerundet')+` : ${number(suggestedPortalUsers(d.employees))}.`,{target:suggestedPortalUsers(d.employees),actionable:true,context:{employees:d.employees}});
 if(input.products?.includes('innosolv')&&Number.isSafeInteger(sqlSuggestion)&&sqlSuggestion>=0){
  add('sql','technical',l('Utilisateurs SQL','SQL-Benutzer'),l('Utilisateurs SQL proposés','Vorgeschlagene SQL-Benutzer')+` : ${number(sqlSuggestion)}.`,{target:sqlSuggestion,actionable:true,context:{population:pop}});
  items.at(-1).current=input.sql?.users??sqlSuggestion;items.at(-1).fingerprint=fingerprint(items.at(-1),items.at(-1).current);
 }
 add('client-users','checks',l('À vérifier avec le client','Mit dem Kunden prüfen'),l('Confirmer les collaborateurs et les utilisateurs SQL et ERP avec le client.','Mitarbeitende sowie SQL- und ERP-Benutzer mit dem Kunden bestätigen.'),{context:{employees:d.employees,portal:portalUsers(d),sql:input.sql?.users??sqlSuggestion,full:input.oracle?.full,light:input.oracle?.light,products:input.products}});
 if(publisherRows.length)add('client-publisher','offer',l('À expliquer au client','Dem Kunden erklären'),l('Certains abonnements du budget sont facturés directement par l’éditeur, séparément de Prime','Einzelne Abonnemente im Budget werden direkt vom Hersteller und getrennt von Prime verrechnet')+` : ${publisherRows.map(row=>row.label).join(', ')}.`,{context:publisherRows.map(({label,annual,users})=>({label,annual,users}))});
 add('client-annual','offer',l('Récurrence à expliquer au client','Wiederkehrende Kosten erklären'),l('L’investissement et les coûts annuels sont distincts ; les coûts annuels présentés démarrent en année 2.','Investition und jährliche Kosten sind getrennt; die dargestellten Jahreskosten beginnen im zweiten Jahr.'),{context:{lcm:input.lcm?.selection,hosting:input.hosting?.included}});
 for(const row of reminders)add(row.id,row.group,row.title,row.text,{context:row.context});
 return items;
}
export function guidanceDecision(input,item){
 const record=input.guidance_reviews?.[item.id];return record?.fingerprint===item.fingerprint?record.decision:null;
}
export function keptGuidanceFields(input){
 return Object.entries(fields).filter(([id,field])=>id!=='sql'&&input.guidance_reviews?.[id]?.decision==='kept'&&input.guidance_reviews[id].value===input.dimensions?.[field]).map(([,field])=>field);
}
export function reviewGuidance(input,item,decision,{roundPopulation,locked=false}={}){
 if(!item||!(/^[a-zA-Z][a-zA-Z0-9-]{0,63}$/).test(item.id)||item.actionable&&!Object.hasOwn(fields,item.id)||locked||!['read','kept','applied','reopen'].includes(decision)||decision==='applied'&&!item.actionable)return false;
 if(decision==='reopen'){if(input.guidance_reviews)delete input.guidance_reviews[item.id];return true;}
 if(!item.actionable&&decision!=='read')return false;
 if(item.actionable){
  if(decision==='read')return false;
  if(decision==='applied'){
   if(!Number.isSafeInteger(item.target)||item.target<0)return false;
   if(item.id==='population')updatePopulation(input.dimensions,item.target,roundPopulation,{keep:keptGuidanceFields(input)});
   else if(item.id==='sql'){input.sql??={};input.sql.users=item.target;}
   else input.dimensions[fields[item.id]]=item.target;
  }else if(item.id==='portal')input.dimensions.portalUsers=item.current;
  else if(item.id==='sql'){input.sql??={};input.sql.users=item.current;}
 }
 const value=item.actionable?current(input,item.id):null;
 input.guidance_reviews??={};input.guidance_reviews[item.id]={decision,fingerprint:fingerprint(item,value),...(item.actionable?{value}:{})};
 return true;
}
export function validateGuidanceReviews(input){
 const value=input.guidance_reviews;if(value===undefined)return;
 if(!value||typeof value!=='object'||Array.isArray(value)||Object.keys(value).length>64)throw Error('Invalid guidance reviews');
 for(const [key,row] of Object.entries(value)){
  if(!/^[a-zA-Z][a-zA-Z0-9-]{0,63}$/.test(key)||!row||typeof row!=='object'||Array.isArray(row)||Object.keys(row).some(k=>!['decision','fingerprint','value'].includes(k))||!['read','kept','applied'].includes(row.decision)||typeof row.fingerprint!=='string'||row.fingerprint.length>8000||Object.hasOwn(row,'value')&&row.value!==null&&(!Number.isFinite(row.value)||row.value<0))throw Error('Invalid guidance reviews');
 }
}
