import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const read = path => readFile(new URL(`../${path}`, import.meta.url), 'utf8');

test('Radar and Histoires are first-class deep-linked views', async () => {
  const html = await read('index.html');
  const bridge = await read('app/prime-communes-1.1-base.js');
  const entry = await read('app/main.js');
  const styles = await read('app/styles/main.css');
  assert.match(html, /data-view="news"/);
  assert.match(html, /id="newsView"/);
  assert.match(html, /data-view="stories"/);
  assert.match(html, /id="storiesView"/);
  assert.match(bridge, /'communes', 'map', 'stats', 'news', 'stories', 'roadmap'/);
  assert.match(bridge, /byId\('newsView'\)\.hidden = next !== 'news'/);
  assert.match(bridge, /byId\('storiesView'\)\.hidden = next !== 'stories'/);
  assert.match(entry, /prime-communes-news-2\.0\.js/);
  assert.match(entry, /prime-communes-stories-2\.0\.js/);
  assert.match(styles, /views\/radar\.css/);
  assert.match(styles, /views\/stories\.css/);
  assert.match(styles, /views\/roadmap\.css/);
  assert.match(html, /type="module" src="app\/main\.js\?v=[^"]+"/);
  assert.match(html, /class="news-beta-note"/);
  assert.match(html, /class="feature-beta-badge"><!--i18n:page\.009-->BÊTA/);
  assert.doesNotMatch(html, /news-nav-dot/);
  assert.match(html, /La source publique primaire reste la référence/);
  assert.ok(html.indexOf('news-beta-note') < html.indexOf('news-intro'));
  assert.match(html, /Prime Communes · version 2\.5/);
});

