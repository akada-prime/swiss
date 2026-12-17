// Quote-to-quote reuse. The target owns its identity, dimensions and pricing catalog.
import {moduleId,serviceDays,serviceApplies} from './standards.js';
import {calculateQuote} from './calculate.js';
import {extraOptionCandidates} from './offer-options.js';
import {isEnergyModule} from './configuration.js';
export const reuseBlocks=[['shared','Prestations Prime','Prime-Leistungen'],['innosolv','innosolvcity','innosolvcity'],['pce','ProConcept','ProConcept'],['abacus','Abacus','Abacus'],['prime','Licences Prime','Prime-Lizenzen'],['partners','Partenaires','Partner'],['lcm','Accompagnement LCM','LCM-Begleitung'],['hosting','Hébergement','Hosting']];
const clone=value=>structuredClone(value);
const normalize=value=>String(value??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]/g,'');
const productService=row=>/^(innosolv|abacus|pce)-/.test(row.item_code??'');
const identity=row=>row.item_code||normalize(row.label);
const priceKeys=['pa_override','pv_override','investment_override','investment_pv','investment_fixed_pv','investment_pa','annual_override','annual_pv','annual_pa','unit_day_rate','annual_rule','annual_pricing','overrides'];
const cleanPrices=row=>Object.fromEntries(Object.entries(clone(row)).filter(([key])=>!priceKeys.includes(key)));
const union=(old,rows,merge,key=identity)=>merge?[...old,...rows.filter(row=>!old.some(prior=>key(row)===key(prior)))]:rows;
const safeResult=(input,catalog)=>{try{return calculateQuote(input,catalog);}catch{return null;}};
export function consolidateTechnique(input,catalog){
 if(input.historical)return false;
 const old=(input.services??[]).filter(row=>row.item_code==='technique');if(!old.length)return false;
 const rows=[...old,...input.services.filter(row=>row.item_code==='installation')];
 const scopes=rows.map(row=>JSON.stringify([row.requires_products??[],row.requires_module_prefix??null,row.requires_pce_option??null,serviceApplies(row,input),Boolean(input.projectManagement?.exclude_codes?.includes(row.item_code))]));
 if(new Set(scopes).size!==1)return false;
 const rate=input.commercial?.dayRate??catalog.parameters?.day_rate??0;
 const days=row=>Object.hasOwn(row,'days')?row.days:row.suggested_days??catalog.parameters?.service_presets?.[row.level]?.[row.item_code]??null;
 if(rows.some(row=>days(row)==null))return false;
 const value=row=>row.investment_override??(Number(days(row))*Number(row.unit_day_rate??rate)+Number(row.investment_fixed_pv??0));
 const base=clone(rows.find(row=>row.item_code==='installation')??old[0]);
 Object.assign(base,{item_code:'installation',label:'Technique (Hergé)',label_de:'Technik (Hergé)',days:rows.reduce((n,row)=>n+Number(days(row)),0),suggested_days:rows.reduce((n,row)=>n+Number(row.suggested_days??days(row)),0)});
 const sum=rows.reduce((n,row)=>n+value(row),0);
 for(const key of ['investment_override','investment_pv','investment_fixed_pv','unit_day_rate'])delete base[key];
 if(Math.abs(sum-base.days*rate)>.000001)base.investment_override=sum;
 if(['investment_pa','annual_pa'].some(key=>rows.some(row=>row[key]==null)&&rows.some(row=>row[key]>0)))return false;
 for(const key of ['investment_pa','annual_pa','annual_pv'])if(rows.some(row=>row[key]!=null))base[key]=rows.every(row=>row[key]!=null)?rows.reduce((n,row)=>n+Number(row[key]),0):null;
 const next=clone(input);next.services=[...next.services.filter(row=>!['technique','installation'].includes(row.item_code)),base];
 if(next.projectManagement?.exclude_codes?.includes('technique'))next.projectManagement.exclude_codes=[...new Set([...next.projectManagement.exclude_codes.filter(code=>code!=='technique'),'installation'])];
 const before=safeResult(input,catalog),after=safeResult(next,catalog);
 if(!before)return false;
 if(before&&(!after||['investment','annual','tco5y','known_costs5y'].some(key=>Math.abs((before.summary[key]??0)-(after.summary[key]??0))>.000001)))return false;
 input.services=next.services;if(next.projectManagement)input.projectManagement=next.projectManagement;return true;
}
export function sourceForReuse(record,catalog,{mappings={}}={}){
 const raw=clone(record.snapshot?.input??record.input),historical=Boolean(raw?.historical),unresolved=[],warnings=[];
 if(!raw)throw Error('Source unavailable');
 if(!historical)return {record,input:raw,unresolved,warnings,historical:false,mappingRows:[],result:record.snapshot?.result??record.result};
 const mappingRows=[],h=raw.historical,input={products:[],modules:[],moduleServices:[],services:[],primeLines:[],partners:[],pce:{},lcm:{},hosting:{included:false},dimensions:{}};
 const extras=extraOptionCandidates({products:['innosolv','abacus','pce'],modules:[],primeLines:[],partners:[]},catalog,{includeSelected:true});
 for(const [index,row] of (h.modules??[]).entries()){
  const key='history-'+index,tool=row.tool,code=String(row.code??'');
  if(['innosolv','abacus'].includes(tool)){
   const choices=(catalog.items??[]).filter(item=>item.vendor===tool),matches=choices.filter(item=>String(item.item_code)===code);
   const chosen=mappings[key]?choices.find(item=>moduleId(item)===mappings[key]):matches.length===1?matches[0]:null;
   const mapping={key,block:tool,label:row.label,choices:choices.map(item=>({id:moduleId(item),label:item.label_fr??item.item_code})),selected:mappings[key]??''};if(matches.length!==1)mappingRows.push(mapping);
   if(!chosen){unresolved.push(mapping);continue;}
   input.products.push(tool);input.modules.push({vendor:chosen.vendor,product:chosen.product,item_code:chosen.item_code,...(row.annual_pa!=null?{pa_override:row.annual_pa}:{}),...(row.annual_pv!=null?{pv_override:row.annual_pv}:{})});
   input.moduleServices.push({family:'prestations_module',item_code:moduleId(chosen),label:row.label,days:row.days,suggested_days:row.days});
  }else if(tool==='pce'&&/finances|salaires/i.test(row.label)){
   const name=/salaires/i.test(row.label)?'salaires':'finances',prefix=name==='finances'?'finance':'salary';input.products.push('pce');input.pce[name]=true;input.pce[prefix+'PvOverride']=row.annual_pv;input.pce[prefix+'PaOverride']=row.annual_pa;
   input.services.push({family:'prestations',item_code:'pce-'+name,label:row.label,days:row.days,requires_products:['pce'],requires_pce_option:name});
  }else if(['prime','partners'].includes(tool)){
   const choices=extras.filter(x=>x.software===tool),matches=choices.filter(x=>normalize(x.label_fr)===normalize(row.label)),chosen=mappings[key]?choices.find(x=>x.key===mappings[key]):matches.length===1?matches[0]:null;
   const mapping={key,block:tool,label:row.label,choices:[...choices.map(x=>({id:x.key,label:x.label_fr})),{id:'free',label:'Ligne libre · montants source à confirmer'}],selected:mappings[key]??''};if(matches.length!==1)mappingRows.push(mapping);
   if(!chosen&&mappings[key]!=='free'){unresolved.push(mapping);continue;}
   const line={...(chosen?clone(chosen.source):{}),family:tool==='prime'?'prime':'partenaires',category:tool==='prime'?'license':'partner',item_code:chosen?.source.item_code??key,label:row.label,days:row.days,annual_pv:row.annual_pv,annual_pa:row.annual_pa};input[tool==='prime'?'primeLines':'partners'].push(line);
  }else if(/technique.*herge/i.test(normalize(row.label)))input.services.push({family:'prestations',item_code:'installation',label:'Technique (Hergé)',days:row.days});
 }
 for(const [metric,code,label] of [['migration','reprise','Reprise de données'],['training','formation','Formation et aide au démarrage'],['management','projet','Gestion de projet']]){
  const value=h.metrics?.['service:'+metric];if(value?.days!=null)input.services.push({family:'prestations',item_code:code,label,days:value.days,...(value.amount!=null?{investment_override:value.amount}:{})});
 }
 input.products=[...new Set(input.products)];
 // Printed scope is stronger evidence than a stale integration code in the spreadsheet.
 if(/abacus/i.test(h.scope)&&!input.products.includes('abacus'))input.products.push('abacus');
 warnings.push('Historique : périmètre, jours et montants détaillés issus du fichier de calcul. Les totaux officiels du PDF restent dans le dossier source. Les volumes SQL/Oracle du dossier cible sont conservés.');
 for(const vendor of ['abacus','pce'])if(input.products.includes(vendor)&&!input.modules.some(row=>row.vendor===vendor)&&!input.services.some(row=>row.item_code.startsWith(vendor+'-')))unresolved.push({key:'missing-'+vendor,block:vendor,label:'Périmètre '+vendor+' non documenté dans les lignes historiques',choices:[]});
 return {record,input,unresolved,warnings,mappingRows,historical:true,result:null};
}
export function availableReuseBlocks(source){
 const i=source.input,missing=source.unresolved??[];
 return reuseBlocks.filter(([key])=>missing.some(row=>row.block===key)||(key==='shared'?(i.services??[]).some(row=>!productService(row))||i.projectManagement||i.travel:['innosolv','pce','abacus'].includes(key)?i.products?.includes(key):key==='prime'?(i.primeLines??[]).some(row=>row.category!=='hosting'):key==='partners'?(i.partners??[]).some(row=>row.category!=='hosting'):key==='lcm'?Boolean(i.lcm?.selection):i.hosting?.included)).map(([key])=>key);
}
export function reusePreview(target,picks,catalog,{mode='replace',copyPrices=false,locked=false}={}){
 const input=clone(target),issues=[],warnings=[],merge=mode==='merge',provenance=[];
 if(locked||target.historical)issues.push('Le dossier cible est verrouillé.');
 if(!['replace','merge'].includes(mode))issues.push('Mode de reprise invalide.');
 const extraCatalog=extraOptionCandidates({products:['innosolv','abacus','pce'],modules:[],primeLines:[],partners:[]},catalog,{includeSelected:true});
 const sourcePrice=(row,source)=>{const next=clone(row),line=source.result?.lines?.find(line=>line.family===row.family&&line.item_code===row.item_code);if(line){const q=line.quantity??1;if(q>0&&line.investment_pv!=null)next.investment_override=line.investment_pv/q;if(q>0&&line.annual_pv!=null){next.annual_pv=line.annual_pv/q;delete next.annual_rule;delete next.annual_pricing;delete next.annual_override;}}return next;};
 const services=(rows,source)=>rows.map(row=>{
  if(copyPrices)return sourcePrice(row,source);
  if(row.days==null&&row.investment_pv!=null||row.investment_fixed_pv>0)issues.push('Forfait sans tarif cible : activer la reprise des montants pour '+(row.label??row.item_code));
  return cleanPrices(row);
 });
 const extras=(rows,kind,source)=>rows.map(row=>{
  if(copyPrices)return sourcePrice(row,source);
  const hosting=row.category==='hosting'?(catalog.parameters?.hosting_presets??[]).filter(p=>!p.products?.length||p.products.every(product=>input.products.includes(product)||Boolean(picks[product]))).flatMap(row=>row.lines??[]).find(x=>x.item_code===row.item_code):null;
  const match=hosting?{source:hosting}:extraCatalog.find(x=>x.software===kind&&x.source.item_code===row.item_code);
  if(!match){issues.push('Tarif cible absent pour '+(row.label??row.item_code)+' : choisir un article du catalogue ou reprendre explicitement ses montants.');return clone(row);}
  return {...clone(match.source),family:row.family,category:row.category,label:row.label,supplier:row.supplier,quantity:row.quantity,days:row.days,suggested_days:row.suggested_days};
 });
 for(const [block,source] of Object.entries(picks)){
  if(!reuseBlocks.some(([key])=>key===block)||!source)continue;
  const s=source.input;if(!s||!availableReuseBlocks(source).includes(block)){issues.push('Bloc indisponible : '+block);continue;}
  for(const row of source.unresolved.filter(row=>row.block===block))issues.push('Article à identifier : '+row.label);
  warnings.push(...source.warnings);provenance.push({block,quote_id:source.record.id,title:source.record.title,revision:source.record.current_revision??source.record.revision??null,prices:copyPrices});
  if(block==='shared'){
   input.services=union((input.services??[]).filter(row=>!productService(row)),services((s.services??[]).filter(row=>!productService(row)),source),merge).concat((input.services??[]).filter(productService));
   if(!merge||!input.projectManagement)input.projectManagement=clone(s.projectManagement??null);
   if(!merge||!input.travel){input.travel=clone(s.travel??null);if(input.travel){input.travel.waived=Boolean(target.travel?.waived);if(!copyPrices){const rate=target.travel?.rate??catalog.parameters?.configuration_profiles?.find(row=>row.id===target.reference?.id)?.travel_rule?.rate;if(rate==null)issues.push('Tarif de déplacement cible absent : reprendre explicitement les montants source.');else input.travel.rate=rate;}}}
  }else if(['innosolv','abacus','pce'].includes(block)){
   input.products=[...new Set([...(input.products??[]),block])];
   const rows=(s.modules??[]).filter(row=>row.vendor===block).map(row=>{if(!copyPrices)return cleanPrices(row);const line=source.result?.lines?.find(x=>x.family===block&&x.product===row.product&&x.item_code===row.item_code);return {...clone(row),...(line?.annual_pv!=null?{pv_override:line.annual_pv}:{}),...(line?.annual_pa!=null?{pa_override:line.annual_pa}:{})};});
   const ids=new Set(rows.map(moduleId));if(ids.size!==rows.length)issues.push('Plusieurs lignes désignent le même article : '+block);
   input.modules=[...(input.modules??[]).filter(row=>row.vendor!==block),...union((input.modules??[]).filter(row=>row.vendor===block),rows,merge,moduleId)];
   input.moduleServices=[...(input.moduleServices??[]).filter(row=>!row.item_code.startsWith(block+'/')),...union((input.moduleServices??[]).filter(row=>row.item_code.startsWith(block+'/')),services((s.moduleServices??[]).filter(row=>ids.has(row.item_code)),source),merge)];
   input.services=[...(input.services??[]).filter(row=>!row.item_code.startsWith(block+'-')),...union((input.services??[]).filter(row=>row.item_code.startsWith(block+'-')),services((s.services??[]).filter(row=>row.item_code.startsWith(block+'-')),source),merge)];
   input.retainedModules=Object.fromEntries(Object.entries(input.retainedModules??{}).filter(([id])=>!id.startsWith(block+'/')||merge&&!ids.has(id)));
   if(block==='pce'){
    const prior=input.pce??{},incoming=clone(s.pce??{});if(!copyPrices)for(const key of Object.keys(incoming))if(/Override|Pv$|Pa$/.test(key))delete incoming[key];input.pce=merge?{...incoming,...prior,finances:Boolean(prior.finances||incoming.finances),salaires:Boolean(prior.salaires||incoming.salaires)}:incoming;
    if(copyPrices){const link=source.result?.lines?.find(row=>row.family==='pce'&&row.item_code==='interface');if(link?.annual_pv!=null&&(!merge||prior.interfacePv==null))input.pce.interfacePv=link.annual_pv;}
    if(copyPrices)for(const [code,prefix] of [['finances','finance'],['salaires','salary']]){if(merge&&prior[code])continue;const line=source.result?.lines?.find(row=>row.family==='pce'&&row.item_code===code);if(line?.annual_pv!=null)input.pce[prefix+'PvOverride']=line.annual_pv;if(line?.annual_pa!=null)input.pce[prefix+'PaOverride']=line.annual_pa;}
   }
   for(const row of rows)if(!(catalog.items??[]).some(item=>moduleId(item)===moduleId(row)))issues.push('Module absent du catalogue cible : '+moduleId(row));
  }else if(block==='prime'||block==='partners'){
   const field=block==='prime'?'primeLines':'partners',rows=extras((s[field]??[]).filter(row=>row.category!=='hosting'&&(!merge||!(input[field]??[]).some(old=>identity(old)===identity(row)))),block,source);
   input[field]=[...(input[field]??[]).filter(row=>row.category==='hosting'),...union((input[field]??[]).filter(row=>row.category!=='hosting'),rows,merge)];
  }else if(block==='lcm'){
   if(merge&&input.lcm?.selection&&input.lcm.selection!=='none')continue;
   input.lcm=copyPrices?clone(s.lcm):{selection:s.lcm.selection};const line=source.result?.lines?.find(row=>row.family==='lcm');if(copyPrices&&line?.annual_pv!=null&&['gold','platinium'].includes(s.lcm.selection))input.lcm[s.lcm.selection]=line.annual_pv;
  }else if(block==='hosting'){
   if(merge&&input.hosting?.included)continue;
   input.hosting=clone(s.hosting);for(const field of ['primeLines','partners'])input[field]=[...(input[field]??[]).filter(row=>row.category!=='hosting'),...extras((s[field]??[]).filter(row=>row.category==='hosting'),field==='primeLines'?'prime':'partners',source)];
  }
  if(['innosolv','pce','abacus','prime','partners'].includes(block)){
   const prefix=(block==='partners'?'partners':block)+'/';
   input.client_options=[...(input.client_options??[]).filter(row=>!row.key.startsWith(prefix)),...union((input.client_options??[]).filter(row=>row.key.startsWith(prefix)),clone((s.client_options??[]).filter(row=>row.key.startsWith(prefix))).map(row=>{if(!copyPrices)delete row.annual_override;return row;}),merge,row=>row.key)];
   input.module_groups=merge?{...Object.fromEntries(Object.entries(s.module_groups??{}).filter(([key])=>key.startsWith(prefix))),...input.module_groups}:{...Object.fromEntries(Object.entries(input.module_groups??{}).filter(([key])=>!key.startsWith(prefix))),...Object.fromEntries(Object.entries(s.module_groups??{}).filter(([key])=>key.startsWith(prefix)))};
   const contents=(s.module_contents??[]).filter(row=>String(row.parent_key??row.parent??'').startsWith(prefix));
   if(contents.length&&!merge)input.module_contents=[...(input.module_contents??catalog.parameters?.module_contents??[]).filter(row=>!String(row.parent_key??row.parent??'').startsWith(prefix)),...clone(contents)];
  }
 }
 // Integration and canton variants belong to the destination's software and canton.
 if((picks.innosolv||picks.pce||picks.abacus)&&input.products?.includes('innosolv')){
  const allowed=new Set([input.products.includes('abacus')?'21':null,input.products.includes('pce')?'22':null].filter(Boolean));
  input.modules=(input.modules??[]).filter(row=>row.vendor!=='innosolv'||!['21','22'].includes(String(row.item_code))||allowed.has(String(row.item_code)));
  for(const code of allowed){const found=catalog.items?.find(row=>row.vendor==='innosolv'&&row.item_code===code);if(found&&!input.modules.some(row=>moduleId(row)===moduleId(found))){input.modules.push({vendor:found.vendor,product:found.product,item_code:found.item_code});const days=serviceDays(catalog,moduleId(found),input.reference?.id);input.moduleServices.push({family:'prestations_module',item_code:moduleId(found),days,suggested_days:days});}}
  for(const row of input.modules.filter(row=>row.vendor==='innosolv'&&['129','129VD'].includes(String(row.item_code)))){const code=input.canton==='VD'?'129VD':'129';if(row.item_code!==code){const found=catalog.items?.find(item=>item.vendor==='innosolv'&&item.item_code===code);if(!found){issues.push('Variante cantonale indisponible : '+code);continue;}const prior=moduleId(row);row.item_code=code;row.product=found.product;if(copyPrices){delete row.pa_override;delete row.pv_override;warnings.push('Variante cantonale '+code+' : tarifs du dossier cible appliqués.');}for(const service of input.moduleServices??[])if(service.item_code===prior)service.item_code=moduleId(row);}}
  input.moduleServices=(input.moduleServices??[]).filter(row=>!row.item_code.startsWith('innosolv/')||input.modules.some(item=>moduleId(item)===row.item_code));input.energy=input.modules.some(isEnergyModule);
 }
 consolidateTechnique(input,catalog);
 const before=safeResult(target,catalog),after=safeResult(input,catalog);
 if(picks.innosolv||picks.pce||picks.abacus){const included=new Set((input.modules??[]).map(moduleId));for(const key of ['finances','salaires'])if(input.products?.includes('pce')&&input.pce?.[key])included.add('pce/ERP/'+key);input.client_options=(input.client_options??[]).filter(row=>!included.has(row.key));}
 for(const key of ['client_options','module_groups','retainedModules','module_contents'])if(!Object.hasOwn(target,key)&&input[key]&&Object.keys(input[key]).length===0)delete input[key];
 const changed=JSON.stringify({...input,reuse_history:undefined})!==JSON.stringify({...target,reuse_history:undefined});
 if(!Object.keys(picks).length)issues.push('Choisir au moins un bloc.');
 if(!after||after.status==='incomplete')warnings.push('Le dossier restera à compléter : vérifier les volumes, prix et jours signalés après la reprise.');
 return {input,before,after,issues:[...new Set(issues)],warnings:[...new Set(warnings)],provenance,canApply:!issues.length&&changed};
}
export function reuseFacts(source,block){
 const s=source.input,rows=block==='shared'?(s.services??[]).filter(row=>!productService(row)):['innosolv','abacus'].includes(block)?(s.moduleServices??[]).filter(row=>row.item_code.startsWith(block+'/')):block==='pce'?(s.services??[]).filter(row=>row.item_code.startsWith('pce-')):block==='prime'?(s.primeLines??[]).filter(row=>row.category!=='hosting'):block==='partners'?(s.partners??[]).filter(row=>row.category!=='hosting'):block==='hosting'?[...(s.primeLines??[]),...(s.partners??[])].filter(row=>row.category==='hosting'):[];
 const lines=source.result?.lines?.filter(row=>block==='shared'?row.family==='prestations'&&!productService(row):['innosolv','abacus','pce'].includes(block)?row.family===block||row.family==='prestations_module'&&row.item_code.startsWith(block+'/')||row.family==='prestations'&&row.item_code.startsWith(block+'-'):block==='prime'?row.family==='prime'&&row.category!=='hosting':block==='partners'?row.family==='partenaires'&&row.category!=='hosting':block==='lcm'?row.family==='lcm':row.category==='hosting');
 const investment=lines?.length&&lines.every(row=>row.investment_pv!=null)?lines.reduce((n,row)=>n+row.investment_pv,0):null,annual=lines?.length&&lines.every(row=>row.annual_pv!=null)?lines.reduce((n,row)=>n+row.annual_pv,0):null;
 const effort=lines?.filter(row=>row.selected_days!=null||['prestations','prestations_module'].includes(row.family));
 const measuredDays=effort?.some(row=>row.selected_days==null)?null:effort?.reduce((n,row)=>n+row.selected_days*(row.quantity??1),0);
 return {investment,annual,plan:s.lcm?.selection,count:['innosolv','abacus'].includes(block)?s.modules.filter(row=>row.vendor===block).length:block==='pce'?['finances','salaires'].filter(key=>s.pce?.[key]).length:rows.length,days:lines?measuredDays:rows.some(row=>row.days==null)?null:rows.reduce((n,row)=>n+Number(row.days)*(row.quantity??1),0)};
}
