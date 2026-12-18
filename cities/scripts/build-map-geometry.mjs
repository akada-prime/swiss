import {execFileSync} from 'node:child_process';
import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {existsSync} from 'node:fs';
import path from 'node:path';
import {prepareMapTopology} from './map-topology.mjs';
const root=path.resolve(import.meta.dirname,'..');
const referenceYear=2026;
const cacheDir=process.env.MAP_CACHE_DIR||`/tmp/prime-communes-map-${referenceYear}-archive`;
const codes=['ZH','BE','LU','UR','SZ','OW','NW','GL','ZG','FR','SO','BS','BL','SH','AR','AI','SG','GR','AG','TG','TI','VD','VS','NE','GE','JU'];
await mkdir(cacheDir,{recursive:true});
// Preserve the approved OFS perimeter; never pull future mergers into business data.
const previous=JSON.parse(await readFile(path.join(root,'public/data/swiss-map-v1.json'),'utf8'));
if(!existsSync(path.join(cacheDir,'source-manifest.json')))execFileSync('python3',[path.join(root,'scripts/cache-map-source.py'),'--cache-dir',cacheDir],{stdio:'inherit'});
const sourceManifest=JSON.parse(await readFile(path.join(cacheDir,'source-manifest.json'),'utf8'));
if(sourceManifest.referenceYear!==referenceYear)throw Error('Unexpected geography reference year');
async function geometry(kind,id){return JSON.parse(await readFile(path.join(cacheDir,`${kind}-${id}.json`),'utf8'));}
async function features(rows,kind){const out=[];for(const row of rows)out.push({type:'Feature',id:row.id,properties:row.code?{code:row.code}:{},geometry:await geometry(kind,row.id)});return out;}
const municipalities=await features(previous.municipalities,'g'),cantons=await features(codes.map((code,i)=>({id:i+1,code})),'k');
const map=prepareMapTopology(municipalities,cantons);
const payload={meta:{...previous.meta,version:2,referenceDate:`${referenceYear}-01-01`,topology:'shared arcs before simplification',simplificationArea:100,sourceArchive:sourceManifest.source,sourceSha256:sourceManifest.sha256,municipalityCount:map.municipalities.length},topology:map.encodedTopology,points:map.municipalities.map(s=>[s.id,...s.point])};
await writeFile(path.join(root,'public/data/swiss-map-v2.json'),JSON.stringify(payload));
console.log(`Shared topology: ${map.municipalities.length} municipalities, ${map.cantons.length} cantons.`);
