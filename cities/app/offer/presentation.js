import {cleanModuleLabel} from '../chiffrage/module-labels.js?v=20261119-dossier-date-r2';
import {partnerBrand} from '../chiffrage/commercial-breakdown.js?v=20261119-annual-left-r2';
// Pure presentation: no session, transport, catalog, editor or calculation imports.
// Callers supply display values only. HTML slots are reserved for trusted renderers.
export const escapeOffer = value => String(value ?? '').replace(/[&<>"']/g, ch => ({
  '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' })[ch]);
const e = escapeOffer;
export function offerHero({ asset, name, bfsId, population, heading, inhabitants,
  brand = '', map = '', identity = '', details = '', reference = null }) {
  const facts = `OFS ${e(bfsId)} · ${e(population)} ${e(inhabitants)}`;
  return `<header class="chiffrage-offer-hero">
    <div class="chiffrage-offer-brand"><img src="${e(asset('prime-logo-negative.svg'))}" width="137" height="60" alt="Prime Technologies">${brand ? `<span>${e(brand)}</span>` : ''}</div>
    <div class="chiffrage-offer-map" data-territory>${map}</div>
    <div class="chiffrage-offer-identity" data-identity>${identity}</div>
    <p class="chiffrage-offer-place">${reference === null ? `${e(name)} <span>${facts}</span>` : `<strong class="chiffrage-offer-name">${e(name)}</strong><span class="chiffrage-offer-metadata"><strong>${facts}</strong> <span class="chiffrage-offer-reference">— ${e(reference)}</span></span>`}</p>
    ${heading?`<h2>${e(heading)}</h2>`:''}${details}</header>`;
}
export const offerBanner = (hero, figures = '') => `<div class="prime-offer-banner">${hero}${figures}</div>`;
export function investmentDisplayAmounts(amounts,details=[]){
 if(amounts.investment_discount!=null)return amounts;
 const discount=-(details??[]).filter(row=>row.key==='discount').reduce((sum,row)=>sum+(row.investment??0),0);
 return discount>0?{...amounts,investment_discount:discount,investment_gross:amounts.investment+discount}:amounts;
}
export function investmentEquation(amounts,{label,money,currency=false}){
 const discount=amounts.investment_discount??0;
 if(!(discount>0))return '';
 const number=value=>e(money(value).replace(/\s*CHF(?:\s*HT)?$/,''));
 return `<span class="prime-investment-equation" aria-label="${e(label('Investissement brut, remise, investissement net','Bruttoinvestition, Rabatt, Nettoinvestition'))}"><span class="prime-investment-gross" title="${e(label('Brut','Brutto'))}">${number(amounts.investment_gross??amounts.investment+discount)}</span>${currency?`<span class="prime-investment-unit prime-investment-gross-label">${label('brut','brutto')}</span>`:''}<span class="prime-investment-rebate" title="${e(label('Remise','Rabatt'))}">− ${number(discount)}</span>${currency?`<span class="prime-investment-unit prime-investment-rebate-label">${label('remise','Rabatt')}</span>`:''}<strong title="${e(label('Net','Netto'))}">${number(amounts.investment)}</strong>${currency?`<span class="prime-investment-unit prime-offer-currency">${label('CHF HT','CHF exkl. MWST')}</span>`:''}</span>`;
}
export function offerFigures(amounts, { label, money, incomplete = false, caveat = '', municipal = false, annualBreakdown = null, annualBudget = null, synergy = false, costDetails = [] }) {
  amounts=investmentDisplayAmounts(amounts,costDetails);
  const budget = annualBudget ?? (annualBreakdown ? {softwareAndSupport:amounts.annual-(annualBreakdown.hosting??0)-(annualBreakdown.lcm??0),lcm:annualBreakdown.lcm??0,hosting:annualBreakdown.hosting??0,publisher:0,total:amounts.annual} : null);
  const digits=value=>e(money(value).replace(/\s*CHF(?:\s*HT)?$/,''));
  const annualDetails = municipal && budget ? `<div class="prime-offer-recurring-budget"><section class="prime-offer-annual-detail"><h3>${label('Détail annuel · CHF HT/an','Jahresübersicht · CHF exkl. MWST/Jahr')}</h3><dl>${[
    ['softwareAndSupport','Logiciels','Software'],['lcm','LCM','LCM'],['hosting','Hébergement','Hosting']
  ].map(([key,fr,de])=>`<div><dt>${label(fr,de)}${key==='hosting'&&synergy?`* <small class="prime-offer-synergy-note">(* ${label('en synergie','in Synergie')})</small>`:''}</dt><dd>${digits(budget[key]??0)}</dd></div>`).join('')}</dl></section><p><span>${label('Budget annuel total','Jährliches Gesamtbudget')}</span><strong>${e(money(budget.total))}</strong></p></div>` : '';
  if (municipal) return `<section class="chiffrage-offer-summary"><div class="prime-offer-communal-figures">
    <div><span>${label("Coût d’investissement",'Investitionskosten')}</span>${investmentEquation(amounts,{label,money,currency:true})||`<strong>${e(money(amounts.investment)).replace(/ CHF HT$/, ' <span class="prime-offer-currency">CHF HT</span>')}</strong>`}</div>
    <div><span>${label(budget?'Logiciels / an (dès la 2e année)':'Budget annuel total',budget?'Software / Jahr (ab dem zweiten Jahr)':'Jährliches Gesamtbudget')}</span><strong>${e(money(budget?.softwareAndSupport ?? amounts.annual)).replace(/ CHF HT$/, ' <span class="prime-offer-currency">CHF HT</span>')}</strong></div>
    <div><span>${label('Coût total sur 5 ans (TCO5)','Gesamtkosten über 5 Jahre (TCO5)')}</span><strong>${e(money(amounts.tco5y)).replace(/ CHF HT$/, ' <span class="prime-offer-currency">CHF HT</span>')}</strong></div>
    </div>${annualDetails}${caveat}</section>`;
  return `<section class="chiffrage-offer-summary"><div class="chiffrage-offer-figures">
    <div><span>${incomplete ? label('Investissement calculé à ce stade','Bisher berechnete Investition') : label('Investissement initial','Anfangsinvestition')}</span>${investmentEquation(amounts,{label,money,currency:true})||`<strong>${e(money(amounts.investment))}</strong>`}<small>${label('HT · une fois','exkl. MWST · einmalig')}</small></div>
    <div><span>${label('Coût annuel récurrent','Wiederkehrende Jahreskosten')}</span><strong>${e(money(amounts.annual))}</strong><small>${label('HT · dès la 2e année','exkl. MWST · ab dem zweiten Jahr')}</small></div>
    </div><div class="chiffrage-offer-horizon"><span>${label('Coût total sur 5 ans (TCO5)','Gesamtkosten über 5 Jahre (TCO5)')}</span><strong>${e(money(amounts.tco5y))}</strong></div>${caveat}</section>`;
}
export function offerIdentity({ coatHtml = '', canton, cantonLabel, asset }) {
  const code = /^[A-Z]{2}$/i.test(String(canton)) ? String(canton).toLowerCase() : '';
  return `<div class="chiffrage-identity"><div class="chiffrage-communal-coat" data-coat-container>${coatHtml}</div><span class="chiffrage-canton">${code ? `<img src="${e(asset(`cantons/${code}.svg`))}" alt="${e(cantonLabel || canton)}" width="22" height="27">` : ''}</span></div>`;
}
export function offerMap(map, bfsId, label, fallback = '') {
  const selected = map?.municipalities?.find(row => Number(row.id) === Number(bfsId));
  const box = map?.meta?.viewBox;
  if (!selected?.d || !Array.isArray(box) || box.length !== 4 || !box.every(Number.isFinite)) return fallback;
  const points = [...selected.d.matchAll(/(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)/g)].map(m=>[Number(m[1]),Number(m[2])]);
  if (!points.length) return fallback;
  const center = [0,1].map(i=>(Math.min(...points.map(p=>p[i]))+Math.max(...points.map(p=>p[i])))/2);
  return `<svg viewBox="${box.join(' ')}" role="img" aria-label="${e(label)}"><g class="chiffrage-map-region">${(map.cantons??[]).map(row=>`<path d="${e(row.d)}"></path>`).join('')}</g><path class="chiffrage-map-selected" d="${e(selected.d)}"></path><circle class="chiffrage-map-point" cx="${center[0]}" cy="${center[1]}" r="7000"></circle></svg>`;
}
const logos = { innosolvcity:'innosolvcity.png', ProConcept:'proconcept-wordmark.png', Abacus:'abacus-red-negative.svg', Prime:'prime-logo-negative.svg', 'Doc.Series':'doc-series-negative.png',eAdmin:'eadmin-negative.png' };
export function offerScope(groups, { asset, label = fr => fr, services = null }) {
  const branded=new Map(),productNames=new Map();
  for(const group of groups)for(let item of group.items){
    const clean=value=>typeof value==='string'?cleanModuleLabel(value):{...value,label:cleanModuleLabel(value.label),included:(value.included??[]).map(clean)};
    item=clean(item);
    let product=['Prime','Partenaires'].includes(group.product)?partnerBrand(typeof item==='string'?item:item.label)||group.product:group.product;
    const productKey=String(product).trim().replace(/\s+/g,' ').toLocaleLowerCase();
    if(!productNames.has(productKey))productNames.set(productKey,String(product).trim());
    product=productNames.get(productKey);
    if(!branded.has(product))branded.set(product,[]);branded.get(product).push(item);
  }
  groups=[...branded].map(([product,items])=>({product,items}));
  groups=groups.map(group=>{
    const sections=new Map(), items=[];
    for(const item of group.items) {
      const partner=!['innosolvcity','Prime','ProConcept','Abacus','Portail Abacus'].includes(group.product);
      const title=partner?(typeof item==='object'&&item.supplier||group.product):typeof item==='object'&&item.section;
      if(!title){items.push(item);continue;}
      const key=String(title).trim().replace(/\s+/g,' ').toLocaleLowerCase();
      if(!sections.has(key)){const section={label:String(title).trim(),items:[]};sections.set(key,section);items.push(section);}
      sections.get(key).items.push(item);
    }
    return {...group,items};
  });
  const itemHtml = item => {
    if (typeof item === 'string') return `<li>${e(item)}</li>`;
    if(Array.isArray(item.items))return `<li class="prime-offer-scope-parent"><details class="prime-offer-scope-section"><summary class="prime-offer-scope-heading">${e(item.label)} <span>· ${item.items.reduce((sum,row)=>sum+1+(row.included?.length??0),0)} ${label(item.items.reduce((sum,row)=>sum+1+(row.included?.length??0),0)===1?'module':'modules','Module')}</span></summary><ul class="prime-offer-scope-modules">${item.items.map(itemHtml).join('')}</ul></details></li>`;
    const children = item.included ?? [];
    if (!children.length && item.reference!=='Interface') return `<li>${item.reference?`<span class="prime-offer-reference-code">${e(item.reference)}</span> `:''}${e(item.label)}</li>`;
    // A priced parent stays a module when it also becomes a section heading.
    // All software uses the same visible list, independently of its pricing model.
    const modules = [{label:item.label}, ...children];
    const themes = new Map();
    for (const module of modules) {
      const theme = module.theme && module.theme !== item.label ? module.theme : '';
      if (!themes.has(theme)) themes.set(theme, []);
      themes.get(theme).push(module);
    }
    return `<li class="prime-offer-scope-parent"><details class="prime-offer-scope-section"><summary class="prime-offer-scope-heading">${item.reference?`<span class="prime-offer-reference-code">${e(item.reference)}</span> `:''}${e(item.label)} <span>· ${modules.length} ${label(modules.length===1?'module inclus':'modules inclus',modules.length===1?'enthaltenes Modul':'enthaltene Module')}</span></summary>${[...themes].map(([theme,rows])=>`${theme ? `<h6 class="prime-offer-scope-subheading">${e(theme)}</h6>` : ''}<ul class="prime-offer-scope-modules">${rows.map(module=>`<li>${e(module.label)}</li>`).join('')}</ul>`).join('')}</details></li>`;
  };
  const grouped = groups.some(group=>group.items.some(item=>typeof item==='object' && (item.items?.length || item.included?.length || item.reference==='Interface')));
  const controls = grouped ? `<div class="prime-offer-scope-tools"><button type="button" class="prime-offer-scope-toggle" data-scope-toggle data-expand-label="${e(label('Tout déplier','Alle aufklappen'))}" data-collapse-label="${e(label('Tout replier','Alle zuklappen'))}" aria-expanded="false">${label('Tout déplier','Alle aufklappen')}</button></div>` : '';
  const onLeft=product=>['innosolvcity','Prime'].includes(product);
  const erpOrder=product=>({ProConcept:0,Abacus:1,'Portail Abacus':2})[product]??3;
  const columns=[['innosolvcity','Prime'].flatMap(product=>groups.filter(group=>group.product===product)),groups.filter(group=>!onLeft(group.product)).sort((a,b)=>erpOrder(a.product)-erpOrder(b.product))];
  const serviceCards=columns.map(()=>[]);
  if(services?.az)serviceCards[0].push(`<section class="prime-offer-service">${offerHosting(true,{asset,label})}</section>`);
  if(services?.hosting===false && !services.az)serviceCards[0].push(`<section class="prime-offer-service prime-offer-hosting-excluded"><h4>${label('Hébergement non inclus','Hosting nicht enthalten')}</h4></section>`);
  if(services?.lcm)serviceCards.at(-1).push(`<section class="prime-offer-service"><h4>${label('Accompagnement LCM','LCM-Begleitung')}</h4>${offerLcm(services.lcm,label,services)}</section>`);
  const visibleColumns=columns.map((column,index)=>({column,cards:serviceCards[index]})).filter(({column,cards})=>column.length||cards.length);
  return `<div class="prime-offer-scope"><div class="prime-offer-scope-header"><h3>${label('Logiciels retenus','Ausgewählte Software')}</h3>${controls}</div><div class="prime-offer-module-grid">${visibleColumns.map(({column,cards})=>`<div class="prime-offer-module-column">${column.map(({ product, items })=>`<section class="prime-offer-module-group"><h4 class="${product==='Abacus'?'brand-abacus':product==='innosolvcity'?'brand-innosolv':''}">${logos[product] ? `<img class="prime-offer-software-logo ${['ProConcept','Abacus','Prime','Doc.Series','eAdmin'].includes(product)?'logo-on-dark':''}" src="${e(asset(product==='Prime'?logos[product]:`assets/logos/${logos[product]}`))}" alt="${e(product)}">${product==='Abacus'?`<img class="prime-offer-software-logo logo-on-light" src="${e(asset('assets/logos/abacus-wordmark.png'))}" alt="Abacus">`:''}${product==='ProConcept'?`<img class="prime-offer-software-logo logo-on-light" src="${e(asset('assets/logos/proconcept-dark.png'))}" alt="ProConcept">`:''}${['Doc.Series','eAdmin'].includes(product)?`<img class="prime-offer-software-logo logo-on-light" src="${e(asset('assets/logos/'+(product==='Doc.Series'?'doc-series-positive.png':'eadmin-positive.png')))}" alt="${e(product)}">`:''}` : e(product)}</h4><ul>${items.map(itemHtml).join('')}</ul></section>`).join('')}${cards.join('')}</div>`).join('')}</div></div>`;
}
export function offerLcm(lcm, label, {prices, money} = {}) {
  if (!lcm) return '';
  const retained=`<div class="prime-offer-lcm"><span>LCM</span> <strong>${e(lcm)}</strong> <span>${label('· formule retenue (mises à jour annualisées)','· gewählte Variante (annualisierte Aktualisierungen)')}</span></div>`;
  if(!['Gold','Platinum'].includes(lcm))return retained;
  const platinumSelected=lcm==='Platinum';
  const alternative=platinumSelected?'Gold':'Platinum';
  const selectedKey=platinumSelected?'platinum':'gold',alternativeKey=platinumSelected?'gold':'platinum';
  const priced=typeof money==='function' && Number.isFinite(prices?.gold) && Number.isFinite(prices?.platinum) && prices.gold>=0 && prices.platinum>=0;
  const delta=priced ? prices[alternativeKey]-prices[selectedKey] : null;
  const price=priced ? `<span>${label(`${lcm} inclus dans votre offre`,`${lcm} im Angebot enthalten`)} · ${e(money(prices[selectedKey]))} / ${label('an','Jahr')}</span><strong class="prime-offer-lcm-price">${alternative} · ${e(money(prices[alternativeKey]))} / ${label('an','Jahr')}</strong><span>${delta===0 ? label('Au même prix annuel.','Zum gleichen Jahrespreis.') : `${delta>0?'+':'−'}${e(money(Math.abs(delta)))} / ${label('an pour cette alternative.','Jahr für diese Alternative.')}`}</span>` : '';
  const summary=platinumSelected?label('Ce que comprend Platinum','Das beinhaltet Platinum'):label('Envie de découvrir Platinum ?','Möchten Sie Platinum entdecken?');
  const included=platinumSelected?label('Ceci inclut les mises à jour annualisées, le support et la hotline dans votre forfait annuel, sans facturation supplémentaire pour ces prestations.','Darin enthalten sind die annualisierten Aktualisierungen, Support und Hotline in Ihrer Jahrespauschale, ohne zusätzliche Rechnungen für diese Leistungen.'):label('Support et hotline inclus dans votre forfait annuel, sans facturation supplémentaire pour ces prestations.','Support und Hotline sind in Ihrer Jahrespauschale enthalten, ohne zusätzliche Rechnungen für diese Leistungen.');
  const gold=platinumSelected?`<p><strong>${priced&&delta<0?label('Une alternative moins chère : Gold','Eine günstigere Alternative: Gold'):label('L’alternative Gold','Die Alternative Gold')}</strong><span>${label('Gold couvre les mises à jour annualisées. Le support et la hotline ne sont pas inclus dans ce forfait et sont facturés séparément selon les prestations réalisées.','Gold umfasst die annualisierten Aktualisierungen. Support und Hotline sind in dieser Pauschale nicht enthalten und werden nach erbrachten Leistungen separat verrechnet.')}</span></p>`:'';
  return `${retained}<details class="prime-offer-lcm-alternative"><summary>${summary}</summary><p>${included}</p>${gold}<p>${price}${label(`Cette formule remplace ${lcm}, sans cumul des deux tarifs.`,`Diese Variante ersetzt ${lcm}; die beiden Tarife werden nicht addiert.`)}</p></details>`;
}

