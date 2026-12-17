import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {uiBreadcrumb,uiIcon} from '../app/core/ui.js';

test('shared breadcrumb has four levels, escaped labels and real destinations',()=>{
 const html=uiBreadcrumb([{label:'Chiffrages',href:'https://example.test/?view=chiffrage',action:'list'},{label:'Client',href:'#board-column-1',action:'list',stage:1},{label:'Tolochenaz <VD>',href:'?quote=1&tab=projet',tab:'composer'},{label:'Modules'}],'Fil d’Ariane');
 assert.equal((html.match(/<li>/g)||[]).length,4);
 assert.equal((html.match(/<a /g)||[]).length,3);
 assert.match(html,/data-target-stage="1"/);
 assert.match(html,/data-editor-tab="composer"/);
 assert.match(html,/Tolochenaz &lt;VD&gt;/);
 assert.match(html,/<span aria-current="page">Modules<\/span>/);
 assert.match(html,/quote=1&amp;tab=projet/);
});
test('icons are decorative, static and shared',()=>{
 assert.match(uiIcon('history'),/aria-hidden="true"/);
 assert.equal(uiIcon('unknown'), '');
});
test('button definitions have one owner and old list grid is retired',()=>{
 const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
 const shared=read('app/styles/components.css'),quote=read('app/styles/views/chiffrage.css'),work=read('app/styles/chiffrage-workspace.css');
 assert.match(shared,/\.pc-ui-button,\.chiffrage-button\{/);
 assert.doesNotMatch(quote,/^\.chiffrage-button\{/m);
 assert.doesNotMatch(quote+work,/\.chiffrage-list-toolbar\{/);
 assert.match(work,/min-height:var\(--pc-ui-disclosure-height\)/);
});

test('board stage links survive refresh and are cleared when opening a quote',async()=>{
 const {boardStageFromUrl,boardUrl,quoteUrl}=await import('../app/chiffrage/quote-route.js');
 const base='https://example.test/cities/?view=chiffrage&quote=demo&tab=modules&canton=VD';
 const stage=boardUrl(base,1);
 assert.equal(stage.hash,'#board-column-1');
 assert.equal(boardStageFromUrl(stage.href),1);
 assert.equal(stage.searchParams.has('quote'),false);
 assert.equal(stage.searchParams.get('canton'),'VD');
 assert.equal(boardUrl(stage.href).hash,'');
 assert.equal(quoteUrl(stage.href,'demo','offer').hash,'');
 assert.equal(boardStageFromUrl(base+'#board-column-7'),null);
});

test('light skin preserves branded dark title surfaces and shared offer/catalog spacing',async()=>{
 const {readFile}=await import('node:fs/promises');
 const read=p=>readFile(new URL('../'+p,import.meta.url),'utf8');
 assert.match(await read('app/styles/skins.css'),/:where\(:not\(\.chiffrage-editor-identity \*, \.chiffrage-offer-hero \*\)\)/);
 assert.match(await read('app/styles/chiffrage-workspace.css'),/\[data-disclosure-key="offer-detail"\]\{margin-top:var\(--quote-space-4\)\}/);
 assert.match(await read('app/styles/views/chiffrage.css'),/\.chiffrage-catalog-manager>h3\{margin-block:var\(--quote-space-6\) var\(--quote-space-2\)\}/);
 const {catalogEditor}=await import('../app/chiffrage/catalog-editor.js');
 const data={parents:[],module_contents:[],prime_options:[]};
 assert.doesNotMatch(catalogEditor(data,fr=>fr),/data-action="catalogBack"/);
 assert.match(catalogEditor(data,fr=>fr,null,{returnToDossier:true}),/data-action="catalogBack">← Retour au dossier/);
});
