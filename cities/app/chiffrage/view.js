import {comparePublicOffers,activePublication} from '../offer/publication-data.js?v=20261218-publications-r1';
import {openReuseEditor} from './reuse-editor.js?v=20261217-reuse-r1';
import {consolidateTechnique} from './reuse.js?v=20261217-reuse-r1';
import {quoteGuidance,reviewGuidance,keptGuidanceFields} from './guidance-data.js?v=20261217-guidance-r1';
import {guidancePanel} from './guidance.js?v=20261217-guidance-r1';
import {uiIcon,uiBreadcrumb} from '../core/ui.js?v=20261216-ux-r1';
import {isHistorical,historicalDocument} from './historical.js?v=20261216-billing-r1';
import {quoteRoute,quoteUrl,syncQuoteRoute,boardUrl,boardStageFromUrl} from './quote-route.js?v=20261216-ux-r1';
import {applyErpReference,erpSelection} from './erp-reference.js?v=20261215-abacus-reference-r1';
import {archiveReason,archiveLabel,archiveReasonOptions,archiveReasons} from './archive.js?v=20261215-feedback-r1';
import {comparisonDashboard,comparisonLimit,defaultComparisonMetrics} from './comparison-dashboard.js?v=20261217-reuse-r1';
import {renderOfferDocument,formatOfferNumber,formatOfferMoney} from '../offer/document.js?v=20261215-feedback-r1';
import {offerFromDraft} from '../offer/projection.js?v=20261215-feedback-r1';
import {populationForQuote,populationReferenceText} from '../core/population.js?v=20261204-population-r1';
import {cleanInnosolvCatalog} from './module-labels.js?v=20261119-dossier-date-r2';
import {swissDate,validOfferDate} from '../offer/document-data.js?v=20261119-dossier-date-r2';
import {dossierEditor,bindDossier} from './dossier-editor.js?v=20261217-guidance-r1';
import {primeBoard} from './prime-board.js?v=20261216-ux-r1';
import { moduleGroup, groupModuleRows, primeModuleOrder } from './module-groups.js?v=20261118-prime-shared-r3';
import {setSoftwareDisposition} from './software-selection.js?v=20261118-prime-shared-r3';
import {bindKanban,boardHtml,boardRibbon,cardTools,defaultColumns,quoteStage,saveNumber} from './kanban.js?v=20261215-workspace-r1';
import { openWorkspaceDialog } from './workspace-dialog.js?v=20261112-coherence-r1';
import { portalUsers, suggestedPortalUsers } from './subscriptions.js?v=20261112-workspace-review-r1';
import { bindCommunePicker } from './commune-picker.js?v=20261112-coherence-r1';
import {workspaceIdentity,workspaceTabs,bindWorkspaceMenus,focusWorkspacePanel,restoreWorkspaceScroll} from './workspace-ui.js?v=20261215-quote-links-r1';
import {extraOptionId,extraOptionCandidates,offerOptionCandidates,priceOfferOption,offerOptionReview,maxOfferOptions} from './offer-options.js?v=20261119-dossier-date-r2';
import {offerOptionPriceSummary,offerOptionsEditor,optionReadinessMessage} from './offer-options-editor.js?v=20261119-dossier-date-r2';
import { referenceShell, bindReference } from './rules-reference-view.js?v=20261216-ux-r2';
import { gemeindeOrder, classifiedModules, availableModuleSection, proposedOptions, otherOptions } from './module-classification.js?v=20261119-decomptes-options-r1';
import { includedForParent, optionApplies } from './module-catalog.js?v=20261119-dossier-date-r2';
import { bindOfferScope } from '../offer/interactions.js';
import { customerModuleScope } from './module-scope.js?v=20261119-dossier-date-r2';
import { catalogEditor, readCatalogRecord } from './catalog-editor.js?v=20261216-ux-r2';
import { frenchTypography } from '../core/french-typography.js?v=20261028-offer-polish-r1';
import { investmentEquation, offerIdentity, offerMap, offerScope, offerServices, offerBreakdown, offerOptions, offerOptionTitle, offerPublisherBilling, offerContacts } from '../offer/presentation.js?v=20261202-lcm-platinum-r1';
import { t, number } from '../core/i18n.js?v=20261216-ux-r2';
import { subscribePreferences } from '../core/preferences.js?v=20261216-ux-r2';
import { calculateQuote, calculateLcm, calculateOracle, calculateSql, licensedPopulation, suggestedSqlUsers } from './calculate.js?v=20261116-software-target-r4';
import { energyCodes, isEnergyModule, suggestedVolume, suggestedEmployees, updatePopulation, hostingIncluded, setEnergy } from './configuration.js?v=20261217-guidance-r1';
import { referenceProfiles, serviceDays, applyReference, applyHosting, retainRemoved, moduleId, serviceApplies, defaultModule } from './standards.js?v=20261112-coherence-r1';
import { calculationError } from './errors.js?v=20261116-software-target-r4';
import { communeCoat } from './coats.js?v=20261119-dossier-date-r2';
import { completionItems, displayedServiceDays } from './completion.js?v=20261112-workspace-review-r1';
import { comparisonRows, stableValue, productNames, offerThemes, savedQuoteFigures, referenceLabel, implementationSummary, softwareMargins } from './presentation.js?v=20261112-coherence-r1';
import { commercialPriceGroup, offerPriceGroups, publisherBillingRows,publicCostDetails } from './commercial-breakdown.js?v=20261119-annual-left-r2';

import { optionPreview, previewModule, moduleRollup } from './business-presentation.js?v=20261116-software-target-r4';

const root = document.getElementById('chiffrageRoot');
bindOfferScope(root);
bindWorkspaceMenus(root);
const runtime = window.PrimeCommunesRuntime;
const escape = runtime.escapeHtml;
const endpoint = `${window.SUPABASE_URL}/functions/v1/chiffrage`;
const sessionKey = 'prime-chiffrage-session';
const state = { publication:null, publicationKey:null, publicationLoading:false, authenticated: false, loaded: false, catalog: null, versions: {},
  activeVersions: {}, activePrimeOptions: [], teamContacts:[],
  quotes: [], quote: null, draft: null, revision: null, title:'',
  board:{version:1,column_titles:defaultColumns},quoteStage:0,saveNumber:0,mode:'list', message: '', error: false, loading: null,
  pendingCommune: null, internal: false, dirty: false,
  editorTab: 'composer', session: sessionStorage.getItem(sessionKey), comparison: [], comparisonReference:null, comparisonCandidates:[], comparisonSearch:'', comparisonIncludeArchives:false, comparisonMetrics:[...defaultComparisonMetrics], comparisonUnit:'both', quoteArchived:false, quoteArchiveReason:null, historicalResult:null,historicalEvidence:[], map: null, mobileSummaryOpen: false };
const money=value=>value==null?'—':`${number(Math.round(value),{minimumFractionDigits:0,maximumFractionDigits:0})} CHF`;
const field = (key, value, label, { min = 0, step = 1 } = {}) =>
  `<label>${label}<input data-field="${key}" type="number" min="${min}" step="${step}" value="${escape(value ?? '')}"></label>`;
const textField = (key, value, label) =>
  `<label>${label}<input data-field="${key}" value="${escape(value ?? '')}"></label>`;
const localLabel = (fr, de) => document.documentElement.lang === 'de' ? de : frenchTypography(fr);
const priceLabel = key => t(key).replace(/\s*CHF(?:\s*HT)?$/,'').trim()+localLabel(' · CHF HT',' · CHF exkl. MWST');
const ruleFilters={kind:'rules',query:'',chapter:'',status:''};
const ruleOpenIds=new Set();
const updateRuleResults=bindReference(root,()=>state.ruleCatalog,localLabel,ruleFilters,ruleOpenIds);
function renderReference() {
  state.mode='reference';
  root.innerHTML=quoteNavigation('openReference')+`<div class="chiffrage-actions"><button type="button" class="pc-ui-back" data-action="referenceBack">← ${localLabel('Revenir au chiffrage','Zurück zur Kalkulation')}</button></div>`+referenceShell(state.ruleCatalog,localLabel,ruleFilters);
  updateRuleResults();
}

const cantonName = code => ({ JU: 'Jura', VD: 'Vaud', GE: 'Genève', FR: 'Fribourg',
  NE: 'Neuchâtel', VS: 'Valais', BE: 'Berne' })[code] ?? code;
// GitHub Pages serves the source tree; Vite copies public assets to the build root.
const assetPrefix = document.querySelector('script[type="module"][src*="/assets/"]') ? '' : 'public/';
const assetUrl = path => new URL(assetPrefix + path, new URL(document.documentElement.dataset.chiffrageAssets || './', document.baseURI)).href;
bindDossier(root,{getDraft:()=>state.draft,getTeam:()=>state.teamContacts,setTeam:team=>state.teamContacts=team,label:localLabel,isLocked:()=>quoteReadOnly(),dirty:()=>{state.dirty=true;notice(()=>t('chiffrage.completion.unsaved'));},saveProfile:value=>api('saveTeamContact',value),createProfile:value=>api('createTeamContact',value)});
const tariffLabel = catalog => [...new Set((catalog?.items??[]).map(item=>item.catalog_version).filter(Boolean))].slice(0,3).join(' · ') || '—';
const errorMessage = error => {
  if(error.code==='publicationInactive')return localLabel('Cette révision a déjà un lien inactif. Réactive-le dans les liens client.','Diese Revision hat bereits einen inaktiven Link. In den Kundenlinks aktivieren.');
  if(error.code==='publicationConflict')return localLabel('Le dossier a changé. Recharge-le avant de publier.','Dossier geändert. Vor Veröffentlichung neu laden.');
  if(error.code==='investmentTargetInvalid'||error.message==='Invalid investment target'||error.message==='Investment target exceeds gross')return localLabel('La cible doit être comprise entre 0 et l’investissement brut.','Der Zielpreis muss zwischen 0 und der Bruttoinvestition liegen.');
  if(error.code==='investmentDiscountInvalid'||error.message==='Invalid investment discount')return localLabel('La remise doit être comprise entre 0 et l’investissement brut, au centime près.','Der Rabatt muss zwischen 0 und der Bruttoinvestition liegen, auf Rappen genau.');
  if(error.code==='historicalLocked')return 'Reprise historique : chiffres verrouillés ; seul le nom est modifiable.';
  if(error.code==='quoteArchived')return localLabel('Dossier archivé. Restaure-le depuis Archives pour le modifier.','Dossier archiviert. Zum Bearbeiten im Archiv wiederherstellen.');
  if(error.code==='quoteFinalized')return localLabel('Chiffrage en lecture seule. Replace-le dans une autre colonne pour le modifier.','Schreibgeschützte Kalkulation. Zum Bearbeiten in eine andere Spalte verschieben.');
  if (error.code==='portalUsersRequired' || error.message==='Portal users required') return localLabel('Précise le nombre d’utilisateurs du portail.','Anzahl der Portalbenutzer ergänzen.');
  if (error.status === 401) return t('chiffrage.sessionExpired');
  if (error.status === 409) return t('chiffrage.revisionConflict');
  const detail = error.code ? error : calculationError(error);
  return detail ? t(`chiffrage.${detail.code}`, { item: detail.item ?? '' }) :
    error.status === 503 ? t('chiffrage.storageUnavailable') : t('chiffrage.error');
};

async function api(action, payload, params = {}) {
  const url = new URL(endpoint, window.location.origin);
  url.searchParams.set('action', action);
  for (const [key, value] of Object.entries(params)) url.searchParams.set(key, value);
  const response = await fetch(url, { method: payload === undefined ? 'GET' : 'POST',
    headers: { ...(state.session ? { Authorization: `Bearer ${state.session}` } : {}),
      ...(payload === undefined ? {} : { 'Content-Type': 'application/json' }) },
    body: payload === undefined ? undefined : JSON.stringify(payload), cache: 'no-store' });
  const result = await response.json().catch(() => ({}));
  if (!response.ok) {
    const error = new Error(result.error || t('chiffrage.error'));
    error.status = response.status;
    error.code = result.code;
    error.item = result.item;
    throw error;
  }
  if(result.catalog)result.catalog=cleanInnosolvCatalog(result.catalog);
  return result;
}

function notice(message, error = false) {
  state.messageResolver = typeof message === 'function' ? message : null;
  state.message = state.messageResolver ? state.messageResolver() : message;
  state.error = error;
  root.querySelector('.chiffrage-save-indicator')?.setAttribute('data-dirty',String(state.dirty));
  const node = root.querySelector('.chiffrage-status');
  if (node) { node.textContent = state.mode==='editor' && !error && state.message===t('chiffrage.completion.unsaved') ? localLabel('Modifié','Geändert') : state.message; node.classList.toggle('error', error); }
}

function currentCompletion() {
  if (!state.draft || !state.catalog) return [];
  try { return completionItems(state.draft,calculateQuote(state.draft,state.catalog)); }
  catch (error) {
    const detail=calculationError(error);
    if(detail?.code==='investmentTargetInvalid')return [{kind:'discount',code:'target',tab:'composer',field:'investmentTarget'}];
    if(detail?.code==='investmentDiscountInvalid')return [{kind:'discount',code:'discount',tab:'composer',field:'investmentDiscount'}];
    if(detail?.code==='portalUsersRequired')return [{kind:'portal',code:'portal',tab:'composer',field:'dimensions.portalUsers'}];
    if (detail?.code==='pceStandalonePrice') return [{kind:'technical',code:'pce',tab:'composer',field:state.draft.pce.finances && state.draft.pce.financePvOverride==null?'pce.financePvOverride':'pce.salaryPvOverride'}];
    if (detail?.code==='populationInvalid') return [{kind:'population',code:'population',tab:'composer',field:'dimensions.licensedPopulation'}];
    if (detail?.code==='hostingScopeChanged') return [{kind:'hosting',code:'hosting',tab:'composer',field:null}];
    return [{kind:'error',code:errorMessage(error),tab:'modules',field:null}];
  }
}
function completionLabel(item) {
  if(item.kind==='discount')return item.code==='target'?localLabel('Prix cible à corriger','Zielpreis korrigieren'):localLabel('Remise d’investissement à corriger','Investitionsrabatt korrigieren');
  if(item.kind==='portal')return localLabel('Utilisateurs du portail à préciser','Portalbenutzer ergänzen');
  if (item.kind==='technical') return t(item.code==='sql'?'chiffrage.completion.sql':item.code==='pce'?'chiffrage.completion.pce':'chiffrage.completion.database');
  if (item.kind==='hosting') return t(item.code==='investment_pv'?'chiffrage.completion.hostingInvestment':item.code==='annual_pv'?'chiffrage.completion.hostingAnnual':'chiffrage.completion.hosting');
  if (item.kind==='population') return t('chiffrage.populationInvalid');
  if (item.kind==='error') return item.code;
  const module=state.catalog.items.find(row=>moduleId(row)===item.code);
  const label=document.documentElement.lang==='de'?module?.label_de||module?.label_fr:module?.label_fr||module?.label_de;
  return t('chiffrage.completion.module',{name:`${productNames[module?.vendor]??''} · ${label||item.code}`});
}
function completionCount(count) { return t(count===1?'chiffrage.completion.single':'chiffrage.completion.count',{count}); }
function completionPanel(items=currentCompletion()) {
  if (!items.length) return '';
  const row=(item,index)=>`<li><button type="button" data-action="completeQuote" data-completion-index="${index}">${escape(completionLabel(item))} →</button></li>`;
  return `<details class="chiffrage-completion" data-disclosure-key="completion"><summary>${completionCount(items.length)}</summary><ul>${items.slice(0,3).map(row).join('')}</ul>${items.length>3?`<details><summary>${t('chiffrage.completion.more',{count:items.length-3})}</summary><ul>${items.slice(3).map((item,index)=>row(item,index+3)).join('')}</ul></details>`:''}</details>`;
}
function focusCompletion(index=0) {
  const item=currentCompletion()[index]??currentCompletion()[0];
  if (!item) return false;
  state.editorTab=item.tab;renderEditor();
  const panel=root.querySelector(`[data-tab-panel="${item.tab}"]`);
  const input=[...panel.querySelectorAll('[data-field]')].find(node=>node.dataset.field===item.field)??
    (item.kind==='hosting'?panel.querySelector('[data-hosting="true"]'):null);
  const target=input??panel;
  for(let node=target.parentElement;node&&node!==root;node=node.parentElement)if(node.tagName==='DETAILS')node.open=true;
  target.classList.add('is-completion-target');
  target.scrollIntoView({block:'center',behavior:'smooth'});
  if(input)input.focus({preventScroll:true});
  notice(()=>currentCompletion().some(other=>other.kind===item.kind&&other.code===item.code)?completionLabel(item):t('chiffrage.completion.unsaved'));
  return true;
}


function renderLogin() {
  root.innerHTML = `<div class="chiffrage-panel"><h2>${t('chiffrage.title')}</h2>
    <form id="chiffrageLogin"><label>${t('chiffrage.login')}
    <input name="code" type="password" autocomplete="current-password" required></label>
    <p class="chiffrage-status${state.error ? ' error' : ''}" role="status">${escape(state.message)}</p>
    <button class="chiffrage-button primary" type="submit">${t('chiffrage.enter')}</button></form></div>`;
}

function quoteAddress(id) {return quoteUrl(location.href,id,state.editorTab);}
function syncEditorAddress(push=false){if(state.quote)syncQuoteRoute(history,location.href,state.quote,state.editorTab,{push});}
async function selectEditorTab(key,{push=false}={}){
  const tab=({prestations:'composer',analysis:'offer'})[key]??key;
  if(tab==='compare'){await prepareComparison();seedComparisonFromDraft();}
  state.editorTab=tab;state.internal=tab==='rates';syncEditorAddress(push);renderEditor();
  if(tab==='compare')void loadComparison();
}

async function renameQuote(){
  const input=root.querySelector('.chiffrage-rename input');if(!input||state.renaming)return;
  const title=input.value.trim();if(!title){input.setCustomValidity(localLabel('Indique un nom.','Name eingeben.'));input.reportValidity();return;}
  input.setCustomValidity('');if(!input.reportValidity())return;
  if(!state.quote){state.title=title;state.dirty=true;root.querySelector('.chiffrage-rename').open=false;return;}
  const id=state.quote,expected=state.savedTitle,button=root.querySelector('[data-action="renameQuote"]');
  state.renaming=true;button.disabled=true;input.disabled=true;
  try{
    const saved=await api('renameQuote',{id,title,expected_title:expected,expected_revision:state.revision});
    for(const rows of [state.quotes,state.archives??[]]){const row=rows.find(row=>row.id===id);if(row){row.title=saved.title;row.updated_at=saved.updated_at;}}
    if(state.quote===id){state.title=saved.title;state.savedTitle=saved.title;
      const detail=root.querySelector('.chiffrage-rename'),summary=detail?.querySelector('summary');
      if(summary){summary.querySelector('span').textContent=saved.title;summary.setAttribute('aria-label',localLabel('Renommer','Umbenennen')+' '+saved.title);detail.querySelector('input').value=saved.title;detail.open=false;summary.focus();}
      if(state.editorTab==='offer'&&!state.draft?.historical)root.querySelector('#chiffrageOffer').innerHTML=offerSection();
      notice(()=>localLabel('Nom enregistré.','Name gespeichert.'));
    }
  }catch(error){notice(()=>errorMessage(error),true);}
  finally{state.renaming=false;if(button.isConnected)button.disabled=false;if(input.isConnected)input.disabled=false;}
}

const listSnapshots = new Map();
let listObserver;
const snapshotQueue = [];
let snapshotReaders = 0;
function readListSnapshot(row, node) {
  snapshotQueue.push(async () => {
    if (!node.isConnected || !state.authenticated) return;
    const key = `${state.session}/${row.id}/${row.current_revision}`;
    try {
      if (!listSnapshots.has(key)) listSnapshots.set(key,
        api('quote', undefined, { id:row.id, revision:row.current_revision }));
      const saved = await listSnapshots.get(key);
      if (!node.isConnected) return;
      const canton = saved.snapshot?.input?.canton;
      if (canton) node.querySelector('[data-list-canton]').innerHTML = listCanton(canton);
      node.querySelector('[data-list-figures]').innerHTML = listFigures(saved.snapshot);
      const card=node.closest('.chiffrage-list-item'),figures=savedQuoteFigures(saved.snapshot);
      const ready=Boolean(figures && !figures.incomplete && saved.snapshot?.result?.offer_options_ready!==false);
      if(card)card.dataset.shareReady=String(ready);
      const publish=card?.querySelector('[data-action="shareOffer"]');
      if(publish){publish.disabled=!ready;publish.textContent=ready?localLabel('Publier la version enregistrée','Gespeicherte Version veröffentlichen'):localLabel('Finaliser avant publication','Vor Veröffentlichung fertigstellen');}
    } catch {
      listSnapshots.delete(key);
      if (node.isConnected) {
        node.querySelector('[data-list-figures]').textContent = t('chiffrage.ui.savedUnavailable');
        const shareButton = node.closest('.chiffrage-list-item')?.querySelector('[data-action="shareOffer"]');
        if (shareButton){shareButton.disabled=true;shareButton.textContent = localLabel('Offre indisponible','Angebot nicht verfügbar');}
      }
    }
  });
  drainListSnapshots();
}
function drainListSnapshots() {
  while (snapshotReaders < 3 && snapshotQueue.length) {
    snapshotReaders++;
    snapshotQueue.shift()().finally(() => { snapshotReaders--; drainListSnapshots(); });
  }
}
function listCanton(canton) {
  const code = String(canton ?? '').toLowerCase();
  if (!/^(ag|ai|ar|be|bl|bs|fr|ge|gl|gr|ju|lu|ne|nw|ow|sg|sh|so|sz|tg|ti|ur|vd|vs|zg|zh)$/.test(code)) return '';
  return `<img src="${escape(assetUrl(`cantons/${code}.svg`))}" width="24" height="30" alt="${escape(cantonName(code.toUpperCase()))}">`;
}
function listFigures(snapshot) {
  const s = savedQuoteFigures(snapshot);
  if (!s) return `<span>${t('chiffrage.ui.savedUnavailable')}</span>`;
  const amount=value=>money(value).replace(/[\u00a0\u202f]/g,"'");
  return `<span class="chiffrage-saved-parts"><span>${t('chiffrage.investment')}<b>${amount(s.investment)}</b></span><span>${t('chiffrage.annual')}<b>${amount(s.annual)}</b></span></span>
    <span class="chiffrage-saved-tco"><span>${t('chiffrage.ui.savedTco')}${s.incomplete ? ` · ${t('chiffrage.ui.provisional')}` : ''}</span><b>${amount(s.tco5y)}</b></span>`;
}
function renderCatalogManager(editing = null) {
  state.mode='catalog';
  root.innerHTML=quoteNavigation('manageCatalog')+`<p class="chiffrage-status" role="status">${escape(state.message)}</p><button type="button" class="chiffrage-button" data-action="primeBoard">${localLabel('Organiser le catalogue Prime commun','Gemeinsamen Prime-Katalog ordnen')}</button>`+catalogEditor(state.moduleCatalog,localLabel,editing,{returnToDossier:state.catalogReturn==='editor' && Boolean(state.draft)});
  window.scrollTo({top:0,behavior:'instant'});
}
function catalogButton() {
  return `<button type="button" class="chiffrage-button" data-action="manageCatalog">${localLabel('Gérer le catalogue','Katalog verwalten')}</button>`;
}

const quoteReadOnly=()=>state.quoteStage===2||state.quoteArchived===true;

function focusBoardStage(stage,{focus=false}={}){
  if(stage==null)return;
  const heading=root.querySelector('#board-column-'+stage);
  if(!heading)return;
  heading.scrollIntoView({block:'start',inline:'nearest'});
  if(focus)heading.closest('button')?.focus({preventScroll:true});
}
function renderList() {
  boardController?.destroy();
  listObserver?.disconnect();
  snapshotQueue.length = 0;
  history.replaceState(history.state,'',quoteAddress(null));
  state.mode = 'list'; state.draft = null; state.quote = null; state.quoteArchived=false;
  const rows=state.quotes.filter(row=>!row.archived);
  root.innerHTML = quoteNavigation('list')+`<div class="pc-ui-page-heading"><h2 class="chiffrage-list-title">${t('chiffrage.workspace.b246604ad2')}</h2><button class="chiffrage-button primary" data-action="new" ${!state.catalog ? 'disabled' : ''}>${uiIcon('plus')}${localLabel('Nouveau chiffrage','Neue Kalkulation')}</button></div>
    <p class="chiffrage-status${state.error ? ' error' : ''}" role="status">${escape(state.message)}</p>
    ${state.catalog ? '' : `<p class="chiffrage-warning">${t('chiffrage.noCatalog')}</p>`}
    ${boardHtml(rows,state.board.column_titles,(row,stage)=>`<article class="chiffrage-list-item" data-quote-card="${escape(row.id)}" data-share-ready="pending" data-current-revision="${row.current_revision}">
    ${boardRibbon(stage,state.board.column_titles[stage])}<button type="button" class="chiffrage-card-open" data-action="open" data-id="${escape(row.id)}"><span class="chiffrage-saved-heading"><span data-list-canton>${listCanton(communes().find(item=>Number(item.id)===Number(row.bfs_id))?.canton)}</span><strong>${escape(row.title)}</strong></span><small>${escape(row.commune_name)} · OFS ${row.bfs_id} · <span class="chiffrage-save-number" title="${localLabel('Enregistrements manuels','Manuelle Speicherungen')}">#${saveNumber(row)}</span></small><span class="chiffrage-saved-figures" data-list-figures aria-live="polite">${t('chiffrage.ui.savedLoading')}</span></button>
    ${cardTools({id:row.id,stage,columns:state.board.column_titles},localLabel)}</article>`,localLabel)}`;
  boardController=bindKanban(root,{onMove:moveBoardQuote,onRename:renameBoardColumn,onRefresh:refreshBoard,label:localLabel});
  const byId = new Map(rows.map(row => [String(row.id), row]));
  listObserver = new IntersectionObserver(entries => {
    for (const entry of entries) if (entry.isIntersecting) {
      listObserver.unobserve(entry.target);
      readListSnapshot(byId.get(entry.target.dataset.id), entry.target);
    }
  }, { rootMargin:'300px' });
  root.querySelectorAll('[data-kanban] [data-action="open"]').forEach(node => listObserver.observe(node));
  focusBoardStage(boardStageFromUrl(location.href));
}