export function offerHosting(az, { asset, label }) {
  return az ? `<div class="prime-offer-hosting-brand"><span>${label('Hébergement assuré par','Hosting durch')}</span><img class="prime-offer-hosting-logo logo-on-dark" src="${e(asset('assets/logos/az-semi-negative.png'))}" alt="AZ Informatique"><img class="prime-offer-hosting-logo logo-on-light" src="${e(asset('assets/logos/az-positive.png'))}" alt="AZ Informatique"></div>` : '';
}
export function offerServices(az, lcm, {asset, label, prices, money}) {
  if (!az && !lcm) return '';
  return `<div class="prime-offer-service-grid">${az ? `<section class="prime-offer-service">${offerHosting(true,{asset,label})}</section>` : ''}${lcm ? `<section class="prime-offer-service"><h4>${label('Accompagnement LCM','LCM-Begleitung')}</h4>${offerLcm(lcm,label,{prices,money})}</section>` : ''}</div>`;
}

export function offerInvestmentAdjustment(rows,{label,money}) {
  const discount=-(rows??[]).filter(row=>row.key==='discount').reduce((sum,row)=>sum+(row.investment??0),0);
  if(discount<=0)return '';
  const gross=rows.filter(row=>row.key!=='discount').reduce((sum,row)=>sum+(row.investment??0),0);
  return `<section class="prime-offer-investment-adjustment"><h3>${label('Votre investissement','Ihre Investition')}</h3><dl><div><dt>${label('Investissement avant remise','Investition vor Rabatt')}</dt><dd>${e(money(gross))}</dd></div><div class="is-rebate"><dt>${label('Remise commerciale sur l’investissement','Investitionsrabatt')}</dt><dd>− ${e(money(discount))}</dd></div><div><dt>${label('Investissement net HT','Nettoinvestition exkl. MWST')}</dt><dd>${e(money(Math.round((gross-discount)*100)/100))}</dd></div></dl></section>`;
}

