import {comparePublicOffers,latestPublication,safePublicationSlug} from '../../../app/offer/publication-data.js';
import {classifiedPublicCosts} from './public-cost-details.mjs';
import {catalogParameters} from './catalog-parameters.mjs';
import {archiveReasons} from '../../../app/chiffrage/archive.js';
import {cleanInnosolvCatalog} from '../../../app/chiffrage/module-labels.js';
import {safeContact,validateContact,validateDossier} from '../../../app/chiffrage/dossier-data.js';
import { validateModuleGroups,validatePrimeLayout } from '../../../app/chiffrage/module-groups.js';
import {exportClientPdf,pdfFilename} from './client-pdf.mjs';
import {validateOfferOptions,offerOptionReview} from '../../../app/chiffrage/offer-options.js';
import { moduleParents, validateModuleCatalog } from '../../../app/chiffrage/module-catalog.js';
import { createHmac, createHash, randomUUID, randomBytes, timingSafeEqual } from 'node:crypto';
import { Buffer } from 'node:buffer';
import { calculateQuote } from '../../../app/chiffrage/calculate.js';
import { calculationError } from '../../../app/chiffrage/errors.js';
import { exportQuoteXlsx } from './chiffrage-xlsx.mjs';
import { publicOfferFromSaved, publicLinkMetadata } from './client-projection.mjs';

const json = (data, status = 200, headers = {}) => new Response(JSON.stringify(data), {
  status, headers: { 'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff', ...headers }
});
const fail = (message, status) => json({ error: message }, status);
const env = name => Deno.env.get(name);
const secret = () => env('SUPABASE_SERVICE_ROLE_KEY');
const configured = () => ['SUPABASE_URL', 'SUPABASE_SERVICE_ROLE_KEY'].every(env);
const sessionDurationMs = 12 * 60 * 60 * 1000;
const uuidPattern = /^[0-9a-f-]{36}$/i;

export function signSession(now = Date.now()) {
  const payload = Buffer.from(JSON.stringify({ exp: now + sessionDurationMs,
    nonce: randomUUID() })).toString('base64url');
  const signature = createHmac('sha256', secret())
    .update(payload).digest('base64url');
  return `${payload}.${signature}`;
}

export function verifySession(value, now = Date.now()) {
  if (!value || !secret()) return false;
  const [payload, signature, extra] = value.split('.');
  if (!payload || !signature || extra) return false;
  const expected = createHmac('sha256', secret())
    .update(payload).digest();
  let supplied;
  try { supplied = Buffer.from(signature, 'base64url'); }
  catch { return false; }
  if (supplied.length !== expected.length || !timingSafeEqual(supplied, expected)) return false;
  try { return JSON.parse(Buffer.from(payload, 'base64url').toString()).exp > now; }
  catch { return false; }
}

const sessionToken = request => request.headers.get('authorization')
  ?.match(/^Bearer ([A-Za-z0-9_./-]+)$/)?.[1] ?? '';

function sameOrigin(request) {
  const origin = request.headers.get('origin');
  if (!origin) return false;
  const expected = env('CHIFFRAGE_ALLOWED_ORIGIN') ??
    'https://akada-prime.github.io';
  return origin === expected;
}

async function body(request) {
  if (!request.headers.get('content-type')?.startsWith('application/json'))
    throw new Error('JSON required');
  if (Number(request.headers.get('content-length') ?? 0) > 500_000)
    throw new Error('Payload too large');
  const text = await request.text();
  if (text.length > 500_000) throw new Error('Payload too large');
  return JSON.parse(text);
}

async function db(path, { method = 'GET', payload, query = {}, single = false,
  returning = false } = {}) {
  const url = new URL(`/rest/v1/${path}`, env('SUPABASE_URL'));
  for (const [key, value] of Object.entries(query)) url.searchParams.set(key, value);
  const response = await fetch(url, { method, headers: {
    apikey: env('SUPABASE_SERVICE_ROLE_KEY'),
    Authorization: `Bearer ${env('SUPABASE_SERVICE_ROLE_KEY')}`,
    'Content-Type': 'application/json',
    ...(single ? { Accept: 'application/vnd.pgrst.object+json' } : {}),
    ...(returning ? { Prefer: 'return=representation' } : {})
  }, body: payload == null ? undefined : JSON.stringify(payload) });
  if (!response.ok) {
    const detail = await response.text();
    if(detail.includes('Historical quote locked')){const error=new Error('Historical quote locked');error.status=423;error.code='historicalLocked';throw error;}
    if(detail.includes('Quote archived')){const error=new Error('Quote archived');error.status=423;error.code='quoteArchived';throw error;}
    if(detail.includes('Quote finalized')){const error=new Error('Quote finalized');error.status=423;error.code='quoteFinalized';throw error;}
    if (response.status === 409 || detail.includes('Revision conflict')) {
      const error = new Error('Revision conflict'); error.status = 409; throw error;
    }
    throw new Error(`Storage operation failed (${response.status})`);
  }
  if (response.status === 204) return null;
  return response.json();
}