let boardController;
const boardSignature=board=>JSON.stringify([board.version,board.quotes.map(row=>[row.id,row.current_revision,row.save_number,row.title,row.workflow_stage,row.workflow_order,row.archived,row.archive_reason])]);
async function refreshBoard(){
 if(state.mode!=='list'||root.querySelector('dialog[open]'))return;
 const board=await api('board');if(state.mode!=='list'||root.querySelector('dialog[open]')||boardController?.busy||board.version<state.board.version)return;
 if(boardSignature(board)!==boardSignature({...state.board,quotes:state.quotes})){state.board=board;state.quotes=board.quotes;renderList();}
}
async function updateBoard(action,payload){
 try{
  const board=await api(action,{...payload,expected_version:state.board.version});
  state.board={...state.board,...board};
  const latest=await api('board');state.board=latest;state.quotes=latest.quotes;
  if(state.mode==='editor'){
   const row=state.quotes.find(row=>row.id===state.quote);state.quoteStage=quoteStage(row);renderEditor();
  }else renderList();
  notice(()=>localLabel('Tableau enregistré.','Board gespeichert.'));
 }catch(error){
  try{const board=await api('board');state.board=board;state.quotes=board.quotes;if(state.mode==='list')renderList();else{const row=state.quotes.find(row=>row.id===state.quote);state.quoteStage=quoteStage(row);renderEditor();}}catch{}
  notice(()=>error.status===409?localLabel('Le tableau a été modifié par un collègue. Il est actualisé ; refais ton déplacement.','Das Board wurde geändert und aktualisiert. Bitte erneut verschieben.'):errorMessage(error),true);
 }
}
const moveBoardQuote=(id,stage,before_id)=>{
 const card=[...root.querySelectorAll('[data-quote-card]')].find(node=>node.dataset.quoteCard===id);
 const column=root.querySelector(`[data-kanban] [data-stage="${stage}"]`);
 if(card&&column){
  const list=column.querySelector('[data-card-list]'),before=[...list.querySelectorAll('[data-quote-card]')].find(node=>node.dataset.quoteCard===before_id);
  list.insertBefore(card,before??list.querySelector('.chiffrage-column-empty'));
  card.querySelector('.chiffrage-card-ribbon')?.remove();card.insertAdjacentHTML('afterbegin',boardRibbon(stage,state.board.column_titles[stage]));card.querySelector('[data-move-quote]').value=stage;
  root.querySelectorAll('[data-kanban] [data-stage]').forEach(col=>{const count=col.querySelectorAll('[data-quote-card]').length;col.querySelector('.chiffrage-column-count').textContent=count;col.querySelector('.chiffrage-column-empty').hidden=count>0;});
 }
 return updateBoard('moveQuote',{id,stage,before_id});
};
const renameBoardColumn=(column,title)=>updateBoard('renameColumn',{column,title});

function communes() { return runtime.rows ?? []; }
function communeOption(row) { return `${row.name} · OFS ${row.id}`; }
function renderNew() {
  state.mode = 'new';
  root.innerHTML = quoteNavigation('list') + `<div class="chiffrage-panel"><h2>${t('chiffrage.new')}</h2>
    <form id="chiffrageChoose"><div class="chiffrage-commune-picker"><label for="chiffrageCommuneSearch">${t('chiffrage.selectCommune')}</label>
      <input id="chiffrageCommuneSearch" required class="chiffrage-search" autocomplete="off" role="combobox" aria-autocomplete="list" aria-expanded="false" aria-controls="chiffrageCommuneOptions" aria-describedby="chiffrageCommuneMatches">
      <div id="chiffrageCommuneOptions" role="listbox" aria-label="${t('chiffrage.selectCommune')}" hidden></div>
      <small id="chiffrageCommuneMatches" role="status"></small></div>
      <p class="chiffrage-status${state.error ? ' error' : ''}" role="status">${escape(state.message)}</p>
      <button class="chiffrage-button primary" type="submit">${t('chiffrage.create')}</button></form></div>`;
  bindCommunePicker(root.querySelector('.chiffrage-commune-picker'), communes(), {option:communeOption,label:localLabel});
}

function guidanceItems(){
 if(!state.draft||state.draft.historical)return [];
 const ref=communes().find(row=>Number(row.id)===Number(state.draft.bfs_id))?.populationReference??null;
 let sqlSuggestion=null,publisherRows=[];
 try{if(state.draft.products.includes('innosolv'))sqlSuggestion=suggestedSqlUsers(state.draft.dimensions.population,state.catalog.parameters.sql.suggestion);}catch{}
 try{publisherRows=publisherBillingRows(calculateQuote(state.draft,state.catalog).lines);}catch{}
 const hostingRows=(state.draft.primeLines??[]).filter(row=>row.category==='hosting');
 const reminders=hostingIncluded(state.draft)&&hostingRows.length&&hostingRows.every(row=>row.investment_pv!=null&&(state.draft.hosting?.synergy||row.annual_pv!=null))?[{id:'hosting-prices',group:'hosting',title:localLabel('Hébergement','Hosting'),text:t('chiffrage.hostingPrefilled'),context:{synergy:Boolean(state.draft.hosting?.synergy),rows:hostingRows.map(row=>({code:row.item_code,investment:row.investment_pv,annual:row.annual_pv}))}}]:[];
 return quoteGuidance(state.draft,{populationReference:ref,licensedPopulation,sqlSuggestion,publisherRows,reminders,label:localLabel,number});
}
function advice(group){return guidancePanel(state.draft,guidanceItems(),group,{label:localLabel,locked:quoteReadOnly()});}
function refreshGuidance(){
 const items=guidanceItems();
 for(const node of root.querySelectorAll('[data-guidance-group]')){
  const group=node.dataset.guidanceGroup,open=[...node.querySelectorAll('details[open]')].map(n=>n.dataset.disclosureKey);
  const replacement=document.createElement('div');replacement.innerHTML=guidancePanel(state.draft,items,group,{label:localLabel,locked:quoteReadOnly()});
  const next=replacement.firstElementChild;if(!next)continue;
  for(const detail of next.querySelectorAll('details'))if(open.includes(detail.dataset.disclosureKey))detail.open=true;
  // A blur/change after input must not replace the button receiving the click.
  if(node.innerHTML===next.innerHTML&&node.hidden===next.hidden)continue;
  node.replaceWith(next);
 }
}
function populationContext() {
 const ref=communes().find(row=>Number(row.id)===Number(state.draft.bfs_id))?.populationReference;
 return `${ref?`<p class="chiffrage-helper">${escape(populationReferenceText(ref,document.documentElement.lang))}</p>`:''}${advice('dimensions')}${advice('checks')}`;
}

async function firstDraft(row) {
  const population = populationForQuote(row);
  // A tab may have stayed open while a tariff version was activated.
  const active=await api('catalog');
  state.catalog=active.catalog;state.versions=active.active;state.activeVersions=active.active;state.activePrimeOptions=active.catalog?.parameters?.prime_options??[];
  state.draft = { population_reference:{...row.populationReference}, offer_date:swissDate(), bfs_id: Number(row.id), name: row.name, canton: row.canton,
    context: { integrator: row.integrator, software: row.software, erp: row.erp,
      hosting: row.hosting, notes: row.notes },
    dimensions: { population,
      licensedPopulation: licensedPopulation(population),
      meters: suggestedVolume(population), taxes: suggestedVolume(population),
      employees: suggestedEmployees(population) },
    products: [], modules: [], moduleServices: [], services: [], primeLines: [],
    partners: [], pce: { finances: true, salaires: false, interfacePa: 0 },
    oracle: { full: 0, light: 0 }, sql: {}, lcm: {}, energy: false,
    hosting: { included: false } };
  state.internal = false;
  state.quoteArchived = false;
  state.dirty = false;state.reuseUndo=null;
  if(consolidateTechnique(state.draft,state.catalog)&&!quoteReadOnly())state.dirty=true;
  state.comparison=[];state.comparisonReference=null;state.comparisonData=[];state.comparisonLoading=false;++comparisonRequest;state.lastFinancial=null;state.priceFeedback='';clearTimeout(priceFeedbackTimer);
  const profile = referenceProfiles(state.catalog).find(row => row.default) ?? referenceProfiles(state.catalog)[0];
  if (profile) { state.draft.reference = {id:profile.id}; Object.assign(state.draft.pce,profile.pce_defaults ?? {});
    Object.assign(state.draft.oracle,profile.technical_defaults?.oracle ?? {}); }
  changeProduct('innosolv', true, false);
  const erp = String(row.erp ?? '').toLowerCase();
  if (/proconcept|pce/.test(erp)) await chooseErp('pce', false);
  else if (/abacus/.test(erp)) await chooseErp('abacus', false);
  if (profile) { applyReference(state.draft, state.catalog, profile.id,{initializeScope:true});
    state.draft.primeLines=state.draft.primeLines.filter(line=>line.category==='hosting');
    state.draft.partners=[];
    const reserve=state.draft.services.find(line=>line.item_code==='reserve');
    if (reserve) { reserve.days=1; reserve.suggested_days=1; }
  }
  applyErpReference(state.draft,state.catalog,'abacus',{force:true});
  state.title = `${row.name} — ${t('chiffrage.ui.variant')} ${1 + state.quotes.filter(quote => Number(quote.bfs_id) === Number(row.id)).length}`;
  state.revision = null;
  state.quote = null;
  state.quoteStage=0;state.saveNumber=0;state.quoteArchived=false;
  state.editorTab = 'composer';
  state.mode = 'editor';
  notice('');
  renderEditor({resetScroll:true});
}

async function openPendingCommune() {
  if (!state.pendingCommune || !state.authenticated || !state.catalog) return;
  const commune = state.pendingCommune;
  state.pendingCommune = null;
  await firstDraft(commune);
}

function availableModules() {
  return (state.catalog?.items ?? []).filter(item =>
    (item.product === (item.vendor === 'innosolv' ? 'Gemeinde' : 'ERP') || isEnergyModule(item)) &&
    (state.draft?.products ?? []).includes(item.vendor) &&
    (item.item_code !== '129' || state.draft.canton !== 'VD') &&
    (item.item_code !== '129VD' || state.draft.canton === 'VD'));
}

// The source Gemeinde sheet uses this business order; suffix modules follow their parent.
const abacusOrder = '10510.1,10510.208,10510.206,10510.218,10510.219,10510.205,10510.211,10510.214,10510.222,10510.215,10510.21,10510.212,10510.209,10510.22,10510.207,10510.224,10510.221,10510.225,10510.228,10510.229,10510.23,10520.1,10520.222,10520.223,10520.226,10520.227,10520.224,10520.205,10520.228,10520.207,10520.231,10520.209,10520.225,10520.233,10520.235,10530.1,10530.232,10530.205,10530.207,10530.209,10530.22,10530.234,10530.235,10530.237,10530.24,10530.242,10530.244,10530.245,10530.246,10531.1,10531.101,10540.1,10540.206,10540.244,10540.205,10540.199,10540.207,10540.209,10540.21,10540.243,10540.25,10540.254,10540.255,10540.26,10540.261,10540.262,10540.263,10540.264,10540.265,10540.266,10540.267,10540.27,10570.1,10570.206,10570.27,10570.205,10570.208,10570.209,10570.207,10570.272,10570.21,10570.28,10566.1,10566.205,10566.266,10566.269,10566.274,10566.275,10560,10560.205,10560.209,10560.258,10560.206,10560.207,10560.26,10560.263,10560.264,10560.265,10560.259,10560.266,10560.267,10560.268,10560.269,10560.272,10560.274,10560.276,10560.278,10560.279,10560.28,10560.282,10575.1,10575.214,10575.205,10575.209,10575.207,10575.211,10575.216,10575.215,10575.212,10575.213,10575.21,10575.218,10575.219,10575.24,10575.242,10575.244,10555.1,10555.205,10555.25,10555.251,10555.252,10555.255,10555.256,10555.257,10555.261,10555.262,10555.263,10555.265,10555.266,10555.267,10555.268,10555.269,10555.272,10555.273,10555.274,10555.275,10555.276,10515.1,10515.205,10515.21,10515.211,10515.24,10515.241,10515.242,10515.245,10593.1,10593.214,10582.1,10582.216,10583.1,10583.221,10583.216,10587.1,10581.1,10576.1,10577.1,10575.241,10598.1,10595.1,10594.1,10572.1,10572.101,10572.205,10572.207,10572.212,10572.221,10572.222,10572.223,10572.224,10572.226,10572.23,10572.231,10573.1,10550.1,10550.205,10550.254,10550.252,10550.258,10550.256,10550.255,10550.261,10550.262,10503.1,10503.25,10503.245,10503.255,10503.256,10503.257,10503.258,10503.286'.split(',');
function moduleOrder(item) {
  const order = item.vendor === 'innosolv' ? gemeindeOrder : abacusOrder;
  const index = order.indexOf(item.item_code === '129VD' ? '129' : item.item_code);
  return index < 0 ? Number.MAX_SAFE_INTEGER : index;
}
function presetDays(id) {
  return serviceDays(state.catalog, id, state.draft?.reference?.id);
}

function dayRate() { return state.draft?.commercial?.dayRate ?? state.catalog?.parameters.day_rate; }
function addModuleService(id) {
  const days = presetDays(id);
  if (!state.draft.moduleServices.some(line => line.item_code === id))
    state.draft.moduleServices.push({ family: 'prestations_module', item_code: id,
      label: id, level: 'standard', days, suggested_days: days });
}

function rateInventory() {
  const p = state.catalog?.parameters;
  const standard = p?.publisher_rent?.innosolv?.standard;
  const abacus = p?.publisher_rent?.abacus?.standard;
  const percentField = (key, value, label) => field(`commercial.${key}`,
    (state.draft.commercial?.[key] ?? value) * 100, label, { step: .01 });
  return `<section class="chiffrage-section chiffrage-rates"><h2>${t('chiffrage.workspace.768d70e513')}</h2>
    <p class="chiffrage-helper">${t('chiffrage.workspace.598f351793')}</p>
    <div class="chiffrage-grid">${field('commercial.dayRate', dayRate(), t('chiffrage.workspace.e46411c982'))}
      ${percentField('innosolvPaRate', standard?.pa_rate, 'innosolv · PA (%)')}
      ${percentField('innosolvPvRate', standard?.pv_rate, 'innosolv · PV (%)')}
      ${percentField('abacusPaRate', abacus?.pa_rate, 'Abacus · PA (%)')}
      ${percentField('abacusPvRate', abacus?.pv_rate, 'Abacus · PV (%)')}
      ${percentField('pcePvMargin', p?.pce?.pv_margin, 'ProConcept · ' + t('chiffrage.workspace.cfb8fc62ab'))}
    </div><p class="chiffrage-helper">${t('chiffrage.workspace.420c9faff1')}</p>
    ${publisherOverridesSection()}</section>`;
}

function moduleEntry(item, selected, calculated) {
    const id = `${item.vendor}/${item.product}/${item.item_code}`;
    const current = state.draft.moduleServices.find(line => line.item_code === id);
    const selectedIndex = state.draft.modules.findIndex(row => `${row.vendor}/${row.product}/${row.item_code}` === id);
    const selectedModule = state.draft.modules[selectedIndex];
    const days = current && Object.hasOwn(current,'days') ? current.days : presetDays(id);
    const financial = calculated?.lines.find(line => `${line.family}/${line.product}/${line.item_code}` === id) ?? previewModule(state.draft,state.catalog,item);
    const proposed=(state.draft.client_options??[]).some(row=>row.key===id);
    const required = id === 'innosolv/Gemeinde/1' || id === 'abacus/ERP/10503.1' || isEnergyModule(item) && state.draft.energy;
    return `<div class="chiffrage-module-entry" data-module-row="${escape(id)}"><label><input type="checkbox" data-module="${escape(id)}" ${selected.has(id) ? 'checked' : ''} ${selected.has(id) && required ? 'disabled' : ''}>
      <span class="chiffrage-module-name">${escape(document.documentElement.lang === 'de' ? item.label_de || item.label_fr || t('chiffrage.ui.unavailableModule') : item.label_fr || item.label_de || t('chiffrage.ui.unavailableModule'))}<small>${escape(item.item_code)} · ${required ? t('chiffrage.workspace.3cef74c61d') : item.default_selected ? t('chiffrage.workspace.ef354927f1') : t('chiffrage.workspace.14eb14ece5')}</small></span></label>
      <span class="chiffrage-module-price"><span data-module-price="${escape(id)}">${money(financial?.annual_pv)}</span><small>${t('chiffrage.ui.annualShort')}</small></span>
      ${selected.has(id) ? `<div class="chiffrage-module-service">
        <label><span class="chiffrage-visually-hidden">${t('chiffrage.days')} · ${escape(item.label_fr || item.item_code)}</span><input data-field="moduleService.${escape(id)}.days" data-missing-days="${days == null}" data-proposed-days="${escape(presetDays(id) ?? '')}" class="${current?.days != null && current.days !== presetDays(id) ? 'is-adjusted' : ''}" type="number" min="0" step="0.5" value="${escape(days ?? '')}" aria-label="${t('chiffrage.days')} · ${escape(item.label_fr || item.item_code)}" placeholder="—"><span aria-hidden="true">j.</span></label><small data-day-status ${days==null?'':'hidden'}>${localLabel('À préciser','Offen')}</small>
      </div>` : `<span class="chiffrage-option-days">${days==null?localLabel('À préciser','Noch offen'):number(days)+' j.'}<small>${days==null?'':money(days*dayRate())}</small></span>`}
      <div class="chiffrage-proposal-actions"><button type="button" class="chiffrage-inline chiffrage-propose" data-action="softwareDisposition" data-key="${escape(id)}" data-disposition="${proposed?'off':'propose'}" aria-pressed="${proposed}" ${required?'disabled':''}>${proposed?localLabel('Proposée ✓','Vorgeschlagen ✓'):localLabel('Proposer','Vorschlagen')}</button>${proposed?`<button type="button" class="chiffrage-inline" data-action="editProposal" data-key="${escape(id)}">${localLabel('Régler','Bearbeiten')}</button>`:''}</div>${selected.has(id)?includedFunctions(id):''}${selected.has(id) && item.pricing_rule?.kind === 'unverified' ? `<details class="chiffrage-module-exception"><summary>${t('chiffrage.ui.priceToConfirm')}</summary><p class="chiffrage-helper">${t('chiffrage.energyPending')}</p><div class="chiffrage-grid">${state.internal ? field(`modules.${selectedIndex}.pa_override`, selectedModule?.pa_override, priceLabel('chiffrage.annualPa')) : ''}${field(`modules.${selectedIndex}.pv_override`, selectedModule?.pv_override, t('chiffrage.annual'))}</div></details>` : ''}</div>`;
  }

function openProposalSettings(key,opener){
 const index=(state.draft.client_options??[]).findIndex(row=>row.key===key);if(index<0)return;
 const holder=document.createElement('div');holder.innerHTML=offerOptionsEditor(state.draft,state.catalog,localLabel,money);
 const card=holder.querySelector(`[data-showcase-card="${index}"]`);if(!card)return;
 const panel=openWorkspaceDialog(root,localLabel('Régler la proposition','Vorschlag bearbeiten'),'',opener),dialog=panel.closest('dialog');
 dialog.classList.add('chiffrage-option-dialog');panel.classList.add('chiffrage-showcase-editor');card.open=true;card.querySelector('[data-action="showcaseUp"]')?.remove();panel.append(card);
 dialog.addEventListener('close',()=>{if(state.mode!=='editor')return;renderEditor();[...root.querySelectorAll('[data-action="editProposal"]')].find(node=>node.dataset.key===key)?.focus({preventScroll:true});},{once:true});
 card.querySelector('[data-showcase-field="days"]')?.focus({preventScroll:true});
}

function productSection() {
  const selected = new Set(state.draft.modules.map(item => `${item.vendor}/${item.product}/${item.item_code}`));
  const modules = availableModules().sort((a, b) => moduleOrder(a) - moduleOrder(b));
  const groups = new Map();
  for (const item of modules) {
    const key = item.vendor;
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(item);
  }
  let calculated;
  try { calculated = calculateQuote(state.draft, state.catalog); } catch { /* Unknown amounts stay explicit. */ }
  const entry = item => moduleEntry(item, selected, calculated);
  return `<section class="chiffrage-section chiffrage-catalog"><h2>${localLabel('Périmètre logiciel (modules)','Softwareumfang (Module)')}</h2>
    <p class="chiffrage-helper">${localLabel('Les modules retenus en premier. Ouvre les options pour compléter le périmètre.','Gewählte Module zuerst. Weitere Optionen bei Bedarf öffnen.')}</p>
      <div class="chiffrage-module-groups">${[...groups].map(([group, entries]) => {
        const included = entries.filter(item => selected.has(`${item.vendor}/${item.product}/${item.item_code}`));
        const other = entries.filter(item => !selected.has(`${item.vendor}/${item.product}/${item.item_code}`));
        const brand = { innosolv:'innosolvcity', abacus:'Abacus', pce:'ProConcept' }[group] ?? group;
        const renderGroups=(rows,chosen)=>classifiedModules(rows,{selected:chosen}).map(section=>`<div class="chiffrage-domain"><h4>${escape(localLabel(section.fr,section.de))}</h4>${section.items.map(entry).join('')}</div>`).join('');
        const available = group==='innosolv' ? [proposedOptions,otherOptions].map(section=>({
          ...section,items:other.filter(item=>availableModuleSection(item).key===section.key)
        })).filter(section=>section.items.length) : [{key:'all',fr:'Options disponibles',de:'Verfügbare Optionen',items:other}];
        const optionsHtml=available.map(section=>`<details class="chiffrage-subdetail" data-disclosure-key="options-${escape(group)}-${section.key}"><summary>${escape(localLabel(section.key==='proposed'?'Modules recommandés':section.fr,section.de))} · ${section.items.length}</summary><div class="chiffrage-module-list">${renderGroups(section.items,false)}</div></details>`).join('');
        return `<details class="chiffrage-module-set" data-disclosure-key="modules-${escape(group)}"><summary><span>${escape(brand)}</span><small><span data-selected-count="${escape(group)}">${included.length}</span> ${t('chiffrage.workspace.f8352fa70a')}</small>${`<span data-rollup-vendor="${escape(group)}">${rollupMarkup(moduleRollup(calculated,group))}</span>`}</summary>
          <div class="chiffrage-module-list">${renderGroups(included,true)}</div>
          ${other.length ? `<section class="chiffrage-available-modules"><h3>${localLabel('Ajouter des modules','Module hinzufügen')}</h3><input class="chiffrage-module-search" data-module-search="${escape(group)}" type="search" placeholder="${localLabel('Chercher un module','Modul suchen')}" aria-label="${localLabel('Chercher un module','Modul suchen')}">${optionsHtml}</section>` : ''}</details>`;
      }).join('')}${pceModuleSection(calculated)}${extraSection('modules')}</div></section>`;
}

function rollupMarkup(row) {
  return `<span class="chiffrage-rollup"><span>${number(row.days)} j.</span><span>${money(row.investment)} <small>${localLabel('invest.','Invest.')}</small></span><span>${money(row.annual)} <small>/ ${localLabel('an','Jahr')}</small></span>${row.incomplete?`<small>${localLabel('à compléter','ergänzen')}</small>`:''}</span>`;
}
function includedFunctions(parent) {
  const children=includedForParent(state.draft,state.catalog,parent);
  if(!children.length)return '';
  return `<details class="chiffrage-included-functions"><summary>${children.length} ${localLabel('fonctions incluses','enthaltene Funktionen')}</summary><ul>${children.map(row=>`<li>${escape(localLabel(row.fr,row.de))}</li>`).join('')}</ul></details>`;
}
function pceModuleSection(result) {
  if(!state.draft.products.includes('pce')) return '';
  const rows=[['finances',t('chiffrage.finances')],...(state.draft.products.includes('innosolv')?[['interface','Interface ProConcept–innosolv']]:[]),['salaires',t('chiffrage.payroll')]];
  return `<details class="chiffrage-module-set" data-disclosure-key="modules-pce"><summary><span>ProConcept</span><small>${result?.lines.filter(row=>row.family==='pce').length??0} ${localLabel('retenus','gewählt')}</small>${`<span data-rollup-vendor="pce">${rollupMarkup(moduleRollup(result,'pce'))}</span>`}</summary><div class="chiffrage-module-list">${rows.map(([key,label])=>{
    let line=result?.lines.find(row=>row.family==='pce'&&row.item_code===key);
    if(!line&&key!=='interface')try{const copy=structuredClone(state.draft);copy.pce[key]=true;line=calculateQuote(copy,state.catalog).lines.find(row=>row.family==='pce'&&row.item_code===key);}catch{}
    const services=state.draft.services.filter(row=>row.item_code?.startsWith('pce-')&&(row.requires_pce_option?row.requires_pce_option===key:key==='finances'));
    return `<div class="chiffrage-pce-entry"><label><input type="checkbox" data-field="pce.${key}" ${key==='interface'?'checked disabled':state.draft.pce[key]?'checked':''}>${escape(label)}</label><span>${money(line?.annual_pv)} / ${localLabel('an','Jahr')}</span>${key==='interface'?'':`<button type="button" class="chiffrage-inline" data-action="softwareDisposition" data-key="pce/ERP/${key}" data-disposition="${state.draft.client_options?.some(row=>row.key==='pce/ERP/'+key)?'off':'propose'}">${state.draft.client_options?.some(row=>row.key==='pce/ERP/'+key)?localLabel('Proposée ✓','Vorgeschlagen ✓'):localLabel('Proposer','Vorschlagen')}</button>`}${state.draft.pce[key] ? includedFunctions('pce/ERP/'+key) : ''}${services.map(row=>`<div>${escape(row.label||row.item_code)}${field(`service.${row.item_code}.days`,displayedServiceDays(row,state.catalog),t('chiffrage.days'),{step:.5})}</div>`).join('')}</div>`;
  }).join('')}</div></details>`;
}

const serviceTypes = [
  ['reprise', 'Reprise de données', 'Datenübernahme'],
  ['projet', 'Gestion de projet', 'Projektleitung'],
  ['formation', 'Formation', 'Schulung'],
  ['demarrage', 'Assistance au démarrage', 'Begleitung beim Start'],
  ['installation', 'Technique (Hergé)', 'Technik (Hergé)'],
  ['interfaces', 'Interfaces / développements', 'Schnittstellen / Entwicklung'],
  ['reserve', 'Réserve', 'Reserve'],
  ['deplacements', 'Déplacements (estimés)', 'Reisekosten (geschätzt)']
];
function implementationPanel() {
  return `<details class="chiffrage-section chiffrage-implementation" data-disclosure-key="implementation-summary"><summary>${localLabel('Prestations par solution','Leistungen nach Lösung')}</summary><div data-implementation-summary>${implementationRows()}</div><p class="chiffrage-helper">${localLabel('Récapitulatif des prestations déjà retenues dans Modules, sans ajout au total.','Übersicht der bereits in Module enthaltenen Leistungen, ohne doppelte Verrechnung.')}</p></details>`;
}
function implementationRows() {
  let result;try{result=calculateQuote(state.draft,state.catalog);}catch{return `<p class="chiffrage-helper">${localLabel('Complète les valeurs pour afficher la répartition.','Angaben ergänzen, um die Aufteilung anzuzeigen.')}</p>`;}
  const rows=implementationSummary({...result,lines:result.lines.filter(row=>row.family==='prestations_module'||['prime','partenaires'].includes(row.family)&&row.selected_days!=null||row.family==='prestations'&&/^(pce|abacus|innosolv)-/.test(row.item_code??''))},state.draft.products);
  return `<dl class="chiffrage-implementation-rows">${rows.map(row=>`<div><dt>${escape(({prime:'Prime',partenaires:localLabel('Partenaires','Partner'),...productNames})[row.key]??localLabel('Prestations communes et options Prime','Gemeinsame Leistungen und Prime-Optionen'))}</dt><dd><strong>${number(row.days)+' '+localLabel(row.days===1?'jour':'jours',row.days===1?'Tag':'Tage')+(row.incomplete?' · '+localLabel('à compléter','ergänzen'):'')}</strong><span>${money(row.investment)}${row.incomplete?' · '+localLabel('partiel','teilweise'):''}</span></dd></div>`).join('')}</dl>`;
}
function internalMargins() {
  let result;try{result=calculateQuote(state.draft,state.catalog);}catch(error){return `<section class="chiffrage-section"><h2>${localLabel('Vos marges logicielles','Ihre Softwaremargen')}</h2><p class="chiffrage-warning">${escape(errorMessage(error))}</p></section>`;}
  const labels=[localLabel('Année 2','Jahr 2'),localLabel('Dès l’année 3','Ab Jahr 3'),localLabel('Sur 5 ans · 4 annuités','Über 5 Jahre · 4 Jahresraten')];
  return `<section class="chiffrage-section chiffrage-internal-margins"><h2>${localLabel('Vos marges logicielles','Ihre Softwaremargen')}</h2><div class="chiffrage-margin-cards">${softwareMargins(result).map((row,index)=>`<div><span>${labels[index]}</span><strong>${money(row.value)}</strong><small>${row.percent==null?'—':number(row.percent,{maximumFractionDigits:1})+' % '+localLabel('du PV','des Verkaufspreises')}</small></div>`).join('')}</div><p class="chiffrage-helper">${localLabel('Marge sur les locations des éditeurs, calculée avec leurs coûts PA. Les coûts de prestation et les autres achats manquants ne sont pas inclus : ces montants ne représentent pas la marge globale du projet.','Marge aus den Softwaremieten anhand der Einkaufspreise. Fehlende Dienstleistungs- und weitere Einkaufskosten sind nicht enthalten: Diese Beträge sind nicht die Gesamtmarge des Projekts.')}</p></section>`;
}