export function offerBreakdown(rows, { label, money, legacy = false, publisherRows = [] }) {
  // Reconcile older frozen projections without editing their stored prices.
  const entries=rows.map(row=>({...row,label:row.key==='implementation'?String(row.label||'').replace(/^(?:Mise en (?:œ|oe)uvre|Implementierung)\s*·\s*/i,'').replace(/^(?:Mise en (?:œ|oe)uvre|Implementierung)$/i,'Prime'):/^(?:Déplacements|Reisen|Reisekosten)$/.test(row.label||'')?label('Déplacements (estimés)','Reisekosten (geschätzt)'):row.label}));
  const direct=publisherRows.reduce((sum,row)=>sum+(row.annual??0),0);
  if(direct && !entries.some(row=>row.key==='licenses'&&/portail|portal/i.test(row.label||''))){
    const abacus=entries.find(row=>row.key==='licenses'&&/^Abacus$/i.test(row.label||''));
    if(abacus && abacus.annual>=direct){abacus.annual-=direct;entries.push({key:'licenses',label:'Portail Abacus',investment:0,annual:direct});}
  }
  const investLabel=label('Investissement','Investition'),annualLabel=label('Annuel','Jährlich');
  const digits=value=>money(value).replace(/\s*CHF(?:\s*HT)?$/,'');
  const values=(row,annual)=>`${annual?`<span class="prime-offer-amount" data-caption="${e(annualLabel)}">${e(digits(row.annual??0))}</span>`:''}<span class="prime-offer-amount" data-caption="${e(investLabel)}">${e(digits(row.investment??0))}</span>`;
  const table=(body,{annual=false,heading=''}={})=>`<div class="prime-offer-price-table${annual?' has-annual':''}"><div class="prime-offer-table-columns"><h3>${e(heading)}</h3>${annual?`<span>${annualLabel} · CHF HT / ${label('an','Jahr')}</span>`:''}<span>${investLabel} · CHF HT</span><small class="prime-offer-table-units">${label('Montants en CHF HT','Beträge in CHF exkl. MWST')}</small></div>${body}</div>`;
  const row=(entry,annual)=>{
    const portal=entry.key==='licenses'&&/portail|portal/i.test(entry.label||'');
    return `<div class="prime-offer-table-row${(entry.investment??0)<0||(entry.annual??0)<0?' is-rebate':''}"><h4>${e(entry.label)}${portal?`<small>${label('Facturé directement par l’éditeur','Direkt vom Hersteller verrechnet')}</small>`:''}</h4>${values(entry,annual)}</div>`;
  };
  const section=(heading,keys)=>{const chosen=entries.filter(row=>keys.includes(row.key));if(!chosen.length)return '';const annual=true;return `<section class="prime-offer-price-section">${table(chosen.map(entry=>row(entry,annual)).join(''),{annual,heading})}</section>`;};
  if(legacy)return section(label('Répartition du prix','Preisaufteilung'),['solutions','partners','hosting'])+offerInvestmentAdjustment(entries,{label,money});
  const services=entries.filter(row=>['implementation','migration','management','training','otherServices'].includes(row.key)&&(Math.abs(row.investment??0)>.005||Math.abs(row.annual??0)>.005));
  const total=selected=>({investment:selected.reduce((sum,row)=>sum+(row.investment??0),0),annual:selected.reduce((sum,row)=>sum+(row.annual??0),0)});
  const annual=services.some(row=>Math.abs(row.annual??0)>.005);
  const group=(heading,selected)=>selected.length?`<div class="prime-offer-table-group">${heading?`<div class="prime-offer-table-row is-subtotal"><h4>${heading}</h4>${values(total(selected),annual)}</div>`:''}${selected.map(entry=>row(entry,annual)).join('')}</div>`:'';
  const implementation=services.length?`<section class="prime-offer-price-section">${table(group(label('Paramétrage et intégration','Konfiguration und Integration'),services.filter(row=>row.key==='implementation'))+group(label('Accompagnement au déploiement','Begleitung der Einführung'),services.filter(row=>row.key!=='implementation'))+`<div class="prime-offer-table-row is-total"><h4>${label('Total mise en oeuvre','Total Umsetzung')}</h4>${values(total(services),annual)}</div>`,{annual,heading:label('Mise en oeuvre de votre projet','Umsetzung Ihres Projekts')})}</section>`:'';
  const order=['innosolvcity','Abacus','Portail Abacus','Prime'];
  entries.sort((a,b)=>{const rank=row=>{const n=order.indexOf(row.label);return n<0?99:n;};return rank(a)-rank(b);});
  return implementation+section(label('Logiciels et maintenance','Software und Wartung'),['licenses'])+section(label('Technique','Technik'),['database','primePartners'])+section(label('Accompagnement LCM','LCM-Begleitung'),['lcm'])+section(label('Hébergement','Hosting'),['hosting'])+offerInvestmentAdjustment(entries,{label,money});
}

