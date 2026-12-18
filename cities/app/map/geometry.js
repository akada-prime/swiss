import {feature} from '../../public/vendor/topojson-feature.js';
const rounded=g=>{const walk=v=>typeof v[0]==='number'?[Math.round(v[0]),Math.round(v[1])]:v.map(walk);return {...g,coordinates:walk(g.coordinates)};};
export function geometryPath(g){const polygons=g.type==='Polygon'?[g.coordinates]:g.coordinates;return polygons.flatMap(p=>p.map(r=>r.map(([x,y],i)=>`${i?'L':'M'}${x},${-y}`).join('')+'Z')).join('');}
export function decodeMapTopology(payload){
 if(!payload?.topology?.objects?.municipalities)throw Error('Invalid shared map topology');
 const top=payload.topology,points=new Map(payload.points.map(([id,x,y])=>[String(id),[x,y]]));
 const shapes=key=>feature(top,top.objects[key]).features.map(f=>{const g=rounded(f.geometry);return {id:f.id,...f.properties,geometry:g,d:geometryPath(g),point:points.get(String(f.id))};});
 return {meta:payload.meta,municipalities:shapes('municipalities'),cantons:shapes('cantons'),boundaries:{municipalities:rounded(feature(top,top.objects.municipalityBorders).geometry),cantons:rounded(feature(top,top.objects.cantonBorders).geometry),country:rounded(feature(top,top.objects.countryBorder).geometry)}};
}
