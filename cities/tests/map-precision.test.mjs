import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {prepareMapTopology,interiorPoint} from '../scripts/map-topology.mjs';
import {communeMapUrl,mapTarget,projectGeometry,boundsOf} from '../app/map/data.js';
const feature=(id,rings)=>({type:'Feature',id,properties:{},geometry:{type:'Polygon',coordinates:rings}});
const a=feature(1,[[[0,0],[5,0],[5,2],[5,7],[5,10],[0,10],[0,0]]]);
const b=feature(2,[[[5,0],[10,0],[10,10],[5,10],[5,7],[5,2],[5,0]]]);
const c=feature(3,[[[0,0],[10,0],[10,10],[0,10],[0,0]]]);
test('shared boundaries are simplified together and emitted once, not once per neighbour',()=>{
 const out=prepareMapTopology([a,b],[c],{weight:0});
 const lines=out.boundaries.municipalities.coordinates.flatMap(line=>line.slice(1).map((p,i)=>[line[i],p]));
 const keys=lines.map(line=>line.map(p=>p.join(',')).sort().join('/'));
 assert.equal(keys.length,new Set(keys).size);assert.ok(keys.length>0);
 assert.ok(lines.every(line=>line.every(p=>p[0]===5)));
 const left=out.municipalities[0].geometry.coordinates[0].filter(p=>p[0]===5).map(p=>p.join(',')).sort();
 const right=out.municipalities[1].geometry.coordinates[0].filter(p=>p[0]===5).map(p=>p.join(',')).sort();
 assert.deepEqual([...new Set(left)],[...new Set(right)]);
});
test('holes and multipart polygons are retained and marker lies inside land, not a bounding-box centre',()=>{
 const g={type:'Polygon',coordinates:[[[0,0],[100,0],[100,100],[0,100],[0,0]],[[30,30],[30,70],[70,70],[70,30],[30,30]]]};
 const out=prepareMapTopology([{type:'Feature',id:1,properties:{},geometry:g}],[],{weight:0});
 assert.equal(out.municipalities[0].geometry.coordinates.length,2);
 const [x,y]=interiorPoint(g);assert.ok(x<30||x>70||y<30||y>70);
 const projected=projectGeometry(g);assert.equal(projected.coordinates.length,2);assert.ok(boundsOf(projected));
});
test('commune links preserve list filters and identify an exact OFS; legacy name links still select automatically',()=>{
 const row={id:2211,name:'Neyruz (FR)'},other={id:999,name:'Neyruz'};
 const u=new URL(communeMapUrl(row,'https://example.test/cities/?q=Neyruz&canton=FR&prime=1'));
 assert.equal(u.searchParams.get('view'),'map');assert.equal(u.searchParams.get('mapCommune'),'2211');assert.equal(u.searchParams.get('q'),'Neyruz');assert.equal(u.searchParams.get('prime'),'1');
 assert.equal(mapTarget([other,row],u.href),row);
 assert.equal(mapTarget([other,row],'https://example.test/?view=map&mq=Neyruz+%28FR%29'),row);
 assert.equal(mapTarget([row],'https://example.test/?mapCommune=999&mq=Neyruz+%28FR%29'),undefined);
});
test('map uses zoom-dependent official tiles, local fonts, shared meshes and a local WebGL fallback',()=>{
 const source=readFileSync(new URL('../app/prime-communes-maplibre-1.2.js',import.meta.url),'utf8');
 assert.match(source,/wmts\.geo\.admin\.ch\/1\.0\.0/);assert.match(source,/\{z\}\/\{x\}\/\{y\}/);
 assert.doesNotMatch(source,/demotiles\.maplibre\.org|type: 'image'|circle-blur|country-border-casing/);
 assert.match(source,/boundaries\.municipalities/);assert.match(source,/createFallbackMap/);
 const build=readFileSync(new URL('../scripts/build-map-geometry.mjs',import.meta.url),'utf8');assert.match(build,/referenceYear=2026/);assert.match(build,/sourceManifest\.referenceYear!==referenceYear/);
});