function ipHash(request) {
  // Hash the gateway's client IP before persistence. No plaintext IP or access
  // code is stored in the catalog or quote tables.
  const ip = request.headers.get('x-nf-client-connection-ip') ??
    request.headers.get('x-forwarded-for')?.split(',')[0] ?? 'unknown';
  return createHash('sha256').update(`${secret()}:${ip}`).digest('hex');
}

async function loadCatalog(versions) {
  if (!versions || typeof versions !== 'object' || Array.isArray(versions))
    throw new Error('Catalog versions required');
  const ids = Object.values(versions);
  if (!ids.length || ids.length !== new Set(ids).size ||
    ids.some(id => !/^[0-9a-f-]{36}$/i.test(id)))
    throw new Error('Invalid catalog versions');
  const filter = `in.(${ids.join(',')})`;
  const [items, parameterRows, versionsRows] = await Promise.all([
    db('chiffrage_catalog_items', { query: {
      select: 'catalog_version_id,product,item_code,content', catalog_version_id: filter } }),
    db('chiffrage_parameters', { query: { select: 'catalog_version_id,content',
      catalog_version_id: filter } }),
    db('chiffrage_catalog_versions', { query: { select: 'id,vendor,version,effective_from,active',
      id: filter } })
  ]);
  if (versionsRows.length !== ids.length || !parameterRows.length)
    throw new Error('Incomplete private catalog');
  for (const version of versionsRows) {
    if (versions[version.vendor] !== version.id) throw new Error('Catalog vendor mismatch');
  }
  const parameters=catalogParameters(parameterRows,versionsRows);
  if (parameters.lcm?.some(entry => entry.status === 'draft_unapproved'))
    throw new Error('Unapproved LCM reference');
  const sharedLayout=await sharedPrimeLayout();
  if(sharedLayout)parameters.prime_layout=sharedLayout.content.prime_layout;
  if(versionsRows.some(row=>row.vendor==='commercial'&&!row.active)){
    const [active]=await db('chiffrage_catalog_versions',{query:{select:'id',vendor:'eq.commercial',active:'eq.true'}});
    if(active){const [shared]=await db('chiffrage_parameters',{query:{select:'content',catalog_version_id:`eq.${active.id}`}});parameters.prime_options=shared?.content.prime_options??parameters.prime_options;}
  }
  return cleanInnosolvCatalog({ items: items.map(row => row.content), parameters,
    versions: versionsRows });
}

async function savedQuote(id, revision) {
  if (!/^[0-9a-f-]{36}$/i.test(id)) throw new Error('Invalid quote id');
  const [quote] = await db('chiffrages', { query: { select: '*', id: `eq.${id}` } });
  if (!quote) return null;
  const rows = await db('chiffrage_revisions', { query: { select: '*',
    chiffrage_id: `eq.${id}`, revision: `eq.${revision ?? quote.current_revision}` } });
  const evidence=quote.source_kind==='historical'?await db('chiffrage_historical_evidence',{query:{select:'id,kind,observed_at,content',chiffrage_id:`eq.${id}`,order:'observed_at.desc,id.desc'}}):null;
  return { ...quote, snapshot: rows[0] ?? null, ...(evidence?{historical_evidence:evidence}:{}) };
}