function serviceSection(compact = false) {
  const de = document.documentElement.lang === 'de';
  const gp = state.draft.projectManagement;
  let gpLine;
  try { gpLine = calculateQuote(state.draft, state.catalog).lines.find(row => row.explanation?.kind === 'project_management'); } catch { /* The summary explains missing prices. */ }
  const additional = state.draft.services.filter(entry=>!serviceTypes.some(([id])=>id===entry.item_code) && serviceApplies(entry,state.draft));
  const types = compact ? serviceTypes.filter(([id]) => ['reprise','formation','demarrage','projet'].includes(id)) : [...serviceTypes,...additional.filter(row=>! /^(pce|abacus|innosolv)-/.test(row.item_code)).map(row=>[row.item_code,row.label,row.label_de??row.label])];
  return `<section class="chiffrage-section chiffrage-services"><div class="chiffrage-section-heading"><div><h2>${localLabel('Prestations Prime','Prime-Leistungen')}</h2></div>${compact ? `<button class="chiffrage-button quiet" data-editor-tab="composer">${t('chiffrage.workspace.73d84590a4')} →</button>` : ''}</div>
    <p class="chiffrage-helper">${t('chiffrage.workspace.dbe3e236ca')}</p>
    <div class="chiffrage-service-grid"><h3 class="chiffrage-service-group-heading">${localLabel('GP, reprise, formation et aide au démarrage','Projektleitung, Datenübernahme, Schulung und Starthilfe')}</h3>${types.map(([id, fr, german]) => {
      const current = state.draft.services.find(entry => entry.item_code === id);
      const block=['reprise','projet','formation','demarrage'].includes(id)?'transversal':'complementary';
      if(id==='deplacements' && state.draft.travel) return '';// Parameters are owned by projectVariables.
      if (id === 'projet' && gp) return `<div class="chiffrage-service-item" data-service-block="${block}"><div class="chiffrage-service-title"><strong>${escape(de ? german : fr)}</strong><small data-gp-explanation>${gpExplanation(gpLine)}</small></div>${field('projectManagement.percent',gp.percent,localLabel('Gestion de projet · %','Projektleitung · %'),{step:.5})}<output data-gp-total>${money(gpLine?.investment_pv)}</output></div>`;
      const days = current ? displayedServiceDays(current,state.catalog) : 0;
      const amount = current?.investment_override ?? (days == null ? null : days * (current?.unit_day_rate ?? dayRate()));
      return `<div class="chiffrage-service-item" data-service-block="${block}"><div class="chiffrage-service-title"><strong>${escape(de ? german : fr)}</strong><small>${!current ? t('chiffrage.completion.notIncluded') : current.suggested_days == null ? t('chiffrage.workspace.f65d0dc796') : `${t('chiffrage.workspace.f8130bb03a')} : ${number(current.suggested_days)} ${t('chiffrage.workspace.6abe3deea7')}`}</small></div>${field(`service.${id}.days`, days, t('chiffrage.days'), { step: .5 })}<output data-service-total="${escape(id)}">${money(Number.isFinite(amount) ? amount : null)}</output>${current?.investment_override!=null?`<small class="chiffrage-service-exception" data-service-exception="${escape(id)}">${localLabel('Montant particulier conservé','Abweichender Betrag beibehalten')} · ${money(current.investment_override)} <button type="button" class="chiffrage-inline" data-action="clearServiceOverride" data-service="${escape(id)}">${localLabel('Recalculer avec les jours','Nach Tagen berechnen')}</button></small>`:''}</div>`;
    }).join('').replace('<div class="chiffrage-service-item" data-service-block="complementary">',`<h3 class="chiffrage-service-group-heading">${localLabel('Prestations complémentaires','Zusätzliche Leistungen')}</h3><div class="chiffrage-service-item" data-service-block="complementary">`)}</div>
    ${!gp ? `<p class="chiffrage-warning">${t('chiffrage.workspace.15b2f96e28')}</p>` : ''}
</section>`;
}
function gpExplanation(line) {
  if (!line) return t('chiffrage.workspace.e44ddaea99');
  return `${number(line.explanation.basis_days)} ${t('chiffrage.workspace.ff84ce189d')} ${number(line.explanation.percent)} % → ${number(line.selected_days)} ${t('chiffrage.workspace.6abe3deea7')} · ${money(line.investment_pv)}. ${t('chiffrage.workspace.f6eecc2af8')} ${number(line.explanation.round_days)} ${t('chiffrage.workspace.7081c49f7d')}`;
}

function publisherOverridesSection() {
  return `<details class="chiffrage-subdetail"><summary>${t('chiffrage.workspace.9717c8a1e7')}</summary>
    ${state.draft.modules.map((module, index) => `<div class="chiffrage-line">
      <strong>${escape(module.vendor)} · ${escape(module.item_code)}</strong>
      ${field(`modules.${index}.pa_override`, module.pa_override, 'PA ' + t('chiffrage.override'))}
      ${field(`modules.${index}.pv_override`, module.pv_override, 'PV ' + t('chiffrage.override'))}
    </div>`).join('') || '—'}
    ${state.draft.products.includes('pce') ? `<div class="chiffrage-grid">
      ${['financePaOverride','financePvOverride','salaryPaOverride','salaryPvOverride',
        'innosolvPaBaseOverride'].map(key => field(`pce.${key}`, state.draft.pce[key], key)).join('')}
    </div>` : ''}</details>`;
}

function technicalSection() {
  const hasSql = state.draft.products.includes('innosolv');
  const hasOracle = state.draft.products.includes('pce');
  if (!hasSql && !hasOracle) return '';
  let suggestion = null;
  let sqlPrice = state.draft.sql.override ?? null;
  try { if (hasSql) suggestion = suggestedSqlUsers(state.draft.dimensions.population,
    state.catalog.parameters.sql.suggestion);
    if(hasSql)sqlPrice=calculateSql({population:state.draft.dimensions.population,...state.draft.sql},state.catalog.parameters.sql).amount.effective_value;
  } catch { /* Missing private rule. */ }
  return `<details class="chiffrage-section" data-disclosure-key="technical"><summary>${t('chiffrage.technical')}</summary>
    ${hasSql ? `${advice('technical')}
      <p class="chiffrage-warning" data-sql-warning ${state.draft.dimensions.population >= state.catalog.parameters.sql.core_from_population && state.catalog.parameters.sql.price_per_core == null && sqlPrice == null ? '' : 'hidden'}>${t('chiffrage.sqlCoreUnconfirmed')}</p>
      <div class="chiffrage-grid">${field('sql.cores', state.draft.sql.cores ?? state.catalog.parameters.sql.default_cores, t('chiffrage.sqlCores'))}
      ${field('sql.override', sqlPrice, localLabel('SQL · investissement CHF HT','SQL · Investition CHF exkl. MWST'))}
      ${state.internal ? field('sql.purchasePa', state.draft.sql.purchasePa, priceLabel('chiffrage.sqlInvestmentPa')) : ''}
      ${field('sql.annualPv', state.draft.sql.annualPv, priceLabel('chiffrage.sqlAnnualPv'))}
      ${state.internal ? field('sql.annualPa', state.draft.sql.annualPa, priceLabel('chiffrage.sqlAnnualPa')) : ''}</div>` : ''}
    ${hasOracle ? `<div class="chiffrage-grid">
      ${!state.draft.products.includes('innosolv') ? field('pce.financePvOverride',state.draft.pce.financePvOverride,priceLabel('chiffrage.pceFinanceAnnual'))+field('pce.salaryPvOverride',state.draft.pce.salaryPvOverride,priceLabel('chiffrage.pceSalaryAnnual')) : ''}
      ${state.catalog.parameters.pce.finance_basis === 'innosolv_plus_options' ? field('pce.interfacePv',state.draft.pce.interfacePv ?? state.catalog.parameters.pce.interface_pv,priceLabel('chiffrage.pceInterfacePv')) : ''}
      ${oraclePriceFields()}

      ${state.internal ? field('oracle.purchasePa', state.draft.oracle.purchasePa, priceLabel('chiffrage.oracleInvestmentPa')) : ''}
      ${state.internal ? field('oracle.maintenancePa', state.draft.oracle.maintenancePa, priceLabel('chiffrage.oracleAnnualPa')) : ''}
      ${state.internal && state.draft.products.includes('innosolv') ? `<small class="chiffrage-helper">${localLabel('Interface ProConcept–innosolv : PA 0 CHF · maintenance Prime','ProConcept–innosolv-Schnittstelle: EK 0 CHF · Wartung Prime')}</small>` : ''}</div>` : ''}</details>`;
}

function extraInvestment(line) {
  return (line.investment_override ?? (line.days != null ? line.days*(line.unit_day_rate??dayRate())+(line.investment_fixed_pv??0) : line.investment_pv??0))*(line.quantity??1);
}
function primeOptionAnnual(line) {
  if(line.item_code==='prime-mandats-integres')line=state.draft.primeLines.find(item=>item.item_code==='prime-mandats-finance')??line;
  const rule=line.annual_rule;
  if (!rule || rule.per_capita==null || rule.round_to==null) return line.annual_pv;
  return line.annual_override ?? Math.floor((state.draft.dimensions.population*rule.per_capita)/rule.round_to+.5)*rule.round_to;
}
function extraSection(scope = 'modules') {
  const available=kind=>extraOptionCandidates(state.draft,state.catalog).filter(row=>row.software===(kind==='partners'?'partners':'prime')).map(row=>({...row.source,choice_key:row.key,label:localLabel(row.label_fr,row.label_de)}));
  const section = (kind, label) => {
    const chosen = state.draft[kind].map((line,index)=>({...line,index})).filter(line=>line.category !== 'hosting' && optionApplies(line,state.draft));
    const options = available(kind);
    let result;try{result=calculateQuote(state.draft,state.catalog);}catch{}
    const sourceFamily=kind==='partners'?'partenaires':'prime';
    const groupRows=result?.lines.filter(row=>row.family===sourceFamily&&row.category!=='hosting')??[];
    const totals={investment:groupRows.reduce((sum,row)=>sum+(row.investment_pv??0),0),annual:groupRows.reduce((sum,row)=>sum+(row.annual_pv??0),0),days:groupRows.reduce((sum,row)=>sum+(row.selected_days??0)*(row.quantity??1),0),incomplete:!result};
    const candidateFor=line=>extraOptionCandidates(state.draft,state.catalog,{includeSelected:true}).find(row=>extraOptionId(row.source)===extraOptionId(line)&&row.software===(kind==='partners'?'partners':'prime'));
    chosen.sort((a,b)=>primeModuleOrder(state.catalog,a.choice_key||candidateFor(a)?.key)-primeModuleOrder(state.catalog,b.choice_key||candidateFor(b)?.key));
    const proposeButton=line=>{const candidate=candidateFor(line);if(!candidate)return '';const proposed=(state.draft.client_options??[]).some(row=>row.key===candidate.key);return `<span class="chiffrage-proposal-actions"><button type="button" class="chiffrage-button quiet" data-action="softwareDisposition" data-key="${escape(candidate.key)}" data-disposition="${proposed?'off':'propose'}" aria-pressed="${proposed}">${proposed?localLabel('Proposée ✓','Vorgeschlagen ✓'):localLabel('Proposer','Vorschlagen')}</button>${proposed?`<button type="button" class="chiffrage-button quiet" data-action="editProposal" data-key="${escape(candidate.key)}">${localLabel('Régler','Bearbeiten')}</button>`:''}</span>`;};
    const renderChosen = line => {
      const id = `${kind}.${line.index}`;
      const annual = line.annual_rule ? primeOptionAnnual(line) : line.annual_pricing?.chf_per_inhabitant == null ? line.annual_pv :
        Math.ceil(Math.max((state.draft.dimensions.licensedPopulation ?? state.draft.dimensions.population) *
          line.annual_pricing.chf_per_inhabitant, line.annual_pricing.minimum ?? 0) /
          (line.annual_pricing.round_to ?? 1)) * (line.annual_pricing.round_to ?? 1);
      return `<details class="chiffrage-extra-row" data-disclosure-key="extra-${scope}-${kind}-${escape(line.item_code||line.label||line.index)}"><summary><span data-extra-title="${id}">${escape(line.label || t('chiffrage.lineLabel'))}</span><span>${number((line.days ?? 0)*(line.quantity??1))} ${localLabel('jours','Tage')}</span><strong data-extra-summary="${id}">${money(extraInvestment(line))}</strong><span data-extra-annual="${id}">${annual==null?localLabel('À préciser','Noch offen'):money(annual*(line.quantity??1))} / ${t('chiffrage.ui.perYear')}</span>${proposeButton(line)}</summary><div class="chiffrage-line">
        ${textField(`${id}.label`,line.label,t('chiffrage.lineLabel'))}
        ${state.internal?textField(`${id}.item_code`,line.item_code,t('chiffrage.internalCode')):''}
        ${kind==='partners'?textField(`${id}.supplier`,line.supplier,t('chiffrage.supplier')):''}
        ${field(`${id}.quantity`,line.quantity??1,t('chiffrage.quantity'))}
        ${field(`${id}.days`,line.days, t('chiffrage.days'),{step:.5})}
        ${line.unit_day_rate!=null?field(`${id}.unit_day_rate`,line.unit_day_rate,t('chiffrage.serviceDayRate')):''}
        ${field(`${id}.${line.days!=null?'investment_override':'investment_pv'}`,
          line.days!=null?line.investment_override:line.investment_pv,priceLabel('chiffrage.investmentOverride'))}
        ${kind==='primeLines' && line.category==='license' && !line.annual_rule ? `<div class="chiffrage-prime-pricing">
          ${field(`${id}.annual_pricing.chf_per_inhabitant`,line.annual_pricing?.chf_per_inhabitant,localLabel('CHF HT par habitant et par an','CHF exkl. MWST pro Einwohner und Jahr'),{step:.01})}
          ${field(`${id}.annual_pricing.minimum`,line.annual_pricing?.minimum,localLabel('Minimum annuel CHF HT','Jährliches Minimum CHF exkl. MWST'))}
          ${field(`${id}.annual_pricing.round_to`,line.annual_pricing?.round_to,localLabel('Arrondi CHF','Rundung CHF'))}
          <small>${localLabel('Base habitants retenus','Massgebende Einwohner')}: ${number(state.draft.dimensions.licensedPopulation??state.draft.dimensions.population)} · ${localLabel('annuel calculé','berechnet jährlich')}: ${money(annual)}</small></div>`:''}
        ${line.annual_rule ? `<div class="chiffrage-prime-annual"><span>${t('chiffrage.annual')} · ${number(line.annual_rule.per_capita)} CHF / ${localLabel('habitant','Einwohner')}</span><strong>${annual==null?localLabel('À préciser','Noch offen'):money(annual)}</strong>${line.item_code==='prime-mandats-integres'?'':field(`${id}.annual_override`,line.annual_override,localLabel('Montant annuel unitaire personnalisé','Individueller Jahrespreis pro Einheit'))}</div>` : line.annual_pricing?.chf_per_inhabitant != null ? `<div class="chiffrage-prime-annual"><span>${t('chiffrage.annual')} PV</span><strong>${money(annual)}</strong></div>` : field(`${id}.annual_pv`,line.annual_pv,t('chiffrage.annual')+' PV · CHF HT')}
        ${state.internal?field(`${id}.annual_pa`,line.annual_pa,priceLabel('chiffrage.annualPa')):''}
        ${state.internal?field(`${id}.investment_pa`,line.investment_pa,priceLabel('chiffrage.investmentPa')):''}
        ${textField(`${id}.note`,line.note,t('chiffrage.note'))}
        ${kind==='primeLines'?`<button type="button" class="chiffrage-button quiet" data-action="promotePrime" data-index="${line.index}">${localLabel('Conserver dans le catalogue Prime','Im Prime-Katalog behalten')}</button>`:''}
        <button type="button" class="chiffrage-button" data-action="removeLine" data-kind="${kind}" data-index="${line.index}">${t('chiffrage.removeLine')}</button></div></details>`;
    };
    const grouped=(items,titleFor,render)=>groupModuleRows(items,titleFor).map(group=>`<section class="chiffrage-domain">${group.title?`<h4>${escape(group.title)}</h4>`:''}${group.items.map(render).join('')}</section>`).join('');
    const groupFor=line=>moduleGroup(state.draft,line.choice_key||candidateFor(line)?.key,state.catalog);
    const rows=grouped(chosen,groupFor,renderChosen);
    const classification=kind==='primeLines'?`<button type="button" class="chiffrage-button quiet" data-action="primeBoard">${localLabel('Organiser le catalogue Prime commun','Gemeinsamen Prime-Katalog ordnen')}</button>`:'';
    return `<details class="chiffrage-module-set chiffrage-extra-group" data-disclosure-key="extras-${kind}-${scope}"><summary><span>${label}</span><small>${number(chosen.length)} ${localLabel('retenues','gewählt')}${(state.draft.client_options??[]).some(row=>row.key.startsWith((kind==='partners'?'partners':'prime')+'/'))?` · ${(state.draft.client_options??[]).filter(row=>row.key.startsWith((kind==='partners'?'partners':'prime')+'/')).length} ${localLabel('proposées','vorgeschlagen')}`:''}</small>${`<span data-rollup-kind="${kind}">${rollupMarkup(totals)}</span>`}</summary>${classification}${rows}
      <details class="chiffrage-extra-available" data-disclosure-key="available-${kind}-${scope}"><summary>${localLabel('Autres modules','Weitere Module')} · ${number(options.length)}</summary>
      ${grouped(options,groupFor,(line,index)=>{
        const candidate=extraOptionCandidates(state.draft,state.catalog).find(row=>row.key===line.choice_key),record=(state.draft.client_options??[]).find(row=>row.key===line.choice_key)??{},price=candidate?priceOfferOption(state.draft,state.catalog,candidate,record):null;
        const preview=price?{investment_pv:price.investment,annual_pv:price.annual,selected_days:record.days??candidate.days}:null;
        return `<div class="chiffrage-option-preview"><span>${escape(line.label)}</span><span>${(preview?.selected_days??line.days)==null?localLabel('À préciser','Noch offen'):number((preview?.selected_days??line.days)*(line.quantity??1))+' j.'}</span><strong>${preview?money(preview.investment_pv):localLabel('À préciser','Noch offen')}</strong><span>${preview?money(preview.annual_pv):localLabel('À préciser','Noch offen')} / ${t('chiffrage.ui.perYear')}</span><button type="button" class="chiffrage-button quiet" data-action="softwareDisposition" data-key="${escape(line.choice_key)}" data-disposition="include">${localLabel('Inclure','Aufnehmen')}</button>${proposeButton(line)}</div>`;
      })||`<p class="chiffrage-helper">${localLabel('Aucune autre option disponible.','Keine weitere Option verfügbar.')}</p>`}</details>

      <button type="button" class="chiffrage-button quiet" data-action="${kind==='partners'?'addPartner':'addPrime'}">${localLabel('Ajouter une ligne libre','Freie Zeile hinzufügen')}</button></details>`;
  };
  return `${section('primeLines','Prime')}${section('partners',localLabel('Partenaires','Partner'))}`;
}

function hostingSection(scope = 'composer') {
  const included = hostingIncluded(state.draft);
  const rows = state.draft.primeLines.map((line, index) => ({ ...line, index }))
    .filter(line => line.category === 'hosting');
  const scopeChanged=rows.some(line=>line.reference_products?.some(product=>!state.draft.products.includes(product)));
  const complete = rows.length > 0 && rows.every(line=>line.investment_pv != null && (state.draft.hosting?.synergy||line.annual_pv != null));
  const amounts = complete ? {investment:rows.reduce((sum,line)=>sum+Number(line.investment_pv),0),annual:state.draft.hosting?.synergy?12000:rows.reduce((sum,line)=>sum+Number(line.annual_pv),0)} : null;
  return `<details class="chiffrage-section" open><summary>${t('chiffrage.hosting')}</summary>
    <fieldset class="chiffrage-choice-group"><legend>${t('chiffrage.hostingQuestion')}</legend>
      ${[true,false].map(value => `<label class="chiffrage-choice"><input type="radio" name="chiffrage-hosting-${scope}" data-hosting="${value}" ${included === value ? 'checked' : ''}>${t(value ? 'chiffrage.yes' : 'chiffrage.no')}</label>`).join('')}
    </fieldset><p class="chiffrage-helper">${t(included ? 'chiffrage.hostingIncluded' : 'chiffrage.hostingExcluded')}</p>
    ${included && scopeChanged ? `<p class="chiffrage-warning">${t('chiffrage.hostingScopeChanged')}</p><button class="chiffrage-button" data-action="confirmHosting">${t('chiffrage.confirmHosting')}</button>` : ''}
    ${included ? `<label class="chiffrage-choice"><input type="checkbox" data-field="hosting.synergy" ${state.draft.hosting?.synergy?'checked':''}>${localLabel("Synergie · 12'000 CHF HT / an","Synergie · 12'000 CHF exkl. MWST / Jahr")}</label><dl class="chiffrage-hosting-preview"><div><dt>${localLabel('Investissement','Investition')}</dt><dd>${money(amounts?.investment)}</dd></div><div><dt>${localLabel('Annuel dès N+1','Jährlich ab Jahr 2')}</dt><dd>${money(amounts?.annual)}</dd></div></dl><details class="chiffrage-subdetail" data-disclosure-key="hosting-amounts-${scope}" ${complete ? '' : 'open'}><summary>${t('chiffrage.hostingAmounts')}</summary>
    ${complete?advice('hosting'):`<p class="chiffrage-helper">${t('chiffrage.hostingEstimate')}</p>`}
    ${!rows.length ? `<div class="chiffrage-actions"><button type="button" class="chiffrage-button" data-action="addHosting">${t('chiffrage.addHosting')}</button></div>` : ''}
    ${rows.map(line => `<div class="chiffrage-line chiffrage-hosting-line"><div class="chiffrage-hosting-row-actions"><button type="button" class="chiffrage-button" data-action="addHosting">${t('chiffrage.addHosting')}</button><button type="button" class="chiffrage-button chiffrage-danger" data-action="removeLine" data-kind="primeLines" data-index="${line.index}">${t('chiffrage.removeLine')}</button></div>
      ${textField(`primeLines.${line.index}.label`, line.label, t('chiffrage.lineLabel'))}
      ${field(`primeLines.${line.index}.investment_pv`, line.investment_pv, t('chiffrage.investment') + ' PV')}
      ${state.internal ? field(`primeLines.${line.index}.investment_pa`, line.investment_pa, priceLabel('chiffrage.investmentPa')) : ''}
      ${state.draft.hosting?.synergy?`<p>${localLabel("Synergie : 12'000 CHF HT/an pour l’ensemble. Le tarif habituel est conservé.","Synergie: 12'000 CHF exkl. MWST/Jahr insgesamt. Normalpreis bleibt gespeichert.")}</p>`:field(`primeLines.${line.index}.annual_pv`,line.annual_pv,t('chiffrage.annual')+' · CHF HT')}
      ${state.internal ? field(`primeLines.${line.index}.annual_pa`, line.annual_pa, priceLabel('chiffrage.annualPa')) : ''}
    </div>`).join('')}</details>` : ''}</details>`;
}

function lcmPrices() {
  const prices = calculateLcm(state.draft.dimensions.population,
    state.catalog.parameters.lcm, state.draft.lcm);
  return `Gold : <strong>${money(prices.gold?.effective_value)}</strong> · Platinum : <strong>${money(prices.platinium?.effective_value)}</strong>${
    prices.block == null ? ` · ${t('chiffrage.lcmMissing')}` : ` · ≤ ${number(prices.block)} ${t('chiffrage.workspace.a46028df66')}`}`;
}
function lcmSection() {
  const prices = calculateLcm(state.draft.dimensions.population,
    state.catalog.parameters.lcm, state.draft.lcm);
  return `<details class="chiffrage-section" open><summary>${t('chiffrage.lcm')} <span class="chiffrage-summary-hint">${localLabel('(mises à jour annualisées)','(annualisierte Aktualisierungen)')}</span></summary>
    <p class="chiffrage-lcm-prices">${lcmPrices()}</p>
    <div class="chiffrage-grid"><label>${t('chiffrage.lcmSelection')}<select data-field="lcm.selection">
      ${[['none', t('chiffrage.lcmNone')], ['gold','Gold'], ['platinium','Platinum']].map(([key,label]) =>
        `<option value="${key}" ${(state.draft.lcm.selection ?? 'none') === key ? 'selected' : ''}>${label}</option>`).join('')}
      </select></label></div><div class="chiffrage-grid chiffrage-lcm-values">${field('lcm.gold', prices.gold?.effective_value,
      localLabel('LCM Gold · CHF HT','LCM Gold · CHF exkl. MWST'))}${field('lcm.platinium', prices.platinium?.effective_value,
        localLabel('LCM Platinum · CHF HT','LCM Platinum · CHF exkl. MWST'))}</div><p class="chiffrage-helper">${localLabel('Valeurs de la référence, modifiables pour cette variante.','Referenzwerte, für diese Variante anpassbar.')}</p></details>`;
}