test('the GPU renderer installs one source for each shared mesh and never overwrites it with an old border',async()=>{
 const {runInNewContext}=await import('node:vm');
 const src=readFileSync(new URL('../app/prime-communes-maplibre-1.2.js',import.meta.url),'utf8');
 const start=src.indexOf('  function addLayers()'),end=src.indexOf('  function popupNode',start),sources=new Map(),layers=[];
 const geometry={boundaries:{municipalities:{type:'MultiLineString',coordinates:[[[2600000,1200000],[2600100,1200100]]]},cantons:{type:'MultiLineString',coordinates:[]},country:{type:'MultiLineString',coordinates:[]}}};
 const map={addSource:(id,value)=>sources.set(id,value),addLayer:layer=>layers.push(layer)};
 runInNewContext(src.slice(start,end)+'\naddLayers();',{map,geometry,municipalityGeoJSON:{type:'FeatureCollection',features:[]},pointGeoJSON:{type:'FeatureCollection',features:[]},projectGeometry,fillColorExpression:()=> '#187bbf',fillOpacityExpression:()=>.5,applyMapBounds(){},syncStyle(){}});
 assert.equal(sources.get('swisstopo-base').type,'raster');assert.match(sources.get('swisstopo-base').tiles[0],/3857\/\{z\}\/\{x\}\/\{y\}/);
 assert.deepEqual(sources.get('municipalities-line').data.geometry,projectGeometry(geometry.boundaries.municipalities));
 assert.equal(layers.filter(l=>l.id==='country-border').length,1);assert.ok(!layers.some(l=>l.id.includes('casing')));
 assert.equal(layers.find(l=>l.id==='municipality-labels').layout['text-font'][0],'Arial');
 const refresh=src.slice(src.indexOf('  function syncMapData()'),src.indexOf('  function syncLayerFilters()'));
 assert.doesNotMatch(refresh,/country-border/);
});

test('the production topology decoder keeps OFS identities, holes and marker positions after compact encoding',async()=>{
 const {decodeMapTopology}=await import('../app/map/geometry.js');
 const out=prepareMapTopology([a,b],[c],{weight:0});
 const decoded=decodeMapTopology({meta:{version:2,municipalityCount:2},topology:out.encodedTopology,points:out.municipalities.map(s=>[s.id,...s.point])});
 assert.deepEqual(decoded.municipalities.map(s=>s.id),[1,2]);assert.deepEqual(decoded.municipalities[0].point,out.municipalities[0].point);
 assert.equal(decoded.municipalities[0].geometry.type,'Polygon');assert.ok(decoded.boundaries.municipalities.coordinates.length);assert.ok(decoded.cantons[0].d.startsWith('M'));
});