async function writeQuote(payload) {
  const input = payload.input;
  if(input?.historical||payload.source_kind==='historical')throw Object.assign(new Error('Historical quote locked'),{status:423,code:'historicalLocked'});
  if(payload.id){const existing=await savedQuote(payload.id);if(existing?.source_kind==='historical')throw Object.assign(new Error('Historical quote locked'),{status:423,code:'historicalLocked'});}
  if (!input || !Number.isInteger(input.bfs_id) || !input.name || !input.canton ||
    !Number.isInteger(input.dimensions?.population)) throw new Error('Invalid commune input');
  const products = input.products ?? [];
  if (!Array.isArray(products) || products.some(product =>
    !['innosolv', 'abacus', 'pce'].includes(product)) ||
    new Set(products).size !== products.length)
    throw new Error('Invalid product selection');
  if(input.client_options!==undefined)input.client_options=validateOfferOptions(input.client_options);
  if(input.module_groups!==undefined)input.module_groups=validateModuleGroups(input.module_groups);
  validateDossier(input);
  if(input.prime_contact_id){const [person]=await db('chiffrage_team_contacts',{query:{select:'id',id:`eq.${input.prime_contact_id}`}});if(!person)throw Error('Invalid Prime contact');}
  const catalog = await loadCatalog(payload.catalog_versions);
  if(input.module_contents == null && catalog.parameters.module_contents?.length)
    input.module_contents = catalog.parameters.module_contents;
  let result;
  try { result = calculateQuote(input, catalog); }
  catch (error) {
    const issue = calculationError(error);
    if (!payload.allow_incomplete || !issue || ['investmentDiscountInvalid','investmentTargetInvalid'].includes(issue.code))throw error;
    result = { status: 'incomplete', issues: [issue] };
  }
  if(result.summary?.missing_service_days?.length)throw new Error('Service days required');
  if(result.issues?.some(issue=>issue.code==='portalUsersRequired'))throw new Error('Portal users required');
  if (result.status === 'incomplete' && !payload.allow_incomplete) {
    const code=result.issues?.[0]?.code;
    throw new Error(code === 'hostingPricesRequired' ? 'Hosting prices required' :
      code === 'technicalPriceRequired' ? 'SQL core price unconfirmed: enter an investment PV' :
        'Service days required');
  }
  if(input.client_options?.length)result.offer_options_ready=offerOptionReview(input,catalog).issues.length===0;
  const id = payload.id ?? randomUUID();
  const saved = await db('rpc/chiffrage_write_v2', { method: 'POST', payload: {
    p_id: id, p_expected_revision: payload.expected_revision ?? null,
    p_bfs_id: input.bfs_id, p_commune_name: input.name, p_canton: input.canton,
    p_population: input.dimensions.population, p_title: payload.title,
    p_manual_save: payload.manual_save===true, p_catalog_versions: payload.catalog_versions,
    p_input: input, p_result: result
  } });
  return { ...saved, result };
}