const coats = new Map();
let mapLoading = null;
function territoryMap() {
  return offerMap(state.map,state.draft.bfs_id,t('chiffrage.ui.mapLabel', { name:state.draft.name }),
    `<span class="chiffrage-map-fallback">${t('chiffrage.ui.mapUnavailable')}</span>`);
}
function territoryIdentity() {
  const coat = coats.get(Number(state.draft.bfs_id));
  return offerIdentity({ asset:assetUrl, canton:state.draft.canton,
    cantonLabel:t('chiffrage.ui.cantonLabel', { name:cantonName(state.draft.canton) }),
    coatHtml:`${coat?.filename ? `<a href="${escape(coat.source)}" target="_blank" rel="noopener noreferrer" title="${escape(t('chiffrage.ui.coatSource'))}"><img data-communal-coat="${Number(state.draft.bfs_id)}" src="${escape(coat.url)}" alt="${escape(t('chiffrage.ui.coatLabel', { name: state.draft.name }))}" width="44" height="52"></a>` : `<span class="chiffrage-coat-fallback">${t(coat === undefined ? 'chiffrage.ui.coatLoading' : 'chiffrage.ui.coatUnavailable')}</span>`}` });
}
function updateTerritory() {
  if (!state.draft) return;
  root.querySelectorAll('[data-territory]').forEach(node => node.innerHTML = territoryMap());
  root.querySelectorAll('[data-identity]').forEach(node => node.innerHTML = territoryIdentity());
}
async function loadTerritory() {
  if (!state.map && !mapLoading && !state.mapAttempted) { state.mapAttempted = true; mapLoading = (async () => {
    try {
      const response = await fetch(assetUrl('data/swiss-map-v1.json'));
      if (response.ok) state.map = await response.json();
    } catch { /* A named unavailable state remains visible. */ }
    finally { mapLoading = null; }
  })(); }
  if (mapLoading) await mapLoading;
  updateTerritory();
}
async function loadCoat(commune) {
  const id=Number(commune.bfs_id);
  if(coats.has(id))return;
  coats.set(id,communeCoat(id,assetUrl));
  updateTerritory();
}
root.addEventListener('error', event => {
  if (!event.target.matches?.('[data-communal-coat]')) return;
  coats.set(Number(event.target.dataset.communalCoat), null);
  updateTerritory();
}, true);

function projectVariables() {
  const travel=state.draft.travel;
  return `<section class="chiffrage-section chiffrage-project-parameters"><h2>${localLabel('Paramètres de chiffrage','Kalkulationsparameter')}</h2><div class="chiffrage-grid chiffrage-volumes">${field('commercial.dayRate',dayRate(),localLabel('Prix par jour · CHF HT','Preis pro Tag · CHF exkl. MWST'))}${travel?field('travel.rate',travel.rate,localLabel('Déplacement · CHF HT','Reise · CHF exkl. MWST'))+field('travel.percent',travel.percent,localLabel('Présence sur place · % des jours','Vor Ort · % der Tage'),{step:.5}):''}</div>${travel?`<label class="chiffrage-choice"><input type="checkbox" data-field="travel.waived" ${travel.waived?'checked':''}>${t('chiffrage.travelWaived')}</label><p class="chiffrage-helper">${t('chiffrage.travelBasis')}</p>`:''}</section>`;
}

function discountSection(){
 let amounts;try{amounts=calculateQuote(state.draft,state.catalog).summary;}catch{}
 const target=state.draft.investmentTarget;
 return `<section class="chiffrage-section chiffrage-investment-discount"><h2>${localLabel('Geste commercial','Preisnachlass')} <small>CHF HT</small></h2><div class="chiffrage-discount-controls">${field('investmentTarget',target??amounts?.investment,localLabel('Prix net cible','Netto-Zielpreis'))}${field('investmentDiscount',amounts?.investment_discount??state.draft.investmentDiscount??0,localLabel('Remise','Rabatt'))}</div><p class="chiffrage-helper" data-discount-mode>${target!=null?localLabel('Cible fixe · la remise suit le périmètre.','Festes Ziel · Rabatt folgt dem Umfang.'):localLabel('Remise fixe · le net suit le périmètre.','Fester Rabatt · Netto folgt dem Umfang.')}</p></section>`;
}
function oraclePriceFields(){
 let oracle;try{oracle=calculateOracle(state.draft.oracle,state.catalog.parameters.oracle);}catch{}
 const row=(key,title,part)=>`<label>${title} · CHF HT<input type="number" min="0" step="1" data-field="oracle.${key}" value="${escape(state.draft.oracle[key]??'')}" placeholder="${escape(part?.calculated_value==null?localLabel('Tarif manquant','Tarif fehlt'):number(Math.round(part.calculated_value)))}"><small data-oracle-price="${key}">${state.draft.oracle[key]!=null?localLabel('Prix forcé','Manueller Preis'):part?.calculated_value==null?localLabel('Tarif manquant : prix à préciser','Tarif fehlt: Preis ergänzen'):localLabel('Calculé : ','Berechnet: ')+money(part.calculated_value)}</small></label>`;
 return row('investmentOverride',localLabel('Oracle · investissement','Oracle · Investition'),oracle?.investment)+row('annualOverride',localLabel('Oracle · annuel','Oracle · jährlich'),oracle?.annual);
}

function composerSection() {
  const products = state.draft.products;
  let sqlPrice=null, sqlUsers=null;
  try { if(products.includes('innosolv')){
    const sql=calculateSql({population:state.draft.dimensions.population,...state.draft.sql},state.catalog.parameters.sql);
    sqlPrice=sql.amount.effective_value;sqlUsers=sql.users;
  } } catch { /* The technical section and summary explain missing reference values. */ }
  const erp = products.includes('pce') && products.includes('abacus') ? 'both' : products.includes('pce') ? 'pce' : products.includes('abacus') ? 'abacus' : 'none';
  const choices = (name, values, selected, attr, disabled=false) => `<div class="chiffrage-choice-group">${values.map(([value,label]) => `<label class="chiffrage-choice"><input type="radio" name="chiffrage-${name}" ${attr}="${value}" ${String(selected) === String(value) ? 'checked' : ''} ${disabled ? 'disabled' : ''}><span>${label}</span></label>`).join('')}</div>`;
  return `<div class="chiffrage-composer">${dossierEditor(state.draft,state.teamContacts,{label:localLabel,locked:quoteReadOnly()})}<section class="chiffrage-section chiffrage-commune"><h2>${t('chiffrage.ui.projectDimensions')}</h2>
    <div class="chiffrage-grid chiffrage-volumes">${field('dimensions.population', state.draft.dimensions.population, t('chiffrage.population'))}${field('dimensions.meters', state.draft.dimensions.meters, t('chiffrage.meters'))}${field('dimensions.taxes', state.draft.dimensions.taxes, t('chiffrage.taxes'))}${field('dimensions.licensedPopulation', state.draft.dimensions.licensedPopulation ?? state.draft.dimensions.population, t('chiffrage.licensedPopulation'))}${field('sql.users', state.draft.sql.users ?? sqlUsers,t('chiffrage.sqlUsers'))}${field('dimensions.employees',state.draft.dimensions.employees,t('chiffrage.employees'))}${products.includes('abacus')?field('dimensions.portalUsers',portalUsers(state.draft.dimensions),localLabel('Utilisateurs du portail Abacus','Benutzer Abacus-Portal')):''}${products.includes('pce')?field('oracle.full',state.draft.oracle.full,t('chiffrage.oracleFull'))+field('oracle.light',state.draft.oracle.light,t('chiffrage.oracleLight')):''}</div>

    ${populationContext()}

    </section>
    ${discountSection()}
    <section class="chiffrage-section chiffrage-solutions"><h2>${localLabel('Logiciels retenus','Gewählte Software')}</h2>
    <div class="chiffrage-decision"><div><h3>${t('chiffrage.workspace.f8f770b589')}</h3><p class="chiffrage-helper">${t('chiffrage.workspace.b11d6c68f8')}</p></div><label class="chiffrage-choice chiffrage-toggle"><input type="checkbox" data-product="innosolv" ${products.includes('innosolv') ? 'checked' : ''}><span>innosolvcity</span></label></div>
    <div class="chiffrage-decision"><div><h3>ERP</h3><p class="chiffrage-helper">${t('chiffrage.workspace.0c12310977')}</p>${products.includes('abacus')&&state.draft.erpReferences?.abacus?`<p class="chiffrage-helper">Abacus · ${escape(state.draft.erpReferences.abacus.label)}</p>`:''}</div>${choices('erp',[['pce','ProConcept'],['abacus','Abacus'],['both',t('chiffrage.workspace.90db01b4a5')],['none',t('chiffrage.workspace.b2ed82f1bf')]],erp,'data-erp')}</div>
    <div class="chiffrage-decision"><div><h3>${t('chiffrage.energyQuestion')}</h3><p class="chiffrage-helper">${t('chiffrage.energyLicenses')}</p></div>${choices('energy',[[true,t('chiffrage.yes')],[false,t('chiffrage.no')]],state.draft.energy ?? state.draft.modules.some(isEnergyModule),'data-energy',!products.includes('innosolv'))}</div>
    <button class="chiffrage-button quiet" data-editor-tab="modules">${t('chiffrage.workspace.97360022c6')} · ${state.draft.modules.length} →</button></section>
    ${projectVariables()}${technicalSection()}<div class="chiffrage-contracts">${hostingSection()}${lcmSection()}</div>
    <section class="chiffrage-section chiffrage-reuse-entry"><div><h2>${localLabel('Reprendre le meilleur','Bewährtes übernehmen')}</h2><p class="chiffrage-helper">${localLabel('Pioche les modules et prestations dans tes chiffrages, même celui d’hier. Combine plusieurs dossiers, bloc par bloc.','Module und Leistungen aus deinen Kalkulationen übernehmen. Mehrere Dossiers blockweise kombinieren.')}</p></div><div class="chiffrage-actions"><button type="button" class="chiffrage-button" data-action="reuse" ${quoteReadOnly()?'disabled':''}>${localLabel('Piocher dans un chiffrage','Aus einer Kalkulation übernehmen')}</button>${state.reuseUndo?`<button type="button" class="chiffrage-button quiet" data-action="undoReuse" ${quoteReadOnly()?'disabled':''}>${localLabel('Annuler la dernière reprise','Letzte Übernahme rückgängig machen')}</button>`:''}</div>${state.draft.reuse_history?.length?`<details><summary>${localLabel('Blocs repris dans ce dossier','Übernommene Blöcke in diesem Dossier')}</summary><ul>${state.draft.reuse_history.flatMap(row=>row.blocks).map(row=>`<li>${escape(row.block)} · ${escape(row.title)} · ${localLabel('révision','Version')} ${row.revision??'—'}</li>`).join('')}</ul></details>`:''}</section>
    ${implementationPanel()}${serviceSection()}</div>`;
}

let priceFeedbackTimer;
function recordPriceChange(summary) {
  const previous = state.lastFinancial;
  state.lastFinancial = { investment: summary.investment, annual: summary.annual };
  if (!previous) return;
  const changes = [['investment','chiffrage.investment'],['annual','chiffrage.annual']].flatMap(([key,label]) => {
    const delta = summary[key] - previous[key];
    return Number.isFinite(delta) && Math.abs(delta) >= 1 ? [`${t(label)} ${delta>0?'+':''}${money(delta)}`] : [];
  });
  if (!changes.length) return;
  state.priceFeedback = `${t('chiffrage.ui.priceEffect')} ${changes.join(' · ')}`;
  clearTimeout(priceFeedbackTimer);
  priceFeedbackTimer = setTimeout(() => {
    state.priceFeedback = '';
    root.querySelectorAll('[data-price-feedback]').forEach(node => node.textContent = '');
  }, 4500);
}

function summary() {
  let result;
  try { result = calculateQuote(state.draft, state.catalog); }
  catch (error) { return `<aside class="chiffrage-summary"><p class="chiffrage-kicker">${t('chiffrage.workspace.947be926eb')}</p><h2>${t('chiffrage.workspace.9b7132a4e5')}</h2><p class="chiffrage-warning">${escape(errorMessage(error))}</p><p class="chiffrage-helper">LCM · ${lcmPrices()}</p><button class="chiffrage-button" data-editor-tab="composer">${t('chiffrage.hosting')} / LCM →</button><button class="chiffrage-button" data-editor-tab="modules">${t('chiffrage.workspace.f492367598')} →</button><button class="chiffrage-button" data-editor-tab="composer">${t('chiffrage.workspace.0438aab9f9')} →</button></aside><div class="chiffrage-mobile-total"><button data-editor-tab="offer">${t('chiffrage.workspace.57d80505fd')} →</button></div>`; }
  const s = result.summary;
  recordPriceChange(s);
  const buckets = financialBuckets(result);
  const incomplete=result.status==='incomplete';
  return `<aside class="chiffrage-summary"><div class="chiffrage-summary-heading"><p class="chiffrage-kicker">${t('chiffrage.workspace.947be926eb')}</p><span class="chiffrage-live">${t('chiffrage.workspace.3994ec3759')}</span></div>
    <p class="chiffrage-summary-context">${escape(state.draft.name)} · ${number(state.draft.dimensions.population)} ${t('chiffrage.workspace.a46028df66')}</p>
    <dl class="chiffrage-totals"><div><dt>${incomplete ? localLabel('Investissement calculé à ce stade','Bisher berechnete Investition') : t('chiffrage.investment')} <small>CHF ${t('chiffrage.ui.exTax')}</small></dt><dd>${investmentEquation(s,{label:localLabel,money})||money(s.investment).replace(' CHF','')}</dd></div><div><dt>${t('chiffrage.annual')} <small>CHF ${t('chiffrage.ui.exTax')} · ${t('chiffrage.workspace.fe85c43980')}</small></dt><dd>${money(s.annual).replace(' CHF','')}</dd></div></dl>
    <p class="chiffrage-price-feedback" data-price-feedback role="status">${escape(state.priceFeedback || '')}</p>
    ${incomplete ? `<p class="chiffrage-warning">${s.missing_service_days?.length ? t('chiffrage.serviceDaysRequired',{count:s.missing_service_days.length}) : ''} ${s.missing_technical?.length ? localLabel('Prix de base de données à préciser : montant non final.','Datenbankpreis ergänzen: Betrag noch nicht endgültig.') : ''} ${s.missing_hosting?localLabel('Montants d’hébergement à préciser.','Hostingbeträge ergänzen.'):''} ${s.missing_prime_values?.length?localLabel('Options Prime : prix annuel ou jours à préciser.','Prime-Optionen: Jahrespreis oder Tage ergänzen.'):''}</p><button class="chiffrage-button" data-action="completeQuote">${localLabel('Compléter le chiffrage','Kalkulation ergänzen')} →</button>` : ''}
    <details class="chiffrage-summary-details"><summary>${localLabel('Répartition','Aufteilung')}</summary><div class="chiffrage-cost-lines">${buckets.map(([label, filter])=>`<div><span>${escape(label)}</span><span>${money(result.lines.filter(filter).reduce((a,line)=>a+(line.investment_pv??0),0))}<small>${money(result.lines.filter(filter).reduce((a,line)=>a+(line.annual_pv??0),0))} / ${t('chiffrage.workspace.de73eac0c3')}</small></span></div>`).join('')}</div></details>
    <div class="chiffrage-five-year"><span>${incomplete?localLabel('5 ans · calculé à ce stade','5 Jahre · bisher berechnet'):localLabel('Sur 5 ans','Über 5 Jahre')} (CHF ${t('chiffrage.ui.exTax')})</span><strong>${money(s.tco5y).replace(' CHF','')}</strong></div>
    <p class="chiffrage-helper">${t('chiffrage.workspace.a855306547')}</p>
    <button class="chiffrage-button" data-editor-tab="offer">${t('chiffrage.workspace.a602bde342')} →</button>
    <div class="chiffrage-summary-foot">${state.draft.modules.length} ${t('chiffrage.workspace.6726a0b5f9')}</div></aside>
    <div class="chiffrage-mobile-total"><button data-editor-tab="offer"><span>${incomplete?localLabel('Investissement en cours','Investition im Aufbau'):t('chiffrage.investment')}<strong>${money(s.investment)}</strong></span><span>${t('chiffrage.annual')}<strong>${money(s.annual)}</strong></span><b>↗</b></button><p class="chiffrage-price-feedback" data-price-feedback role="status">${escape(state.priceFeedback || '')}</p></div>`;
}

function mobileSummary() {
  let result;
  try { result = calculateQuote(state.draft, state.catalog); }
  catch (error) {
    return `<div class="chiffrage-mobile-summary chiffrage-mobile-summary-error">
      <p class="chiffrage-kicker">${t('chiffrage.workspace.947be926eb')}</p>
      <p class="chiffrage-warning">${escape(errorMessage(error))}</p>
      <button class="chiffrage-button" data-editor-tab="composer">${t('chiffrage.workspace.57d80505fd')} →</button></div>`;
  }
  const s = result.summary, incomplete = result.status === 'incomplete';
  const figures = [[incomplete ? localLabel('Investissement provisoire', 'Vorläufige Investition') : t('chiffrage.investment'), s.investment],
    [t('chiffrage.annual'), s.annual]];
  const lines = financialBuckets(result).map(([label, filter]) => {
    const entries = result.lines.filter(filter);
    const total = key => entries.reduce((sum, line) => sum + (line[key] ?? 0), 0);
    return `<div><span>${escape(label)}</span><span>${money(total('investment_pv'))}
      <small>${money(total('annual_pv'))} / ${t('chiffrage.workspace.de73eac0c3')}</small></span></div>`;
  }).join('');
  const warning = incomplete ? `<p class="chiffrage-warning">${localLabel('Chiffrage provisoire : certaines valeurs doivent encore être précisées.',
    'Vorläufige Kalkulation: Einige Werte müssen noch ergänzt werden.')}</p>
    <button class="chiffrage-button" data-action="completeQuote">
      ${localLabel('Compléter le chiffrage', 'Kalkulation ergänzen')} →</button>` : '';
  return `<details class="chiffrage-mobile-summary" ${state.mobileSummaryOpen ? 'open' : ''}>
    <summary>
      <span class="chiffrage-mobile-summary-heading">
        <span class="chiffrage-kicker">${t('chiffrage.workspace.947be926eb')} · ${escape(state.draft.name)}</span>
        <span class="chiffrage-live">${t('chiffrage.workspace.3994ec3759')}</span>
      </span>
      <span class="chiffrage-mobile-summary-figures">${figures.map(([label, amount],index) => `<span>
        <small>${label} · CHF ${t('chiffrage.ui.exTax')}</small>
        ${index===0&&s.investment_discount>0?investmentEquation(s,{label:localLabel,money}):`<strong>${money(amount).replace(' CHF','')}</strong>`}
      </span>`).join('')}</span>
      <span class="chiffrage-price-feedback" data-price-feedback role="status">${escape(state.priceFeedback || '')}</span>
      <span class="chiffrage-mobile-summary-toggle">
        <span class="chiffrage-open-label">${localLabel('Afficher le détail des coûts','Kosten aufschlüsseln')}</span>
        <span class="chiffrage-close-label">${localLabel('Masquer le détail','Details ausblenden')}</span>
      </span>
    </summary>
    <div class="chiffrage-mobile-summary-detail">
      ${warning}
      <div class="chiffrage-cost-lines">${lines}</div>
      <div class="chiffrage-five-year"><span>${incomplete ? localLabel('5 ans · provisoire','5 Jahre · vorläufig') : localLabel('Sur 5 ans','Über 5 Jahre')} (CHF ${t('chiffrage.ui.exTax')})</span>
        <strong>${money(s.tco5y).replace(' CHF','')}</strong></div>
      <p class="chiffrage-helper">${t('chiffrage.workspace.a855306547')}</p>
      <button class="chiffrage-button" data-editor-tab="offer">${t('chiffrage.workspace.a602bde342')} →</button>
      <div class="chiffrage-summary-foot">${state.draft.modules.length} ${t('chiffrage.workspace.6726a0b5f9')}</div>
    </div>
  </details>`;
}

function refreshFinancialSummary() {
  const expanded = root.querySelector('details.chiffrage-mobile-summary');
  if (expanded) state.mobileSummaryOpen = expanded.open;
  const desktop = root.querySelector('#chiffrageSummary');
  if (desktop) desktop.innerHTML = summary();
  const mobile = root.querySelector('#chiffrageMobileSummary');
  if (mobile) mobile.innerHTML = mobileSummary();
}

function financialBuckets(result) {
  // A single commercial hierarchy also drives the frozen client publication.
  // Each service category has its own price; no more lump-sum "Mise en œuvre".
  return offerPriceGroups.map(([key,fr,de])=>[
    localLabel(fr,de),line=>commercialPriceGroup(line)===key
  ]).filter(([,filter])=>result.lines.some(filter));
}

function displayReference(reference) {
  if(!reference)return localLabel('Configuration personnalisée','Individuelle Konfiguration');
  const label=referenceLabel(reference,state.catalog,document.documentElement.lang);
  return /tolochenaz/i.test(label)?localLabel('Standard Prime','Prime-Standard'):label;
}
function workspaceHero() {
  return workspaceIdentity({name:state.draft.name,canton:state.draft.canton,bfs:state.draft.bfs_id,
    population:number(state.draft.dimensions.population),inhabitants:t('chiffrage.workspace.a46028df66'),
    title:state.title,revision:state.revision,saveNumber:state.saveNumber,locked:quoteReadOnly(),identity:territoryIdentity(),map:territoryMap(),
    reference:state.draft.historical?'Reprise historique':displayReference(state.draft.reference),tariffs:state.draft.historical?'Documents et marges d’origine':tariffLabel(state.catalog),label:localLabel});
}

function quoteNavigation(active='list') {
  const links=[['list','Chiffrages','Kalkulationen'],['manageCatalog','Catalogue','Katalog'],['openReference','Règles','Regeln'],['openComparison','Comparer','Vergleichen'],['archives','Archives','Archiv']];
  return `<div class="pc-ui-navigation" data-chiffrage-section="${active}"><nav class="pc-ui-nav" aria-label="${localLabel('Navigation Chiffrage','Kalkulationsnavigation')}">${links.map(([action,fr,de])=>`<button type="button" data-action="${action}" ${active===action?'aria-current="page"':''}>${localLabel(fr,de)}</button>`).join('')}</nav><details class="chiffrage-workspace-menu" data-workspace-menu><summary>${uiIcon('user')}${localLabel('Compte','Konto')}</summary><div class="chiffrage-menu-panel"><button type="button" class="chiffrage-button" data-workspace-settings>${uiIcon('settings')}${localLabel('Paramètres','Einstellungen')}</button><button type="button" class="chiffrage-button" data-action="logout">${uiIcon('logout')}${t('chiffrage.logout')}</button></div></details></div>`;
}
function workspaceNavigation() {
  const views=[['communes','Communes','Gemeinden'],['map','Carte','Karte'],['stats','Stats','Statistik'],['news','Radar!','Radar!'],['stories','Histoires','Geschichten'],['roadmap','Roadmap','Roadmap']];
  const listUrl=boardUrl(location.href);
  const stageUrl=boardUrl(location.href,state.quoteStage);
  const tabLabels={composer:localLabel('Projet','Projekt'),modules:localLabel('Modules','Module'),offer:localLabel('Offre','Angebot'),compare:localLabel('Comparaison','Vergleich'),rates:localLabel('Tarifs et marges','Tarife und Margen')};
  const breadcrumb=uiBreadcrumb([
    {label:localLabel('Chiffrages','Kalkulationen'),href:listUrl.href,action:'list'},
    state.quoteArchived?{label:localLabel('Archives','Archiv'),action:'archives'}:{label:state.board.column_titles[state.quoteStage],href:stageUrl.href,action:'list',stage:state.quoteStage},
    {label:state.draft.name,href:state.quote?quoteUrl(location.href,state.quote,'composer').href:null,tab:'composer',action:'projectBreadcrumb'},
    {label:tabLabels[state.editorTab]??tabLabels.composer}
  ],localLabel('Fil d’Ariane','Navigationspfad'));
  return quoteNavigation(state.quoteArchived?'archives':'list')+`<div class="chiffrage-editor-toolbar">${breadcrumb}<details class="chiffrage-workspace-menu" data-workspace-menu><summary>${localLabel('Navigation','Navigation')}</summary><div class="chiffrage-menu-panel">${views.map(([id,fr,de])=>`<button type="button" class="chiffrage-button" data-workspace-view="${id}">${localLabel(fr,de)}</button>`).join('')}</div></details></div>`;
}

function workspaceActions() {
  const primaryActions = state.quote ? `<button class="chiffrage-button" data-action="manageShares">${uiIcon('share')}${localLabel('Partager','Teilen')}</button><button class="chiffrage-button" data-action="export">${uiIcon('download')}${t('chiffrage.export')}</button>` : '';
  return `<footer class="chiffrage-editor-footer"><div class="chiffrage-editor-save-state"><span class="chiffrage-save-indicator" data-dirty="${state.dirty}"></span><p class="chiffrage-status${state.error?' error':''}" role="status">${escape(state.error?state.message:state.dirty?localLabel('Modifié','Geändert'):state.message||localLabel(state.quote?'Enregistré':'Non enregistré',state.quote?'Gespeichert':'Nicht gespeichert'))}</p></div><div class="chiffrage-actions"><button type="button" class="chiffrage-button primary" data-action="save" ${quoteReadOnly()?'disabled':''}>${localLabel('Enregistrer','Speichern')}</button><div class="chiffrage-desktop-actions">${primaryActions}</div><details class="chiffrage-workspace-menu chiffrage-action-menu" data-workspace-menu><summary>${uiIcon('more')}${localLabel('Dossier','Dossier')}</summary><div class="chiffrage-menu-panel">${state.quote?`<div class="chiffrage-mobile-actions">${primaryActions}</div><button class="chiffrage-button" data-action="duplicate">${uiIcon('copy')}${t('chiffrage.duplicate')}</button><button class="chiffrage-button" data-action="revisions">${uiIcon('history')}${localLabel('Historique des versions','Versionsverlauf')}</button>`:''}<button class="chiffrage-button" data-editor-tab="compare">${uiIcon('chart')}${localLabel('Comparer les projets','Projekte vergleichen')}</button><button class="chiffrage-button" data-action="${state.internal?'clientMode':'internalMode'}">${uiIcon('settings')}${localLabel(state.internal?'Revenir au projet':'Tarifs et marges',state.internal?'Zum Projekt':'Tarife und Margen')}</button>${state.quote?`<div class="pc-ui-menu-divider"></div><button class="chiffrage-button chiffrage-danger" data-action="delete">${uiIcon('trash')}${t('chiffrage.workspace.66e03d8bb9')}</button>`:''}</div></details></div></footer>`;
}

function offerSection() {
  let result;
  try { result=calculateQuote(state.draft,state.catalog); }
  catch(error) { return `<section class="chiffrage-section"><p class="chiffrage-warning">${escape(errorMessage(error))}</p></section>`; }
  const data=offerFromDraft(state.draft,result,state.catalog,{title:state.title,revision:state.revision??0,
    primeContact:state.teamContacts.find(person=>person.id===state.draft.prime_contact_id)});
  if(!data)return `<p class="chiffrage-warning">${localLabel('Complète les données du projet pour afficher l’aperçu.','Projektdaten ergänzen, um die Vorschau anzuzeigen.')}</p>`;
  return renderOfferDocument(data,{map:state.map,asset:assetUrl,label:localLabel,preview:true,
    formatNumber:value=>formatOfferNumber(value,document.documentElement.lang),
    money:value=>formatOfferMoney(value,document.documentElement.lang),showHeading:false});
}

