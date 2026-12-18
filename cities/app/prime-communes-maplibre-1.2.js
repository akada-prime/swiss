import {decodeMapTopology} from './map/geometry.js?v=20261218-map-r5';
import {mapTarget,projectGeometry,lv95ToWgs84,boundsOf,mapPalettes} from './map/data.js?v=20261218-map-r5';
import {createFallbackMap} from './map/fallback.js?v=20261218-map-r5';
import {t, number, date, locale} from './core/i18n.js?v=20261216-ux-r2';
(() => {
  'use strict';

  // Prime Communes · Carte 1.2
  // Canonical MapLibre runtime. It owns map loading, geometry and interaction.
  // Business data stays read-only here.
  const MAPLIBRE_VERSION = '6.7.0';
  const MAPLIBRE_MODULE = `https://unpkg.com/maplibre-gl@${MAPLIBRE_VERSION}/dist/maplibre-gl.mjs`;
  const MAPLIBRE_CSS = `https://unpkg.com/maplibre-gl@${MAPLIBRE_VERSION}/dist/maplibre-gl.css`;
  const GEOMETRY_URL = `${import.meta.env?.BASE_URL || 'public/'}data/swiss-map-v2.json?v=20261218-map-r5`;

  const ACTIVE_TERRITORIES = new Set(['JU', 'BE', 'VD', 'FR']);
  const PRIME_INNOSOLV_SOFTWARE = new Set(['innosolvcity', 'innosolv']);

  const panel = document.getElementById('mapPanel');
  const legacyStage = document.getElementById('mapStage');
  let query = document.getElementById('mapQuery');
  if (!panel || !legacyStage || !query) return;

  const nf = {format:value=>number(value)};
  const pf = {format:value=>number(value,{minimumFractionDigits:1,maximumFractionDigits:1})};
  const html = value => typeof esc === 'function'
    ? esc(value)
    : String(value ?? '').replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));
  const normalizeText = value => String(value || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLocaleLowerCase('fr-CH')
    .trim();
  const isPrimeInnosolv = row => Boolean(row?.isPrime) && PRIME_INNOSOLV_SOFTWARE.has(normalizeText(row?.software));
  const isInnosolv = row => PRIME_INNOSOLV_SOFTWARE.has(normalizeText(row?.software));

  let metrics = null;
  let stage = null;
  let map = null;
  let mapReady=false;
  let maplibregl = null;
  let geometry = null;
  let municipalityGeoJSON = null;
  let cantonGeoJSON = null;
  let countryBorderGeoJSON = null;
  let pointGeoJSON = null;
  let hoverPopup = null;
  let clickPopup = null;
  let loadingPromise = null;
  let selectedId = '';
  let fallback=null,selectionStatus=null,legend=null;
  const label=(fr,de)=>document.documentElement.lang==='de'?de:fr;
  let viewButtons = [];
  let activeView = 'impact';
  let suggestionsBox = null;
  let suggestions = [];
  let suggestionIndex = -1;
  let resizeTimer = null;

  // Warm the slow pieces before the user opens Carte.
  const mapLibreModulePromise = import(MAPLIBRE_MODULE);
  const geometryPromise = fetch(GEOMETRY_URL, { cache: 'force-cache' })
    .then(response => {
      if (!response.ok) throw new Error('Géométrie cartographique indisponible.');
      return response.json();
    }).then(decodeMapTopology);

  function injectAssets() {
    if (!document.querySelector(`link[href="${MAPLIBRE_CSS}"]`)) {
      const external = document.createElement('link');
      external.rel = 'stylesheet';
      external.href = MAPLIBRE_CSS;
      external.crossOrigin = 'anonymous';
      document.head.append(external);
    }
  }

  function ensureMetrics() {
    if (metrics) return metrics;
    metrics = document.createElement('div');
    metrics.className = 'maplibre-metrics maplibre-metrics-b';
    metrics.id = 'mapLibreMetrics';
    metrics.innerHTML = `
      <article class="maplibre-metric">
        <div class="maplibre-metric-copy">
          <p>${t('common.romandie')}</p>
          <strong id="mapLibreRomandieRatio">—</strong>
          <span id="mapLibreRomandiePopulation">—</span>
          <div class="maplibre-progress" aria-hidden="true"><i id="mapLibreRomandieProgress"></i></div>
          <small id="mapLibreRomandieTotal">—</small>
        </div>
        <div class="maplibre-mini-map" id="mapLibreRomandieMap" aria-hidden="true"></div>
      </article>
      <article class="maplibre-metric">
        <div class="maplibre-metric-copy">
          <p>${t('map.activeLabel')}</p>
          <strong id="mapLibreActiveRatio">—</strong>
          <span id="mapLibreActivePopulation">—</span>
          <div class="maplibre-progress" aria-hidden="true"><i id="mapLibreActiveProgress"></i></div>
          <small>${t('map.activeTerritory')}</small>
          <div class="maplibre-territory-chips" aria-hidden="true"><i>JU</i><i>BE</i><i>VD</i><i>FR</i></div>
        </div>
        <div class="maplibre-mini-map" id="mapLibreActiveMap" aria-hidden="true"></div>
      </article>`;
    panel.insertAdjacentElement('afterend', metrics);
    return metrics;
  }

  function retireLegacyUi() {
    const toolbar = panel.querySelector('.map-toolbar');
    const legacyControls = toolbar?.querySelector('.map-controls');
    const legacyProduct = legacyControls?.querySelector('#mapProduct');

    // The current shared data loader still writes its historical product select.
    // Keep that compatibility node invisible; Carte itself no longer exposes or uses it.
    if (legacyProduct) {
      let bridge = document.getElementById('mapCompatibilityBridge');
      if (!bridge) {
        bridge = document.createElement('div');
        bridge.id = 'mapCompatibilityBridge';
        bridge.hidden = true;
        document.body.append(bridge);
      }
      bridge.append(legacyProduct);
    }
    legacyControls?.remove();
    legacyStage.remove();
    panel.querySelector('.map-footer')?.remove();
  }

  function ensureStage() {
    if (stage) return stage;
    stage = document.createElement('div');
    stage.className = 'maplibre-stage';
    stage.id = 'mapLibreStage';
    stage.innerHTML = `
      <a class="map-source-credit" href="https://www.swisstopo.admin.ch/" target="_blank" rel="noopener noreferrer">© swisstopo · limites 2026</a>
      <div id="primeMapLibre" aria-label="${t('map.mapLabel')}"></div>
      <div class="maplibre-loading" id="mapLibreLoading"><span></span>${t('map.loading')}</div>`;
    stage.querySelector('#mapLibreLoading').style.backgroundImage =
    panel.append(stage);
    return stage;
  }

  function configureToolbar() {
    const toolbar = panel.querySelector('.map-toolbar');
    const search = toolbar?.querySelector('.map-search');
    if (!toolbar || !search) return;

    const freshQuery = query.cloneNode(true);
    query.replaceWith(freshQuery);
    query = freshQuery;
    query.setAttribute('autocomplete', 'off');
    query.setAttribute('spellcheck', 'false');
    query.setAttribute('aria-autocomplete', 'list');
    query.setAttribute('aria-label',t('search.commune'));
    query.setAttribute('aria-expanded', 'false');
    query.placeholder = t('search.commune');

    toolbar.classList.add('maplibre-toolbar');
    search.classList.add('maplibre-search');

    suggestionsBox = document.createElement('div');
    suggestionsBox.id = 'mapAutocomplete';
    suggestionsBox.className = 'map-autocomplete';
    suggestionsBox.hidden = true;
    suggestionsBox.setAttribute('role', 'listbox');
    search.append(suggestionsBox);

    const viewSwitch = document.createElement('div');
    viewSwitch.className = 'maplibre-view-switch';
    viewSwitch.setAttribute('role', 'group');
    viewSwitch.setAttribute('aria-label', t('map.chooseView'));
    viewSwitch.innerHTML = `
      <span>${t('map.display')}</span>
      <div class="maplibre-view-buttons">
        <button type="button" data-map-view="impact" aria-pressed="true">${t('map.impact')}</button>
        <button type="button" data-map-view="integrator" aria-pressed="false">${label(t('common.integrator'),'Integrator')}</button>
        <button type="button" data-map-view="software" aria-pressed="false">${t('map.software')}</button>
      </div>`;
    toolbar.append(viewSwitch);
    viewButtons = [...viewSwitch.querySelectorAll('[data-map-view]')];
    setActiveView('impact');

    const params = new URLSearchParams(window.location.search);
    query.value = params.get('mq') || query.value || '';

    bindSearch();
    viewButtons.forEach(button => button.addEventListener('click', () => {
      setActiveView(button.dataset.mapView);
      syncViewSelection();
      closeSuggestions();
      syncMapUrl();
    }));
  }

  function setActiveView(value) {
    activeView = ['impact', 'integrator', 'software'].includes(value) ? value : 'impact';
    viewButtons.forEach(button => {
      const selected = button.dataset.mapView === activeView;
      button.classList.toggle('active', selected);
      button.setAttribute('aria-pressed', String(selected));
    });
  }

  function syncMapUrl() {
    const params = new URLSearchParams(window.location.search);
    params.set('view', 'map');
    if(selectedId)params.set('mapCommune',selectedId);else params.delete('mapCommune');
    const mq = query?.value.trim();
    if (mq) params.set('mq', mq); else params.delete('mq');
    params.delete('mapCanton');
    params.delete('mapProduct');
    const view = activeView;
    if (view === 'impact') {
      params.delete('mapPerspective');
      params.delete('mapMode');
    } else {
      params.set('mapPerspective', 'factual');
      params.set('mapMode', view);
    }
    const queryString = params.toString();
    const next = `${window.location.pathname}${queryString ? `?${queryString}` : ''}`;
    window.history.replaceState({ primeCommunes: true }, '', next);
  }

  function syncToolbarFromUrl() {
    if (!all.length || !viewButtons.length) return;
    const params = new URLSearchParams(window.location.search);
    const requested = params.get('mapMode');
    const perspective = params.get('mapPerspective');
    setActiveView(perspective === 'factual' && ['integrator', 'software'].includes(requested)
      ? requested
      : (mapPerspective === 'factual' && ['integrator', 'software'].includes(mapMode) ? mapMode : 'impact'));
  }

  function coverage(rows) {
    const total = rows.reduce((sum, row) => sum + Number(row.expectedPopulation || 0), 0);
    const covered = rows.filter(isPrimeInnosolv).reduce((sum, row) => sum + Number(row.expectedPopulation || 0), 0);
    return { total, covered, share: total ? covered / total * 100 : 0, ratio: covered ? Math.max(1, Math.round(total / covered)) : 0 };
  }

  function setText(id, value) {
    const node = document.getElementById(id);
    if (node) node.textContent = value;
  }

  function setProgress(id, value) {
    const node = document.getElementById(id);
    if (node) node.style.width = `${Math.max(0, Math.min(100, value))}%`;
  }

  function syncMetrics() {
    if (!all.length) return;
    const romandie = all.filter(row => row.market === 'Welsch');
    const active = all.filter(row => row.market === 'Welsch' && ACTIVE_TERRITORIES.has(row.canton));
    const r = coverage(romandie);
    const a = coverage(active);
    setText('mapLibreRomandieRatio', r.ratio ? t('map.westRatio',{ratio:r.ratio}) : '—');
    setText('mapLibreRomandiePopulation', t('map.metricPopulation',{count:nf.format(r.covered),percent:pf.format(r.share)}));
    setText('mapLibreRomandieTotal', t('map.primeTotal',{count:nf.format(r.total)}));
    setProgress('mapLibreRomandieProgress', r.share);
    setText('mapLibreActiveRatio', a.ratio ? t('map.inhabitantsRatio',{ratio:a.ratio}) : '—');
    setText('mapLibreActivePopulation', t('map.metricPopulation',{count:nf.format(a.covered),percent:pf.format(a.share)}));
    setProgress('mapLibreActiveProgress', a.share);
  }

  async function ensureGeometry() {
    if (geometry) return geometry;
    geometry = await geometryPromise;
    return geometry;
  }

  function renderMetricMap(targetId, predicate) {
    const target = document.getElementById(targetId);
    if (!target || !geometry?.meta?.viewBox) return;
    const [x, y, w, h] = geometry.meta.viewBox.map(Number);
    const lookup = new Map(all.map(row => [String(row.id), row]));
    const base = (geometry.cantons || []).map(shape => `<path class="metric-swiss-base" d="${html(shape.d)}"></path>`).join('');
    const active = (geometry.municipalities || [])
      .filter(shape => {
        const commune = lookup.get(String(shape.id));
        return commune && predicate(commune);
      })
      .map(shape => `<path class="metric-swiss-active" d="${html(shape.d)}"></path>`)
      .join('');
    target.innerHTML = `<svg viewBox="${x} ${y} ${w} ${h}" preserveAspectRatio="xMidYMid meet" focusable="false">${base}${active}</svg>`;
  }

  function renderMetricMaps() {
    if (!geometry || !all.length) return;
    renderMetricMap('mapLibreRomandieMap', row => row.market === 'Welsch');
    renderMetricMap('mapLibreActiveMap', row => row.market === 'Welsch' && ACTIVE_TERRITORIES.has(row.canton));
  }

  function parsePathRings(d) {
    const tokens = String(d || '').match(/[MLZ]|-?\d+(?:\.\d+)?/gi) || [];
    const rings = [];
    let ring = [];
    let command = '';
    const closeRing = () => {
      if (ring.length < 3) { ring = []; return; }
      const first = ring[0];
      const last = ring[ring.length - 1];
      if (first[0] !== last[0] || first[1] !== last[1]) ring.push([...first]);
      if (ring.length >= 4) rings.push(ring);
      ring = [];
    };
    for (let index = 0; index < tokens.length;) {
      const token = tokens[index++];
      if (/^[MLZ]$/i.test(token)) {
        command = token.toUpperCase();
        if (command === 'M' && ring.length) closeRing();
        if (command === 'Z') closeRing();
        continue;
      }
      const px = Number(token);
      const py = Number(tokens[index++]);
      if (!Number.isFinite(px) || !Number.isFinite(py)) continue;
      if (command === 'M' && ring.length) closeRing();
      ring.push(lv95ToWgs84(px, -py));
      command = 'L';
    }
    if (ring.length) closeRing();
    return rings;
  }

  function geometryFromRings(rings) {
    if (!rings.length) return null;
    return rings.length === 1
      ? { type: 'Polygon', coordinates: [rings[0]] }
      : { type: 'MultiPolygon', coordinates: rings.map(ring => [ring]) };
  }

  function municipalityFeature(shape, lookup) {
    const commune = lookup.get(String(shape.id));
    const shapeGeometry = shape.geometry?projectGeometry(shape.geometry):geometryFromRings(parsePathRings(shape.d));
    if (!shapeGeometry) return null;
    return {
      type: 'Feature', id: String(shape.id),
      properties: {
        id: String(shape.id),
        name: commune?.name || '', canton: commune?.canton || '', market: commune?.market || '',
        population: Number(commune?.expectedPopulation || 0), isPrime: Boolean(commune?.isPrime),
        integrator: commune?.integrator || '', software: commune?.software || '', erp: commune?.erp || '',
        products: (commune?.products || []).join(' · '),
        isInnosolv: isInnosolv(commune),
        hasEadmin: Boolean(commune?.products?.includes('eAdmin'))
      },
      geometry: shapeGeometry
    };
  }

  function cantonFeature(shape) {
    const shapeGeometry = shape.geometry?projectGeometry(shape.geometry):geometryFromRings(parsePathRings(shape.d));
    return shapeGeometry ? { type: 'Feature', id: String(shape.code), properties: { code: String(shape.code) }, geometry: shapeGeometry } : null;
  }

  function coordinatesOf(value) {
    const result = [];
    const walk = item => {
      if (!Array.isArray(item)) return;
      if (item.length >= 2 && Number.isFinite(Number(item[0])) && Number.isFinite(Number(item[1]))) result.push([Number(item[0]), Number(item[1])]);
      else item.forEach(walk);
    };
    walk(value?.coordinates);
    return result;
  }

  function pointFeature(feature, commune) {
    const sourceShape=geometry?.municipalities.find(s=>String(s.id)===String(commune?.id));
    const points = coordinatesOf(feature?.geometry);
    if (!points.length || !commune) return null;
    const lngs = points.map(point => point[0]);
    const lats = points.map(point => point[1]);
    return {
      type: 'Feature', id: String(commune.id),
      properties: {
        id: String(commune.id), name: commune.name || '', canton: commune.canton || '',
        population: Number(commune.expectedPopulation || 0), isPrime: Boolean(commune.isPrime),
        isInnosolv: isInnosolv(commune), hasEadmin: Boolean(commune.products?.includes('eAdmin'))
      },
      geometry: { type: 'Point', coordinates: sourceShape?.point?lv95ToWgs84(...sourceShape.point):[(Math.min(...lngs)+Math.max(...lngs))/2,(Math.min(...lats)+Math.max(...lats))/2] }
    };
  }

  function buildGeoJSON() {
    const lookup = new Map(all.map(row => [String(row.id), row]));
    const municipalities = [];
    const points = [];
    for (const shape of geometry?.municipalities || []) {
      const feature = municipalityFeature(shape, lookup);
      if (!feature) continue;
      municipalities.push(feature);
      const point = pointFeature(feature, lookup.get(String(shape.id)));
      if (point) points.push(point);
    }
    municipalityGeoJSON = { type: 'FeatureCollection', features: municipalities };
    pointGeoJSON = { type: 'FeatureCollection', features: points };
    cantonGeoJSON = { type: 'FeatureCollection', features: (geometry?.cantons || []).map(cantonFeature).filter(Boolean) };
  }

  const mapFallback = '#a9b3bb';
  function paletteExpression(key, palette) {
    const values = Object.entries(palette || {}).flatMap(([name, color]) => [name, color]);
    return ['match', ['get', key], ...values, mapFallback];
  }

  function fillColorExpression() {
    if (mapPerspective === 'impact') return ['case', ['==', ['get', 'isPrime'], true], '#187bbf', '#c6d0d7'];
    return paletteExpression(mapMode === 'software' ? 'software' : 'integrator', mapPalettes[mapMode]);
  }

  function fillOpacityExpression() {
    return mapPerspective === 'impact' ? ['case', ['==', ['get', 'isPrime'], true], 0.60, 0.15] : 0.50;
  }

  function syncMapData() {
    if (!geometry || !all.length) return;
    buildGeoJSON();
    map?.getSource('municipalities')?.setData(municipalityGeoJSON);
    map?.getSource('municipality-points')?.setData(pointGeoJSON);

  }

  function syncLayerFilters() {
    if(!map||!mapReady)return;
    for (const id of ['municipalities-fill', 'municipalities-line', 'municipality-labels']) {
      if (map.getLayer(id)) map.setFilter(id, null);
    }
    if (map.getLayer('municipality-selected')) map.setFilter('municipality-selected', ['==', ['get', 'id'], selectedId || '__none__']);
  }

  function syncStyle({ fit = false } = {}) {
    renderLegend();if(fallback){fallback.style(mapPerspective,mapMode);return;}
    if(!map||!mapReady)return;
    syncMapData();
    map.setPaintProperty('municipalities-fill', 'fill-color', fillColorExpression());
    map.setPaintProperty('municipalities-fill', 'fill-opacity', fillOpacityExpression());
    for (const id of ['market-points']) {
      if (map.getLayer(id)) map.setLayoutProperty(id, 'visibility', mapPerspective === 'impact' ? 'visible' : 'none');
    }
    syncLayerFilters();
    syncMetrics();
    if (fit) fitCountryScope();
  }

  function boundsFromBox(box) {
    const [x, y, w, h] = box.map(Number);
    const points = [lv95ToWgs84(x, -y), lv95ToWgs84(x + w, -y), lv95ToWgs84(x + w, -(y + h)), lv95ToWgs84(x, -(y + h))];
    const limits=points.reduce((a,p)=>[Math.min(a[0],p[0]),Math.min(a[1],p[1]),Math.max(a[2],p[0]),Math.max(a[3],p[1])],[Infinity,Infinity,-Infinity,-Infinity]);
    return [[limits[0],limits[1]],[limits[2],limits[3]]];
  }

  function boundsFromFeatures(features) {
    const points = (features || []).flatMap(feature => coordinatesOf(feature.geometry));
    if (!points.length) return null;
    return [[Math.min(...points.map(p => p[0])), Math.min(...points.map(p => p[1]))], [Math.max(...points.map(p => p[0])), Math.max(...points.map(p => p[1]))]];
  }

  function swissBounds() {
    return boundsFromBox(geometry?.meta?.viewBox || [2480000, -1305000, 360000, 260000]);
  }

  function romandieBounds() {
    return [[5.78, 45.72], [7.72, 47.32]];
  }

  function countryBounds() {
    return boundsFromFeatures(cantonGeoJSON?.features) || swissBounds();
  }

  function mercatorX(lon) { return (Number(lon) + 180) / 360; }
  function mercatorY(lat) {
    const radians = Number(lat) * Math.PI / 180;
    return (1 - Math.log(Math.tan(radians) + 1 / Math.cos(radians)) / Math.PI) / 2;
  }

  function applyMapBounds() {
    if (!map || !geometry) return;
    const bounds = swissBounds();
    map.setMaxBounds(bounds);
    const container = map.getContainer();
    const width = Math.max(1, container.clientWidth);
    const height = Math.max(1, container.clientHeight);
    const dx = Math.abs(mercatorX(bounds[1][0]) - mercatorX(bounds[0][0]));
    const dy = Math.abs(mercatorY(bounds[0][1]) - mercatorY(bounds[1][1]));
    const zoomX = Math.log2(width / (512 * Math.max(dx, 1e-9)));
    const zoomY = Math.log2(height / (512 * Math.max(dy, 1e-9)));
    map.setMinZoom(Math.max(0, Math.min(zoomX, zoomY) - 0.03));
  }

  function fitCountryScope() {
    if (!map || !geometry) return;
    const mobile = window.matchMedia('(max-width:680px)').matches;
    map.fitBounds(mobile ? romandieBounds() : countryBounds(), { padding: mobile ? 12 : 18, duration: 380 });
  }

  function addLayers() {
    map.addSource('swisstopo-base',{type:'raster',tiles:['https://wmts.geo.admin.ch/1.0.0/ch.swisstopo.swisstlm3d-karte-grau/default/current/3857/{z}/{x}/{y}.png'],tileSize:256,minzoom:5,maxzoom:18,attribution:'© swisstopo'});
    map.addLayer({id:'swisstopo-base',type:'raster',source:'swisstopo-base',paint:{'raster-opacity':1,'raster-saturation':-1,'raster-resampling':'linear'}});
    map.addSource('municipalities', { type: 'geojson', data: municipalityGeoJSON, promoteId: 'id' });
    map.addLayer({ id: 'municipalities-fill', type: 'fill', source: 'municipalities', paint: { 'fill-color': fillColorExpression(), 'fill-opacity': fillOpacityExpression() } });
    const boundaries=geometry.boundaries;
    for(const [id,g,color,width] of [['municipalities-line',boundaries.municipalities,'#637887',.7],['cantons-border',boundaries.cantons,'#344d60',1.5],['country-border',boundaries.country,'#243c4f',2.1]]){
      map.addSource(id,{type:'geojson',data:{type:'Feature',properties:{},geometry:projectGeometry(g)}});
      map.addLayer({id,type:'line',source:id,paint:{'line-color':color,'line-width':['interpolate',['linear'],['zoom'],6,width*.5,11,width,14,width*1.3],'line-opacity':.85}});
    }
    map.addSource('municipality-points', { type: 'geojson', data: pointGeoJSON, promoteId: 'id' });
    map.addLayer({id:'market-points',type:'circle',source:'municipality-points',filter:['any',['==',['get','isPrime'],true],['==',['get','isInnosolv'],true]],paint:{'circle-color':['case',['==',['get','isPrime'],true],'#187bbf','#36805a'],'circle-stroke-color':['case',['==',['get','hasEadmin'],true],'#bd293c','#fff'],'circle-stroke-width':1.5,'circle-radius':['interpolate',['linear'],['zoom'],6,3,10,4,13,5]}});
    map.addLayer({ id: 'municipality-labels', type: 'symbol', source: 'municipality-points', minzoom: 9.2, layout: { 'text-field': ['get', 'name'], 'text-font': ['Arial'], 'text-size': ['interpolate', ['linear'], ['zoom'], 9.2, 12, 11, 13, 13, 14], 'text-offset': [0, 0.95], 'text-anchor': 'top', 'text-max-width': 8, 'text-allow-overlap': false, 'text-ignore-placement': false }, paint: { 'text-color': '#20384a', 'text-halo-color': 'rgba(255,255,255,.97)', 'text-halo-width': 1.5, 'text-halo-blur': 0 } });
    map.addLayer({ id: 'municipality-selected', type: 'line', source: 'municipalities', filter: ['==', ['get', 'id'], '__none__'], paint: { 'line-color': '#ff7047', 'line-width': ['interpolate', ['linear'], ['zoom'], 6, 2, 10, 3.2, 13, 4.2], 'line-opacity': 0.96 } });
    applyMapBounds();
    syncStyle({ fit: true });
  }

  function popupNode(commune, interactive = false) {
    const root = document.createElement('div');
    root.className = 'maplibre-popup';
    const tags = [commune.isPrime ? t('common.customerPrime') : '', commune.integrator || '', commune.software || '', commune.erp ? `ERP ${commune.erp}` : ''].filter(Boolean);
    root.innerHTML = `<strong>${html(commune.name)}</strong><span>${html(commune.canton)} · ${t('common.analyzed',{count:nf.format(commune.expectedPopulation)})}</span><div class="maplibre-popup-meta">${tags.map(tag => `<i>${html(tag)}</i>`).join('')}</div>${commune.products?.length ? `<small>${t('map.modules',{names:html(commune.products.join(' · '))})}</small>` : ''}`;
    if (interactive) {
      const button = document.createElement('button');
      button.className = 'maplibre-popup-action';
      button.type = 'button';
      button.textContent = t('common.mapComplete');
      button.onclick = event => { event.stopPropagation(); clickPopup?.remove(); if (typeof openDrawer === 'function') openDrawer(commune); };
      root.append(button);
    }
    return root;
  }

  function selectMunicipality(id) {
    selectedId = String(id || '');
    const row=all.find(r=>String(r.id)===selectedId);if(row)query.value=row.name;
    syncLayerFilters();renderSelection(row);syncMapUrl();
  }

  function showClickPopup(commune, lngLat) {
    hoverPopup?.remove();
    if (!clickPopup) clickPopup = new maplibregl.Popup({ closeButton: false, closeOnClick: true, offset: 10, maxWidth: '300px' });
    clickPopup.setLngLat(lngLat).setDOMContent(popupNode(commune, true)).addTo(map);
    selectMunicipality(commune.id);
  }

  function bindInteractions() {
    map.on('mouseenter', 'municipalities-fill', () => { map.getCanvas().style.cursor = 'pointer'; });
    map.on('mouseleave', 'municipalities-fill', () => { map.getCanvas().style.cursor = ''; hoverPopup?.remove(); });
    map.on('mousemove', 'municipalities-fill', event => {
      if (window.matchMedia('(max-width:680px)').matches || clickPopup?.isOpen()) return;
      const commune = all.find(row => String(row.id) === String(event.features?.[0]?.properties?.id));
      if (!commune) return;
      if (!hoverPopup) hoverPopup = new maplibregl.Popup({ closeButton: false, closeOnClick: false, offset: 9, maxWidth: '280px' });
      hoverPopup.setLngLat(event.lngLat).setDOMContent(popupNode(commune)).addTo(map);
    });
    map.on('click', 'municipalities-fill', event => {
      const commune = all.find(row => String(row.id) === String(event.features?.[0]?.properties?.id));
      if (commune) showClickPopup(commune, event.lngLat);
    });
    map.on('click', event => {
      const features = map.queryRenderedFeatures(event.point, { layers: ['municipalities-fill'] });
      if (!features.length) { selectMunicipality(''); clickPopup?.remove(); }
    });
  }

  async function waitForData() {
    if (all.length) return;
    await new Promise(resolve => {
      const started = Date.now();
      const timer = setInterval(() => {
        if (all.length || Date.now() - started > 7000) { clearInterval(timer); resolve(); }
      }, 80);
    });
  }

  function revealMap() {
    const loading = document.getElementById('mapLibreLoading');
    if (!loading || loading.hidden) return;
    loading.classList.add('is-revealing');
    window.setTimeout(() => { loading.hidden = true; }, 180);
  }

  async function ensureMapLibre() {
    if(fallback)return fallback;
    if (map) {
      setTimeout(() => { map.resize(); applyMapBounds(); }, 0);
      return map;
    }
    if (loadingPromise) return loadingPromise;

    loadingPromise = (async () => {
      ensureMetrics();
      ensureStage();
      await Promise.all([waitForData(),ensureGeometry()]);
      countryBorderGeoJSON={type:'Feature',properties:{},geometry:projectGeometry(geometry.boundaries.country)};
      if (!all.length) throw new Error('Données communales indisponibles.');
      syncToolbarFromUrl();
      syncMetrics();
      renderMetricMaps();
      buildGeoJSON();
      maplibregl = await mapLibreModulePromise;

      map = new maplibregl.Map({
        container: document.getElementById('primeMapLibre'),
        style: { version: 8, sources: {}, layers: [{ id: 'background', type: 'background', paint: { 'background-color': '#26343f' } }] },
        center: [6.75, 46.65], zoom: 7.25, maxZoom:16, attributionControl:true,
        dragRotate: false, pitchWithRotate: false, renderWorldCopies: false, maxBounds: swissBounds()
      });
      map.addControl(new maplibregl.NavigationControl({ showCompass: false, visualizePitch: false }), 'top-right');
      map.addControl(new maplibregl.ScaleControl({ maxWidth: 80, unit: 'metric' }), 'bottom-left');
      map.touchZoomRotate.disableRotation();

      map.on('load', () => {
        mapReady=true;
        addLayers();
        bindInteractions();
        const target=mapTarget(all,location.href);if(target)focusCommune(target);
        syncMetrics();
        renderMetricMaps();

        const revealWhenRasterReady = event => {
          if (event?.sourceId === 'swisstopo-base' && map.isSourceLoaded('swisstopo-base')) {
            map.off('sourcedata', revealWhenRasterReady);
            revealMap();
          }
        };
        map.on('sourcedata', revealWhenRasterReady);
        window.setTimeout(revealMap, 1400);
      });
      map.on('error', event => { if (event?.error) console.error('Prime Communes · MapLibre', event.error); });
      return map;
    })().catch(error => {
      const loading = document.getElementById('mapLibreLoading');
      if(geometry&&all.length){
        fallback=createFallbackMap(document.getElementById('primeMapLibre'),{geometry,rows:all,label,onSelect:row=>{selectMunicipality(row.id);fallback.focus(row.id);},perspective:mapPerspective,mode:mapMode});
        if(loading)loading.hidden=true;renderLegend();const target=mapTarget(all,location.href);if(target){if(geometry.municipalities.some(s=>String(s.id)===String(target.id))){selectMunicipality(target.id);fallback.focus(target.id);}else renderSelection(target,true);}return fallback;
      }
      if(loading)loading.innerHTML=`<div class="maplibre-error">${t('common.mapFailed')}<br>${html(error?.message||error)}</div>`;
      loadingPromise=null;throw error;
    });

    return loadingPromise;
  }

  function closeSuggestions() {
    suggestions = [];
    suggestionIndex = -1;
    if (suggestionsBox) suggestionsBox.hidden = true;
    query?.setAttribute('aria-expanded', 'false');
  }

  function suggestionMatches(value) {
    const needle = normalizeText(value);
    if (needle.length < 2) return [];
    return all
      .map(row => {
        const name = normalizeText(row.name);
        if (!name.includes(needle)) return null;
        return { row, rank: name.startsWith(needle) ? 0 : 1 };
      })
      .filter(Boolean)
      .sort((a, b) => a.rank - b.rank || a.row.name.localeCompare(b.row.name, 'fr-CH'))
      .slice(0, 8)
      .map(item => item.row);
  }

  function renderSuggestions(value) {
    if (!suggestionsBox) return;
    suggestions = suggestionMatches(value);
    suggestionIndex = -1;
    if (!suggestions.length) return closeSuggestions();
    suggestionsBox.innerHTML = suggestions.map((commune, index) => `<button type="button" role="option" data-index="${index}"><strong>${html(commune.name)}</strong><b>${nf.format(commune.expectedPopulation)}</b></button>`).join('');
    suggestionsBox.hidden = false;
    query.setAttribute('aria-expanded', 'true');
    suggestionsBox.querySelectorAll('button').forEach(button => {
      button.addEventListener('pointerdown', event => event.preventDefault());
      button.addEventListener('click', () => chooseSuggestion(Number(button.dataset.index)));
    });
  }

  function paintSuggestionIndex() {
    suggestionsBox?.querySelectorAll('button').forEach((button, index) => button.classList.toggle('active', index === suggestionIndex));
  }

  function findCommune(value) {
    const needle = normalizeText(value);
    if (!needle) return null;
    return all.find(row => normalizeText(row.name) === needle)
      || all.find(row => normalizeText(row.name).startsWith(needle))
      || all.find(row => normalizeText(row.name).includes(needle))
      || null;
  }

  function focusCommune(commune) {
    if(!commune)return;query.value=commune.name;closeSuggestions();
    ensureMapLibre().then(()=>{
      const apply=()=>{const feature=municipalityGeoJSON?.features.find(f=>String(f.id)===String(commune.id)),point=pointGeoJSON?.features.find(f=>String(f.id)===String(commune.id));
        if(!feature||!point){renderSelection(commune,true);return;}
        if(fallback){selectMunicipality(commune.id);fallback.focus(commune.id);return;}
        map.fitBounds(boundsOf(feature.geometry),{padding:60,maxZoom:12,duration:window.matchMedia('(prefers-reduced-motion: reduce)').matches?0:520});showClickPopup(commune,point.geometry.coordinates);};
      if(fallback||mapReady)apply();else map?.once('load',apply);
    }).catch(()=>renderSelection(commune,true));
  }

  function chooseSuggestion(index) {
    const commune = suggestions[index];
    if (commune) focusCommune(commune);
  }

  function bindSearch() {
    query.addEventListener('input', event => { selectedId='';fallback?.focus('');clickPopup?.remove();syncLayerFilters();renderSelection();renderSuggestions(event.currentTarget.value); syncMapUrl(); });
    query.addEventListener('focus', event => renderSuggestions(event.currentTarget.value));
    query.addEventListener('blur', () => window.setTimeout(closeSuggestions, 120));
    query.addEventListener('keydown', event => {
      if (event.key === 'ArrowDown' && suggestions.length) { event.preventDefault(); suggestionIndex = (suggestionIndex + 1) % suggestions.length; return paintSuggestionIndex(); }
      if (event.key === 'ArrowUp' && suggestions.length) { event.preventDefault(); suggestionIndex = (suggestionIndex - 1 + suggestions.length) % suggestions.length; return paintSuggestionIndex(); }
      if (event.key === 'Escape') return closeSuggestions();
      if (event.key !== 'Enter') return;
      const commune = suggestionIndex >= 0 ? suggestions[suggestionIndex] : findCommune(event.currentTarget.value);
      if (!commune) return;
      event.preventDefault();
      event.stopImmediatePropagation();
      focusCommune(commune);
      query.blur();
    }, true);
  }

  function renderSelection(row=null,unavailable=false){
    if(!selectionStatus){selectionStatus=document.createElement('div');selectionStatus.className='map-selection';selectionStatus.setAttribute('role','status');panel.querySelector('.maplibre-toolbar')?.after(selectionStatus);}
    selectionStatus.replaceChildren();if(!row)return;
    const text=document.createElement('span');text.textContent=`${row.name} · ${row.canton} · OFS ${row.id}`+(unavailable?' · '+label('Contour hors du périmètre disponible','Grenze ausserhalb des verfügbaren Bereichs'):'');
    const clear=document.createElement('button');clear.type='button';clear.textContent=label('Effacer la sélection','Auswahl aufheben');clear.onclick=()=>{selectedId='';query.value='';clickPopup?.remove();fallback?.focus('');syncLayerFilters();renderSelection();syncMapUrl();};const fiche=document.createElement('button');fiche.type='button';fiche.textContent=label('Ouvrir la fiche','Gemeindedetails');fiche.onclick=()=>{if(typeof openDrawer==='function')openDrawer(row);};selectionStatus.append(text,fiche,clear);
  }
  function renderLegend(){
    if(!legend){legend=document.createElement('div');legend.className='map-legend';legend.setAttribute('aria-label',label('Légende','Legende'));panel.querySelector('.maplibre-toolbar')?.after(legend);}
    const items=mapPerspective==='impact'?[[label('Client Prime','Prime-Kunde'),'#187bbf'],[label('Autre commune','Andere Gemeinde'),'#c6d0d7'],[label('innosolv · autre intégrateur','innosolv · anderer Integrator'),'#36805a'],['eAdmin','#bd293c']]:Object.entries(mapPalettes[mapMode]??{}).filter(([name])=>all.some(r=>r[mapMode]===name));
    legend.setAttribute('aria-label',label('Légende','Legende'));legend.replaceChildren();for(const [name,color] of [...items,[label('Sélection','Auswahl'),'#d24b22']]){const item=document.createElement('span'),dot=document.createElement('i');dot.style.backgroundColor=color;dot.setAttribute('aria-hidden','true');item.append(dot,document.createTextNode(name));legend.append(item);}
  }
  function syncViewSelection() {
    if (!viewButtons.length) return;
    const value = activeView;
    if (value === 'impact') {
      mapPerspective = 'impact';
      mapMode = 'integrator';
    } else {
      mapPerspective = 'factual';
      mapMode = value === 'software' ? 'software' : 'integrator';
    }
    syncStyle();
    fitCountryScope();
  }

  injectAssets();
  ensureMetrics();
  retireLegacyUi();
  ensureStage();
  configureToolbar();

  // Replace the historical global map entry point before the shared state bridge loads.
  window.loadMap = ensureMapLibre;
  try { loadMap = ensureMapLibre; } catch (_) {}

  Promise.all([waitForData(), ensureGeometry()]).then(() => {
    syncToolbarFromUrl();
    syncMetrics();
    renderMetricMaps();
  }).catch(() => {});

  document.getElementById('syncReload')?.addEventListener('click', () => {
    setTimeout(() => {
      syncToolbarFromUrl();
      syncMetrics();
      renderMetricMaps();
      if (map) syncStyle();
    }, 700);
  });

  document.querySelector('[data-view="map"]')?.addEventListener('click', () => {
    ensureMapLibre().then(() => setTimeout(() => { map?.resize();applyMapBounds();const target=mapTarget(all,location.href);if(target)focusCommune(target);else fitCountryScope(); }, 100)).catch(() => {});
  });

  document.addEventListener('prime-language-change', () => {
    renderLegend();renderSelection(all.find(r=>String(r.id)===selectedId));fallback?.language();
    const credit=panel.querySelector('.map-source-credit');if(credit)credit.textContent=label('© swisstopo · limites 2026','© swisstopo · Grenzen 2026');
    query.placeholder = t('search.commune');query.setAttribute('aria-label',t('search.commune'));
    const switcher = panel.querySelector('.maplibre-view-switch');
    if (switcher) {
      switcher.setAttribute('aria-label', t('map.chooseView'));
      switcher.querySelector('span').textContent = t('map.display');
      for (const [view,key] of [['impact','map.impact'],['integrator','common.integrator'],['software','map.software']]) {
        const button = switcher.querySelector(`[data-map-view="${view}"]`);
        if(button)button.textContent=view==='integrator'?label(t(key),'Integrator'):t(key);
      }
    }
    if (metrics) {
      metrics.querySelector('.maplibre-metric:first-child p').textContent = t('common.romandie');
      metrics.querySelector('.maplibre-metric:nth-child(2) p').textContent = t('map.activeLabel');
      metrics.querySelector('.maplibre-metric:nth-child(2) small').textContent = t('map.activeTerritory');
      syncMetrics();
    }
    const loading = document.getElementById('mapLibreLoading');
    if (loading && !loading.querySelector('.maplibre-error')) loading.lastChild.nodeValue = t('map.loading');
    document.getElementById('primeMapLibre')?.setAttribute('aria-label', t('map.mapLabel'));
    if (clickPopup?.isOpen()) {
      const commune = all.find(row => String(row.id) === selectedId);
      if (commune) clickPopup.setDOMContent(popupNode(commune, true));
    }
    hoverPopup?.remove();
  });

  window.addEventListener('popstate',()=>{const target=mapTarget(all,location.href);if(target)focusCommune(target);});
  window.addEventListener('resize', () => {
    window.clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(() => {
      if(fallback){fallback.resize();return;}
      if (!map) return;
      map.resize();
      applyMapBounds();
    }, 140);
  });
})();
