import {validOfferDate} from './document-data.js';
import {safeContact,safeClientComment} from '../chiffrage/dossier-data.js?v=20261215-feedback-r1';
import {offerOptionReview} from '../chiffrage/offer-options.js';
import { customerModuleScope } from '../chiffrage/module-scope.js';
export { customerModuleScope } from '../chiffrage/module-scope.js';
// Customer-safe allowlist: only commercially approved software labels and PV totals.
// No raw input/result, catalog versions, item codes, PA, margins, rates, or services days.
import { publicPriceBreakdown, publicCostDetails, annualComponents, publisherBillingRows } from '../chiffrage/commercial-breakdown.js';

const products = {innosolv:'innosolvcity',pce:'ProConcept',abacus:'Abacus'};
const finite = value => typeof value === 'number' && Number.isFinite(value);
const short = (value, max = 160) => String(value ?? '').trim().slice(0, max);
const amount = line => ({investment:line.investment_pv ?? 0,annual:line.annual_pv ?? 0});


function projectOffer(quote, catalog, preview = false) {
  const snapshot = quote?.snapshot;
  if (!snapshot || (!preview && snapshot.result?.status === 'incomplete')) return null;
  const s = snapshot.result?.summary;
  if (!s || !finite(s.investment) || !finite(s.annual) ||
    !Array.isArray(snapshot.result.lines))return null;
  for(const line of snapshot.result.lines){
    // For finalized quotes the price engine accepts optional null as zero.
    if(line.investment_pv!=null&&!finite(line.investment_pv))return null;
    if(line.annual_pv!=null&&!finite(line.annual_pv))return null;
  }
  const breakdown=publicPriceBreakdown(snapshot.result.lines);
  const investment=breakdown.reduce((sum,x)=>sum+x.investment,0);
  const annual=breakdown.reduce((sum,x)=>sum+x.annual,0);
  if(Math.abs(investment-s.investment)>.01||Math.abs(annual-s.annual)>.01)return null;
  const sourceProducts=Array.isArray(snapshot.input?.products)?snapshot.input.products:[];
  const rollup=(filter,key)=>snapshot.result.lines.filter(filter).reduce((sum,line)=>sum+amount(line)[key],0);
  // Legacy v1 three-bucket totals retained solely for compatibility and reconciliation.
  const host=line=>line.category==='hosting';
  const partner=line=>line.family==='partenaires'&&!host(line);
  const solution=line=>!host(line)&&!partner(line);
  const buckets=Object.fromEntries([['solutions',solution],['partners',partner],['hosting',host]].map(
    ([key,filter])=>[key,{investment:rollup(filter,'investment'),annual:rollup(filter,'annual')}]));
  const hostingLabels=(snapshot.input?.primeLines??[]).filter(line=>line.category==='hosting').map(line=>String(line.label??''));
  const hostingProvider=breakdown.some(x=>x.key==='hosting') && (
    (snapshot.input?.primeLines??[]).some(line=>line.category==='hosting'&&line.item_code==='hosting-reference') ||
    /\bAZ(?: Informatique)?\b/i.test([...hostingLabels,String(snapshot.input?.context?.hosting??'')].join(' '))) ? 'az' : null;
  const chosen=snapshot.input?.lcm?.selection;
  const lcm=chosen==='gold'?'Gold':chosen==='platinium'?'Platinum':null;
  // Publish only the two saved annual selling prices, never reference metadata.
  const gold=s.lcm?.gold?.effective_value, platinum=s.lcm?.platinium?.effective_value;
  const selectedAnnual=rollup(line=>line.family==='lcm','annual');
  const lcmPrices=['gold','platinium'].includes(chosen) && finite(gold) && finite(platinum) && gold>=0 && platinum>=0 &&
    Math.abs(selectedAnnual-(chosen==='gold'?gold:platinum))<.01 ? {gold,platinum} : null;
  const optional=offerOptionReview(snapshot.input,catalog);
  if(optional.issues.length && !preview)return null;
  return {
    ...(safeClientComment(snapshot.input?.client_comment)?{client_comment:safeClientComment(snapshot.input.client_comment)}:{}),
    ...(optional.options.length?{optional_options:optional.options}:{}),
    ...(lcmPrices ? {lcm_prices:lcmPrices} : {}),
    ...(snapshot.input?.prime_contact_id?{prime_contact_id:short(snapshot.input.prime_contact_id,40)}:{}),
    ...(snapshot.input?.client_contact&&Object.values(safeContact(snapshot.input.client_contact)).some(Boolean)?{client_contact:safeContact(snapshot.input.client_contact)}:{}),
    ...(validOfferDate(snapshot.input?.offer_date)?{offer_date:snapshot.input.offer_date}:{}),
    ...(preview && (snapshot.result?.status === 'incomplete' || optional.issues.length) ? {provisional:true}:{}),
    version:2,quote_title:short(quote.title),commune:short(quote.commune_name),
    bfs_id:Number(quote.bfs_id),canton:short(quote.canton,2).toUpperCase(),
    population:Number(quote.population),revision:Number(snapshot.revision),
    issued_at:new Date().toISOString(),
    products:[...new Set(sourceProducts.filter(x=>Object.hasOwn(products,x)).map(x=>products[x]))],
    // Modules are customer-safe labels, never raw catalog objects.
    scope:customerModuleScope(snapshot.input,catalog),
    lcm,...(snapshot.input?.hosting?.synergy===true?{hosting_synergy:true}:{}),hosting:breakdown.some(x=>x.key==='hosting'),hosting_provider:hostingProvider,
    amounts:{investment:s.investment,...(s.investment_discount>0?{investment_gross:s.investment_gross??s.investment,investment_discount:s.investment_discount}:{}),annual:s.annual,tco5y:s.investment+4*s.annual},
    breakdown,buckets,
    cost_details_version:2,cost_details:publicCostDetails(snapshot.result.lines,snapshot.input),
    ...(publisherBillingRows(snapshot.result.lines).length ? {publisher_billing:publisherBillingRows(snapshot.result.lines)} : {}),
    annual_breakdown:annualComponents(breakdown)
  };
}
export function publicLinkMetadata(row) {
  return {id:row.id,revision:row.revision,created_at:row.created_at,
    public_slug:row.public_slug ?? null,public_version:row.public_version ?? null,
    expires_at:row.expires_at,revoked_at:row.revoked_at,
    open_count:Number(row.open_count ?? 0),last_opened_at:row.last_opened_at ?? null};
}

export function publicOfferFromSaved(quote,catalog) { return projectOffer(quote,catalog); }

// The preview reads the current form without saving, publishing, or exposing internal costs.
export function offerFromDraft(input,result,catalog,{title='',revision=0,primeContact=null}={}) {
  const offer=projectOffer({title,commune_name:input.name,bfs_id:input.bfs_id,canton:input.canton,
    population:input.dimensions?.population,snapshot:{input,result,revision}},catalog,true);
  if(offer && primeContact)offer.prime_contact=safeContact(primeContact);
  return offer;
}
