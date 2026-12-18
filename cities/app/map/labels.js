// Greedy screen-independent label placement. Callers put the selection first.
export function spacedLabels(items,fontSize){
 const placed=[];
 for(const item of items){const width=Math.max(3,item.name.length*.62)*fontSize,height=fontSize*1.5,pad=fontSize*.35,box=[item.x-width/2-pad,item.y-height-pad,item.x+width/2+pad,item.y+fontSize*.3+pad];if(placed.some(p=>box[0]<p.box[2]&&box[2]>p.box[0]&&box[1]<p.box[3]&&box[3]>p.box[1]))continue;placed.push({...item,box});}
 return placed;
}
