import {documentDate,formattedOfferDate} from './document-data.js?v=20261119-annual-left-r2';
import {offerHero,offerBanner,offerFigures,offerIdentity,offerMap,offerScope,offerBreakdown,offerOptions,offerContacts} from './presentation.js?v=20261215-feedback-r1';
import {communeCoat} from '../chiffrage/coats.js?v=20261119-annual-left-r2';
import {offerPriceGroups,annualOfferBudget} from '../chiffrage/commercial-breakdown.js?v=20261119-annual-left-r2';
const enc=value=>String(value??'').replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
const safeId=id=>/^\d{1,5}$/.test(String(id))?String(id):'';
const safeCanton=code=>/^[A-Z]{2}$/.test(String(code))?String(code):'';
const cantonNames={JU:'Jura',VD:'Vaud',GE:'Genève',FR:'Fribourg',NE:'Neuchâtel',BE:'Berne',VS:'Valais',ZH:'Zurich',BL:'Bâle-Campagne'};
export const formatOfferNumber=(value,language='fr')=>new Intl.NumberFormat(language==='de'?'de-CH':'fr-CH',{maximumFractionDigits:0}).format(Math.round(value??0)).replace(/[\u00a0\u202f’]/g,"'");
export const formatOfferMoney=(value,language='fr')=>`${formatOfferNumber(value,language)} CHF HT`;
export function renderOfferDocument(o,{map=null,asset,label,money,formatNumber,marketing='',footer='',preview=false,showHeading=true}) {
  const fmt=formatNumber;
  const id=safeId(o.bfs_id), canton=safeCanton(o.canton), coat=communeCoat(id,asset);
  const coatSrc=coat?.url ?? '';
  const names = new Map(offerPriceGroups.map(([key,fr,de])=>[key,label(fr,de)]));
  const current = o.version >= 2 && Array.isArray(o.breakdown);
  const rows = current ? o.breakdown : ['solutions','partners','hosting'].map(key=>({
    key,investment:o.buckets?.[key]?.investment ?? 0,annual:o.buckets?.[key]?.annual ?? 0
  }));
  const legacyNames={solutions:label('Solutions Prime','Prime-Lösungen'),
    partners:label('Partenaires','Partner'),hosting:label('Hébergement','Hosting')};
  const detailed=Array.isArray(o.cost_details)?o.cost_details.map(row=>({...row,label:label(row.label_fr,row.label_de)})):null;
  const priceDetail = offerBreakdown(detailed ?? rows.map(row=>({...row,label:names.get(row.key)||legacyNames[row.key]||row.key})),{label,money,legacy:!current,publisherRows:o.publisher_billing??[]});
  const scope = current && Array.isArray(o.scope) ? offerScope(o.scope.map(group=>({
    product:group.product, items:group.items.map(entry=>({label:label(entry.fr,entry.de),supplier:entry.supplier,section:label(entry.section_fr??'',entry.section_de??entry.section_fr??''),included:(entry.included??[]).map(child=>({label:label(child.fr,child.de),theme:label(child.theme_fr??'',child.theme_de??child.theme_fr??'')}))}))
  })), { asset, label, services:{az:o.hosting_provider==='az',hosting:o.hosting,lcm:o.lcm,prices:o.lcm_prices,money} }) : `<div class="client-offer-products">${(o.products||[]).map(name=>`<span>${enc(name)}</span>`).join('') || '—'}</div>`;
  const communeName = [o.commune,canton].filter(Boolean).join(' ');
  const quoteTitle = String(o.quote_title ?? '').trim();
  const titlePrefix = [communeName,o.commune].find(name => name && quoteTitle.startsWith(`${name} `));
  const referenceTitle = titlePrefix ? quoteTitle.slice(titlePrefix.length).replace(/^[\s—–-]+/,'').trim() : quoteTitle;
  const reference = [o.public_version||referenceTitle,`${label('Révision','Version')} ${o.revision}`,formattedOfferDate(documentDate(o))].filter(Boolean).join(' · ');
  const hero = offerHero({ asset, name:communeName, bfsId:o.bfs_id, population:fmt(o.population), reference,
    inhabitants:label('habitants','Einwohner'), heading:showHeading?label('Votre projet, en chiffres.','Ihr Projekt in Zahlen.'):'',
    map:offerMap(map,o.bfs_id,label('Situation de la commune','Lage der Gemeinde')),
    identity:offerIdentity({asset,canton,cantonLabel:cantonNames[canton],coatHtml:coatSrc ? `<img data-communal-coat="${id}" src="${enc(coatSrc)}" width="44" height="52" alt="${enc(label('Armoiries communales','Gemeindewappen'))}">` : ''}),
    details:marketing });
  return `<article class="chiffrage-offer client-offer${preview?' is-preview':''}">${o.provisional?`<p class="prime-offer-provisional" role="status">${label('Aperçu provisoire · certains montants ou options restent à compléter.','Vorläufige Vorschau · einzelne Beträge oder Optionen sind noch zu ergänzen.')}</p>`:''}
    ${offerBanner(hero,offerFigures(o.amounts,{label,money,municipal:true,costDetails:o.cost_details,annualBreakdown:o.annual_breakdown,synergy:o.hosting_synergy===true,annualBudget:annualOfferBudget(o.amounts,o.annual_breakdown,o.publisher_billing)}))}
    <div class="chiffrage-offer-body prime-offer-commercial">
      ${o.client_comment?`<section class="prime-offer-comment"><h3>${label('À propos de votre projet','Zu Ihrem Projekt')}</h3><p>${enc(o.client_comment)}</p></section>`:''}
      <section class="client-offer-scope">
        ${scope}
      </section>
      ${offerOptions(o.optional_options,{label,money})}
      <section class="client-offer-breakdown"><h3>${label('Ce que comprend votre offre','Was Ihr Angebot umfasst')}</h3>
        ${priceDetail}${offerContacts({commune:o.commune,client:o.client_contact,prime:o.prime_contact},label)}
      </section>
    </div>
    <footer class="client-offer-footer">${footer}<p>© Prime Technologies SA · ${label('Proposition confidentielle','Vertrauliches Angebot')}</p></footer>
  </article>`;
}