// This endpoint uses a 256-bit bearer capability, NOT an editor session.
// The database stores its SHA-256 hash and a preapproved, frozen allowlist only.
const namedSlug = value=>/^[a-z0-9]+(?:-[a-z0-9]+)*\/v\d+\.\d+r[1-9]\d*$/.test(value);
async function readPublicOffer(request,count=true) {
  const token=sessionToken(request);
  if(namedSlug(token)) {
    if(count)return await db('rpc/record_chiffrage_named_open',{method:'POST',payload:{p_slug:token}});
    const [row]=await db('chiffrage_client_links',{query:{select:'payload,public_version,expires_at',public_slug:`eq.${token}`,revoked_at:'is.null'}});
    if(!row || row.expires_at && new Date(row.expires_at).getTime()<=Date.now())return null;
    return {...row.payload,public_version:row.public_version};
  }
  if(!/^[A-Za-z0-9_-]{43}$/.test(token))return null;
  const hash=createHash('sha256').update(token).digest('hex');
  if(count)return await db('rpc/record_chiffrage_client_open',{method:'POST',payload:{p_token_hash:hash}});
  const [row]=await db('chiffrage_client_links',{query:{select:'payload,expires_at',token_hash:`eq.${hash}`,revoked_at:'is.null'}});
  return row && (!row.expires_at || new Date(row.expires_at).getTime()>Date.now())?row.payload:null;
}
async function withPublicContacts(payload){
  if(!payload)return null;
  const {prime_contact_id,...offer}=payload;
  if(typeof prime_contact_id==='string'&&/^[a-z][a-z0-9-]{0,39}$/.test(prime_contact_id)){
    const [person]=await db('chiffrage_team_contacts',{query:{select:'name,position,email,phone',id:`eq.${prime_contact_id}`}});
    if(person)offer.prime_contact=safeContact(person);
  }
  return offer;
}
async function saveTeamContact(payload){
  if(!/^[a-z][a-z0-9-]{0,39}$/.test(payload?.id??'')||typeof payload.expected_updated_at!=='string'||!Number.isFinite(Date.parse(payload.expected_updated_at)))return fail('Invalid contact reference',400);
  const contact=validateContact(payload);if(!contact.name)return fail('Contact name required',400);
  const rows=await db('chiffrage_team_contacts',{method:'PATCH',returning:true,query:{select:'id,name,position,email,phone,updated_at',id:`eq.${payload.id}`,updated_at:`eq.${payload.expected_updated_at}`},payload:{...contact,updated_at:new Date().toISOString()}});
  return rows.length?json(rows[0]):fail('Revision conflict',409);
}
async function publicCostsForLink(request,offer){
  return classifiedPublicCosts(offer,async()=>{
    const token=sessionToken(request),selector=namedSlug(token)?{public_slug:`eq.${token}`}:{token_hash:`eq.${createHash('sha256').update(token).digest('hex')}`};
    const [link]=await db('chiffrage_client_links',{query:{select:'chiffrage_id,revision',...selector,revoked_at:'is.null'}});
    if(!link||Number(link.revision)!==Number(offer.revision))return null;
    const [saved]=await db('chiffrage_revisions',{query:{select:'input,result',chiffrage_id:`eq.${link.chiffrage_id}`,revision:`eq.${link.revision}`}});
    return saved;
  });
}
async function clientOffer(request) {
  const payload=await withPublicContacts(await publicCostsForLink(request,await readPublicOffer(request)));
  return payload?json({...payload,publication_status:await publicPublicationStatus(request)},200,{'Referrer-Policy':'no-referrer','Content-Security-Policy':"default-src 'none'"}):fail('Offer link unavailable',404);
}
async function clientOfferPdf(request) {
  const offer=await withPublicContacts(await publicCostsForLink(request,await readPublicOffer(request,false)));
  if(!offer)return fail('Offer link unavailable',404);
  const bytes=await exportClientPdf(offer);
  return new Response(bytes,{headers:{'Content-Type':'application/pdf','Content-Disposition':`attachment; filename="${pdfFilename(offer)}"`,'Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff'}});
}

async function publishClientOffer(payload) {
  if (!uuidPattern.test(payload?.id ?? '')) return fail('Invalid quote id', 400);
  const quote = await savedQuote(payload.id);
  if (!quote?.snapshot) return fail('Quote not found', 404);
  if(quote.source_kind==='historical')return json({error:'Historical quote locked',code:'historicalLocked'},423);
  if(payload.expected_revision!==undefined&&payload.expected_revision!==quote.snapshot.revision)return json({error:'Revision conflict',code:'publicationConflict'},409);
  // Resolve labels against the versions pinned to this saved revision.
  // The private catalog never leaves this function: only the allowlisted
  // display names are included in the customer snapshot.
  const catalog = await loadCatalog(quote.snapshot.catalog_versions);
  const projection = publicOfferFromSaved(quote, catalog);
  if (!projection) return fail('Offer must be final and priced', 422);
  const token = randomBytes(32).toString('base64url');
  const tokenHash = createHash('sha256').update(token).digest('hex');
  const base=[quote.commune_name,quote.canton].join('-').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/œ/g,'oe').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
  const row=await db('rpc/publish_chiffrage_named_link',{method:'POST',payload:{p_id:quote.id,p_revision:quote.snapshot.revision,p_base_slug:base,p_payload:projection,p_token_hash:tokenHash}});
  if(row.revoked_at)return json({error:'Publication inactive',code:'publicationInactive'},409);
  return json(publicLinkMetadata(row),200);
}

async function sharedClientLinks(id) {
  if (!uuidPattern.test(id ?? '')) return fail('Invalid quote id', 400);
  const rows = await db('chiffrage_client_links', { query: {
    select: 'id,revision,created_at,expires_at,revoked_at,open_count,last_opened_at,public_slug,public_version',
    chiffrage_id: `eq.${id}`, public_slug:'not.is.null', order: 'revision.desc,created_at.desc', limit: '100' } });
  return json(rows.map(publicLinkMetadata));
}

