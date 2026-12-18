import {topology} from 'topojson-server';
import {presimplify,simplify} from 'topojson-simplify';
import {feature,mesh,meshArcs,quantize} from 'topojson-client';
import polylabel from 'polylabel';
const fc=features=>({type:'FeatureCollection',features});
function roundGeometry(g){const walk=v=>typeof v[0]==='number'?[Math.round(v[0]),Math.round(v[1])]:v.map(walk);return {...g,coordinates:walk(g.coordinates)};}
export function geometryPath(g){const polygons=g.type==='Polygon'?[g.coordinates]:g.coordinates;return polygons.flatMap(p=>p.map(r=>r.map(([x,y],i)=>`${i?'L':'M'}${x},${-y}`).join('')+'Z')).join('');}
const area=r=>Math.abs(r.reduce((sum,p,i)=>{const q=r[(i+1)%r.length];return sum+p[0]*q[1]-q[0]*p[1];},0)/2);
export function interiorPoint(g){const polygons=g.type==='Polygon'?[g.coordinates]:g.coordinates;const largest=[...polygons].sort((a,b)=>area(b[0])-area(a[0]))[0];return polylabel(largest,1).slice(0,2).map(Math.round);}
export function prepareMapTopology(municipalities,cantons,{weight=100}={}){
 // Build shared arcs BEFORE simplification. Holes and multipart polygons survive.
 const top=simplify(presimplify(topology({municipalities:fc(municipalities),cantons:fc(cantons)})),weight);
 const rows=(key)=>feature(top,top.objects[key]).features.map(f=>{const g=roundGeometry(f.geometry);return {...f,geometry:g};});
 const cantonArcs=new Set();const collect=v=>{if(typeof v==='number')cantonArcs.add(v<0?~v:v);else for(const item of v??[])collect(item);};for(const g of top.objects.cantons.geometries)collect(g.arcs);
 const municipalMesh=meshArcs(top,top.objects.municipalities,(a,b)=>a!==b);
 const municipalArcs={type:'MultiLineString',arcs:municipalMesh.arcs.flatMap(line=>line.map(arc=>[arc])).filter(([arc])=>!cantonArcs.has(arc<0?~arc:arc))};
 top.objects.municipalityBorders=municipalArcs;top.objects.cantonBorders=meshArcs(top,top.objects.cantons,(a,b)=>a!==b);top.objects.countryBorder=meshArcs(top,top.objects.cantons,(a,b)=>a===b);
 const shapes=(key)=>rows(key).map(f=>({id:f.id,...f.properties,d:geometryPath(f.geometry),geometry:f.geometry,point:interiorPoint(f.geometry)}));
 return {encodedTopology:quantize(top,4000001),municipalities:shapes('municipalities'),cantons:shapes('cantons'),boundaries:{municipalities:roundGeometry(feature(top,municipalArcs).geometry),cantons:roundGeometry(mesh(top,top.objects.cantons,(a,b)=>a!==b)),country:roundGeometry(mesh(top,top.objects.cantons,(a,b)=>a===b))}};
}
