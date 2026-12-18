// Compare the allowlisted customer projection only. Revision counters are not content.
const groups={identity:['quote_title','commune','bfs_id','canton','population','products'],scope:['scope'],options:['optional_options'],services:['lcm','lcm_prices','hosting','hosting_provider','hosting_synergy'],contacts:['prime_contact_id','client_contact'],comment:['client_comment'],date:['offer_date'],prices:['amounts','breakdown','buckets','cost_details','annual_breakdown','publisher_billing']};
const canonical=value=>Array.isArray(value)?value.map(canonical):value&&typeof value==='object'?Object.fromEntries(Object.keys(value).sort().filter(key=>value[key]!==undefined).map(key=>[key,canonical(value[key])])):value;
function content(offer){
  const o=structuredClone(offer);
  o.amounts={...o.amounts,investment_gross:o.amounts.investment_gross??o.amounts.investment,investment_discount:o.amounts.investment_discount??0};
  for(const key of ['optional_options','scope'])o[key]??=[];
  for(const key of ['client_comment','offer_date','prime_contact_id'])o[key]??='';
  o.hosting_synergy=Boolean(o.hosting_synergy);o.client_contact??=null;o.lcm_prices??=null;o.publisher_billing??=[];
  return o;
}
export function comparePublicOffers(current,published){
  if(!current)return {state:'incomplete',changes:[]};
  if(!published||current.version!==2||published.version!==2||!current.amounts||!published.amounts)return {state:'unknown',changes:[]};
  const a=content(current),b=content(published);
  const changes=Object.entries(groups).filter(([,keys])=>keys.some(key=>JSON.stringify(canonical(a[key]))!==JSON.stringify(canonical(b[key])))).map(([key])=>key);
  const delta=Object.fromEntries(['investment','annual'].map(key=>[key,Math.round((a.amounts[key]-b.amounts[key])*100)/100]));
  return {state:changes.length?(changes.includes('prices')?'prices':'content'):'same',changes,delta};
}
export function activePublication(row,now=Date.now()){return !row.revoked_at&&(!row.expires_at||Date.parse(row.expires_at)>now);}
export function latestPublication(rows,now=Date.now()){return rows.filter(row=>activePublication(row,now)).sort((a,b)=>b.revision-a.revision||String(b.created_at).localeCompare(String(a.created_at)))[0]??null;}
export function safePublicationSlug(value){return typeof value==='string'&&/^[a-z0-9]+(?:-[a-z0-9]+)*\/v\d+\.\d+r[1-9]\d*$/.test(value);}
