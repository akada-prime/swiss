// Read-only official API extraction; never edits Delimo history, profiles or saved quotes.
import fs from 'node:fs/promises';
import {pathToFileURL} from 'node:url';
import {POPULATION_SOURCE,POPULATION_DEFINITION,POPULATION_API,POPULATION_URL,validatePopulationReference} from '../app/core/population.js';
export const TRANSITIONS_2026=[
  {target:6831,from:[700],source:'https://www.agvchapp.bfs.admin.ch/fr/mutations/3999'},
  {target:2056,from:[2016,2027],source:'https://www.agvchapp.bfs.admin.ch/fr/mutations/4000'},
  {target:2262,from:[2262,2278],source:'https://www.swisstopo.admin.ch/dam/fr/sd-web/GatZCn3GD5L7/swissBOUNDARIES3D_Release2026-FR.pdf'},
  {target:2525,from:[2525,2520,2529],source:'https://www.swisstopo.admin.ch/dam/fr/sd-web/GatZCn3GD5L7/swissBOUNDARIES3D_Release2026-FR.pdf'},
  {target:4095,from:[4095,4122],source:'https://www.swisstopo.admin.ch/dam/fr/sd-web/GatZCn3GD5L7/swissBOUNDARIES3D_Release2026-FR.pdf'}
];
export function populationQuery(metadata,now=new Date()) {
  const variables=metadata?.variables;
  const yearVariable=variables?.find(v=>v.code==='Jahr');
  const year=Math.max(...(yearVariable?.values??[]).map(Number).filter(v=>Number.isInteger(v)&&v<now.getUTCFullYear()));
  if(!Number.isFinite(year))throw new Error('No completed official reference year.');
  const query=variables.map(v=>({code:v.code,selection:{filter:'item',values:v.code==='Jahr'?[String(year)]:v.code==='Bevölkerungstyp'?['1']:v.code.startsWith('Kanton')?v.values:['-99999']}}));
  if(!variables.some(v=>v.code==='Bevölkerungstyp')||variables.length!==7)throw new Error('STATPOP schema changed; review required.');
  return {year,query,response:{format:'json'}};
}
export function buildPopulationReference(metadata,response,register,now=new Date()) {
  const {year}=populationQuery(metadata,now),geo=metadata.variables.find(v=>v.code.startsWith('Kanton'));
  const names=new Map(geo.values.map((id,i)=>[id,geo.valueTexts[i]])),raw=new Map();let nationalTotal;
  for(const row of response.data??[]) {
    if(row.key?.length!==7||row.key[0]!==String(year)||row.key[2]!=='1'||row.key.slice(3).some(x=>x!=='-99999'))throw new Error('Wrong year, population type or non-total selection.');
    const key=row.key[1],value=row.values?.[0];
    if(key!=='8100'&&!names.get(key)?.startsWith('......'))continue;
    if(!/^\d+$/.test(value??''))throw new Error(`Missing STATPOP population: ${key}`);
    if(key==='8100'){if(nationalTotal!=null)throw new Error('Duplicate national total.');nationalTotal=Number(value);continue;}
    const id=Number(key);if(raw.has(id))throw new Error(`Duplicate municipality: ${id}`);raw.set(id,{population:Number(value),sourceIds:[id]});
  }
  const municipalities=register.map(row=>{
    const rule=TRANSITIONS_2026.find(t=>t.target===Number(row.id));
    const apply=rule&&rule.from.every(id=>raw.has(id))&&(rule.from.some(id=>id!==rule.target));
    const ids=apply?rule.from:[Number(row.id)];
    if(ids.some(id=>!raw.has(id)))throw new Error(`Unmapped territorial change for ${row.id}; no demographic fallback is allowed.`);
    return {bfs_id:Number(row.id),population:ids.reduce((n,id)=>n+raw.get(id).population,0),...(apply?{sourceIds:ids}: {})};
  }).sort((a,b)=>a.bfs_id-b.bfs_id);
  const used=municipalities.flatMap(row=>row.sourceIds??[row.bfs_id]);
  if(new Set(used).size!==used.length||used.length!==raw.size)throw new Error('Territorial mapping loses or double-counts municipalities. Review official mutations.');
  const data={meta:{source:POPULATION_SOURCE,definition:POPULATION_DEFINITION,api:POPULATION_API,url:POPULATION_URL,year,referenceDate:`${year}-12-31`,territoryDate:'2026-01-01',nationalTotal,rowCount:municipalities.length,territorialSources:[...new Set(TRANSITIONS_2026.map(r=>r.source))]},municipalities};
  validatePopulationReference(data,{now,ids:register.map(r=>r.id)});return data;
}
async function fetchJson(url,options={}) {
  const response=await fetch(url,{...options,signal:AbortSignal.timeout(45000)});
  if(!response.ok)throw new Error(`Official population source HTTP ${response.status}`);return response.json();
}
async function main() {
  const root=new URL('../',import.meta.url),now=new Date();
  const metadataPath=process.argv.indexOf('--metadata'),responsePath=process.argv.indexOf('--response');
  const metadata=metadataPath>=0?JSON.parse(await fs.readFile(process.argv[metadataPath+1],'utf8')):await fetchJson(POPULATION_API);
  const query=populationQuery(metadata,now);
  const response=responsePath>=0?JSON.parse(await fs.readFile(process.argv[responsePath+1],'utf8')):await fetchJson(POPULATION_API,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({query:query.query,response:query.response})});
  const register=JSON.parse(await fs.readFile(new URL('public/data/municipalities-v4.json',root),'utf8')).municipalities;
  const data=buildPopulationReference(metadata,response,register,now);
  const target=new URL('public/data/population-statpop.json',root),next=JSON.stringify(data)+'\n';
  let current='';try{current=await fs.readFile(target,'utf8');}catch{}
  if(current!==next)await fs.writeFile(target,next);
  console.log(`STATPOP ${data.meta.year}: ${data.meta.rowCount} municipalities, national total ${data.meta.nationalTotal}; ${current===next?'unchanged':'updated'}.`);
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url)main().catch(error=>{console.error(error.message);process.exitCode=1;});
