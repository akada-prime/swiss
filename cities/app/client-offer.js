import {renderOfferDocument,formatOfferNumber,formatOfferMoney} from './offer/document.js?v=20261215-workspace-r1';
import { frenchTypography } from './core/french-typography.js?v=20261028-offer-polish-r1';
import { bindOfferScope } from './offer/interactions.js';
// Standalone, read-only presentation. No editor session, catalog, internal app or margins.

const root = document.getElementById('offerClientRoot');
bindOfferScope(root);
root.addEventListener('error',event=>{
  if(event.target.matches?.('[data-communal-coat]')){
    const fallback=document.createElement('span');fallback.className='chiffrage-coat-fallback';
    fallback.textContent=label('Blason indisponible','Wappen nicht verfügbar');event.target.replaceWith(fallback);
  }
},true);
const endpoint = 'https://ozdvmllgxduzquiujcbg.supabase.co/functions/v1/chiffrage?action=clientOffer';
const enc = value => String(value ?? '').replace(/[&<>"']/g, ch => ({
  '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' })[ch]);
const fmt=value=>formatOfferNumber(value,fr?'fr':'de');
const money = value => formatOfferMoney(value,fr?'fr':'de');
const fr = !/^de(?:-|$)/i.test(navigator.language);
if (!fr) document.documentElement.lang = 'de';
const label = (f,d) => fr ? frenchTypography(f) : d;
const asset = path => `public/${path}`;

let currentOffer;
const errorView = (temporary=false) => { root.innerHTML = `<div class="client-offer-message">
  <img src="public/prime-logo-negative.svg" alt="Prime Technologies" width="150" height="80">
  <h1>${temporary?label('Chargement momentanément indisponible.','Vorübergehend nicht verfügbar.'):label('Cette proposition n’est pas accessible.','Dieses Angebot ist nicht verfügbar.')}</h1>
  <p>${temporary?label('Réessayez dans un instant.','Bitte versuchen Sie es gleich erneut.'):label('Le lien est incorrect ou désactivé. Contactez Prime Technologies.','Der Link ist ungültig oder deaktiviert. Bitte wenden Sie sich an Prime Technologies.')}</p>
  ${temporary?`<button class="client-pdf-button" data-retry>${label('Réessayer','Erneut versuchen')}</button>`:''}</div>`; };
const pdfButton=()=>`<button class="client-pdf-button" data-client-pdf="dark">${label('Télécharger le PDF ↓ (pour voir)','PDF herunterladen ↓ (ansehen)')}</button><button class="client-pdf-button client-pdf-print" data-client-pdf="light">${label('Télécharger le PDF ↑ (pour imprimer)','PDF herunterladen ↑ (drucken)')}</button>`;
root.addEventListener('click',async event=>{
  if(event.target.closest('[data-retry]')){void load();return;}
  const button=event.target.closest('[data-client-pdf]');if(!button)return;
  const buttons=[...root.querySelectorAll('[data-client-pdf]')];buttons.forEach(b=>b.disabled=true);
  const status=root.querySelector('[data-pdf-status]');status.textContent=label('Préparation du PDF…','PDF wird erstellt…');
  try {
    const {downloadOfferPdf}=await import('./offer/pdf.js?v=20261119-annual-left-r2');
    await downloadOfferPdf(root.querySelector('.client-offer'),currentOffer,{theme:button.dataset.clientPdf,label,onProgress:(page,total)=>status.textContent=label(`Préparation du PDF · page ${page}/${total}…`,`PDF wird erstellt · Seite ${page}/${total}…`)});
    status.textContent=label('PDF prêt.','PDF bereit.');
  }catch(error){console.error('Client PDF failed',error);status.textContent=label('Téléchargement impossible. Réessayez.','Download fehlgeschlagen. Bitte erneut versuchen.');}
  finally{buttons.forEach(b=>b.disabled=false);}
});

function commercialSignature() {
  return `<div class="prime-offer-signature">
    <p class="prime-offer-signature-kicker">${enc(label('Le bon sens paysan de Prime.','Primes gesunder Bauernverstand.'))}</p>
    <details class="prime-offer-signature-disclosure">
      <summary><span class="prime-offer-signature-question">${enc(label("Et si le plus important dans votre prochain ERP n'était pas",'Was, wenn bei Ihrem nächsten ERP nicht'))} <span>${enc(label('le logiciel ?','die Software das Wichtigste wäre?'))}</span></span></summary>
      <div class="prime-offer-signature-content">
        <p>${enc(label('Un projet maîtrisé, des spécialistes dédiés aux métiers communaux, des coûts transparents et une responsabilité assumée. Voilà ce que nous mettons derrière nos solutions :','Ein sorgfältig geführtes Projekt, Fachleute für kommunale Aufgaben, transparente Kosten und klar übernommene Verantwortung. Dafür stehen unsere Lösungen:'))} <strong class="prime-offer-signature-vision">${enc(label('une vision, pas un catalogue de licences.','eine Vision, kein Lizenzkatalog.'))}</strong></p>
        <p>${enc(label("Car le plus important dans un devis, c'est parfois ce qui ne sera pas facturé plus tard.",'Denn das Wichtigste an einer Offerte ist manchmal das, was später nicht zusätzlich verrechnet wird.'))} <strong class="prime-offer-signature-conclusion">${enc(label('Un forfait, ça se juge à la dernière facture.','Eine Pauschale bewährt sich erst mit der letzten Rechnung.'))}</strong></p>
      </div>
    </details>
  </div>`;
}
function renderOffer(o,map) {
  currentOffer=o;
  root.innerHTML=`<div class="client-offer-toolbar">${pdfButton()}<span data-pdf-status role="status"></span></div>`+
    renderOfferDocument(o,{map,asset,label,money,formatNumber:fmt,marketing:commercialSignature(),footer:pdfButton()});
}

async function load() {
  const token = location.hash.slice(1);
  if (!/^[A-Za-z0-9_-]{43}$/.test(token) && !/^[a-z0-9]+(?:-[a-z0-9]+)*\/v\d+\.\d+r[1-9]\d*$/.test(token)) return errorView();
  try {
    const response = await fetch(endpoint, { headers: { Authorization: `Bearer ${token}` },
      cache: 'no-store', referrerPolicy:'no-referrer' });
    if (!response.ok) return errorView(response.status!==404);
    const offer = await response.json();
    if (![1,2].includes(offer.version) || !offer.amounts || !offer.buckets) throw Error('invalid');
    let map=null;
    try {
      const m=await fetch('public/data/swiss-map-v1.json', { cache:'force-cache' });
      if(m.ok) map=await m.json();
    } catch { /* Map can be omitted without leaking or blocking an offer. */ }
    renderOffer(offer,map);
  } catch { errorView(true); }
}
void load();
