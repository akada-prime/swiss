// Synthetic frozen offer: no live data or authenticated editor calls.
const newer={state:'older',newer:{public_slug:'test-ju/v1.0r23',public_version:'v1.0',revision:23}};
if(!location.hash)location.hash='test-ju/v1.0r17';
const original=window.fetch.bind(window);
window.fetch=async(url,options={})=>{
 const u=new URL(url,location.href);
 if(u.hostname==='ozdvmllgxduzquiujcbg.supabase.co'){
  const current=options.headers.Authorization.endsWith('r23'),status=current?{state:'current'}:newer;
  const body=u.searchParams.get('action')==='clientPublicationStatus'?status:{version:2,commune:'Commune test',quote_title:'Offre test',canton:'JU',bfs_id:1,population:1000,revision:current?23:17,public_version:'v1.0',issued_at:'2026-12-18',products:[],scope:[],amounts:{investment:current?98000:83000,annual:17000,tco5y:current?166000:151000},buckets:{solutions:{investment:current?98000:83000,annual:17000},partners:{investment:0,annual:0},hosting:{investment:0,annual:0}},publication_status:status};
  return new Response(JSON.stringify(body),{headers:{'Content-Type':'application/json'}});
 }
 if(u.origin===location.origin)return original(url,options);
 return new Response('{}',{status:404});
};
await import('../../app/client-offer.js');
