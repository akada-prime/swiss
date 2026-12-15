import test from 'node:test';
import assert from 'node:assert/strict';
import {publicOfferFromSaved,offerFromDraft} from '../app/offer/projection.js';
import {renderOfferDocument,formatOfferNumber,formatOfferMoney} from '../app/offer/document.js';
const input={bfs_id:2208,name:'Commune fictive',canton:'FR',dimensions:{population:2094},products:[],modules:[],primeLines:[],partners:[],client_options:[],lcm:{selection:'none'},offer_date:'2026-12-15'};
const result={summary:{investment:100,annual:25},lines:[{family:'prestations',item_code:'formation',label:'Formation',investment_pv:100,annual_pv:25,investment_pa:999999,selected_days:4}]};
const options={asset:path=>`public/${path}`,label:fr=>fr,money:value=>formatOfferMoney(value),formatNumber:value=>formatOfferNumber(value)};

test('current form preview and frozen saved publication use the exact same customer document composition',()=>{
 const catalog={items:[],parameters:{}};
 const saved=publicOfferFromSaved({title:'Offre fictive',commune_name:input.name,canton:input.canton,population:2094,bfs_id:2208,snapshot:{input,result,revision:4}},catalog);
 const live=offerFromDraft(input,result,catalog,{title:'Offre fictive',revision:4});
 assert.deepEqual({...live,issued_at:''},{...saved,issued_at:''});
 const pub=renderOfferDocument(saved,options),preview=renderOfferDocument(live,{...options,preview:true});
 assert.equal(preview.replace('client-offer is-preview','client-offer'),pub);
 for(const value of [pub,preview]){assert.match(value.replace(/<[^>]*>/g,''),/100 CHF HT/);assert.match(value,/Ce que comprend votre offre/);assert.doesNotMatch(value,/999999|investment_pa|selected_days|catalog_version/);}
 assert.match(renderOfferDocument(saved,{...options,marketing:'<p>Message commercial</p>'}),/Message commercial/);
 assert.doesNotMatch(preview,/Message commercial/);
});
test('incomplete preview stays provisional while publication remains blocked',()=>{
 const partial={...result,status:'incomplete'};
 assert.equal(publicOfferFromSaved({snapshot:{input,result:partial}},{}),null);
 const preview=offerFromDraft(input,partial,{items:[],parameters:{}});
 assert.equal(preview.provisional,true);assert.match(renderOfferDocument(preview,options),/Aperçu provisoire/);
});


test('retained Platinum preserves the saved Gold alternative without leaking the pricing reference',()=>{
 const selected={...input,lcm:{selection:'platinium'}};
 const priced={...result,summary:{investment:100,annual:2000,lcm:{gold:{effective_value:1000},platinium:{effective_value:2000}}},lines:[{family:'prestations',item_code:'formation',investment_pv:100,annual_pv:0},{family:'lcm',investment_pv:0,annual_pv:2000}]};
 const offer=publicOfferFromSaved({snapshot:{input:selected,result:priced,revision:1}},{});
 assert.deepEqual(offer.lcm_prices,{gold:1000,platinum:2000});
 assert.doesNotMatch(JSON.stringify(offer),/effective_value/);
 priced.lines[1].annual_pv=1500;priced.summary.annual=1500;
 assert.equal(publicOfferFromSaved({snapshot:{input:selected,result:priced,revision:1}},{}).lcm_prices,undefined);
});


test('public comments are explicit, escaped, multiline and independent of private notes and the internal heading',()=>{
 const note='Conserver ELO dans un premier temps.\nDéployer par étapes <script>alert(1)</script>.';
 const draft={...input,client_comment:note,internal_notes:'PRIVATE_MEETING_NOTES'};
 const live=offerFromDraft(draft,result,{items:[],parameters:{}});
 assert.equal(live.client_comment,note);assert.doesNotMatch(JSON.stringify(live),/PRIVATE_MEETING_NOTES|internal_notes/);
 const published=publicOfferFromSaved({snapshot:{input:draft,result,revision:1}},{});
 assert.equal(published.client_comment,note);
 const html=renderOfferDocument(live,{...options,showHeading:false});
 assert.match(html,/Conserver ELO/);assert.match(html,/&lt;script&gt;/);assert.doesNotMatch(html,/<script>|Votre projet, en chiffres/);
 assert.match(renderOfferDocument(published,options),/Votre projet, en chiffres/);
 assert.doesNotMatch(renderOfferDocument({...published,client_comment:''},options),/prime-offer-comment/);
});