function variantName(row) {
  const same = state.quotes.filter(item => Number(item.bfs_id) === Number(state.draft.bfs_id));
  return `${t('chiffrage.ui.variant')} ${same.findIndex(item => item.id === row.id) + 1} · ${row.title}`;
}
function comparisonLabel(row) {
  if(row.key==='investmentDiscount')return localLabel('Remise d’investissement','Investitionsrabatt');
  if (['modules', 'services'].includes(row.group) && row.label) {
    const item = row.label;
    const name = document.documentElement.lang === 'de' ? item.label_de || item.label_fr || item.label || t('chiffrage.ui.unavailableModule') :
      item.label_fr || item.label_de || item.label || t('chiffrage.ui.unavailableModule');
    const parent = item.vendor === 'abacus' && !String(item.item_code).endsWith('.1') ?
      (state.comparisonData ?? []).flatMap(row => row.catalog.items ?? []).find(row => row.vendor === 'abacus' && row.item_code === `${item.item_code.split('.')[0]}.1`) : null;
    const domain = parent ? (document.documentElement.lang === 'de' ? parent.label_de || parent.label_fr : parent.label_fr || parent.label_de) : '';
    return domain ? `${domain} · ${name}` : name;
  }
  if (row.kind === 'extra') return row.label.label;
  if (row.group === 'modules') return t('chiffrage.ui.unavailableModule');
  return t(`chiffrage.ui.${row.key}`);
}
function comparisonValue(value, row) {
  if(row.key==='investmentDiscount')return money(value);
  if (value == null) return `<span class="chiffrage-compare-muted">${t('chiffrage.ui.unspecified')}</span>`;
  if (row.kind === 'module') return `${t(value.selected ? 'chiffrage.yes' : 'chiffrage.no')}${value.selected ? `<span class="chiffrage-compare-subvalue">${money(value.investment)} · ${money(value.annual)} / ${t('chiffrage.ui.perYear')}</span>` : ''}`;
  if (row.kind === 'boolean') return t(value ? 'chiffrage.yes' : 'chiffrage.no');
  if (row.kind === 'service') return `${value.days == null ? t('chiffrage.ui.unspecified') : `${number(value.days)} ${t('chiffrage.days')}`}<span class="chiffrage-compare-subvalue">${money(value.amount)}</span>`;
  if (row.kind === 'extra') return `${money(value.investment)}<span class="chiffrage-compare-subvalue">${money(value.annual)} / ${t('chiffrage.ui.perYear')}</span>`;
  if (row.key === 'lcm') return escape(({ none: t('chiffrage.lcmNone'), gold: 'Gold', platinium: 'Platinum' })[value] ?? value);
  if (typeof value === 'boolean') return t(value ? 'chiffrage.yes' : 'chiffrage.no');
  return escape(typeof value === 'number' ? number(value) : value);
}
function comparisonSection() {
  let candidates=state.comparisonCandidates?.length?state.comparisonCandidates:state.quotes;
  const reference=state.comparisonReference;
  if(reference){const row={id:reference.id,title:reference.title,commune_name:reference.input.name,population:reference.input.dimensions?.population,archived:reference.archived,archive_reason:reference.archive_reason};candidates=[row,...candidates.filter(item=>item.id!==row.id)];}
  const ids=new Set(state.comparison),selected=(state.comparisonData??[]).filter(row=>ids.has(row.id));
  const picks=candidates.map(row=>`<label class="comparison-pick" data-comparison-candidate data-archived="${Boolean(row.archived)}" data-archive-reason="${archiveReason(row)??''}" ${row.archived&&!state.comparisonIncludeArchives?'hidden':''}><input type="checkbox" data-compare="${escape(row.id)}" ${ids.has(row.id)?'checked':''} ${!ids.has(row.id)&&ids.size>=comparisonLimit?'disabled':''}><span><strong>${escape(row.title)}</strong><small>${escape(row.commune_name)} · ${number(row.population)} ${localLabel('habitants','Einwohner')}${row.id===reference?.id?' · '+localLabel('Référence courante','Aktuelle Referenz'):''}${row.archived?' · '+archiveLabel(archiveReason(row),localLabel):''}</small></span></label>`).join('');
  return `<section class="chiffrage-compare"><div class="comparison-heading"><div><p class="chiffrage-kicker">${localLabel('Tes dossiers, ta sélection','Deine Dossiers, deine Auswahl')}</p><h2>${localLabel('Comparer les projets','Projekte vergleichen')}</h2><p class="chiffrage-helper">${localLabel('Choisis jusqu’à six dossiers, de la même commune ou d’autres communes. Rien n’est agrégé sans ta sélection.','Bis zu sechs Dossiers derselben oder verschiedener Gemeinden auswählen. Ohne Auswahl wird nichts zusammengefasst.')}</p></div><button class="chiffrage-button quiet" type="button" data-action="clearComparison">${localLabel('Vider la sélection','Auswahl leeren')}</button></div>
    <details class="comparison-selector" data-disclosure-key="comparison-selector" ${ids.size<2?'open':''}><summary>${localLabel('Choisir les dossiers','Dossiers auswählen')} · ${ids.size} / ${comparisonLimit}</summary><div class="comparison-select-filters"><label>${localLabel('Commune ou nom du dossier','Gemeinde oder Dossiername')}<input type="search" data-comparison-search value="${escape(state.comparisonSearch)}" placeholder="${localLabel('Rechercher…','Suchen…')}"></label><label class="comparison-include-archives"><input type="checkbox" data-comparison-archives ${state.comparisonIncludeArchives?'checked':''}>${localLabel('Inclure les archives','Archiv einbeziehen')}</label></div><div class="comparison-picks" data-comparison-candidates>${picks||`<p>${localLabel('Aucun dossier disponible.','Kein Dossier verfügbar.')}</p>`}</div></details>
    ${comparisonDashboard(selected,{label:localLabel,number,metrics:state.comparisonMetrics,mode:state.comparisonUnit,loading:state.comparisonLoading,canReuse:Boolean(state.draft&&!quoteReadOnly()&&!state.draft.historical&&state.comparisonReference?.id===(state.quote??'current-draft'))})}</section>`;
}
function renderComparison() {
  const disclosureState=new Map([...root.querySelectorAll('details[data-disclosure-key]')].map(node=>[node.dataset.disclosureKey,node.open]));
  boardController?.destroy();
  state.mode='compare';
  root.innerHTML=quoteNavigation('openComparison')+`<section class="comparison-page"><div class="chiffrage-secondary-heading"><button class="pc-ui-back" type="button" data-action="comparisonBack">${state.draft?localLabel('Retour au dossier','Zurück zum Dossier'):localLabel('Retour aux chiffrages','Zurück zu den Kalkulationen')}</button><button class="chiffrage-button" type="button" data-action="archives">${localLabel('Archives','Archiv')}</button></div>${comparisonSection()}</section>`;
  for(const node of root.querySelectorAll('details[data-disclosure-key]'))if(disclosureState.has(node.dataset.disclosureKey))node.open=disclosureState.get(node.dataset.disclosureKey);
  filterComparisonCandidates();
}
function refreshComparisonView(){
  if(state.mode==='compare')renderComparison();else if(state.mode==='editor'&&state.editorTab==='compare')renderEditor();
}
function filterComparisonCandidates(){
  state.comparisonSearch=root.querySelector('[data-comparison-search]')?.value??state.comparisonSearch;
  state.comparisonIncludeArchives=root.querySelector('[data-comparison-archives]')?.checked??state.comparisonIncludeArchives;
  const q=state.comparisonSearch.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
  const archived=state.comparisonIncludeArchives;
  root.querySelectorAll('[data-comparison-candidate]').forEach(node=>node.hidden=(!archived&&node.dataset.archived==='true')||!node.textContent.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().includes(q));
}
async function prepareComparison(){
  state.comparisonCandidates=await api('list',undefined,{scope:'all'});
}
function filterArchiveRows(){
  const q=(root.querySelector('[data-archive-search]')?.value??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase(),reason=root.querySelector('[data-archive-filter]')?.value??'';
  root.querySelectorAll('[data-archive-row]').forEach(node=>node.hidden=(reason&&node.dataset.archiveReason!==reason)||!node.textContent.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().includes(q));
}
function seedComparisonFromDraft(){
  let result=state.draft?.historical?state.historicalResult:null;if(!state.draft?.historical)try{result=calculateQuote(state.draft,state.catalog);}catch{}
  const reference={id:state.quote??'current-draft',title:state.title,input:structuredClone(state.draft),result,catalog:state.catalog,versions:{...state.versions},revision:state.revision,live:!state.draft?.historical,isReference:true,dirty:state.dirty,source_kind:state.draft?.historical?'historical':'native',historical_evidence:state.historicalEvidence,archived:state.quoteArchived,archive_reason:state.quoteArchiveReason};
  state.comparisonReference=reference;
  state.comparison=[reference.id,...state.comparison.filter(id=>id!==reference.id)].slice(0,comparisonLimit);
  state.comparisonData=[reference,...(state.comparisonData??[]).filter(row=>row.id!==reference.id)];
  state.comparisonSearch='';if(reference.archived)state.comparisonIncludeArchives=true;
}
async function renderArchives(){
  boardController?.destroy();
  const rows=await api('list',undefined,{scope:'archived'});
  state.mode='archives';state.archives=rows;
  root.innerHTML=quoteNavigation('archives')+`<section class="comparison-page"><div class="comparison-heading"><div><h2>${localLabel('Archives','Archiv')}</h2><p class="chiffrage-helper">${localLabel('Les dossiers sont conservés avec leurs offres et leurs liens.','Die Dossiers bleiben mit Angeboten und Links erhalten.')}</p></div><button class="pc-ui-back" type="button" data-action="list">${localLabel('Retour aux chiffrages','Zurück zu den Kalkulationen')}</button></div><p class="chiffrage-status" role="status"></p><div class="archive-filters"><label class="archive-search">${localLabel('Rechercher un dossier archivé','Archiviertes Dossier suchen')}<input type="search" data-archive-search></label><label>${localLabel('Motif','Grund')}<select data-archive-filter><option value="">${localLabel('Tous les motifs','Alle Gründe')}</option>${archiveReasonOptions('',localLabel)}</select></label></div><div class="archive-list">${rows.map(row=>`<article class="archive-row" data-archive-row data-archive-reason="${archiveReason(row)}"><div><h3>${escape(row.title)}</h3><p>${escape(row.commune_name)} · ${escape(state.board.column_titles[quoteStage(row)])} · ${number(row.population)} ${localLabel('habitants','Einwohner')}</p></div>${isHistorical(row)?`<p>Reprise historique · Flammes 🔥 · 🔒</p>`:`<label class="archive-reason-field">${localLabel('Motif de l’archive','Archivgrund')}<select data-archive-reason data-id="${escape(row.id)}">${archiveReasonOptions(archiveReason(row),localLabel)}</select></label>`}<div><button class="chiffrage-button" type="button" data-action="open" data-id="${escape(row.id)}">${localLabel('Ouvrir','Öffnen')}</button>${isHistorical(row)?'':`<button class="chiffrage-button" type="button" data-action="restoreArchive" data-id="${escape(row.id)}">${localLabel('Restaurer','Wiederherstellen')}</button>`}</div></article>`).join('')||`<p>${localLabel('Aucun dossier archivé.','Keine archivierten Dossiers.')}</p>`}</div></section>`;
}

let publicationRequest=0;
function draftPublicOffer(){
  try{const result=calculateQuote(state.draft,state.catalog);return result.status==='incomplete'?null:offerFromDraft(state.draft,result,state.catalog,{title:state.title,revision:state.revision});}catch{return null;}
}
function draftPublicationComparison(){return comparePublicOffers(draftPublicOffer(),state.publication?.reference?.offer);}
function publicationNeedsSave(){return state.dirty||comparePublicOffers(draftPublicOffer(),state.publication?.saved_offer).state!=='same';}
const publicationChangeLabels={identity:['Projet et habitants','Projekt und Einwohner'],scope:['Modules retenus','Gewählte Module'],options:['Options proposées','Angebotene Optionen'],services:['LCM et hébergement','LCM und Hosting'],contacts:['Interlocuteurs','Ansprechpersonen'],comment:['Commentaire client','Kundenkommentar'],date:["Date de l’offre",'Angebotsdatum'],prices:['Chiffrage détaillé','Detaillierte Kalkulation']};
function publicationBanner(){
  if(!state.quote)return '';
  const p=state.publication,key=`${state.quote}/${state.revision}`,valid=state.publicationKey===key;
  const unknown=!valid||!p,external=valid&&p&&p.saved_revision!==state.revision;
  const comparison=draftPublicationComparison(),row=p?.links?.find(row=>row.id===p.reference?.link_id);
  const same=!unknown&&!external&&row&&comparison.state==='same';
  const title=unknown?localLabel('État du lien client à vérifier','Kundenlink prüfen'):external?localLabel('Ce dossier a changé dans une autre session','Dossier in einer anderen Sitzung geändert'):!row?localLabel('Aucune offre client active','Kein aktives Kundenangebot'):same?localLabel('Lien client à jour','Kundenlink aktuell'):localLabel('Attention : le lien client diffère du chiffrage','Achtung: Kundenlink weicht von der Kalkulation ab');
  const version=row?`${row.public_version}r${row.revision}`:'';
  const deltas=comparison.delta?['investment','annual'].filter(k=>Math.abs(comparison.delta[k])>=.005).map(k=>`${k==='investment'?localLabel('Investissement','Investition'):localLabel('Annuel','Jährlich')} : ${comparison.delta[k]>0?'+':''}${money(comparison.delta[k])}${k==='annual'?' / an':''}`).join(' · '):'';
  return `<section class="chiffrage-publication ${same?'is-current':'is-warning'}" aria-label="${localLabel('Publication client','Kundenveröffentlichung')}"><div><strong>${title}</strong><p>${unknown?localLabel('Le statut n’est pas encore confirmé. Vérifie avant de partager.','Status noch nicht bestätigt. Vor dem Teilen prüfen.'):external?localLabel('Recharge le dossier avant de publier ; tes saisies restent à l’écran.','Dossier vor Veröffentlichung neu laden; deine Eingaben bleiben sichtbar.'):row?escape(version)+' · '+(same?localLabel('Même contenu client, même si les numéros de révision diffèrent.','Gleicher Kundeninhalt, auch bei unterschiedlichen Revisionsnummern.'):localLabel('Le client voit la publication figée, pas tes dernières modifications.','Der Kunde sieht die eingefrorene Veröffentlichung, nicht deine letzten Änderungen.')):localLabel('Enregistrer ne publie pas l’offre.','Speichern veröffentlicht das Angebot nicht.')}</p>${!same&&!unknown&&!external&&deltas?`<p class="chiffrage-publication-delta">${escape(deltas)} · ${localLabel('chiffrage actuel − lien publié','aktuelle Kalkulation − veröffentlichter Link')}</p>`:''}${!same&&row&&!unknown&&!external&&comparison.changes?.length?`<details data-disclosure-key="publication-diff"><summary>${localLabel('Voir les différences','Unterschiede ansehen')}</summary><ul>${comparison.changes.map(key=>`<li>${localLabel(...publicationChangeLabels[key])}</li>`).join('')}</ul></details>`:''}<span data-publication-status role="status"></span></div><div class="chiffrage-publication-actions"><button class="chiffrage-button" data-action="checkPublication">${localLabel('Vérifier','Prüfen')}</button>${row?`<button class="chiffrage-button" data-action="manageShares" data-id="${escape(state.quote)}">${localLabel('Voir les liens','Links ansehen')}</button>`:''}${!same&&!unknown&&!external&&!quoteReadOnly()?`<button class="chiffrage-button primary" data-action="publishCurrentInline" ${comparison.state==='incomplete'?'disabled':''}>${publicationNeedsSave()?localLabel('Enregistrer et publier','Speichern und veröffentlichen'):localLabel('Publier cette version','Diese Version veröffentlichen')}</button>`:''}</div></section>`;
}
function refreshPublicationBanner(){
  const node=root.querySelector('[data-publication-banner]');if(!node||state.mode!=='editor')return;
  const markup=publicationBanner();if(node.dataset.publicationMarkup===markup)return;node.dataset.publicationMarkup=markup;
  const opened=node.querySelector('details')?.open;node.innerHTML=markup;if(opened&&node.querySelector('details'))node.querySelector('details').open=true;
}
async function refreshPublicationState(){
  if(!state.quote||state.draft?.historical)return;
  const id=state.quote,key=`${id}/${state.revision}`,ticket=++publicationRequest;
  state.publicationLoading=true;
  try{const data=await api('publicationState',undefined,{id});if(ticket!==publicationRequest||state.quote!==id)return;state.publication=data;state.publicationKey=key;}
  catch{if(ticket===publicationRequest){state.publication=null;state.publicationKey=key;}}
  finally{if(ticket===publicationRequest){state.publicationLoading=false;refreshPublicationBanner();}}
}



function lineLabel(line) {
  const key=line.family==='prestations_module' ? line.item_code : `${line.family}/${line.product}/${line.item_code}`;
  const item=state.catalog.items.find(item=>moduleId(item)===key);
  const label=document.documentElement.lang === 'de' ? item?.label_de || item?.label_fr : item?.label_fr || item?.label_de;
  if(label && (line.family==='prestations_module' || line.family==='abacus' || line.family==='innosolv'))
    return `${line.product==='Versorger' || line.item_code.includes('/Versorger/') ? localLabel('Énergie · ','Energie · ') : ''}${label}`;
  if(document.documentElement.lang !== 'de') return line.label;
  if(item?.label_de)return item.label_de;
  if(line.family==='prestations')return serviceTypes.find(([id])=>id===line.item_code)?.[2] ?? line.label;
  if(line.family==='pce')return line.item_code==='interface' ? 'ProConcept–innosolv Schnittstelle' :
    t(line.item_code==='finances'?'chiffrage.finances':'chiffrage.payroll');
  return line.label;
}

function lineDetail() {
  let result;
  try { result = calculateQuote(state.draft, state.catalog); }
  catch { return ''; }
  const ordered = [...result.lines].sort((a, b) => {
    const rank = line => {
      const position = result.lines.indexOf(line);
      if (line.family === 'prestations_module') {
        const parent = result.lines.find(item =>
          `${item.family}/${item.product}/${item.item_code}` === line.item_code);
        return parent ? rank(parent) + .1 : 2000 + position;
      }
      if (line.family === 'innosolv') return moduleOrder({ vendor: 'innosolv',
        item_code: line.item_code });
      if (line.family === 'abacus') return 1000 + moduleOrder({ vendor: 'abacus',
        item_code: line.item_code });
      return 2000 + position;
    };
    return rank(a) - rank(b);
  });
  return `<details class="chiffrage-section" data-disclosure-key="analysis-lines"><summary>${t('chiffrage.detail')}</summary>
    <div class="chiffrage-table-scroll"><table class="chiffrage-detail chiffrage-line-detail"><thead><tr>
      <th>${t('chiffrage.modules')}</th>${state.internal ? '<th>SW-ID / ID</th>' : ''}<th>${t('chiffrage.quantity')}</th><th>${t('chiffrage.investment')}</th>
      <th>${t('chiffrage.annual')} PV</th>${state.internal ? `<th>${t('chiffrage.annual')} PA</th><th>${t('chiffrage.annualMargin')}</th><th>${t('chiffrage.catalog', { version: '' })}</th>` : ''}
    </tr></thead><tbody>${ordered.map(line => `<tr>
      <td data-label="${t('chiffrage.modules')}">${line.family === 'prestations_module' ? '↳ ' + t('chiffrage.moduleServices') + ' · ' : ''}${escape(lineLabel(line))}${line.supplier ? `<small> · ${escape(line.supplier)}</small>` : ''}</td>${state.internal ? `<td data-label="SW-ID / ID">${escape(line.item_code ?? '—')}</td>` : ''}<td data-label="${t('chiffrage.quantity')}">${line.selected_days == null ? line.quantity ?? '—' : `${number(line.selected_days)} j.`}</td>
      <td data-label="${t('chiffrage.investment')}">${money(line.investment_pv)}</td><td data-label="${t('chiffrage.annual')} PV">${money(line.annual_pv)}</td>
      ${state.internal ? `<td data-label="${t('chiffrage.annual')} PA">${money(line.annual_pa)}</td><td data-label="${t('chiffrage.annualMargin')}">${money(line.annual_pa == null ? null : (line.annual_pv ?? 0) - line.annual_pa)}</td>` : ''}
      ${state.internal ? `<td data-label="${t('chiffrage.catalog', { version: '' })}">${escape(line.explanation?.source ?? '—')}${line.explanation?.kind ? ` · ${escape(line.explanation.kind)}` : ''}
        ${!state.internal || line.license_value == null ? '' : ` · ${t('chiffrage.theoreticalBase')} ${money(line.license_value)}`}
        ${!state.internal || line.overrides?.pa == null ? '' : ` · ${t('chiffrage.manualPa')}`}
        ${line.overrides?.pv == null ? '' : ` · ${t('chiffrage.manualPv')}`}
        ${line.overrides?.investment == null ? '' : ` · ${t('chiffrage.theoreticalPv')} ${money(line.calculated_investment)}`}</td>` : ''}</tr>`).join('')}</tbody></table></div></details>`;
}

function renderHistoricalEditor({resetScroll=false}={}) {
  const scroll=window.scrollY;state.mode='editor';syncEditorAddress();boardController?.destroy();
  const disclosures=new Map([...root.querySelectorAll('details')].filter(n=>n.querySelector('summary')).map(n=>[n.querySelector('summary').textContent,n.open]));
  root.innerHTML=`<div class="chiffrage-editor">${workspaceNavigation()}<div class="chiffrage-actions"><button class="chiffrage-button" data-action="archives">Archives</button><button class="chiffrage-button" data-editor-tab="${state.editorTab==='compare'?'composer':'compare'}">${state.editorTab==='compare'?'Retour à la reprise':'Comparer les projets'}</button></div><div class="chiffrage-workspace">${workspaceHero()}<p class="chiffrage-status" role="status"></p>${state.editorTab==='compare'?`<div id="chiffrage-panel-compare" data-tab-panel="compare" tabindex="-1">${comparisonSection()}</div>`:historicalDocument(state.draft,{money:value=>value==null?'—':number(value,{maximumFractionDigits:2})+' CHF',number,evidence:state.historicalEvidence})}</div></div>`;
  for(const node of root.querySelectorAll('details')){const key=node.querySelector('summary')?.textContent;if(disclosures.has(key))node.open=disclosures.get(key);}
  if(state.editorTab==='compare')filterComparisonCandidates();restoreWorkspaceScroll(window,scroll,{opening:resetScroll});
  if(!state.map)void loadTerritory();void loadCoat(state.draft);
}
function renderEditor({resetScroll=false}={}) {
  if(state.draft&&!state.draft.historical&&consolidateTechnique(state.draft,state.catalog)&&!quoteReadOnly())state.dirty=true;
  if(state.draft?.historical){renderHistoricalEditor({resetScroll});return;}
  const mobilePanel = root.querySelector('details.chiffrage-mobile-summary');
  if (mobilePanel) state.mobileSummaryOpen = mobilePanel.open;
  const scroll = window.scrollY;
  const disclosureState = new Map([...root.querySelectorAll('details[data-disclosure-key]')].map(node=>[node.dataset.disclosureKey,node.open]));
  const searches = new Map([...root.querySelectorAll('[data-module-search]')].map(node=>[node.dataset.moduleSearch,node.value]));
  state.mode = 'editor';
  state.editorTab=({prestations:'composer',analysis:'offer'})[state.editorTab]??state.editorTab;
  syncEditorAddress();
  state.internal=state.editorTab==='rates';
  const tabs = [['composer',localLabel('Projet','Projekt')],['modules',localLabel('Modules','Module')],['offer',localLabel('Offre','Angebot')]];
  const legacy=state.quote && (Object.entries(state.activeVersions).some(([key,id])=>state.versions[key]!==id));
  boardController?.destroy();
  const financialPanel=summary();
  const workflow=quoteReadOnly()?`<p class="chiffrage-readonly-notice" role="status">${state.quoteArchived?localLabel('Dossier archivé · restaure-le depuis Archives pour le modifier.','Archiviertes Dossier · zum Bearbeiten im Archiv wiederherstellen.'):localLabel('Lecture seule · pour modifier ce dossier, déplace sa carte dans le Kanban.','Schreibgeschützt · zum Bearbeiten die Karte im Kanban verschieben.')}</p>`:'';
  root.innerHTML = `<div class="chiffrage-editor">${workspaceNavigation()}${workspaceActions()}<div data-publication-banner>${publicationBanner()}</div><div class="chiffrage-workspace"><div id="chiffrageContext">${workspaceHero()}</div><div id="chiffrageMobileSummary">${mobileSummary()}</div>${workflow}${workspaceTabs(tabs,state.editorTab,t('chiffrage.workspace.dd4e272518'))}<div data-completion-container>${completionPanel()}</div>${legacy?`<details class="chiffrage-standard-notice" data-disclosure-key="legacy"><summary>${localLabel('Ancien standard · tarifs d’origine conservés','Älterer Standard · ursprüngliche Tarife erhalten')}</summary><p>${localLabel('Cette variante conserve ses tarifs. Tu peux créer une variante avec les références actuelles et tes valeurs saisies.','Diese Variante behält ihre Tarife. Eine neue Variante kann die aktuellen Referenzen mit deinen Eingaben verwenden.')}</p><button class="chiffrage-button" data-action="upgrade">${localLabel('Créer la variante actuelle','Aktuelle Variante erstellen')} →</button></details>`:''}<div class="chiffrage-layout${state.editorTab==='offer'||state.editorTab==='compare'?' chiffrage-layout-wide':''}">
    <div class="chiffrage-fields"><div class="chiffrage-tab-panel" id="chiffrage-panel-composer" tabindex="-1" data-tab-panel="composer" ${state.editorTab==='composer'?'':'hidden'}>${composerSection()}</div>
    <div class="chiffrage-tab-panel" id="chiffrage-panel-modules" tabindex="-1" data-tab-panel="modules" ${state.editorTab==='modules'?'':'hidden'}>${productSection()}</div>
    <div class="chiffrage-tab-panel" id="chiffrage-panel-offer" tabindex="-1" data-tab-panel="offer" ${state.editorTab==='offer'?'':'hidden'}><details class="chiffrage-offer-tools" data-disclosure-key="client-comment"><summary>${localLabel(state.draft.client_comment?'Commentaire pour le client':'Ajouter un commentaire pour le client',state.draft.client_comment?'Kommentar für den Kunden':'Kommentar für den Kunden hinzufügen')}</summary><label class="chiffrage-client-comment-editor">${localLabel('Commentaire visible dans l’offre, le lien client et les PDF','Kommentar im Angebot, Kundenlink und in den PDFs')}<textarea data-client-offer-comment rows="5" maxlength="8000" ${quoteReadOnly()?'disabled':''}>${escape(state.draft.client_comment??'')}</textarea><small>${localLabel('Les notes internes restent privées. Pour partager une modification, enregistre puis publie une nouvelle version.','Interne Notizen bleiben privat. Änderungen speichern und eine neue Version veröffentlichen.')}</small></label></details><details class="chiffrage-offer-tools" data-disclosure-key="offer-tools"><summary>${localLabel('Préparer les options','Optionen vorbereiten')} · ${state.draft.client_options?.length??0}</summary><div id="chiffrageOptionEditor">${offerOptionsEditor(state.draft,state.catalog,localLabel,money)}</div></details>${advice('offer')}<div id="chiffrageOffer">${offerSection()}</div><details class="chiffrage-offer-tools" data-disclosure-key="offer-detail"><summary>${localLabel('Détail interne du chiffrage','Interne Kalkulationsdetails')}</summary><div id="chiffrageDetail">${lineDetail()}</div></details></div>
    <div class="chiffrage-tab-panel" id="chiffrage-panel-compare" tabindex="-1" data-tab-panel="compare" ${state.editorTab==='compare'?'':'hidden'}><div class="chiffrage-secondary-heading"><button class="chiffrage-inline" data-editor-tab="composer">← ${localLabel('Revenir au projet','Zum Projekt')}</button></div>${comparisonSection()}</div>
    ${state.internal ? `<div class="chiffrage-tab-panel" id="chiffrage-panel-rates" tabindex="-1" data-tab-panel="rates" ${state.editorTab==='rates'?'':'hidden'}><div class="chiffrage-secondary-heading"><button class="chiffrage-inline" data-editor-tab="composer">← ${localLabel('Revenir au projet','Zum Projekt')}</button><h2>${localLabel('Tarifs et marges','Tarife und Margen')}</h2><p>${localLabel('Ajustements propres à ce chiffrage ; ses références tarifaires restent versionnées.','Anpassungen für diese Kalkulation; ihre Tarifreferenzen bleiben versioniert.')}</p></div><div class="chiffrage-workspace-tools">${catalogButton()}</div>${internalMargins()}${rateInventory()}${state.quote ? `<div class="chiffrage-section"><button class="chiffrage-button" data-action="exportInternal">${t('chiffrage.exportInternal')}</button></div>` : ''}</div>`:''}
    </div><div id="chiffrageSummary">${financialPanel}</div></div></div></div>`;
  const publicationNode=root.querySelector('[data-publication-banner]');if(publicationNode)publicationNode.dataset.publicationMarkup=publicationBanner();
  if(quoteReadOnly()){root.querySelectorAll('.chiffrage-fields input,.chiffrage-fields select,.chiffrage-fields textarea,.chiffrage-fields button:not([data-scope-toggle])').forEach(node=>{if(!node.closest('[data-tab-panel="compare"]'))node.disabled=true;});}
  for (const node of root.querySelectorAll('details[data-disclosure-key]')) if(disclosureState.has(node.dataset.disclosureKey))node.open=disclosureState.get(node.dataset.disclosureKey);
  for(const node of root.querySelectorAll('[data-module-search]'))if(searches.has(node.dataset.moduleSearch)){node.value=searches.get(node.dataset.moduleSearch);node.dispatchEvent(new Event('input',{bubbles:true}));}
  if(state.editorTab==='compare')filterComparisonCandidates();
  restoreWorkspaceScroll(window,scroll,{opening:resetScroll});
  if (!state.map) void loadTerritory();
  void loadCoat(state.draft);
  if(state.quote&&state.publicationKey!==`${state.quote}/${state.revision}`&&!state.publicationLoading)void refreshPublicationState();
}
function refreshFinancials() {
  refreshPublicationBanner();
  refreshGuidance();
  let discountAmounts;try{discountAmounts=calculateQuote(state.draft,state.catalog).summary;}catch{}
  if(discountAmounts){for(const key of ['investmentTarget','investmentDiscount']){const node=root.querySelector(`[data-field="${key}"]`);if(node&&node!==document.activeElement)node.value=key==='investmentTarget'?(state.draft.investmentTarget??discountAmounts.investment):discountAmounts.investment_discount;}const mode=root.querySelector('[data-discount-mode]');if(mode)mode.textContent=state.draft.investmentTarget!=null?localLabel('Cible fixe · la remise suit le périmètre.','Festes Ziel · Rabatt folgt dem Umfang.'):localLabel('Remise fixe · le net suit le périmètre.','Fester Rabatt · Netto folgt dem Umfang.');}
  const incompleteItems=currentCompletion();
  const checklist=root.querySelector('[data-completion-container]');
  if(checklist){const open=checklist.querySelector('details')?.open;checklist.innerHTML=completionPanel(incompleteItems);if(open&&checklist.querySelector('details'))checklist.querySelector('details').open=true;}
  root.querySelectorAll('[data-missing-days]').forEach(node=>{const missing=incompleteItems.some(item=>item.field===node.dataset.field);node.dataset.missingDays=String(missing);node.setAttribute('aria-invalid',String(missing));const status=node.closest('.chiffrage-module-service')?.querySelector('[data-day-status]');if(status)status.hidden=!missing;});
  const sqlMissing=incompleteItems.some(item=>item.kind==='technical'&&item.code==='sql');
  root.querySelectorAll('[data-sql-warning]').forEach(node=>node.hidden=!sqlMissing);
  root.querySelectorAll('.is-completion-target').forEach(node=>{if(!incompleteItems.some(item=>item.field===node.dataset.field))node.classList.remove('is-completion-target');});
  if(state.messageResolver){state.message=state.messageResolver();const status=root.querySelector('.chiffrage-status');if(status)status.textContent=state.message;}

  let currentResult;
  try { currentResult = calculateQuote(state.draft, state.catalog); } catch { /* Display unknown amounts. */ }
  if(state.draft.oracle){try{const prices=calculateOracle(state.draft.oracle,state.catalog.parameters.oracle);for(const [key,part] of [['investmentOverride',prices.investment],['annualOverride',prices.annual]]){const node=root.querySelector(`[data-field="oracle.${key}"]`),hint=root.querySelector(`[data-oracle-price="${key}"]`);if(node)node.placeholder=part.calculated_value==null?localLabel('Tarif manquant','Tarif fehlt'):number(Math.round(part.calculated_value));if(hint)hint.textContent=state.draft.oracle[key]!=null?localLabel('Prix forcé','Manueller Preis'):part.calculated_value==null?localLabel('Tarif manquant : prix à préciser','Tarif fehlt: Preis ergänzen'):localLabel('Calculé : ','Berechnet: ')+money(part.calculated_value);}}catch{}}
  root.querySelectorAll('[data-module-price]').forEach(node => {
    const item=state.catalog.items.find(item=>`${item.vendor}/${item.product}/${item.item_code}`===node.dataset.modulePrice);
    const line = currentResult?.lines.find(line => `${line.family}/${line.product}/${line.item_code}` === node.dataset.modulePrice) ?? (item?previewModule(state.draft,state.catalog,item):null);
    node.textContent = money(line?.annual_pv);
  });
  root.querySelectorAll('[data-rollup-vendor]').forEach(node=>node.innerHTML=rollupMarkup(moduleRollup(currentResult,node.dataset.rollupVendor)));
  root.querySelectorAll('[data-rollup-kind]').forEach(node=>{const family=node.dataset.rollupKind==='partners'?'partenaires':'prime';const rows=(currentResult?.lines??[]).filter(row=>row.family===family&&row.category!=='hosting');node.innerHTML=rollupMarkup({days:rows.reduce((sum,row)=>sum+(row.selected_days??0)*(row.quantity??1),0),investment:rows.reduce((sum,row)=>sum+(row.investment_pv??0),0),annual:rows.reduce((sum,row)=>sum+(row.annual_pv??0),0),incomplete:!currentResult});});
  root.querySelectorAll('[data-implementation-summary]').forEach(node=>node.innerHTML=implementationRows());
  const marginPanel=root.querySelector('.chiffrage-internal-margins');if(marginPanel)marginPanel.outerHTML=internalMargins();
  const context=root.querySelector('#chiffrageContext');
  if (context && !context.contains(document.activeElement)) {const openKeys=[...context.querySelectorAll('details[open]')].map(node=>node.dataset.disclosureKey);context.innerHTML=workspaceHero();for(const key of openKeys){const node=context.querySelector(`[data-disclosure-key="${key}"]`);if(node)node.open=true;}}
  refreshFinancialSummary();

  const detail=root.querySelector('#chiffrageDetail');
  if (detail) detail.innerHTML=lineDetail();
  const offer=root.querySelector('#chiffrageOffer');
  if(offer){const optionsOpen=offer.querySelector('.prime-offer-options-disclosure')?.open;offer.innerHTML=offerSection();if(optionsOpen&&offer.querySelector('.prime-offer-options-disclosure'))offer.querySelector('.prime-offer-options-disclosure').open=true;}
  let gpLine; try {gpLine=calculateQuote(state.draft,state.catalog).lines.find(row=>row.explanation?.kind==='project_management');} catch {}
  root.querySelectorAll('[data-extra-total]').forEach(node=>{const [kind,index]=node.dataset.extraTotal.split('.');node.textContent=t('chiffrage.calculatedInvestment')+' '+money(extraInvestment(state.draft[kind][index]));});
  for (const [attribute, render] of [['extraTitle', row => row.label || t('chiffrage.lineLabel')], ['extraSummary', row => money(extraInvestment(row))], ['extraAnnual', row => `${money(row.annual_pv)} / ${t('chiffrage.ui.perYear')}`]]) {
    const name = attribute.replace(/[A-Z]/g, c => '-' + c.toLowerCase());
    root.querySelectorAll(`[data-${name}]`).forEach(node => {
      const [kind,index] = node.dataset[attribute].split('.');
      node.textContent = render(state.draft[kind][index]);
    });
  }
  root.querySelectorAll('[data-gp-explanation]').forEach(node=>node.textContent=gpExplanation(gpLine));
  root.querySelectorAll('[data-gp-total]').forEach(node=>node.textContent=money(gpLine?.investment_pv));
  root.querySelectorAll('[data-service-total]').forEach(node=>{
    const row=state.draft.services.find(line=>line.item_code===node.dataset.serviceTotal);
    if(row?.investment_override==null)[...root.querySelectorAll('[data-service-exception]')].find(item=>item.dataset.serviceException===node.dataset.serviceTotal)?.remove();
    const days=displayedServiceDays(row,state.catalog);
    node.textContent=money(row?.investment_override ?? (days == null ? null : days*(row?.unit_day_rate??dayRate())));
  });
}

function setValue(path, raw, isCheckbox = false) {
  if(path==='investmentTarget'){state.draft.investmentTarget=raw===''?null:Number(raw);state.dirty=true;return;}
  if(path==='investmentDiscount'){state.draft.investmentTarget=null;state.draft.investmentDiscount=raw===''?0:Number(raw);state.dirty=true;return;}
  if (path === 'title') { state.title = raw; if(!state.quote)state.dirty=true; const title=root.querySelector('.chiffrage-rename>summary>span');if(title)title.textContent=raw; return; }
  state.dirty = true;
  const parts = path.split('.');
  if (parts[0] === 'service' || parts[0] === 'moduleService') {
    const module = parts[0] === 'moduleService';
    const list = module ? state.draft.moduleServices : state.draft.services;
    const key = parts.slice(1, -1).join('.');
    let row = list.find(item => item.item_code === key);
    if (!row) { row = { family: module ? 'prestations_module' : 'prestations',
      item_code: key, label: module ? key : serviceTypes.find(x => x[0] === key)?.[1] ?? key,
      level: 'standard' }; list.push(row); }
    const prop = parts.at(-1) === 'override' ? 'investment_override' : parts.at(-1);
    row[prop] = prop === 'level' ? raw : raw === '' ? null : Number(raw);
    if(!module && prop==='days')delete row.investment_override;
    return;
  }
  if (parts[0] === 'primeLines' || parts[0] === 'partners') {
    const row = state.draft[parts[0]][Number(parts[1])];
    row[parts[2]] = ['label', 'item_code', 'supplier', 'note'].includes(parts[2]) ? raw :
      raw === '' ? null : Number(raw);
    if (row.item_code === 'prime-mandats-finance' && parts[2] === 'quantity') {
      const integrated=state.draft.primeLines.find(item=>item.item_code==='prime-mandats-integres');
      if (integrated) integrated.quantity=Math.min(integrated.quantity??1,row.quantity??0);
    }
    if (row.item_code === 'prime-mandats-integres' && parts[2] === 'quantity') {
      const mandate=state.draft.primeLines.find(item=>item.item_code==='prime-mandats-finance');
      row.quantity=Math.min(row.quantity??0,mandate?.quantity??0);
    }
    return;
  }
  if (parts[0] === 'modules') {
    state.draft.modules[Number(parts[1])][parts[2]] = raw === '' ? null : Number(raw);
    return;
  }
  if (parts[0] === 'commercial') {
    state.draft.commercial ??= {};
    state.draft.commercial[parts[1]] = raw === '' ? null :
      Number(raw) / (parts[1] === 'dayRate' ? 1 : 100);
    return;
  }
  if (parts.length === 2) {
    state.draft[parts[0]] ??= {};
    if (path === 'dimensions.population') {
      updatePopulation(state.draft.dimensions, raw === '' ? 0 : Number(raw), licensedPopulation,{keep:keptGuidanceFields(state.draft)});
      for (const key of ['licensedPopulation', 'meters', 'taxes', 'employees']) {
        const input = root.querySelector(`[data-field="dimensions.${key}"]`);
        if (input) input.value = state.draft.dimensions[key] ?? '';
      }
      if (state.draft.sql.users == null) for (const input of root.querySelectorAll('[data-field="sql.users"]'))
        input.value=suggestedSqlUsers(state.draft.dimensions.population,state.catalog.parameters.sql.suggestion);
      const lcm=calculateLcm(state.draft.dimensions.population,state.catalog.parameters.lcm,state.draft.lcm);
      for (const key of ['gold','platinium']) if(state.draft.lcm[key]==null)
        for(const input of root.querySelectorAll(`[data-field="lcm.${key}"]`))input.value=lcm[key]?.effective_value??'';
      return;
    }
    state.draft[parts[0]][parts[1]] = path === 'lcm.selection' ? raw :
      isCheckbox ? Boolean(raw) : raw === '' ? null : Number(raw);
  }
}

function changeProduct(key, checked, render = true) {
  if(render)state.dirty=true;
  const previousModules=structuredClone(state.draft.modules), previousServices=structuredClone(state.draft.moduleServices);
  if (key === 'innosolv' && !checked) state.draft.energy = false;
  state.draft.products = checked ? [...state.draft.products, key] :
    state.draft.products.filter(value => value !== key);
  state.draft.modules = state.draft.modules.filter(item => state.draft.products.includes(item.vendor));
  if (checked) for (const item of state.catalog.items.filter(item =>
    item.vendor === key && defaultModule(item,state.catalog,state.draft.reference?.id) &&
    item.product === (key === 'innosolv' ? 'Gemeinde' : 'ERP') &&
    (item.item_code !== '129' || state.draft.canton !== 'VD') &&
    (item.item_code !== '129VD' || state.draft.canton === 'VD'))) {
    state.draft.modules.push({ vendor: item.vendor, product: item.product,
      item_code: item.item_code });
    addModuleService(`${item.vendor}/${item.product}/${item.item_code}`);
  }
  if (checked && key === 'innosolv') for (const [product, code] of [['abacus','21'],['pce','22']]) {
    if (state.draft.products.includes(product) && state.catalog.items.some(item =>
      item.vendor === 'innosolv' && item.product === 'Gemeinde' && item.item_code === code)) {
      state.draft.modules.push({ vendor: 'innosolv', product: 'Gemeinde', item_code: code });
      addModuleService(`innosolv/Gemeinde/${code}`);
    }
  }
  state.draft.moduleServices = state.draft.moduleServices.filter(item =>
    state.draft.modules.some(module => item.item_code ===
      `${module.vendor}/${module.product}/${module.item_code}`));
  retainRemoved(state.draft, previousModules, previousServices);
  if (render) renderEditor();
}

let erpSelectionRequest=0;
async function chooseErp(choice, render = true) {
  const request=++erpSelectionRequest,draft=state.draft;
  let catalog=state.catalog,versions=state.versions,active=null;
  if(render&&['abacus','both'].includes(choice)&&!draft.products.includes('abacus')){
    active=await api('catalog');
    if(request!==erpSelectionRequest||state.draft!==draft)return;
    if(active.active.abacus&&active.active.abacus!==versions.abacus){
      versions={...versions,abacus:active.active.abacus};
      const mixed=await api('catalog',undefined,{versions:JSON.stringify(versions)});
      if(request!==erpSelectionRequest||state.draft!==draft)return;
      catalog=mixed.catalog;
    }
  }
  const selected=erpSelection(state.draft,catalog,choice,{reference:render});
  state.catalog=catalog;state.versions=versions;state.draft=selected;
  if(active)state.activeVersions=active.active;
  if(render){state.dirty=true;renderEditor();}
}

async function load({restoreRoute=false}={}) {
  if (state.loaded) { if(state.pendingCommune){await openPendingCommune();return;} const route=quoteRoute(location.href);if(route.id&&route.id!==state.quote)await open(route.id,{tab:route.tab});else if(route.id&&state.draft)await selectEditorTab(route.tab);else if(!route.id&&state.mode==='editor'){if(restoreRoute)renderList();else renderEditor();}else if(!route.id&&restoreRoute&&state.mode==='list')focusBoardStage(boardStageFromUrl(location.href));return; }
  if (state.loading) return state.loading;
  state.loading = (async () => {
    root.innerHTML = `<p>${t('chiffrage.loading')}</p>`;
    try {
    await api('status');
    state.authenticated = true;
    const [catalog,board,team]=await Promise.all([api('catalog'),api('board'),api('teamContacts')]);
    state.teamContacts=team;
    const quotes=board.quotes;state.board=board;
    state.versions = catalog.active;
    state.activeVersions = catalog.active;
    state.activePrimeOptions = catalog.catalog?.parameters?.prime_options ?? [];
    state.catalog = catalog.catalog;
    state.quotes = quotes;
    state.loaded = true;
    const linked=quoteRoute(location.href),linkedId=linked.id;
    renderList();
    if(state.pendingCommune)await openPendingCommune();else if(linkedId)await open(linkedId,{tab:linked.tab});
    } catch (error) {
    notice(() => error.status === 401 ? '' : t('chiffrage.unavailable'), error.status !== 401);
    state.error = error.status !== 401;
    renderLogin();
    } finally { state.loading = null; }
  })();
  return state.loading;
}

async function open(id,{tab='composer',push=false}={}) {
  ++publicationRequest;state.publication=null;state.publicationKey=null;state.publicationLoading=false;
  const row = await api('quote', undefined, { id });
  state.quote = row.id; state.revision = row.current_revision;
  state.title=row.title;state.savedTitle=row.title;state.quoteStage=quoteStage(row);state.saveNumber=saveNumber(row);state.quoteArchived=Boolean(row.archived);state.quoteArchiveReason=archiveReason(row);
  state.draft = row.snapshot.input;state.draft.offer_date??=swissDate(row.created_at)||swissDate(); state.versions = row.snapshot.catalog_versions;
  state.historicalResult=isHistorical(row)?row.snapshot.result:null;state.historicalEvidence=row.historical_evidence??[];
  const stored = isHistorical(row)?{catalog:{items:[],parameters:{}}}:await api('catalog', undefined, { versions: JSON.stringify(state.versions) });
  state.catalog = stored.catalog;
  state.editorTab=tab;state.internal=tab==='rates';
  syncQuoteRoute(history,location.href,id,tab,{push});
  state.dirty = false;state.reuseUndo=null;
  if(consolidateTechnique(state.draft,state.catalog)&&!quoteReadOnly())state.dirty=true;
  state.comparison=[];state.comparisonReference=null;state.comparisonData=[];state.comparisonLoading=false;++comparisonRequest;state.lastFinancial=null;state.priceFeedback='';clearTimeout(priceFeedbackTimer);
  if(tab==='compare'){await prepareComparison();seedComparisonFromDraft();}
  renderEditor({resetScroll:true});if(tab==='compare')void loadComparison();
}

root.addEventListener('submit', async event => {
  event.preventDefault();
  if(event.target.id==='chiffrageCatalogForm') {
    const form=event.target, kind=form.dataset.kind==='included'?'module_contents':'prime_options';
    const index=form.dataset.index===''?null:Number(form.dataset.index);
    const items=[...state.moduleCatalog[kind]];
    const row=readCatalogRecord(form,index==null?{}:items[index]);
    if(index==null)items.push(row);else items[index]=row;
    const button=form.querySelector('[type=submit]');button.disabled=true;
    try {
      const updated=await api('saveModuleCatalog',{
        expected_version:state.moduleCatalog.version,
        module_contents:kind==='module_contents'?items:state.moduleCatalog.module_contents,
        prime_options:kind==='prime_options'?items:state.moduleCatalog.prime_options
      });
      state.moduleCatalog=updated;
      state.activeVersions={...state.activeVersions,commercial:updated.version};
      state.activePrimeOptions=updated.prime_options;
      if(state.catalog){state.catalog.parameters.prime_options=updated.prime_options;state.catalog.parameters.prime_layout=updated.catalog.parameters.prime_layout;}
      if(!state.draft){state.catalog=updated.catalog;state.versions={...state.activeVersions};}
      renderCatalogManager();
      notice(()=>localLabel('Catalogue enregistré. Les offres existantes sont conservées.','Katalog gespeichert. Bestehende Angebote bleiben erhalten.'));
    } catch(error) {
      notice(()=>error.status===409?localLabel('Le catalogue a changé dans une autre session. Reviens au catalogue pour recharger avant de modifier.','Der Katalog wurde in einer anderen Sitzung geändert. Vor einer Änderung neu laden.'):errorMessage(error),true);
      button.disabled=false;
    }
    return;
  }
  if (['chiffrageLogin', 'chiffrageReconnect'].includes(event.target.id)) {
    const reconnect = event.target.id === 'chiffrageReconnect';
    const button = event.target.querySelector('button'); button.disabled = true;
    try { const login = await api('login', { code: event.target.elements.code.value });
      state.session = login.session; sessionStorage.setItem(sessionKey, login.session);
      state.authenticated = true;
      if (reconnect) { event.target.remove(); notice(() => t('chiffrage.sessionRestored')); }
      else { state.loaded = false; state.message = ''; await load(); } }
    catch { notice(() => t('chiffrage.denied'), true); button.disabled = false; }
  } else if (event.target.id === 'chiffrageChoose') {
    const value = document.getElementById('chiffrageCommuneSearch').value;
    const row = communes().find(item => communeOption(item) === value);
    if (row) { try { await firstDraft(row); } catch (error) { notice(() => errorMessage(error),true); } }
    else notice(() => t('chiffrage.selectCommune'), true);
  }
});

root.addEventListener('input', event => {
  if(event.target.hasAttribute('data-comparison-search')){filterComparisonCandidates();return;}
  if(event.target.hasAttribute('data-archive-search')){filterArchiveRows();return;}
  if(event.target.hasAttribute('data-client-offer-comment')){if(quoteReadOnly())return;state.draft.client_comment=event.target.value;state.dirty=true;refreshFinancials();notice(()=>t('chiffrage.completion.unsaved'));return;}

  if(event.target.dataset.softwareGroup&&state.draft){
    state.draft.module_groups??={};state.draft.module_groups[event.target.dataset.softwareGroup]=event.target.value.slice(0,100);state.dirty=true;notice(()=>t('chiffrage.completion.unsaved'));return;
  }

  if(event.target.hasAttribute('data-showcase-search')){
    const q=event.target.value.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim(),scope=event.target.closest('[data-showcase-editor]');
    let matches=0;scope.querySelectorAll('[data-showcase-candidate]').forEach(node=>{const match=q.length>=2&&node.textContent.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().includes(q);node.hidden=!match||matches++>=12;});
    const status=scope.querySelector('[data-showcase-search-status]');if(status)status.textContent=q.length<2?localLabel('Saisis au moins 2 caractères.','Mindestens 2 Zeichen eingeben.'):matches===0?localLabel('Aucun résultat.','Keine Ergebnisse.'):matches>12?localLabel('12 premiers résultats · précise la recherche.','Erste 12 Ergebnisse · Suche eingrenzen.'):matches+' '+localLabel('résultat(s)','Ergebnis(se)');return;
  }
  if(event.target.dataset.showcaseField&&state.draft){
    const scope=event.target.closest('.chiffrage-dialog')??root;
    const index=Number(event.target.dataset.showcaseIndex),field=event.target.dataset.showcaseField,row=state.draft.client_options?.[index];
    if(!row||!['days','annual_override','label_fr','label_de','benefit_fr','benefit_de','description_fr','description_de'].includes(field))return;
    row[field]=['days','annual_override'].includes(field)?(event.target.value===''?null:Number(event.target.value)):event.target.value;
    state.dirty=true;
    const candidate=offerOptionCandidates(state.draft,state.catalog).find(item=>item.key===row.key),price=candidate?priceOfferOption(state.draft,state.catalog,candidate,row):null;
    const node=scope.querySelector(`[data-showcase-price="${index}"]`);
    if(node){node.hidden=!price;node.textContent=price?`${localLabel('Suppléments','Aufpreise')} : ${money(price.investment)} · ${money(price.annual)} / ${localLabel('an','Jahr')}`:'';}
    const summaryTitle=scope.querySelector(`[data-showcase-summary-title="${index}"]`);if(summaryTitle)summaryTitle.textContent=offerOptionTitle(row.label_fr||candidate?.label_fr||row.key,row.benefit_fr);
    const liveTitle=scope.querySelector(`[data-showcase-live-title="${index}"]`);if(liveTitle)liveTitle.textContent=offerOptionTitle(row.label_fr||candidate?.label_fr||row.key,row.benefit_fr);
    const summaryPrice=scope.querySelector(`[data-showcase-summary-price="${index}"]`);if(summaryPrice)summaryPrice.innerHTML=offerOptionPriceSummary(price,localLabel,money);
    const summaryState=scope.querySelector(`[data-showcase-summary-state="${index}"]`);if(summaryState){const complete=Boolean(price&&row.label_fr?.trim());summaryState.dataset.ready=String(complete);summaryState.textContent=complete?localLabel('Prête','Bereit'):localLabel('À compléter','Ergänzen');}
    const ready=scope.querySelector(`[data-showcase-readiness="${index}"]`);
    if(ready)ready.textContent=optionReadinessMessage(candidate,row,price,localLabel);
    refreshFinancials();notice(()=>t('chiffrage.completion.unsaved'));return;
  }

  if (event.target.dataset.moduleSearch) {
    const query=event.target.value.toLocaleLowerCase(document.documentElement.lang);
    const scope=event.target.closest('.chiffrage-module-set');
    scope?.querySelectorAll('.chiffrage-subdetail .chiffrage-module-entry').forEach(node=>{
      node.hidden=!node.textContent.toLocaleLowerCase(document.documentElement.lang).includes(query);
    });
    if(query)scope?.querySelectorAll('.chiffrage-subdetail').forEach(detail=>{detail.open=[...detail.querySelectorAll('.chiffrage-module-entry')].some(node=>!node.hidden);});
    return;
  }
  if(event.target.dataset.field==='title'){event.target.setCustomValidity('');if(!state.quote)setValue('title',event.target.value);return;}
  if(quoteReadOnly())return;
  const path = event.target.dataset.field;
  if (!path || !state.draft) return;
  if (event.target.hasAttribute('data-proposed-days')) event.target.classList.toggle('is-adjusted', event.target.value !== '' && Number(event.target.value) !== Number(event.target.dataset.proposedDays));
  setValue(path, event.target.type === 'checkbox' ? event.target.checked : event.target.value,
    event.target.type === 'checkbox');
  if(['dimensions.employees','dimensions.population'].includes(path) && !Object.hasOwn(state.draft.dimensions,'portalUsers'))root.querySelectorAll('[data-field="dimensions.portalUsers"]').forEach(node=>node.value=suggestedPortalUsers(state.draft.dimensions.employees));
  if(path==='hosting.synergy'){renderEditor();return;}
  if (['pce.finances','pce.salaires'].includes(path)) {if(event.target.checked)state.draft.client_options=(state.draft.client_options??[]).filter(row=>row.key!=='pce/ERP/'+path.split('.')[1]);renderEditor();return;}
  if (path === 'dimensions.population' || path === 'lcm.gold' || path === 'lcm.platinium') {
    const preview = root.querySelector('.chiffrage-lcm-prices');
    if (preview) preview.innerHTML = lcmPrices();
  }
  if (['dimensions.population','sql.users'].includes(path) && state.draft.sql.override==null) {
    try { const price=calculateSql({population:state.draft.dimensions.population,...state.draft.sql},state.catalog.parameters.sql).amount.effective_value;
      root.querySelectorAll('[data-field="sql.override"]').forEach(input=>input.value=price??'');
    } catch { /* Missing reference is shown in the financial summary. */ }
  }
  root.querySelectorAll('[data-field]').forEach(input => {
    if (input !== event.target && input.dataset.field === path) input.value = event.target.value;
  });
  refreshFinancials();
  notice(() => t('chiffrage.completion.unsaved'));
});

root.addEventListener('change', async event => {
  if(event.target.hasAttribute('data-archive-filter')){filterArchiveRows();return;}
  if(event.target.hasAttribute('data-archive-reason')){
    const node=event.target,row=state.archives?.find(row=>row.id===node.dataset.id);if(!row)return;node.disabled=true;
    try{await api('setArchived',{id:row.id,archived:true,reason:node.value,expected_revision:row.current_revision,expected_archived:true,expected_reason:row.archive_reason??null});row.archive_reason=node.value;node.closest('[data-archive-row]').dataset.archiveReason=node.value;filterArchiveRows();notice(()=>localLabel('Motif enregistré.','Grund gespeichert.'));}
    catch(error){node.value=archiveReason(row);notice(()=>errorMessage(error),true);}finally{node.disabled=false;}return;
  }
  if(event.target.hasAttribute('data-comparison-archives')){filterComparisonCandidates();return;}
  if(event.target.hasAttribute('data-comparison-unit')){state.comparisonUnit=event.target.value;refreshComparisonView();return;}
  if(event.target.dataset.comparisonMetric){const id=event.target.dataset.comparisonMetric;state.comparisonMetrics=event.target.checked?[...new Set([...state.comparisonMetrics,id])]:state.comparisonMetrics.filter(key=>key!==id);refreshComparisonView();return;}
  if (event.target.dataset.compare) {
    const id=event.target.dataset.compare;
    state.comparison=event.target.checked ? [...new Set([...state.comparison,id])].slice(0,comparisonLimit) : state.comparison.filter(value=>value!==id);
    void loadComparison();return;
  }
  if(event.target.dataset.softwareGroup&&state.draft){renderEditor();return;}
  if(quoteReadOnly())return;
  if (event.target.hasAttribute('data-reference')) {
    const id = event.target.value;
    if (!id) return;
    const profile = referenceProfiles(state.catalog).find(row=>row.id===id);
    if (!profile) return;
    if (!window.confirm(localLabel(`Appliquer « ${profile.label} » ? Les jours par module, les prestations transversales et la GP seront remplacés. Les licences, volumes et prix personnalisés restent conservés.`, `« ${profile.label} » anwenden? Modultage, übergreifende Leistungen und Projektleitung werden ersetzt. Lizenzen, Mengen und individuelle Preise bleiben erhalten.`))) {event.target.value='';return;}
    applyReference(state.draft,state.catalog,id); state.dirty=true; renderEditor(); return;
  }
  if (event.target.dataset.hosting) {
    state.draft.hosting = { ...state.draft.hosting, included: event.target.dataset.hosting === 'true' };
    if (state.draft.hosting.included) applyHosting(state.draft,state.catalog);
    state.dirty=true;
    renderEditor(); return;
  }
  if (event.target.dataset.energy) {
    const previousModules=structuredClone(state.draft.modules), previousServices=structuredClone(state.draft.moduleServices);
    const enabled = event.target.dataset.energy === 'true';
    if (!setEnergy(state.draft, enabled, state.catalog)) {
      renderEditor(); notice(() => t('chiffrage.energyUnavailable'), true); return;
    }
    if (enabled) for (const code of energyCodes) addModuleService(`innosolv/Versorger/${code}`);
    retainRemoved(state.draft,previousModules,previousServices); state.dirty=true;
    renderEditor(); return;
  }
  if (event.target.dataset.product) { changeProduct(event.target.dataset.product, event.target.checked); return; }
  if (event.target.dataset.erp) {try{await chooseErp(event.target.dataset.erp);}catch(error){renderEditor();notice(()=>errorMessage(error),true);}return;}
  if (event.target.dataset.module) {
    const previousModules=structuredClone(state.draft.modules), previousServices=structuredClone(state.draft.moduleServices);
    const [vendor, product, item_code] = event.target.dataset.module.split('/');
    state.draft.modules = state.draft.modules.filter(item =>
      !(item.vendor === vendor && item.product === product && item.item_code === item_code));
    if (event.target.checked) {
      const proposed=(state.draft.client_options??[]).find(row=>row.key===`${vendor}/${product}/${item_code}`);
      state.draft.client_options=(state.draft.client_options??[]).filter(row=>row!==proposed);
      if(proposed?.days!=null){const old=state.draft.moduleServices.find(row=>row.item_code===`${vendor}/${product}/${item_code}`);if(old)old.days=proposed.days;else state.draft.moduleServices.push({family:'prestations_module',item_code:`${vendor}/${product}/${item_code}`,days:proposed.days});}
      state.draft.modules.push({ vendor, product, item_code });
      addModuleService(`${vendor}/${product}/${item_code}`);
    } else state.draft.moduleServices = state.draft.moduleServices.filter(line =>
      line.item_code !== `${vendor}/${product}/${item_code}`);
    retainRemoved(state.draft,previousModules,previousServices); state.dirty=true;
    if (isEnergyModule({ vendor, product, item_code })) state.draft.energy =
      state.draft.modules.some(isEnergyModule);
    const id=`${vendor}/${product}/${item_code}`, row=event.target.closest('[data-module-row]');
    const item=state.catalog.items.find(item=>moduleId(item)===id);
    if(row && item){
      let result;try{result=calculateQuote(state.draft,state.catalog);}catch{}
      row.outerHTML=moduleEntry(item,new Set(state.draft.modules.map(moduleId)),result);
      const current=[...root.querySelectorAll('[data-module-row]')].find(node=>node.dataset.moduleRow===id);
      current?.querySelector('input[type=checkbox]')?.focus({preventScroll:true});
      root.querySelectorAll('[data-selected-count]').forEach(node=>node.textContent=state.draft.modules.filter(x=>x.vendor===node.dataset.selectedCount).length);
    }
    refreshFinancials();notice(()=>localLabel('Sélection modifiée · à enregistrer.','Auswahl geändert · bitte speichern.'));
  }
  if (event.target.dataset.field?.endsWith('.level')) {
    setValue(event.target.dataset.field, event.target.value);
    refreshFinancialSummary();
  }
  if (event.target.dataset.field === 'lcm.selection') {
    refreshFinancialSummary();
    const detail = root.querySelector('#chiffrageDetail');
    if (detail) detail.innerHTML = lineDetail();
  }
});

let comparisonRequest = 0;
async function loadComparison() {
  const request = ++comparisonRequest;
  state.comparisonLoading = true;
  refreshComparisonView();
  try {
    const reference=state.comparisonReference;
    const rows = await Promise.all(state.comparison.filter(id=>id!==reference?.id).map(id => api('quote', undefined, {id})));
    const data = await Promise.all(rows.map(async row => {
      const versions = row.snapshot.catalog_versions;
      if(isHistorical(row))return {id:row.id,title:row.title,revision:row.current_revision,input:row.snapshot.input,result:row.snapshot.result,versions,source_kind:'historical',historical_evidence:row.historical_evidence??[],archived:true,archive_reason:'won'};
      const catalog = await api('catalog', undefined, { versions: JSON.stringify(versions) });
      const input = row.snapshot.input;
      let result = row.snapshot.result;
      if (!result) { try { result = calculateQuote(input, catalog.catalog); } catch { result = null; } }
      return { id: row.id, title: row.title, revision: row.current_revision,
        input, versions, tariff: tariffLabel(catalog.catalog),
        reference: referenceLabel(input.reference,catalog.catalog,document.documentElement.lang),
        result, catalog: catalog.catalog, archived:Boolean(row.archived),archive_reason:archiveReason(row) };
    }));
    if (request !== comparisonRequest) return;
    state.comparisonData = [...(reference&&state.comparison.includes(reference.id)?[reference]:[]),...data];
  } catch (error) { if (request === comparisonRequest) { state.comparisonData = []; notice(() => errorMessage(error), true); } }
  finally {
    if (request === comparisonRequest) {
      state.comparisonLoading = false;
      refreshComparisonView();
    }
  }
}


// Customer shares use a separate, frozen server-side projection.
// The editor's 12-hour session is never put into the public URL.
function renderSharedLinks(rows,id,currentRevision=null,ready=true) {
  const links=rows.filter(row=>row.public_slug).sort((a,b)=>b.revision-a.revision);
  const render=row=>{const url=offerShareUrl(row.public_slug),active=activePublication(row),same=row.comparison?.state==='same'&&!(state.mode==='editor'&&id===state.quote&&state.dirty&&draftPublicationComparison().state!=='same'),latest=links.find(row=>activePublication(row))?.id===row.id,old=!same||!latest;return `<div class="chiffrage-share-link" data-link-id="${escape(row.id)}" data-link-old="${old}">
    <div class="chiffrage-share-link-heading"><strong>${escape(row.public_version)}r${row.revision}</strong><div class="chiffrage-share-actions"><button type="button" class="chiffrage-button" data-action="copySharedOffer" data-id="${escape(id)}">${old?localLabel('Copier ce lien ancien','Alten Link kopieren'):localLabel('Copier','Kopieren')}</button><a class="chiffrage-button" href="${escape(url)}" target="_blank" rel="noopener noreferrer">${localLabel('Ouvrir','Öffnen')} ↗</a>    <button type="button" class="chiffrage-button chiffrage-link-switch" role="switch" aria-checked="${active}" aria-label="${localLabel('Activer le lien','Link aktivieren')} ${escape(row.public_version)}r${row.revision}" data-action="setSharedActive" data-active="${!active}" data-id="${escape(id)}">${active?localLabel('Actif','Aktiv'):localLabel('Inactif','Inaktiv')}</button><button type="button" class="chiffrage-button chiffrage-danger" data-action="deleteSharedOffer" data-id="${escape(id)}" data-version="${escape(row.public_version)}r${row.revision}">${localLabel('Supprimer','Löschen')}</button></div></div>
    <p class="chiffrage-publication-link-state ${same?'is-current':'is-warning'}">${same?localLabel('À jour · même contenu client','Aktuell · gleicher Kundeninhalt'):row.comparison?.state==='unknown'?localLabel('Contenu à vérifier','Inhalt prüfen'):localLabel('Contenu différent du chiffrage','Inhalt weicht von der Kalkulation ab')}${!latest?' · '+localLabel('Ancienne publication','Ältere Veröffentlichung'):''}${row.comparison?.delta&&!same?` · ${localLabel('Écart investissement','Investitionsdifferenz')} ${money(row.comparison.delta.investment)} · ${localLabel('annuel','jährlich')} ${money(row.comparison.delta.annual)}`:''}</p>
    <input class="chiffrage-share-url" aria-label="${localLabel('Adresse du lien','Linkadresse')}" value="${escape(url)}" readonly>
    <div class="chiffrage-share-stats"><small>${linkCount(row.open_count)}${row.last_opened_at?' · '+dateTimeLabel(row.last_opened_at):''}</small><button type="button" class="chiffrage-share-refresh" data-action="refreshShares" data-id="${escape(id)}" aria-label="${localLabel('Actualiser les ouvertures','Aufrufe aktualisieren')}" title="${localLabel('Actualiser','Aktualisieren')}">↻</button></div><p class="chiffrage-share-copy-status" role="status"></p></div>`;};
  const needsPublication=!links.length || currentRevision && !links.some(row=>row.revision===Number(currentRevision));
  return `<section class="chiffrage-share-panel"><div class="chiffrage-share-panel-heading"><h3>${localLabel('Partage client','Kundenfreigabe')}</h3></div>
  ${links.length?render(links[0]):`<p>${localLabel('Aucun lien publié.','Noch kein Link veröffentlicht.')}</p>`}
  ${!needsPublication&&ready&&state.mode==='editor'&&id===state.quote&&!quoteReadOnly()?`<button type="button" class="chiffrage-button" data-action="publishNewRevision" data-id="${escape(id)}">${localLabel('Créer une nouvelle publication','Neue Veröffentlichung erstellen')}</button>`:''}
  ${needsPublication?`<button type="button" class="chiffrage-button" data-action="shareOffer" data-id="${escape(id)}" ${ready?'':'disabled'}>${ready?localLabel('Publier la version enregistrée','Gespeicherte Version veröffentlichen'):localLabel('Finaliser avant publication','Vor Veröffentlichung fertigstellen')}</button>`:''}
  ${links.length>1?`<details class="chiffrage-share-history"><summary>${localLabel('Historique','Verlauf')} (${links.length-1})</summary>${links.slice(1).map(render).join('')}</details>`:''}
  <div class="chiffrage-share-notes"><p>${localLabel('Pour ajouter ou changer les interlocuteurs visibles : enregistrez le dossier, publiez une nouvelle version, puis partagez son nouveau lien. Les coordonnées de la fiche Prime choisie restent synchronisées.','Um sichtbare Ansprechpersonen hinzuzufügen oder zu wechseln: Dossier speichern, eine neue Version veröffentlichen und den neuen Link teilen. Die Kontaktdaten der gewählten Prime-Person bleiben synchronisiert.')}</p><p>${localLabel('Sans expiration · ouvertures non uniques, aperçus compris.','Ohne Ablaufdatum · Aufrufe einschließlich eigener Vorschauen, nicht eindeutig.')}</p></div></section>`;
}
async function loadSharedLinks(id,container) {
  const card=container.closest('.chiffrage-list-item')??[...root.querySelectorAll('[data-quote-card]')].find(node=>node.dataset.quoteCard===id);
  container.setAttribute('aria-busy','true');
  try {
    if(card?.dataset.shareReady==='pending'){
      const key=`${state.session}/${id}/${card.dataset.currentRevision}`;
      if(!listSnapshots.has(key))listSnapshots.set(key,api('quote',undefined,{id,revision:card.dataset.currentRevision}));
      let saved;try{saved=await listSnapshots.get(key);}catch(error){listSnapshots.delete(key);throw error;}
      const figures=savedQuoteFigures(saved.snapshot);
      card.dataset.shareReady=String(Boolean(figures&&!figures.incomplete&&saved.snapshot?.result?.offer_options_ready!==false));
    }
    const publication=await api('publicationState',undefined,{id}),rows=publication.links;
    if(id===state.quote){state.publication=publication;state.publicationKey=`${id}/${state.revision}`;refreshPublicationBanner();}
    if(!container.isConnected)return;
    const historyOpen=container.querySelector('.chiffrage-share-history')?.open;
    container.innerHTML=renderSharedLinks(rows,id,card?card.dataset.currentRevision:state.revision,card?card.dataset.shareReady==='true':!state.dirty&&!currentCompletion().length&&!offerOptionReview(state.draft,state.catalog).issues.length);
    if(historyOpen && container.querySelector('.chiffrage-share-history'))container.querySelector('.chiffrage-share-history').open=true;
  }catch(error){if(container.isConnected)container.innerHTML=`<p role="alert">${escape(errorMessage(error))}</p><button class="chiffrage-button" data-action="refreshShares" data-id="${escape(id)}">${localLabel('Réessayer','Erneut versuchen')}</button>`;}
  finally{container.removeAttribute('aria-busy');}
}
function offerShareUrl(token) {
  const url = new URL('offre.html', new URL('./', document.baseURI));
  url.hash = token;
  return url.href;
}
function sharingPanel(source = null) {
  const existing=root.querySelector('#chiffrageShareResult');
  if(existing)return existing;
  const panel=openWorkspaceDialog(root,localLabel('Liens de l’offre client','Links zum Kundenangebot'),'',source);
  panel.id='chiffrageShareResult';panel.setAttribute('aria-live','polite');return panel;
}
function sharePanel(content, source = null) {
  // Both cards and editor keep link results inside the same native dialog.
  const node=sharingPanel(source);
  if (node) {
    node.innerHTML = content;
    if(!node.closest('dialog'))node.scrollIntoView({block:'nearest',behavior:'smooth'});
  }
  return node;
}

function dateTimeLabel(value) {
  return new Date(value).toLocaleString(document.documentElement.lang === 'de' ? 'de-CH' : 'fr-CH',
    { day:'2-digit',month:'2-digit',year:'numeric',hour:'2-digit',minute:'2-digit' });
}
function linkCount(value) {
  const n = Number(value ?? 0);
  const count=Number.isFinite(n) && n>0?Math.trunc(n):0;
  return `${count} ${count===1?localLabel('ouverture','Aufruf'):localLabel('ouvertures','Aufrufe')}`;
}

root.addEventListener('click', async event => {
  const navigation=event.target.closest('[data-workspace-view],[data-workspace-settings]');
  if(navigation){
    if(navigation.hasAttribute('data-workspace-settings'))document.getElementById('settingsTrigger')?.click();
    else {if(state.dirty&&!window.confirm(t('chiffrage.workspace.091d0faaf1')))return;document.querySelector(`[data-view="${navigation.dataset.workspaceView}"]`)?.click();}
    return;
  }

  const jump=event.target.closest('.chiffrage-offer-jump a');if(jump){event.preventDefault();const target=root.querySelector(jump.getAttribute('href'));if(target){if(target.id==='chiffrageOptionEditor')target.querySelector('details').open=true;target.scrollIntoView({block:'start',behavior:'instant'});}return;}
  const base = event.target.closest('[data-compare-base]');
  if (base) {
    state.comparison = [base.dataset.compareBase, ...state.comparison.filter(id => id !== base.dataset.compareBase)];
    await loadComparison(); return;
  }
  const tab = event.target.closest('[data-editor-tab]');
  if (tab && state.mode === 'editor') {
    if(tab.tagName==='A'){if(event.ctrlKey||event.metaKey||event.shiftKey||event.altKey)return;event.preventDefault();}
    try{await selectEditorTab(tab.dataset.editorTab,{push:true});}catch(error){notice(()=>errorMessage(error),true);return;}
    const missing = tab.closest('.chiffrage-summary') ? root.querySelector('[data-tab-panel]:not([hidden]) [data-missing-days="true"]') : null;
    if (missing) { missing.scrollIntoView({ block: 'center', behavior: 'smooth' }); missing.focus({ preventScroll: true }); }
    else focusWorkspacePanel(root,state.editorTab);
    return;
  }
  const guidanceButton=event.target.closest('[data-guidance-id]');
  if(guidanceButton){
   if(quoteReadOnly()||!state.draft)return;
   const item=guidanceItems().find(item=>item.id===guidanceButton.dataset.guidanceId);if(!item)return;
   const decision=guidanceButton.dataset.guidanceDecision;
   if(reviewGuidance(state.draft,item,decision,{roundPopulation:licensedPopulation})){
    state.dirty=true;renderEditor();notice(()=>t('chiffrage.completion.unsaved'));
    const next=root.querySelector(`[data-guidance-group="${item.group}"]`);next?.setAttribute('tabindex','-1');next?.focus({preventScroll:true});
   }
   return;
  }
  const button = event.target.closest('[data-action],[data-compare-remove]');
  if (!button) return;
  const action=button.dataset.action;
  if(action==='reuse'){
    if(!state.draft||quoteReadOnly()||state.draft.historical)return;
    await openReuseEditor(root,{target:structuredClone(state.draft),catalog:state.catalog,targetId:state.quote,sourceId:button.dataset.source,label:localLabel,money,number,isLocked:quoteReadOnly,
      listSources:()=>api('list',undefined,{scope:'all'}),loadSource:id=>api('quote',undefined,{id}),onApply:input=>{if(quoteReadOnly())return;state.reuseUndo=structuredClone(state.draft);state.draft=input;state.dirty=true;if(state.editorTab==='compare')seedComparisonFromDraft();renderEditor();notice(()=>localLabel('Blocs repris · vérifie le résultat puis enregistre.','Blöcke übernommen · Ergebnis prüfen und speichern.'));}});return;
  }
  if(action==='undoReuse'){
    if(quoteReadOnly()||!state.reuseUndo)return;state.draft=state.reuseUndo;state.reuseUndo=null;state.dirty=true;if(state.editorTab==='compare')seedComparisonFromDraft();renderEditor();notice(()=>localLabel('Dernière reprise annulée · à enregistrer.','Letzte Übernahme rückgängig · bitte speichern.'));return;
  }

  if(action==='renameQuote'){await renameQuote();return;}
  if(button.dataset.compareRemove){state.comparison=state.comparison.filter(id=>id!==button.dataset.compareRemove);state.comparisonData=(state.comparisonData??[]).filter(row=>state.comparison.includes(row.id));++comparisonRequest;state.comparisonLoading=false;refreshComparisonView();return;}
  if(action==='openComparison') {button.disabled=true;const fromProject=state.mode==='editor'&&state.draft;try{state.comparisonReference=null;state.comparison=[];state.comparisonData=[];state.comparisonSearch='';state.comparisonIncludeArchives=false;await prepareComparison();if(fromProject)seedComparisonFromDraft();renderComparison();}catch(error){notice(()=>errorMessage(error),true);button.disabled=false;}return;}
  if(action==='clearComparison'){state.comparison=[];state.comparisonData=[];state.comparisonLoading=false;++comparisonRequest;refreshComparisonView();return;}
  if(action==='comparisonBack'){state.draft?renderEditor():renderList();return;}
  if(action==='archives'){if(state.dirty&&!window.confirm(t('chiffrage.workspace.091d0faaf1')))return;button.disabled=true;try{await renderArchives();}catch(error){notice(()=>errorMessage(error),true);button.disabled=false;}return;}
  if(action==='archiveQuote'){
    openWorkspaceDialog(root,localLabel('Pourquoi archiver ce dossier ?','Warum dieses Dossier archivieren?'),`<div class="archive-reason-choices">${archiveReasons.map(reason=>`<button type="button" class="chiffrage-button" data-action="archiveQuoteReason" data-id="${escape(button.dataset.id)}" data-reason="${reason}" data-archive-reason="${reason}">${archiveLabel(reason,localLabel)}</button>`).join('')}</div>`,button);return;
  }
  if(action==='archiveQuoteReason'||action==='restoreArchive'){
    const archived=action==='archiveQuoteReason',row=(archived?state.quotes:state.archives??[]).find(row=>row.id===button.dataset.id);if(!row)return;
    button.disabled=true;const choices=button.closest('.archive-reason-choices');choices?.querySelectorAll('button').forEach(node=>node.disabled=true);
    try{await api('setArchived',{id:row.id,archived,reason:archived?button.dataset.reason:undefined,expected_revision:row.current_revision,expected_archived:!archived,expected_reason:row.archive_reason??null});button.closest('dialog')?.close();state.quotes=await api('list');archived?renderList():await renderArchives();notice(()=>archived?localLabel('Dossier archivé. Retrouve-le dans Archives.','Dossier archiviert. Unter Archiv wiederfinden.'):localLabel('Dossier restauré dans le Kanban.','Dossier im Kanban wiederhergestellt.'));}
    catch(error){notice(()=>errorMessage(error),true);button.disabled=false;choices?.querySelectorAll('button').forEach(node=>node.disabled=false);}return;
  }

  if(action==='editProposal'){if(!quoteReadOnly())openProposalSettings(button.dataset.key,button);return;}
  if(action==='softwareDisposition'){if(quoteReadOnly())return;try{const key=button.dataset.key,propose=button.dataset.disposition==='propose';state.draft=setSoftwareDisposition(state.draft,state.catalog,key,button.dataset.disposition);state.dirty=true;renderEditor();if(propose){const source=[...root.querySelectorAll('[data-action="editProposal"]')].find(node=>node.dataset.key===key);openProposalSettings(key,source);}notice(()=>localLabel('Périmètre modifié · à enregistrer.','Umfang geändert · bitte speichern.'));}catch(error){notice(()=>errorMessage(error),true);}return;}
  if(action==='clearServiceOverride'){if(quoteReadOnly())return;const row=state.draft.services.find(line=>line.item_code===button.dataset.service);if(row){delete row.investment_override;state.dirty=true;renderEditor();}return;}
  if(quoteReadOnly()&&['save','restore','upgrade','showcaseAdd','showcaseRemove','showcaseUp','addPrimeOption','addReferenceLine','addPrime','addPartner','removeExtra','addHosting','removeHosting'].includes(action)){notice(()=>localLabel('Replace ce dossier dans une autre colonne pour le modifier.','Zum Bearbeiten in eine andere Spalte verschieben.'),true);return;}

  if(action==='checkPublication'){await refreshPublicationState();return;}
  if(action==='publishCurrentInline'){
    if(quoteReadOnly()||!state.quote||state.publicationBusy)return;
    state.publicationBusy=true;button.disabled=true;
    try{
      await refreshPublicationState();
      if(!state.publication||state.publication.saved_revision!==state.revision)throw Error(localLabel('Recharge le dossier avant de publier.','Dossier vor Veröffentlichung neu laden.'));
      if(currentCompletion().length||offerOptionReview(state.draft,state.catalog).issues.length){focusCompletion();return;}
      if(publicationNeedsSave()){
        const reviewed=JSON.stringify(state.draft);
        const saved=await api('save',{id:state.quote,expected_revision:state.revision,title:state.title,catalog_versions:state.versions,input:state.draft,manual_save:true,allow_incomplete:false});
        state.revision=saved.revision;state.saveNumber=saved.save_number??state.saveNumber;state.savedTitle=state.title;state.dirty=reviewed!==JSON.stringify(state.draft);
        if(state.dirty)throw Error(localLabel('Des saisies ont changé pendant l’enregistrement. Vérifie puis republie.','Eingaben während des Speicherns geändert. Prüfen und erneut veröffentlichen.'));
      }
      await api('publishOffer',{id:state.quote,expected_revision:state.revision});
      await refreshPublicationState();renderEditor();
      notice(()=>localLabel('Version publiée. Les anciens liens restent accessibles avec leurs montants d’origine.','Version veröffentlicht. Alte Links bleiben mit ihren ursprünglichen Beträgen erreichbar.'));
    }catch(error){notice(()=>errorMessage(error),true);await refreshPublicationState();}
    finally{state.publicationBusy=false;if(button.isConnected)button.disabled=false;}return;
  }
  if(action==='publishNewRevision'){
    if(state.mode!=='editor'||button.dataset.id!==state.quote||state.dirty||quoteReadOnly()||currentCompletion().length){notice(()=>localLabel('Enregistre et complète le chiffrage avant publication.','Kalkulation vor Veröffentlichung speichern und ergänzen.'),true);return;}
    button.disabled=true;
    let savedRevision=false;
    try{
      const saved=await api('save',{id:state.quote,expected_revision:state.revision,title:state.title,catalog_versions:state.versions,input:state.draft,allow_incomplete:false});
      state.revision=saved.revision;savedRevision=true;
      await api('publishOffer',{id:state.quote,expected_revision:state.revision});
      renderEditor();await loadSharedLinks(state.quote,sharingPanel());
      notice(()=>localLabel('Nouvelle publication créée. Les anciens liens sont conservés.','Neue Veröffentlichung erstellt. Bisherige Links bleiben erhalten.'));
    }catch(error){
      if(savedRevision)renderEditor();
      const panel=sharingPanel();await loadSharedLinks(state.quote,panel);
      panel.insertAdjacentHTML('afterbegin',`<p role="alert">${escape(errorMessage(error))}</p>`);
      notice(()=>errorMessage(error),true);
    }finally{if(button.isConnected)button.disabled=false;}return;
  }
  if(action==='showcaseAdd'){
    const candidate=offerOptionCandidates(state.draft,state.catalog).find(row=>row.key===button.dataset.key);
    state.draft.client_options??=[];
    if(!candidate||state.draft.client_options.length>=maxOfferOptions||state.draft.client_options.some(row=>row.key===candidate.key))return;
    state.draft.client_options.push({...(candidate.kind==='partner'||candidate.kind==='prime'?{source_line:candidate.source}:{}),key:candidate.key,label_fr:candidate.label_fr,label_de:candidate.label_de,benefit_fr:'',benefit_de:'',description_fr:'',description_de:'',days:null});
    state.dirty=true;renderEditor();root.querySelector('[data-showcase-editor]').open=true;openProposalSettings(candidate.key,root.querySelector('[data-showcase-editor]>summary'));return;
  }
  if(action==='showcaseRemove'||action==='showcaseUp'){
    const rows=state.draft.client_options??[],index=Number(button.dataset.index);
    if(!Number.isInteger(index)||index<0||index>=rows.length)return;
    if(action==='showcaseRemove')rows.splice(index,1);else if(index>0)[rows[index-1],rows[index]]=[rows[index],rows[index-1]];
    state.dirty=true;renderEditor();root.querySelector('[data-showcase-editor]').open=true;return;
  }
  if(['prepareShare','shareOffer'].includes(action)&&state.draft&&offerOptionReview(state.draft,state.catalog).issues.length){
    state.editorTab='offer';renderEditor();
    const editor=root.querySelector('[data-showcase-editor]');if(editor){editor.open=true;editor.scrollIntoView({block:'start',behavior:'smooth'});}
    notice(()=>localLabel('Complète le titre, le bénéfice et le prix des options à présenter avant le partage.','Titel und Preise der ausgewählten Optionen vor dem Teilen ergänzen.'),true);return;
  }

  if(action==='openReference') {
    const session=state.session;
    button.disabled=true;
    try {
      const active=await api('catalog');
      if(!state.authenticated || state.session!==session)return;
      state.ruleReturn={mode:state.mode,scroll:window.scrollY};
      state.ruleCatalog=active.catalog;
      renderReference();root.querySelector('#rules-title')?.scrollIntoView({block:'start'});
    } catch(error){notice(()=>errorMessage(error),true);}
    finally{if(button.isConnected)button.disabled=false;}return;
  }
  if(action==='referenceBack') {
    if(state.ruleReturn?.mode==='editor' && state.draft)renderEditor();
    else if(state.ruleReturn?.mode==='catalog')renderCatalogManager();
    else if(state.ruleReturn?.mode==='new')renderNew();else renderList();
    window.scrollTo({top:state.ruleReturn?.scroll ?? 0,behavior:'instant'});return;
  }
  if(action==='primeBoard'){
    button.disabled=true;try{
      const data=await api('moduleCatalog');
      if(!data.catalog.parameters.prime_layout&&state.draft?.module_groups){const titles=[...new Set(Object.values(state.draft.module_groups).filter(Boolean))];data.catalog.parameters.prime_layout={groups:titles.map((title,i)=>({id:'group-import-'+i,title,modules:Object.entries(state.draft.module_groups).filter(([key,value])=>key.startsWith('prime/')&&value===title).map(([key])=>key)}))};}
      state.catalogReturn=state.mode;state.mode='primeBoard';
      state.primeBoardController=primeBoard(root,data,{label:localLabel,onBack:()=>state.draft?renderEditor():renderList(),onAdd:()=>{state.moduleCatalog=data;renderCatalogManager({kind:'option',index:null});},onSave:async payload=>{const updated=await api('savePrimeLayout',payload);state.moduleCatalog=updated;if(state.catalog)state.catalog.parameters.prime_layout=updated.catalog.parameters.prime_layout;return updated;}});
    }catch(error){notice(()=>errorMessage(error),true);button.disabled=false;}return;
  }
  if(action==='promotePrime'){
    const line=state.draft.primeLines[Number(button.dataset.index)];if(!line||line.category==='hosting')return;
    try{state.moduleCatalog=await api('moduleCatalog');state.catalogReturn='editor';
      const index=state.moduleCatalog.prime_options.findIndex(row=>row.item_code===line.item_code||row.label_fr===line.label);
      const preview=optionPreview(state.draft,state.catalog,line);
      renderCatalogManager({kind:'option',index:index<0?null:index,record:index<0?{...line,label_fr:line.label,label_de:line.label_de||line.label,annual_pv:line.annual_override??line.annual_pv??preview?.annual_pv,annual_rule:line.annual_override!=null?null:line.annual_rule,investment_fixed_pv:line.investment_fixed_pv??(line.days==null?line.investment_pv:0)}:null});
    }catch(error){notice(()=>errorMessage(error),true);}return;
  }
  if(action==='manageCatalog') {
    if(state.mode!=='catalog')state.catalogReturn=state.mode;button.disabled=true;
    try {state.moduleCatalog=await api('moduleCatalog');renderCatalogManager();}
    catch(error){notice(()=>errorMessage(error),true);button.disabled=false;}return;
  }
  if(action==='catalogBack') {
    if(state.catalogReturn==='editor' && state.draft)renderEditor();else renderList();return;
  }
  if(action==='catalogNew' || action==='catalogEdit') {
    renderCatalogManager({kind:button.dataset.kind,index:action==='catalogNew'?null:Number(button.dataset.index)});return;
  }
  if(action==='catalogCancel'){renderCatalogManager();return;}

  if (action === 'completeQuote' || action === 'prepareShare') {
    if (!focusCompletion(Number(button.dataset.completionIndex??0)) && action==='prepareShare') root.querySelector('[data-action=save]')?.click();
    return;
  }
  if (action === 'upgrade') {
    if (!window.confirm(localLabel('Créer une nouvelle variante avec les tarifs et prestations actuels ? Le chiffrage original restera intact. Les choix, volumes et jours déjà saisis sont conservés ; seuls les jours absents et la GP sont préremplis à partir de la référence.','Neue Variante mit aktuellen Preisen und Leistungen erstellen? Die ursprüngliche Kalkulation bleibt erhalten. Auswahl, Mengen und eingegebene Tage bleiben bestehen; fehlende Tage und Projektleitung werden vorbelegt.'))) return;
    button.disabled=true;
    try {
      const active=await api('catalog');
      const draft=structuredClone(state.draft);
      draft.module_contents=structuredClone(active.catalog.parameters.module_contents ?? []);
      const previousServices=new Map((draft.moduleServices??[]).map(line=>[line.item_code,line]));
      const previousGlobal=new Map((draft.services??[]).map(line=>[line.item_code,line]));
      const profile=referenceProfiles(active.catalog).find(row=>row.default)??referenceProfiles(active.catalog)[0];
      if (!profile) throw new Error('Missing current reference');
      applyReference(draft,active.catalog,profile.id);
      draft.moduleServices=draft.moduleServices.map(line=>({...line,...(previousServices.get(line.item_code)?.days!=null?{days:previousServices.get(line.item_code).days}:{} )}));
      draft.services=draft.services.map(line=>({...line,...(previousGlobal.get(line.item_code)?.days!=null?{days:previousGlobal.get(line.item_code).days}:{} ),...(previousGlobal.get(line.item_code)?.investment_override!=null?{investment_override:previousGlobal.get(line.item_code).investment_override}:{} )}));
      for(const [code,line] of previousGlobal)if(!draft.services.some(item=>item.item_code===code) && !['projet','deplacements'].includes(code))draft.services.push(line);
      for(const kind of ['primeLines','partners'])for(const line of structuredClone(profile[kind==='primeLines'?'prime_lines':'partners']??[]))
        if(!draft[kind].some(existing=>existing.item_code===line.item_code || existing.label===line.label))draft[kind].push(line);
      if(hostingIncluded(draft))applyHosting(draft,active.catalog);
      state.catalog=active.catalog;state.versions=active.active;state.activeVersions=active.active;state.activePrimeOptions=active.catalog?.parameters?.prime_options??[];
      state.draft=draft;state.quote=null;state.revision=null;state.title+=localLabel(' — standard actuel',' — aktueller Standard');
      state.dirty=true;state.editorTab='composer';renderEditor();
      notice(() => localLabel('Variante prête à enregistrer. Le chiffrage original et ses révisions restent intacts.','Variante bereit zum Speichern. Die ursprüngliche Kalkulation und ihre Versionen bleiben erhalten.'));
    }catch(error){notice(() => errorMessage(error),true);}finally{if(button.isConnected)button.disabled=false;}
    return;
  }
  if (action === 'confirmHosting') {
    for(const row of [...state.draft.primeLines,...state.draft.partners].filter(line=>line.category==='hosting')){row.reference_products=[];row.scope_override=true;}
    state.dirty=true;renderEditor();return;
  }


  if (action === 'shareOffer' || action === 'manageShares' || action==='refreshShares') {
    const id=button.dataset.id ?? state.quote;
    if(!id)return;
    const panel=sharingPanel(button);
    if(!panel)return;
    if(action==='shareOffer' && state.mode==='editor' && state.dirty){notice(()=>localLabel('Enregistre avant de partager.','Vor dem Teilen speichern.'),true);return;}
    button.disabled=true;
    try {
      if(action==='shareOffer')await api('publishOffer',{id,expected_revision:id===state.quote?state.revision:Number(button.closest('[data-quote-card]')?.dataset.currentRevision)||undefined});
      await loadSharedLinks(id,panel);
      if(state.mode==='editor' && action!=='refreshShares')panel.querySelector('button,a,input')?.focus({preventScroll:true});
    }catch(error){if(panel.isConnected)panel.innerHTML=`<p role="alert">${escape(errorMessage(error))}</p>`;}
    finally{if(button.isConnected)button.disabled=false;}
    return;
  }
  if(action==='setSharedActive') {
    const row=button.closest('[data-link-id]'),id=button.dataset.id,active=button.dataset.active==='true';
    button.disabled=true;
    try {
      await api('setOfferActive',{id,link_id:row.dataset.linkId,active});
      if(!button.isConnected)return;
      button.setAttribute('aria-checked',String(active));button.dataset.active=String(!active);
      button.textContent=active?localLabel('Actif','Aktiv'):localLabel('Inactif','Inaktiv');
      row.querySelector('[role="status"]').textContent='';
      if(state.mode==='editor'&&id===state.quote)void refreshPublicationState();
    }catch(error){if(row.isConnected)row.querySelector('[role="status"]').textContent=errorMessage(error);}
    finally{if(button.isConnected)button.disabled=false;}
    return;
  }
  if(action==='deleteSharedOffer') {
    const row=button.closest('[data-link-id]'),id=button.dataset.id,panel=button.closest('[data-share-result],#chiffrageShareResult');
    if(!row||!panel)return;
    if(!window.confirm(localLabel(`Supprimer le lien client ${button.dataset.version} ? Son accès sera supprimé. Le chiffrage et ses révisions seront conservés.`,`Kundenlink ${button.dataset.version} löschen? Der Zugriff wird entfernt. Kalkulation und Versionen bleiben erhalten.`)))return;
    button.disabled=true;
    try {
      await api('deleteOffer',{id,link_id:row.dataset.linkId});
      if(panel.isConnected)await loadSharedLinks(id,panel);
    }catch(error){if(row.isConnected)row.querySelector('[role="status"]').textContent=errorMessage(error);}
    finally{if(button.isConnected)button.disabled=false;}
    return;
  }
  if (action === 'copySharedOffer') {
    const row=button.closest('[data-link-id]'),url=row?.querySelector('.chiffrage-share-url'),status=row?.querySelector('[role="status"]');
    if(!url)return;
    let verified=false;
    try{const p=await api('publicationState',undefined,{id:button.dataset.id??state.quote??button.closest('[data-share-result]')?.dataset.quoteCard}),link=p.links.find(item=>item.id===row.dataset.linkId);row.dataset.linkOld=String(link?.comparison?.state!=='same'||link?.id!==p.reference?.link_id||state.mode==='editor'&&(p.saved_revision!==state.revision||state.dirty&&draftPublicationComparison().state!=='same'));verified=Boolean(link);}catch{/* Copy remains available; no false claim that it is current. */}
    try{await navigator.clipboard.writeText(url.value);status.textContent=!verified?localLabel('Lien copié · statut non vérifié. Vérifie avant de l’envoyer.','Link kopiert · Status ungeprüft. Vor dem Versand prüfen.'):row.dataset.linkOld==='true'?localLabel('Ancien lien copié : il conserve ses montants publiés.','Alter Link kopiert: veröffentlichte Beträge bleiben bestehen.'):localLabel('Lien copié.','Link kopiert.');}
    catch{url.focus();url.select();status.textContent=localLabel('Sélectionne puis copie le lien.','Link auswählen und kopieren.');}
    return;
  }

  if (action === 'internalMode') {
    if (!window.confirm(t('chiffrage.workspace.9c2ae21d5d'))) return;
    state.internal=true; state.editorTab='rates'; renderEditor(); return;
  }
  if (action === 'clientMode') {state.internal=false;state.editorTab='composer';renderEditor();return;}
  if (action === 'new') { renderNew(); return; }
  if (action === 'projectBreadcrumb') { await selectEditorTab('composer',{push:true}); return; }
  if (action === 'list') {
    if(button.tagName==='A'){if(event.ctrlKey||event.metaKey||event.shiftKey||event.altKey)return;event.preventDefault();}
    if (state.dirty && !window.confirm(t('chiffrage.workspace.091d0faaf1'))) return;
    const stage=button.dataset.targetStage==null?null:Number(button.dataset.targetStage),url=boardUrl(location.href,stage);
    if(url.href!==location.href)history.pushState(history.state,'',url);
    state.internal=false; renderList(); focusBoardStage(stage,{focus:true}); return;
  }
  if (action === 'suggestVolumes') {
    state.dirty=true;
    for(const item of guidanceItems().filter(row=>['meters','taxes'].includes(row.id)))reviewGuidance(state.draft,item,'applied',{roundPopulation:licensedPopulation});
    renderEditor(); return;
  }
  if(action==='addPrimeOption'||action==='addReferenceLine'){
    const vendor=button.dataset.kind==='partners'?'partners':'prime';
    const candidate=extraOptionCandidates(state.draft,state.catalog,{includeSelected:true}).find(row=>row.software===vendor&&(row.source.item_code||'')===(button.dataset.code||''));
    if(candidate){state.draft=setSoftwareDisposition(state.draft,state.catalog,candidate.key,'include');state.dirty=true;renderEditor();return;}
  }
  if (action === 'addReferenceLine') {
    const kind=button.dataset.kind;
    if (!['primeLines','partners'].includes(kind)) return;
    const label=button.parentElement?.querySelector('span')?.textContent;
    const key=kind==='primeLines'?'prime_lines':'partners';
    const line=referenceProfiles(state.catalog).flatMap(profile=>profile[key]??[])
      .find(item=>item.category!=='hosting' && (item.item_code && item.item_code===button.dataset.code || item.label===label));
    if (!line || state.draft[kind].some(item=>(item.item_code||item.label)===(line.item_code||line.label))) return;
    state.draft[kind].push(structuredClone(line));state.dirty=true;renderEditor();return;
  }
  if (action === 'addPrimeOption') {
    const code=button.dataset.code ?? root.querySelector('[data-prime-option]')?.value;
    const option=state.activePrimeOptions.find(item=>item.item_code===code);
    if (!option || !optionApplies(option,state.draft)) return;
    if (state.draft.primeLines.some(line=>line.item_code===code)) return;
    if (code==='prime-mandats-integres' && !state.draft.primeLines.some(line=>line.item_code==='prime-mandats-finance')) {
      notice(() => localLabel('Ajoute d’abord les mandats finance supplémentaires.','Zuerst zusätzliche Finanzmandate hinzufügen.'),true);return;
    }
    state.draft.primeLines.push({family:'prime',category:'license',item_code:code,
      label:localLabel(option.label_fr,option.label_de??option.label_fr),quantity:1,
      days:option.days??null,unit_day_rate:dayRate(),investment_fixed_pv:option.investment_fixed_pv??0,
      requires_product:option.requires_product,requires_pce_option:option.requires_pce_option,
      annual_rule:option.annual_rule??null,annual_pv:option.annual_rule?.per_capita==null?(option.annual_pv??null):0,
      explanation:{source:option.source,method:option.method,sample_size:option.sample_size}});
    state.dirty=true;renderEditor();return;
  }
  if (['addPrime','addPartner','addHosting','addLicense'].includes(action)) {
    state.dirty=true;
    const partner = action === 'addPartner';
    const preset = {
      addHosting: { label: t('chiffrage.hosting'), category: 'hosting' },
      addLicense: { label: t('chiffrage.primeLicense'), category: 'license' }
    }[action] ?? {};
    state.draft[partner ? 'partners' : 'primeLines'].push({
      family: partner ? 'partenaires' : 'prime', ...preset,
      quantity: 1, investment_pv: action === 'addHosting' ? null : 0,
      annual_pv: action === 'addHosting' ? null : 0 });
    renderEditor(); return;
  }
  if (action === 'removeLine') {
    state.dirty=true;
    const removed=state.draft[button.dataset.kind].splice(Number(button.dataset.index), 1)[0];
    if(removed?.item_code==='prime-mandats-finance')state.draft.primeLines=state.draft.primeLines.filter(line=>line.item_code!=='prime-mandats-integres');
    renderEditor(); return;
  }
  if (action === 'delete' && !window.confirm(localLabel(
    `Supprimer définitivement « ${state.title} » et toutes ses révisions ?`,
    `« ${state.title} » und alle Versionen endgültig löschen?`))) return;
  button.disabled = true;
  try {
    if (action === 'logout') {
      await api('logout', {}); state.session = null; sessionStorage.removeItem(sessionKey);
      state.loaded = false; state.authenticated = false;
      listObserver?.disconnect(); snapshotQueue.length=0; listSnapshots.clear();
      state.catalog = null; state.ruleCatalog=null;state.ruleReturn=null;ruleOpenIds.clear(); state.quotes = []; state.draft = null; state.pendingCommune = null;
      state.message = ''; renderLogin(); return;
    }
    if (action === 'open') { await open(button.dataset.id,{push:true}); return; }
    if (action === 'delete') {
      await api('delete', { id: state.quote, expected_revision: state.revision });
      state.quotes = await api('list');
      renderList(); notice(() => t('chiffrage.workspace.b17073f7da'));
      return;
    }
    if (action === 'save' || action === 'duplicate') {
      if(!validOfferDate(state.draft.offer_date)){const dossier=root.querySelector('[data-dossier]');if(dossier)dossier.open=true;root.querySelector('[data-dossier-date]')?.reportValidity();notice(()=>localLabel("Précise la date de l'offre avant d'enregistrer.",'Angebotsdatum vor dem Speichern ergänzen.'),true);return;}
      if(currentCompletion().some(item=>item.kind==='discount')){focusCompletion();notice(()=>localLabel('Corrige la remise avant d’enregistrer.','Rabatt vor dem Speichern korrigieren.'),true);return;}
      if(['save','duplicate'].includes(action) && currentCompletion().some(item=>item.kind==='module'||item.kind==='portal')){focusCompletion();notice(()=>localLabel('Précise les jours des modules retenus (0 est accepté) et les utilisateurs du portail avant d’enregistrer.','Tage der gewählten Module (0 ist erlaubt) und Portalbenutzer vor dem Speichern ergänzen.'),true);return;}
      // Other incomplete prices can remain a draft; unknown selected-module days cannot.
      let incomplete = false;
      try { incomplete=calculateQuote(state.draft, state.catalog).status==='incomplete'; }
      catch (error) { if (!calculationError(error)) throw error; incomplete = true; }
      const duplicate = action === 'duplicate';
      const saved = await api('save', { id: duplicate ? undefined : state.quote ?? undefined,
        expected_revision: duplicate ? null : state.revision,
        title: state.title + (duplicate ? ` — ${t('chiffrage.ui.copySuffix')}` : ''),
        manual_save:action==='save',catalog_versions: state.versions,
        input: state.draft, allow_incomplete: true });
      state.quote = saved.id; state.revision = saved.revision; state.savedTitle=state.title;state.dirty=false;state.quoteArchived=false;
      state.quoteStage=saved.workflow_stage??0;state.saveNumber=saved.save_number??0;
      history.replaceState(history.state,'',quoteAddress(state.quote));
      let listError = false;
      try { state.quotes = await api('list'); }
      catch { listError = true; }
      { if (duplicate) state.title += ` — ${t('chiffrage.ui.copySuffix')}`;state.savedTitle=state.title;
        renderEditor();notice(()=>state.dirty?t('chiffrage.completion.unsaved'):listError?t('chiffrage.savedListUnavailable'):incomplete?localLabel('Enregistré. Des points restent à compléter ; les montants sont provisoires.','Gespeichert. Einige Angaben fehlen noch; die Beträge sind vorläufig.'):t('chiffrage.saved')); }
      return;
    }
    if (action === 'revisions') {
      const revisions = await api('revisions', undefined, { id: state.quote });
      openWorkspaceDialog(root,localLabel('Historique des versions','Versionsverlauf'),`<div class="chiffrage-panel"><h3>${t('chiffrage.revisions')}</h3>
        ${revisions.map(row => `<button class="chiffrage-button" data-action="restore"
          data-revision="${row.revision}" ${row.revision === state.revision ? 'disabled' : ''}>
          ${t('chiffrage.restore')} · ${row.revision}</button>`).join('')}</div>`,button);
      return;
    }
    if (action === 'restore') {
      const old = await api('quote', undefined, { id: state.quote,
        revision: button.dataset.revision });
      const saved = await api('save', { id: state.quote,
        expected_revision: state.revision, title: state.title,
        catalog_versions: old.snapshot.catalog_versions,
        input: old.snapshot.input, allow_incomplete: true });
      state.draft = old.snapshot.input;state.draft.offer_date??=swissDate(old.created_at)||swissDate(); state.versions = old.snapshot.catalog_versions;
      state.revision=saved.revision;state.quoteStage=saved.workflow_stage??0;state.saveNumber=saved.save_number??state.saveNumber;
      const catalog = await api('catalog', undefined,
        { versions: JSON.stringify(state.versions) });
      state.catalog = catalog.catalog; renderEditor(); notice(() => t('chiffrage.saved'));
      return;
    }
    if (action === 'export' || action === 'exportInternal' && state.internal) {
      if (focusCompletion()) return;
      if (state.dirty) {notice(() => t('chiffrage.workspace.07d035b19e'),true);root.querySelector('[data-action=save]')?.focus();return;}
      const response = await fetch(`${endpoint}?action=export&id=${encodeURIComponent(state.quote)}&scope=${action === 'exportInternal' ? 'internal' : 'client'}`,
        { headers: { Authorization: `Bearer ${state.session}` }, cache: 'no-store' });
      if (!response.ok) {
        const result = await response.json().catch(() => ({}));
        const error = new Error(t('chiffrage.error'));
        Object.assign(error, { status: response.status, code: result.code, item: result.item, message:result.error||error.message });
        throw error;
      }
      const link = document.createElement('a');
      link.href = URL.createObjectURL(await response.blob());
      link.download = `chiffrage-${state.draft.bfs_id}${action === 'exportInternal' ? '-interne' : '-client'}.xlsx`;
      document.body.append(link);link.click();link.remove();setTimeout(() => URL.revokeObjectURL(link.href), 60000);
      notice(()=>localLabel('Export Excel prêt.','Excel-Export bereit.'));
      return;
    }
  } catch (error) {
    if(error.code==='quoteArchived'){state.quoteArchived=true;renderEditor();}
    if(error.code==='quoteFinalized'){state.quoteStage=2;renderEditor();}
    notice(() => errorMessage(error), true);
    if (error.status === 401 && state.draft && !root.querySelector('#chiffrageReconnect')) {
      root.querySelector('.chiffrage-status').insertAdjacentHTML('afterend',
        `<form id="chiffrageReconnect" class="chiffrage-panel"><label>${t('chiffrage.login')}<input name="code" type="password" autocomplete="current-password" required></label><button type="submit" class="chiffrage-button primary">${t('chiffrage.enter')}</button></form>`);
    }
  }
  finally { if (button.isConnected) button.disabled = false; }
});

window.addEventListener('beforeunload',event=>{if(state.draft && state.dirty){event.preventDefault();event.returnValue='';}});

const priorOpenDrawer = window.openDrawer;
window.openDrawer = function openDrawerWithChiffrage(commune) {
  priorOpenDrawer(commune);
  const panel = document.querySelector('#drawerRoot .drawer');
  if (!panel || !commune) return;
  const button = document.createElement('button');
  button.className = 'chiffrage-button';
  button.textContent = t('chiffrage.create');
  button.addEventListener('click', () => {
    window.closeDrawer();
    document.dispatchEvent(new CustomEvent('prime:chiffrage-commune', { detail: commune }));
  });
  panel.querySelector('.drawer-pop')?.insertAdjacentElement('afterend', button);
};

document.addEventListener('prime:chiffrage-commune', event => {
  const commune = event.detail;
  if (!commune?.id) return;
  state.pendingCommune = commune;
  document.querySelector('[data-view="chiffrage"]').click();
  void load();
});

document.querySelector('[data-view="chiffrage"]').addEventListener('click', load);
window.addEventListener('popstate', () => {
  if (new URLSearchParams(location.search).get('view') === 'chiffrage') void load({restoreRoute:true}).catch(error=>notice(()=>errorMessage(error),true));
});
subscribePreferences(name => {
  if (name === 'language') state.priceFeedback='';
  if (state.message && state.messageResolver) state.message=state.messageResolver();
  if(state.mode==='primeBoard'&&state.primeBoardController){state.primeBoardController.refresh();return;}
  if (state.authenticated) state.mode === 'editor' ? renderEditor() : state.mode==='catalog' ? renderCatalogManager() : state.mode==='reference' ? renderReference() : state.mode==='compare' ? renderComparison() : state.mode==='archives' ? void renderArchives() : renderList();
  else if (state.loaded) renderLogin();
});
if (new URLSearchParams(location.search).get('view') === 'chiffrage') load();

root.addEventListener('toggle',event=>{if(event.target.matches?.('.chiffrage-rename')&&event.target.open){const input=event.target.querySelector('input');input.dataset.before=input.value;input.focus();input.select();}},true);
root.addEventListener('keydown',event=>{const detail=event.target.closest?.('.chiffrage-rename');if(!detail||!event.target.matches('input')||!['Enter','Escape'].includes(event.key))return;event.preventDefault();if(event.key==='Enter'){void renameQuote();return;}event.target.value=state.quote?state.savedTitle:event.target.dataset.before??event.target.defaultValue;if(!state.quote)setValue('title',event.target.value);detail.open=false;detail.querySelector('summary').focus();});
window.addEventListener('focus',()=>{if(state.authenticated&&state.mode==='list')void refreshBoard().catch(()=>{});});

window.addEventListener('focus',()=>{if(state.authenticated&&state.mode==='editor')void refreshPublicationState();});
window.setInterval(()=>{if(!document.hidden&&state.authenticated&&state.mode==='editor'&&!state.publicationLoading)void refreshPublicationState();},60000);