test('the shipped 2026 geography retains all approved communes, closed rings and one border per segment',async()=>{
 const {decodeMapTopology}=await import('../app/map/geometry.js');
 const payload=JSON.parse(readFileSync(new URL('../public/data/swiss-map-v2.json',import.meta.url)));
 const previous=JSON.parse(readFileSync(new URL('../public/data/swiss-map-v1.json',import.meta.url)));
 assert.equal(payload.meta.referenceDate,'2026-01-01');assert.match(payload.meta.sourceArchive,/swissboundaries3d_2026-01/);assert.match(payload.meta.sourceSha256,/^[a-f0-9]{64}$/);
 const g=decodeMapTopology(payload);assert.equal(g.municipalities.length,621);assert.equal(g.cantons.length,26);
 assert.deepEqual(g.municipalities.map(s=>s.id).sort(),previous.municipalities.map(s=>s.id).sort());
 const insideRing=(p,ring)=>{let inside=false;for(let i=0,j=ring.length-1;i<ring.length;j=i++){const a=ring[i],b=ring[j];if((a[1]>p[1])!==(b[1]>p[1])&&p[0]<(b[0]-a[0])*(p[1]-a[1])/(b[1]-a[1])+a[0])inside=!inside;}return inside;};
 for(const shape of g.municipalities){const polygons=shape.geometry.type==='Polygon'?[shape.geometry.coordinates]:shape.geometry.coordinates;assert.ok(polygons.some(p=>insideRing(shape.point,p[0])&&!p.slice(1).some(h=>insideRing(shape.point,h))),'Interior marker '+shape.id);for(const polygon of polygons)for(const ring of polygon){assert.ok(ring.length>=4);assert.deepEqual(ring[0],ring.at(-1));}}
 const seen=new Set();for(const [kind,mesh] of Object.entries(g.boundaries))for(const line of mesh.coordinates)for(let i=1;i<line.length;i++){const a=line[i-1].join(','),b=line[i].join(',');if(a===b)continue;const key=[a,b].sort().join('/');assert.ok(!seen.has(key),'Duplicate '+kind+' border '+key);seen.add(key);}
});

test('small-screen labels never overlap and keep the selected commune first',async()=>{
 const {spacedLabels}=await import('../app/map/labels.js');
 const input=[{id:'2211',name:'Neyruz (FR)',x:0,y:0},{id:'2',name:'Neighbour',x:1,y:0},{id:'3',name:'Farther commune',x:300,y:0}];
 const result=spacedLabels(input,13);assert.deepEqual(result.map(x=>x.id),['2211','3']);
 assert.ok(result[0].box[2]<result[1].box[0]);
});

test('automatic GPU selection does not wait for a second load event while tiles are still loading',async()=>{
 const {runInNewContext}=await import('node:vm'),src=readFileSync(new URL('../app/prime-communes-maplibre-1.2.js',import.meta.url),'utf8');
 const part=src.slice(src.indexOf('  function focusCommune('),src.indexOf('  function chooseSuggestion('));let fit=0,selected=0,waiting=0;
 const commune={id:2211,name:'Neyruz (FR)'};
 const geometry={type:'Polygon',coordinates:[[[7,46],[7.1,46],[7.1,46.1],[7,46]]]};
 const context={query:{value:''},closeSuggestions(){},ensureMapLibre:async()=>({}),municipalityGeoJSON:{features:[{id:2211,geometry}]},pointGeoJSON:{features:[{id:2211,geometry:{type:'Point',coordinates:[7.05,46.05]}}]},mapReady:true,fallback:null,map:{isStyleLoaded:()=>false,fitBounds:()=>fit++,once:()=>waiting++},boundsOf,window:{matchMedia:()=>({matches:true})},showClickPopup:()=>selected++,renderSelection(){},commune};
 runInNewContext(part+'\nfocusCommune(commune);',context);await new Promise(resolve=>setImmediate(resolve));
 assert.equal(context.query.value,'Neyruz (FR)');assert.equal(fit,1);assert.equal(selected,1);assert.equal(waiting,0);
});

test('commune map links capture the current typed search even before deferred URL synchronization',async()=>{
 const {runInNewContext}=await import('node:vm'),src=readFileSync(new URL('../app/prime-communes-communes-1.2.js',import.meta.url),'utf8');
 const expression=src.slice(src.indexOf('  const currentMapUrl='),src.indexOf('  const mapLink='));
 const result=runInNewContext(expression+"\ncurrentMapUrl({id:6702,name:'Boécourt'});",{URL,location:{href:'https://example.test/?q=Neyruz&canton=JU&prime=1'},document:{getElementById:()=>({value:'Boécourt'})},communeMapUrl});
 const params=new URL(result).searchParams;assert.equal(params.get('q'),'Boécourt');assert.equal(params.get('mapCommune'),'6702');assert.equal(params.get('canton'),'JU');assert.equal(params.get('prime'),'1');
});