// Only publication metadata crosses the public capability boundary. Drafts stay private.
async function publicPublicationStatus(request){
  try{
    const token=sessionToken(request);
    if(!namedSlug(token)&&! /^[A-Za-z0-9_-]{43}$/.test(token))return {state:'unavailable'};
    const selector=namedSlug(token)?{public_slug:`eq.${token}`}:{token_hash:`eq.${createHash('sha256').update(token).digest('hex')}`};
    const [link]=await db('chiffrage_client_links',{query:{select:'chiffrage_id,revision,expires_at',...selector,revoked_at:'is.null'}});
    if(!link||link.expires_at&&Date.parse(link.expires_at)<=Date.now())return {state:'unavailable'};
    const rows=await db('chiffrage_client_links',{query:{select:'revision,public_slug,public_version,created_at,expires_at,revoked_at',chiffrage_id:`eq.${link.chiffrage_id}`,revision:`gt.${link.revision}`,revoked_at:'is.null',public_slug:'not.is.null',order:'revision.desc',limit:'100'}});
    const newer=latestPublication(rows.filter(row=>row.revision>link.revision&&safePublicationSlug(row.public_slug)));
    return newer?{state:'older',newer:{public_slug:newer.public_slug,public_version:newer.public_version,revision:newer.revision}}:{state:'current'};
  }catch{return {state:'unavailable'};}
}
async function publicationState(id){
  if(!uuidPattern.test(id??''))return fail('Invalid quote id',400);
  const quote=await savedQuote(id);if(!quote?.snapshot)return fail('Quote not found',404);
  const catalog=await loadCatalog(quote.snapshot.catalog_versions);
  const current=publicOfferFromSaved(quote,catalog);
  const rows=await db('chiffrage_client_links',{query:{select:'id,revision,created_at,expires_at,revoked_at,open_count,last_opened_at,public_slug,public_version,payload',chiffrage_id:`eq.${id}`,public_slug:'not.is.null',order:'revision.desc,created_at.desc',limit:'100'}});
  // Historic payloads are reclassified with their own saved costs, never repriced.
  const saved=new Map();
  for(const row of rows)row.payload=await classifiedPublicCosts(row.payload,async()=>{if(!saved.has(row.revision))saved.set(row.revision,savedQuote(id,row.revision).then(q=>q?.snapshot));return saved.get(row.revision);});
  const reference=latestPublication(rows);
  return json({saved_revision:quote.snapshot.revision,saved_offer:current,links:rows.map(row=>({...publicLinkMetadata(row),comparison:comparePublicOffers(current,row.payload)})),reference:reference?{link_id:reference.id,offer:reference.payload}:null});
}

async function setClientLinkActive(payload) {
  if(!uuidPattern.test(payload?.id ?? '') || !uuidPattern.test(payload?.link_id ?? '') || typeof payload.active!=='boolean')return fail('Invalid link state',400);
  const rows=await db('chiffrage_client_links',{method:'PATCH',returning:true,query:{select:'id,revision,created_at,expires_at,revoked_at,open_count,last_opened_at,public_slug,public_version',id:`eq.${payload.link_id}`,chiffrage_id:`eq.${payload.id}`,public_slug:'not.is.null'},payload:{revoked_at:payload.active?null:new Date().toISOString()}});
  return rows.length?json(publicLinkMetadata(rows[0])):fail('Offer link unavailable',404);
}
async function deleteClientLink(payload) {
  if(!uuidPattern.test(payload?.id ?? '') || !uuidPattern.test(payload?.link_id ?? ''))return fail('Invalid link reference',400);
  const rows=await db('chiffrage_client_links',{method:'DELETE',returning:true,query:{select:'id',id:`eq.${payload.link_id}`,chiffrage_id:`eq.${payload.id}`,public_slug:'not.is.null'}});
  return rows.length?json({deleted:true}):fail('Offer link unavailable',404);
}
async function revokeClientLink(payload) {
  if (!uuidPattern.test(payload?.id ?? '') || !uuidPattern.test(payload?.link_id ?? ''))
    return fail('Invalid link reference', 400);
  const rows = await db('chiffrage_client_links', { method: 'PATCH', returning: true,
    query: { select: 'id,revision,created_at,expires_at,revoked_at,open_count,last_opened_at,public_slug,public_version',
      id: `eq.${payload.link_id}`, chiffrage_id: `eq.${payload.id}` },
    payload: { revoked_at: new Date().toISOString() } });
  return rows.length ? json(publicLinkMetadata(rows[0])) : fail('Offer link unavailable', 404);
}