export function offerOptionTitle(title,benefit=''){
 const text=value=>String(value??'').trim().replace(/\s+/g,' '),name=cleanModuleLabel(text(title)),detail=text(benefit);
 return name+(detail?` (${detail})`:'');
}

// Optional ideas are independent from included-module disclosures.
export function offerOptions(options,{label,money}) {
  const safe=(options??[]).filter(row=>row&&typeof row.label_fr==='string'&&typeof row.benefit_fr==='string'&&Number.isFinite(row.investment)&&Number.isFinite(row.annual)&&row.investment>=0&&row.annual>=0).slice(0,1000);
  if(!safe.length)return '';
  const digits=value=>e(money(value).replace(/\s*CHF(?:\s*HT)?$/,''));
  const row=option=>{
    const benefit=label(option.benefit_fr,option.benefit_de||option.benefit_fr),description=label(option.description_fr||'',option.description_de||option.description_fr||'');
    const heading=`<span class="prime-offer-option-name">${e(offerOptionTitle(label(option.label_fr,option.label_de||option.label_fr),benefit))}</span><span class="prime-offer-option-amount">${digits(option.investment)}</span><span class="prime-offer-option-amount">${digits(option.annual)}</span>`;
    return description.trim()?`<details class="prime-offer-option"><summary class="prime-offer-option-heading">${heading}</summary><div class="prime-offer-option-detail"><p>${e(description)}</p></div></details>`:`<div class="prime-offer-option"><div class="prime-offer-option-heading">${heading}</div></div>`;
  };
  return `<section class="prime-offer-options"><details class="prime-offer-options-disclosure"><summary><strong>${label('Pour aller plus loin','Weitere Möglichkeiten')}</strong><span class="prime-offer-options-count">${safe.length} ${label(safe.length===1?'possibilité':'possibilités',safe.length===1?'Möglichkeit':'Möglichkeiten')}</span></summary><div class="prime-offer-options-body"><div class="prime-offer-option-columns"><span>${label('Options non comprises dans les totaux','Optionen nicht in den Gesamtsummen enthalten')}</span><span>${label('Investissement · CHF HT','Investition · CHF exkl. MWST')}</span><span>${label('Annuel · CHF HT/an','Jährlich · CHF exkl. MWST/Jahr')}</span></div><div class="prime-offer-option-list">${[...new Set(safe.map(option=>label(option.group_fr||'',option.group_de||option.group_fr||'')))].map(group=>`${group?`<h4 class="prime-offer-option-group">${e(group)}</h4>`:''}${safe.filter(option=>label(option.group_fr||'',option.group_de||option.group_fr||'')===group).map(row).join('')}`).join('')}</div></div></details></section>`;
}

