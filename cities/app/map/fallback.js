import {spacedLabels} from './labels.js?v=20261218-map-r5';
import {mapColor} from './data.js?v=20261218-map-r5';
// A local vector fallback keeps search and selection usable without WebGL2.
export function createFallbackMap(node,{geometry,rows,label,onSelect,perspective,mode}){
 const ns='http://www.w3.org/2000/svg',byId=new Map(rows.map(r=>[String(r.id),r]));
 let currentPerspective=perspective,currentMode=mode,selected='',box=[2480000,-1305000,360000,260000];
 const shell=document.createElement('div');shell.className='map-vector-fallback';
 const notice=document.createElement('p');notice.className='map-fallback-notice';notice.textContent=label('Mode 2D · recherche et sélection disponibles','2D-Modus · Suche und Auswahl verfügbar');
 const svg=document.createElementNS(ns,'svg');svg.setAttribute('role','img');svg.setAttribute('aria-label',label('Carte des communes suisses','Karte der Schweizer Gemeinden'));svg.setAttribute('preserveAspectRatio','xMidYMid meet');
 const group=document.createElementNS(ns,'g'),texts=document.createElementNS(ns,'g');group.setAttribute('aria-hidden','true');texts.setAttribute('aria-hidden','true');svg.append(group,texts);
 for(const shape of [...geometry.cantons,...geometry.municipalities]){const row=byId.get(String(shape.id)),municipal=geometry.municipalities.includes(shape),p=document.createElementNS(ns,'path');p.setAttribute('d',shape.d);p.setAttribute('fill-rule','evenodd');p.setAttribute('vector-effect','non-scaling-stroke');p.setAttribute('class',municipal?'map-vector-commune':'map-vector-canton');if(municipal){p.dataset.id=String(shape.id);const title=document.createElementNS(ns,'title');title.textContent=row?.name??String(shape.id);p.append(title);}group.append(p);}
 for(const [kind,g] of Object.entries(geometry.boundaries)){const p=document.createElementNS(ns,'path');p.setAttribute('d',g.coordinates.map(line=>line.map(([x,y],i)=>`${i?'L':'M'}${x},${-y}`).join('')).join(''));p.setAttribute('class','map-vector-boundary '+kind);p.setAttribute('vector-effect','non-scaling-stroke');group.append(p);}
 const controls=document.createElement('div');controls.className='map-fallback-controls';
 function sync(){svg.setAttribute('viewBox',box.join(' '));for(const p of group.querySelectorAll('[data-id]')){const row=byId.get(p.dataset.id);p.setAttribute('fill',row?mapColor(row,currentPerspective,currentMode):'#dbe1e5');p.classList.toggle('is-selected',p.dataset.id===selected);if(p.dataset.id===selected)group.append(p);}texts.replaceChildren();
  const fontSize=Math.max(box[2]/Math.max(svg.clientWidth,1),box[3]/Math.max(svg.clientHeight,1))*13;
  const candidates=geometry.municipalities.flatMap(shape=>{const row=byId.get(String(shape.id));if(!row||!shape.point||String(shape.id)!==selected&&box[2]>65000)return [];const [x,y]=shape.point;if(x<box[0]||x>box[0]+box[2]||-y<box[1]||-y>box[1]+box[3])return [];return [{id:String(shape.id),name:row.name,x,y:-y,population:row.expectedPopulation??0}];}).sort((a,b)=>(b.id===selected)-(a.id===selected)||b.population-a.population);
  for(const item of spacedLabels(candidates,fontSize)){const text=document.createElementNS(ns,'text');text.setAttribute('x',item.x);text.setAttribute('y',item.y);text.setAttribute('text-anchor','middle');text.setAttribute('font-size',fontSize);text.style.strokeWidth=String(fontSize*.16);text.textContent=item.name;texts.append(text);}
 }

 const zoom=factor=>{const w=box[2]*factor,h=box[3]*factor;if(w<3000||w>600000)return;box=[box[0]+(box[2]-w)/2,box[1]+(box[3]-h)/2,w,h];sync();};
 for(const [name,action] of [[label('Zoom avant','Vergrössern'),()=>zoom(.65)],[label('Zoom arrière','Verkleinern'),()=>zoom(1.5)],[label('Vue d’ensemble','Übersicht'),()=>{box=[2480000,-1305000,360000,260000];sync();}]]){const b=document.createElement('button');b.type='button';b.textContent=name;b.onclick=action;controls.append(b);}
 let drag=null,moved=false;
 svg.addEventListener('pointerdown',e=>{drag={x:e.clientX,y:e.clientY,box:[...box]};moved=false;svg.setPointerCapture(e.pointerId);});
 svg.addEventListener('pointermove',e=>{if(!drag)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y;if(Math.abs(dx)+Math.abs(dy)>4)moved=true;const scale=Math.max(box[2]/svg.clientWidth,box[3]/svg.clientHeight);box=[drag.box[0]-dx*scale,drag.box[1]-dy*scale,box[2],box[3]];sync();});
 svg.addEventListener('pointerup',e=>{if(!moved){const target=document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-id]'),row=target&&byId.get(target.dataset.id);if(row)onSelect(row);}drag=null;});
 svg.addEventListener('pointercancel',()=>{drag=null;});
 shell.append(notice,svg,controls);node.replaceChildren(shell);sync();
 return {language(){svg.setAttribute('aria-label',label('Carte des communes suisses','Karte der Schweizer Gemeinden'));notice.textContent=label('Mode 2D · recherche et sélection disponibles','2D-Modus · Suche und Auswahl verfügbar');const names=[label('Zoom avant','Vergrössern'),label('Zoom arrière','Verkleinern'),label('Vue d’ensemble','Übersicht')];[...controls.children].forEach((b,i)=>b.textContent=names[i]);},resize(){if(selected)this.focus(selected);else sync();},focus(id){selected=String(id);const shape=geometry.municipalities.find(s=>String(s.id)===selected);if(shape){const pts=shape.d.match(/-?\d+(?:\.\d+)?/g)?.map(Number)??[],xs=pts.filter((_,i)=>i%2===0),ys=pts.filter((_,i)=>i%2===1);const x=Math.min(...xs),y=Math.min(...ys),maxX=Math.max(...xs),maxY=Math.max(...ys);let w=Math.max(12000,maxX-x)*1.6,h=Math.max(12000,maxY-y)*1.6;const aspect=Math.max(svg.clientWidth,1)/Math.max(svg.clientHeight,1);if(w/h<aspect)w=h*aspect;else h=w/aspect;box=[(x+maxX-w)/2,(y+maxY-h)/2,w,h];}sync();},style(p,m){currentPerspective=p;currentMode=m;sync();}};
}