async function managedCatalog() {
  const versions=await db('chiffrage_catalog_versions',{query:{select:'id,vendor,version,effective_from,active',active:'eq.true'}});
  const chosen=Object.fromEntries(versions.map(row=>[row.vendor,row.id]));
  if(!chosen.commercial)throw new Error('Commercial catalog required');
  const catalog=await loadCatalog(chosen);
  return {version:chosen.commercial,active:chosen,catalog,parents:moduleParents(catalog),
    module_contents:catalog.parameters.module_contents ?? [],prime_options:catalog.parameters.prime_options ?? []};
}
async function saveManagedCatalog(payload) {
  if(!uuidPattern.test(payload?.expected_version ?? ''))return fail('Invalid catalog version',400);
  const current=await managedCatalog();
  if(current.version!==payload.expected_version)return fail('Revision conflict',409);
  const validated=validateModuleCatalog(payload,current.catalog);
  await db('rpc/chiffrage_update_modules',{method:'POST',payload:{
    p_expected_version:current.version,p_module_contents:validated.module_contents,p_prime_options:validated.prime_options
  }});
  return json(await managedCatalog());
}

// Layout metadata has a shared revision independent of commercial price versions.
// Reading the latest stamped layout also preserves a concurrent catalog publication.
async function sharedPrimeLayout(){
 const [row]=await db('chiffrage_parameters',{query:{select:'catalog_version_id,content','content->prime_layout->>revision':'not.is.null',order:'content->prime_layout->>updated_at.desc.nullslast',limit:'1'}});
 return row?.content?.prime_layout?row:null;
}
async function savePrimeLayout(payload){
 const current=await managedCatalog(),shared=await sharedPrimeLayout(),prior=shared?.content.prime_layout.revision??'';
 if(payload.expected_version!==current.version||payload.expected_revision!==prior)return fail('Revision conflict',409);
 const layout={...validatePrimeLayout(payload.layout),revision:randomUUID(),updated_at:new Date().toISOString()};
 const target=shared??{catalog_version_id:current.version,content:current.catalog.parameters};
 const rows=await db('chiffrage_parameters',{method:'PATCH',returning:true,query:{catalog_version_id:`eq.${target.catalog_version_id}`,'content->prime_layout->>revision':prior?`eq.${prior}`:'is.null'},payload:{content:{...target.content,prime_layout:layout}}});
 if(rows.length!==1)return fail('Revision conflict',409);
 return json(await managedCatalog());
}

