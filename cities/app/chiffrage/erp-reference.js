import {moduleId,defaultModule,serviceDays,retainRemoved} from './standards.js?v=20261112-coherence-r1';

export function erpSelection(input,catalog,choice,{reference=true}={}){
  const draft=structuredClone(input),previousModules=structuredClone(input.modules),previousServices=structuredClone(input.moduleServices??[]);
  const wanted=choice==='both'?['pce','abacus']:['pce','abacus'].includes(choice)?[choice]:[];
  const hadAbacus=draft.products.includes('abacus');
  draft.products=draft.products.filter(product=>!['pce','abacus'].includes(product)).concat(wanted);
  draft.modules=draft.modules.filter(item=>item.vendor!=='abacus'||wanted.includes('abacus'));
  draft.moduleServices??=[];
  const add=item=>{
    const id=moduleId(item);
    if(!draft.modules.some(row=>moduleId(row)===id))draft.modules.push({vendor:item.vendor,product:item.product,item_code:item.item_code});
    if(!draft.moduleServices.some(row=>row.item_code===id)){
      const days=serviceDays(catalog,id,draft.reference?.id);
      draft.moduleServices.push({family:'prestations_module',item_code:id,label:id,level:'standard',days,suggested_days:days});
    }
  };
  if(wanted.includes('abacus')&&!hadAbacus)
    for(const item of catalog.items.filter(item=>item.vendor==='abacus'&&item.product==='ERP'&&defaultModule(item,catalog,draft.reference?.id)))add(item);
  if(draft.products.includes('innosolv')){
    draft.modules=draft.modules.filter(item=>item.vendor!=='innosolv'||item.product!=='Gemeinde'||!['21','22'].includes(item.item_code));
    for(const code of [wanted.includes('abacus')?'21':null,wanted.includes('pce')?'22':null].filter(Boolean)){
      const item=catalog.items.find(item=>item.vendor==='innosolv'&&item.product==='Gemeinde'&&item.item_code===code);if(item)add(item);
    }
  }
  draft.moduleServices=draft.moduleServices.filter(line=>draft.modules.some(item=>moduleId(item)===line.item_code));
  retainRemoved(draft,previousModules,previousServices);
  if(reference&&wanted.includes('abacus')&&!hadAbacus)applyErpReference(draft,catalog);
  return draft;
}

// A newly selected ERP takes a frozen, private reference; project-wide choices stay local.
export function erpReference(catalog,vendor='abacus'){
  return catalog.parameters?.erp_defaults?.[vendor]??null;
}
export function applyErpReference(input,catalog,vendor='abacus',{force=false}={}){
  const ref=erpReference(catalog,vendor);
  if(!ref||!input.products.includes(vendor))return false;
  if(!force&&input.erpReferences?.[vendor]?.id===ref.id)return false;
  if(!ref.id||!Array.isArray(ref.modules)||!Array.isArray(ref.module_services)||!Array.isArray(ref.services))
    throw Error('Incomplete ERP reference');
  const ids=new Set(ref.modules.map(moduleId));
  if(!ids.size||ids.size!==ref.modules.length||ref.modules.some(row=>row.vendor!==vendor||!catalog.items.some(item=>moduleId(item)===moduleId(row))))
    throw Error('ERP reference module unavailable');
  if(ref.module_services.length!==ids.size||new Set(ref.module_services.map(row=>row.item_code)).size!==ids.size||ref.module_services.some(row=>!ids.has(row.item_code)||!Number.isFinite(row.days)||row.days<0))
    throw Error('Invalid ERP reference days');
  if(ref.services.some(row=>!String(row.item_code).startsWith(vendor+'-')||!Number.isFinite(row.days)||row.days<0))
    throw Error('Invalid ERP reference service scope');
  // Build every replacement before mutation, including clearing an older vendor's retained values.
  const modules=[...input.modules.filter(row=>row.vendor!==vendor),...structuredClone(ref.modules)];
  const moduleServices=[...(input.moduleServices??[]).filter(row=>!row.item_code.startsWith(vendor+'/')),...structuredClone(ref.module_services)];
  const services=[...(input.services??[]).filter(row=>!String(row.item_code).startsWith(vendor+'-')),...structuredClone(ref.services)];
  const retained=Object.fromEntries(Object.entries(input.retainedModules??{}).filter(([key])=>!key.startsWith(vendor+'/')));
  Object.assign(input,{modules,moduleServices,services,retainedModules:retained,
    erpReferences:{...input.erpReferences,[vendor]:{id:ref.id,label:ref.label,source_revision:ref.source_revision}}});
  return true;
}