export function offerPublisherBilling(rows, { label, money }) {
  if (!Array.isArray(rows) || !rows.length) return '';
  return `<section class="prime-offer-price-section"><h3>${label('Facturation directe par l’éditeur','Direkte Rechnungsstellung durch den Hersteller')}</h3><p>${label('Ces abonnements sont compris dans le budget annuel présenté. Ils sont facturés directement par l’éditeur, séparément de Prime.','Diese Abonnemente sind im ausgewiesenen Jahresbudget enthalten. Sie werden direkt vom Hersteller und getrennt von Prime verrechnet.')}</p><div class="prime-offer-price-list">${rows.map(row => `<div class="prime-offer-price-row"><h4>${e(row.label)}${Number.isInteger(row.users) ? ` · ${row.users} ${label('utilisateurs','Benutzer')}` : ''}</h4><strong>${e(money(row.annual))} / ${label('an','Jahr')}</strong></div>`).join('')}</div></section>`;
}

export function offerContacts({client,prime,commune}={},label=fr=>fr){
  const card=(contact,title)=>{
    if(!contact||!['name','position','email','phone'].some(key=>contact[key]))return '';
    const email=String(contact.email??''),phone=String(contact.phone??'');
    const mail=/^[^\s<>@]+@[^\s<>@]+\.[^\s<>@]+$/.test(email)?`<a href="mailto:${e(email)}">${e(email)}</a>`:e(email);
    const telephone=phone.replace(/[^\d+]/g,'');
    return `<section class="prime-offer-contact-card"><h4>${e(title)}</h4>${contact.name?`<strong>${e(contact.name)}</strong>`:''}${contact.position?`<span>${e(contact.position)}</span>`:''}${email?`<span>${mail}</span>`:''}${phone?`<a href="tel:${e(telephone)}">${e(phone)}</a>`:''}</section>`;
  };
  const cards=card(client,label(commune?`Côté ${commune}`:'Côté client',commune?`Seitens ${commune}`:'Beim Kunden'))+card(prime,label('Côté Prime Technologies SA','Seitens Prime Technologies SA'));
  return cards?`<section class="prime-offer-contacts"><h3>${label('Vos interlocuteurs','Ihre Ansprechpersonen')}</h3><div>${cards}</div></section>`:'';
}