export default async function handler(request) {
  if (!configured()) return fail('Chiffrage server is not configured', 503);
  const url = new URL(request.url);
  const action = url.searchParams.get('action') || 'status';
  if (request.method === 'POST' && !sameOrigin(request)) return fail('Forbidden origin', 403);
  try {
    if(action==='clientPublicationStatus'&&request.method==='GET')return json(await publicPublicationStatus(request));
    if (action === 'clientOffer' && request.method === 'GET') return await clientOffer(request);
    if(action==='clientOfferPdf' && request.method==='GET')return await clientOfferPdf(request);
    if (action === 'login' && request.method === 'POST') {
      const { code } = await body(request);
      const allowed = await db('rpc/chiffrage_record_login_with_key', {
        method: 'POST', payload: { p_ip_hash: ipHash(request), p_key: code } });
      if (!allowed) return fail('Access denied', 401);
      return json({ authenticated: true, session: signSession() });
    }
    if (!verifySession(sessionToken(request))) return fail('Authentication required', 401);
    if (action === 'logout' && request.method === 'POST')
      return json({ authenticated: false });
    if (action === 'status' && request.method === 'GET')
      return json({ authenticated: true });
    if (action === 'catalog' && request.method === 'GET') {
      const versions = await db('chiffrage_catalog_versions', { query: {
        select: 'id,vendor,version,effective_from,active', order: 'effective_from.desc' } });
      const chosen = Object.fromEntries(versions.filter(row => row.active)
        .map(row => [row.vendor, row.id]));
      const requested = url.searchParams.get('versions');
      const selected = requested ? JSON.parse(requested) : chosen;
      return json({ versions, active: chosen,
        catalog: Object.keys(selected).length ? await loadCatalog(selected) : null });
    }
    if(action==='savePrimeLayout'&&request.method==='POST')return await savePrimeLayout(await body(request));
    if(action==='teamContacts'&&request.method==='GET')return json(await db('chiffrage_team_contacts',{query:{select:'id,name,position,email,phone,updated_at',order:'id'}}));
    if(action==='createTeamContact'&&request.method==='POST'){const contact=validateContact(await body(request));if(!contact.name)return fail('Contact name required',400);const [person]=await db('chiffrage_team_contacts',{method:'POST',returning:true,payload:{id:`p-${randomUUID()}`,...contact}});return json(person,201);}
    if(action==='saveTeamContact'&&request.method==='POST')return await saveTeamContact(await body(request));
    if (action === 'moduleCatalog' && request.method === 'GET') return json(await managedCatalog());
    if (action === 'saveModuleCatalog' && request.method === 'POST') return await saveManagedCatalog(await body(request));
    if (action === 'list' && request.method === 'GET') {
      const scope=url.searchParams.get('scope')??'active';
      if(!['active','archived','all'].includes(scope))return fail('Invalid list scope',400);
      const rows=[];
      for(let offset=0;;offset+=500){
        const page=await db('chiffrages',{query:{select:'*',order:'workflow_stage,workflow_order,created_at,id',limit:'500',offset:String(offset),...(scope==='all'?{}:{archived:scope==='archived'?'eq.true':'eq.false'})}});
        rows.push(...page);if(page.length<500)break;
      }
      return json(rows);
    }
    if(action==='renameQuote' && request.method==='POST'){
      const p=await body(request);
      if(Object.keys(p).some(key=>!['id','title','expected_title','expected_revision'].includes(key))||!uuidPattern.test(p.id??'')||typeof p.title!=='string'||!p.title.trim()||p.title.trim().length>180||typeof p.expected_title!=='string'||!p.expected_title||p.expected_title.length>180||!Number.isInteger(p.expected_revision)||p.expected_revision<1)return fail('Invalid quote title',400);
      const rows=await db('chiffrages',{method:'PATCH',returning:true,query:{select:'id,title,current_revision,updated_at',id:`eq.${p.id}`,current_revision:`eq.${p.expected_revision}`,title:`eq.${p.expected_title}`},payload:{title:p.title.trim(),updated_at:new Date().toISOString()}});
      return rows.length?json(rows[0]):fail('Revision conflict',409);
    }
    if(action==='setArchived' && request.method==='POST'){
      const p=await body(request);
      if(!uuidPattern.test(p.id??'')||typeof p.archived!=='boolean'||!Number.isInteger(p.expected_revision)||p.expected_revision<1)return fail('Invalid archive request',400);
      const reason=p.archived?(p.reason??'paske'):null;
      if(p.archived&&!archiveReasons.includes(reason))return fail('Invalid archive reason',400);
      if(p.expected_archived!==undefined&&typeof p.expected_archived!=='boolean')return fail('Invalid archive expectation',400);
      if(Object.hasOwn(p,'expected_reason')&&p.expected_reason!==null&&!archiveReasons.includes(p.expected_reason))return fail('Invalid archive expectation',400);
      const expected={...(p.expected_archived!==undefined?{archived:`eq.${p.expected_archived}`} : {}),...(Object.hasOwn(p,'expected_reason')?{archive_reason:p.expected_reason===null?'is.null':`eq.${p.expected_reason}`} : {})};
      const rows=await db('chiffrages',{method:'PATCH',returning:true,query:{select:'id,archived,archive_reason,current_revision',id:`eq.${p.id}`,current_revision:`eq.${p.expected_revision}`,...expected},payload:{archived:p.archived,archive_reason:reason,updated_at:new Date().toISOString()}});
      return rows.length?json(rows[0]):fail('Revision conflict',409);
    }
    if(action==='board' && request.method==='GET'){
      const [[board],quotes]=await Promise.all([db('chiffrage_board',{query:{select:'version,column_titles'}}),db('chiffrages',{query:{select:'*',archived:'eq.false',order:'workflow_stage,workflow_order,created_at',limit:'500'}})]);
      return json({...board,quotes});
    }
    if(action==='moveQuote' && request.method==='POST'){
      const p=await body(request);
      if(!uuidPattern.test(p.id??'')||!Number.isInteger(p.stage)||p.stage<0||p.stage>2||!Number.isSafeInteger(p.expected_version)||p.before_id!=null&&!uuidPattern.test(p.before_id))return fail('Invalid board move',400);
      return json(await db('rpc/chiffrage_board_update',{method:'POST',payload:{p_expected_version:p.expected_version,p_quote_id:p.id,p_stage:p.stage,p_before_id:p.before_id??null}}));
    }
    if(action==='renameColumn' && request.method==='POST'){
      const p=await body(request);
      if(!Number.isInteger(p.column)||p.column<0||p.column>2||typeof p.title!=='string'||!p.title.trim()||p.title.trim().length>60||!Number.isSafeInteger(p.expected_version))return fail('Invalid column title',400);
      return json(await db('rpc/chiffrage_board_update',{method:'POST',payload:{p_expected_version:p.expected_version,p_column:p.column,p_title:p.title.trim()}}));
    }
    if (action === 'quote' && request.method === 'GET') {
      const quote = await savedQuote(url.searchParams.get('id') ?? '',url.searchParams.get('revision'));
      return quote ? json(quote) : fail('Quote not found',404);
    }
    if (action === 'revisions' && request.method === 'GET') {
      const id = url.searchParams.get('id') ?? '';
      if (!/^[0-9a-f-]{36}$/i.test(id)) return fail('Invalid quote id', 400);
      return json(await db('chiffrage_revisions', { query: {
        select: 'revision,created_at,catalog_versions', chiffrage_id: `eq.${id}`,
        order: 'revision.desc' } }));
    }
    if (action === 'save' && request.method === 'POST')
      return json(await writeQuote(await body(request)));
    if (action === 'publishOffer' && request.method === 'POST')
      return publishClientOffer(await body(request));
    if(action==='publicationState'&&request.method==='GET')return await publicationState(url.searchParams.get('id'));
    if (action === 'sharedOffers' && request.method === 'GET')
      return sharedClientLinks(url.searchParams.get('id'));
    if(action==='deleteOffer' && request.method==='POST')return await deleteClientLink(await body(request));
    if(action==='setOfferActive' && request.method==='POST')return await setClientLinkActive(await body(request));
    if (action === 'revokeOffer' && request.method === 'POST')
      return revokeClientLink(await body(request));
    if (action === 'delete' && request.method === 'POST') {
      const { id, expected_revision } = await body(request);
      if (!/^[0-9a-f-]{36}$/i.test(id) || !Number.isInteger(expected_revision) ||
        expected_revision < 1) return fail('Invalid quote reference', 400);
      const removed = await db('chiffrages', { method: 'DELETE', returning: true,
        query: { select: 'id', id: `eq.${id}`,
          current_revision: `eq.${expected_revision}` } });
      return removed.length ? json({ deleted: true }) : fail('Revision conflict', 409);
    }
    if (action === 'export' && request.method === 'GET') {
      const quote = await savedQuote(url.searchParams.get('id') ?? '');
      if (!quote?.snapshot) return fail('Quote not found', 404);
  if(quote.source_kind==='historical')return json({error:'Historical quote locked',code:'historicalLocked'},423);
      if (quote.snapshot.result?.status === 'incomplete')
        return json({ error: 'Incomplete quote', code: 'quoteIncomplete' }, 422);
      const bytes = exportQuoteXlsx(quote, { internal: url.searchParams.get('scope') === 'internal' });
      return new Response(bytes, { headers: {
        'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        'Content-Disposition': `attachment; filename="chiffrage-${quote.bfs_id}.xlsx"`,
        'Cache-Control': 'private, no-store', 'X-Content-Type-Options': 'nosniff'
      } });
    }
    return fail('Unknown operation', 404);
  } catch (error) {
    if(error.code==='historicalLocked')return json({error:'Historical quote locked',code:'historicalLocked'},423);
    if(error.code==='quoteArchived')return json({error:'Quote archived',code:'quoteArchived'},423);
    if(error.code==='quoteFinalized')return json({error:'Quote finalized',code:'quoteFinalized'},423);
    const detail = calculationError(error);
    if (detail) return json({ error: 'Calculation requires attention', ...detail }, 422);
    return fail(error.status === 409 ? 'Revision conflict' : 'Operation failed',
      error.status ?? (error.message.startsWith('Storage operation') ? 503 : 400));
  }
}