test('mobile header, footer evolution and return-to-top stay usable before rebuild', async () => {
  const html = await read('index.html');
  const globals = await read('app/styles/foundation.css');
  const mobile = await read('app/styles/responsive.css');
  const bridge = await read('app/prime-communes-1.1-base.js');
  const layer = await read('app/styles/components.css');
  const styles = await read('app/styles/main.css');

  assert.match(html, /Prime Communes · version 2\.5 · <span data-evolution-count="\d+"[^>]*>#\d+<\/span>/);
  assert.doesNotMatch(bridge, /footerVersion\.textContent/);
  assert.match(html, /id="backToTop"/);
  assert.match(globals, /\.back-to-top\{/);
  assert.match(globals, /\.back-to-top\.is-visible\{/);
  assert.match(bridge, /window\.scrollY > threshold/);
  assert.match(bridge, /window\.scrollTo\(\{ top: 0, behavior:/);
  assert.match(await read('app/styles/navigation.css'), /\.view-tabs\[data-open=true\]/);
  assert.doesNotMatch(layer, /@import/);
  assert.match(styles, /responsive\.css/);
  assert.match(styles, /components\.css/);
});

test('all seven view headers share one responsive typography contract', async () => {
  const html = await read('index.html');
  const globals = await read('app/styles/foundation.css');
  const news = await read('app/styles/views/radar.css');
  const roadmap = await read('app/styles/views/roadmap.css');
  assert.equal((html.match(/view-intro"/g) || []).length, 7);
  assert.equal((html.match(/view-intro-copy"/g) || []).length, 7);
  assert.match(globals, /\.view-intro-copy\{[^}]*font-size:16px/);
  assert.match(globals, /@media\(max-width:680px\)[\s\S]*\.view-intro-copy\{[^}]*font-size:16px/);
  assert.doesNotMatch(news, /\.news-intro(?:-copy)?\s*\{/);
  assert.doesNotMatch(roadmap, /\.roadmap-intro(?:-copy)?\s*\{/);
  assert.match(globals, /\.workspace\{padding-top:50px\}/);
  assert.match(globals, /@media\(max-width:680px\)[\s\S]*\.workspace\{padding-top:26px\}/);
  assert.match(await read('app/styles/components.css'), /\.feature-beta-badge\{/);
  assert.match(await read('app/styles/navigation.css'), /max-height:calc\(100dvh - 100px\)/);
});

test('2.0.3 interprets every signal without blurring fact, deduction and Prime reading', async () => {
  const runtime = await read('app/prime-communes-news-2.0.js');
  const css = await read('app/styles/views/radar.css');
  const radar = JSON.parse(await read('public/data/news-radar-v1.json'));
  const analysis = JSON.parse(await read('public/data/news-analysis-v1.json'));
  assert.equal(analysis.meta.version, '2.0.4-v1');
  assert.equal(analysis.meta.mode, 'radar-qualified');
  assert.match(runtime, /ANALYSIS_URL = 'public\/data\/news-analysis-v1\.json/);
  assert.match(runtime, /t\('radar\.publicFact'\)/);
  assert.match(runtime, /t\('radar\.deduction'\)/);
  assert.match(runtime, /t\('radar\.primeReading'\)/);
  assert.match(runtime, /radar\.affectedMunicipalities.*radar\.affectedTerritories.*radar\.affectedProducts.*radar\.affectedIntegrators/s);
  assert.match(css, /\.news-proof-line/);
  assert.match(css, /@media\(max-width:680px\).*\.news-affected\{grid-template-columns:1fr\}/s);
  assert.deepEqual(
    analysis.items.map(item => item.signalId).sort(),
    radar.signals.map(signal => signal.id).sort()
  );
  for (const item of analysis.items) {
    assert.ok(item.interpretation.change);
    assert.ok(item.interpretation.deduction);
    assert.ok(item.interpretation.primeReading);
    for (const key of ['municipalities', 'territories', 'products', 'integrators']) {
      assert.ok(Array.isArray(item.interpretation.affected[key]));
      assert.ok(item.interpretation.affected[key].length >= 1);
    }
  }
});

test('2.0.4 keeps qualification lightweight, local and tied to its source signal', async () => {
  const html = await read('index.html');
  const runtime = await read('app/prime-communes-news-2.0.js');
  const analysis = JSON.parse(await read('public/data/news-analysis-v1.json'));
  assert.match(html, /Qualification légère · 2\.0\.4/);
  assert.match(html, /id="newsForecastGross"/);
  assert.match(html, /id="newsForecastWeighted"/);
  assert.match(runtime, /QUALIFICATION_KEY/);
  assert.match(runtime, /localStorage\.setItem\(QUALIFICATION_KEY/);
  assert.match(runtime, /data-qualification-form/);
  assert.match(runtime, /estimatedValue/);
  assert.match(runtime, /probability/);
  assert.doesNotMatch(runtime, /fetch\([^)]*qualification|rpc\/.*qualification/i);
  for (const item of analysis.items) {
    const proposal = item.qualificationProposal;
    assert.ok(['to_qualify', 'watch', 'act', 'discard'].includes(proposal.decision));
    assert.ok(proposal.nextAction);
    assert.equal(proposal.probability, null);
    assert.equal(proposal.estimatedValue, null);
    assert.match(proposal.basis, /valider humainement/i);
  }
});

test('Histoires is standalone and Radar contains no story responsibility', async () => {
  const html = await read('index.html');
  const radarRuntime = await read('app/prime-communes-news-2.0.js');
  const radarCss = await read('app/styles/views/radar.css');
  const runtime = await read('app/prime-communes-stories-2.0.js');
  const css = await read('app/styles/views/stories.css');
  const data = JSON.parse(await read('public/data/stories-v1.json'));
  assert.equal(data.meta.version, '2.0.2-v1');
  assert.equal(data.meta.mode, 'editorial');
  assert.match(html, /data-view="stories"><!--i18n:page\.010-->Histoires/);
  assert.match(html, /id="storiesView"/);
  assert.match(html, /Histoires de communes/);
  assert.match(html, /Radar! regarde devant\. Histoires regarde derrière\./);
  assert.ok(html.indexOf('id="storiesView"') > html.indexOf('id="newsView"'));
  assert.ok(html.indexOf('id="storiesView"') < html.indexOf('id="roadmapView"'));
  assert.doesNotMatch(radarRuntime, /STORY_URL|storyCard|loadStories|storiesFeed|newsStoryFeed/);
  assert.doesNotMatch(radarCss, /\.story-/);
  assert.match(runtime, /STORY_URL = 'public\/data\/stories-v1\.json/);
  assert.match(runtime, /data-story-angle/);
  assert.match(runtime, /t\('stories\.copied'\)/);
  assert.match(css, /\.story-reading-grid/);
  assert.match(css, /@media\(max-width:680px\).*\.story-angle-tabs\{grid-template-columns:1fr\}/s);
  const story = data.stories.find(item => item.id === 'avenches-le-noirmont-prime');
  assert.equal(story?.bfsId, 5451);
  assert.equal(story?.municipality, 'Avenches');
  assert.equal(story?.counterpart, 'Le Noirmont');
  assert.ok(story?.facts.length >= 3);
  assert.ok(story?.angles.length >= 3);
  assert.ok(story?.primeFact?.text);
  assert.ok(story?.axelReading?.text);
  const publicSources = story?.sources.filter(source => source.type === 'Source publique') || [];
  assert.ok(publicSources.length >= 2);
  assert.ok(publicSources.every(source => source.url.startsWith('https://')));
  assert.ok(story?.facts.every(fact => publicSources.some(source => source.id === fact.sourceId)));
});

test('Radar data distinguishes level, provenance, confidence and municipality', async () => {
  const radar = JSON.parse(await read('public/data/news-radar-v1.json'));
  assert.equal(radar.meta.mode, 'radar-qualified');
  assert.ok(radar.signals.length >= 3);
  assert.equal(radar.meta.updatedOn, '2026-10-29');
  const yverdon = radar.signals.find(signal => signal.id === 'yverdon-sey-normes-tic-2026');
  assert.equal(yverdon?.bfsId, 5938);
  assert.equal(yverdon?.level, 'strong');
  assert.match(yverdon?.sourceUrl || '', /yverdon-les-bains\.ch/);
  const gland = radar.signals.find(signal => signal.id === 'gland-sit-qgis-cartolacote-2026');
  assert.equal(gland?.level, 'watch');
  assert.ok(gland?.tags.includes('Client Prime'));
  assert.ok(gland?.tags.includes('À confirmer en interne'));
  for (const signal of radar.signals) {
    assert.ok(['strong', 'watch', 'info'].includes(signal.level));
    assert.ok(Number.isInteger(signal.bfsId));
    assert.ok(signal.municipality);
    assert.ok(signal.sourceType);
    assert.ok(signal.sourceLabel);
    assert.ok(['confirmed', 'probable', 'verify'].includes(signal.confidence));
    assert.ok(signal.why);
    assert.equal(signal.updatedBy, "IA d'Axel");
  }
  assert.ok(radar.signals.every(signal => signal.sourceType !== 'Prime'));
});

test('Radar is functional without a new database write path', async () => {
  const html = await read('index.html');
  const runtime = await read('app/prime-communes-news-2.0.js');
  assert.match(html, /id="newsManualRefresh"/);
  assert.match(runtime, /fetch\(DATA_URL/);
  assert.match(runtime, /navigator\.clipboard\.writeText/);
  assert.match(runtime, /CHAT_URL = 'https:\/\/chatgpt\.com\/'/);
  assert.match(runtime, /chat\.location\.replace\(CHAT_URL\)/);
  assert.match(runtime, /window\.open\('about:blank', '_blank'\)/);
  assert.doesNotMatch(runtime, /window\.location\.assign|chatgpt\.com\/c\//);
  assert.match(runtime, /Ne demande pas une validation supplémentaire/);
  assert.match(runtime, /n'exclus jamais un signal uniquement parce que la commune est cliente Prime/);
  assert.match(runtime, /publie-le avec une réserve explicite/);
  assert.doesNotMatch(runtime, /Ne modifie ni le dépôt ni le site avant mon « feu »/);
  assert.match(runtime, /REFRESH_REQUEST_KEY/);
  assert.match(runtime, /t\('radar\.noCandidates'\)/);
  assert.match(html, /0 appel IA lorsqu’aucune nouveauté/);
  assert.match(html, /aria-live="polite"/);
  assert.match(runtime, /data-news-level/);
  assert.match(runtime, /data-news-bfs/);
  assert.match(runtime, /openDrawer\(municipality\)/);
  assert.doesNotMatch(runtime, /method:\s*['"]POST|method:\s*['"]PATCH|method:\s*['"]DELETE/);
  assert.doesNotMatch(runtime, /SUPABASE|rpc\//i);
});

test('roadmap keeps completed history and exposes 2.5 done, 3.0 Chiffrage and future AI', async () => {
  const html = await read('index.html');
  const roadmap = await read('Prime-Communes-Roadmap.md');
  assert.match(roadmap, /## 2\.0 — Radar! · Faire parler les communes · terminé/);
  assert.match(roadmap, /## 2\.5 — Socle consolidé · terminé/);
  assert.match(roadmap, /## 3\.0 — Chiffrage · disponible et en évolution/);
  assert.match(roadmap, /## 3\.5 — Pérenniser · à réaliser/);
  assert.match(roadmap, /## Brainstorming futur — Intelligence commerciale \/ IA · non planifié/);
  assert.match(html, /journey-understand journey-done/);
  assert.match(html, /journey-see journey-done/);
  assert.match(html, /<span>3\.0<\/span><strong><!--i18n:page\.149-->Chiffrer<\/strong>/);
  assert.match(html, /<span>3\.5<\/span><strong><!--i18n:page\.270-->Pérenniser<\/strong>/);
  assert.match(html, /roadmap-future-stage/);
  assert.match(html, /<span class="roadmap-done"><!--i18n:page\.153-->Terminé ✓<\/span>/);
});
test('commune refresh confirms fast updates on desktop and Natel', async () => {
  const runtime = await read('app/core/runtime.js');
  const data = await read('app/prime-communes-data-1.5.js');
  const css = await read('app/styles/foundation.css');
  assert.match(runtime, /loadData\(manual=false\)/);
  assert.match(runtime, /window\.PrimeCommunesData\.reload\(manual\)/);
  assert.match(data, /result\.source === 'base live' \? 'success' : 'fallback'/);
  assert.match(runtime, /\$\('syncReload'\)\.onclick=\(\)=>loadData\(true\)/);
  assert.match(data, /async function reload\(manual = false\)/);
  assert.match(data, /reload\(true\)\.catch/);
  assert.match(data, /syncButton\.dataset\.state = 'loading'/);
  assert.match(data, /t\('common\.upToDate'/);
  assert.match(css, /sync-state\[data-state="loading"\]/);
  assert.match(css, /sync-state\[data-state="success"\]/);
  assert.match(await read('app/styles/responsive.css'), /content:attr\(data-mobile-label\)/);
});
