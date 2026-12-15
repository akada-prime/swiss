const names={composer:'projet',modules:'modules',offer:'offre',compare:'comparaison',rates:'tarifs'};
export function quoteRoute(href){
 const params=new URL(href).searchParams;
 return {id:params.get('quote'),tab:Object.keys(names).find(key=>names[key]===params.get('tab'))??'composer'};
}
export function quoteUrl(href,id,tab='composer'){
 const url=new URL(href);url.searchParams.set('view','chiffrage');
 if(id){url.searchParams.set('quote',id);url.searchParams.set('tab',names[tab]??names.composer);}
 else{url.searchParams.delete('quote');url.searchParams.delete('tab');}
 return url;
}
export function syncQuoteRoute(history,href,id,tab,{push=false}={}){
 const url=quoteUrl(href,id,tab);
 if(url.href!==href)history[push?'pushState':'replaceState'](history.state,'',url);
 return url;
}
