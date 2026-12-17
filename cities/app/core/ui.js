// Prime Communes UI primitives. Presentation only; no application state or transport.
const paths={
  plus:'M12 5v14M5 12h14',
  copy:'M8 8h12v12H8zM16 8V4H4v12h4',
  history:'M3 12a9 9 0 1 0 2.6-6.4L3 8m0-5v5h5m4-2v6l4 2',
  share:'M12 15V3m-4 4 4-4 4 4M5 12v8h14v-8',
  download:'M12 3v12m-4-4 4 4 4-4M5 16v5h14v-5',
  chart:'M4 20V4m0 16h16M8 16v-5m4 5V7m4 9v-3',
  trash:'M4 7h16M9 7V4h6v3M6 7l1 14h10l1-14M10 11v6m4-6v6',
  user:'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8M4 21v-2a8 8 0 0 1 16 0v2',
  logout:'M10 17l5-5-5-5m5 5H3M14 4h6v16h-6',
  settings:'M4 7h16M4 12h16M4 17h16M8 5v4m8 1v4m-8 1v4',
  more:'M5 12h.1m6.9 0h.1m6.9 0h.1',
  chevron:'m9 5 7 7-7 7',
  back:'m11 5-7 7 7 7M4 12h16',
  book:'M12 5v15M3 4h4a5 5 0 0 1 5 5 5 5 0 0 1 5-5h4v14h-4a5 5 0 0 0-5 2 5 5 0 0 0-5-2H3z',
};
export const uiEscape=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export const uiIcon=name=>paths[name]?'<svg class="pc-ui-icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[name]+'"/></svg>':'';
export function uiBreadcrumb(items,label){
  return '<nav class="pc-ui-breadcrumb" aria-label="'+uiEscape(label)+'"><ol>'+items.map((item,i)=>{
    const last=i===items.length-1, title=uiEscape(item.label);
    const body=last?'<span aria-current="page">'+title+'</span>':item.href?'<a href="'+uiEscape(item.href)+'"'+(item.action?' data-action="'+uiEscape(item.action)+'"':'')+(item.stage!=null?' data-target-stage="'+uiEscape(item.stage)+'"':'')+(item.tab?' data-editor-tab="'+uiEscape(item.tab)+'"':'')+'>'+title+'</a>':'<button type="button" data-action="'+uiEscape(item.action)+'">'+title+'</button>';
    return '<li>'+(i?uiIcon('chevron'):'')+body+'</li>';
  }).join('')+'</ol></nav>';
}
