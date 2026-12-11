// Prime Communes 2.0 — deterministic module graph.
import './core/evolution.js?v=20261118-evolution-r2';
import './core/preferences.js?v=20261107-jura-r1';
import './core/navigation.js?v=20261112-coherence-r1';
import './core/settings.js?v=20261107-jura-r1';
import './core/i18n.js?v=20261119-roadmap-share-r1';
import './core/runtime.js?v=20261204-population-r1';
import './prime-communes-data-1.5.js?v=20261204-population-r1';
import './prime-communes-maplibre-1.2.js?v=20261119-roadmap-share-r1';
import './prime-communes-1.1-base.js?v=20261204-population-r1';
import './prime-communes-stats-1.5.js?v=20261119-roadmap-share-r1';
import './prime-communes-communes-1.2.js?v=20261119-roadmap-share-r1';
import './prime-communes-news-2.0.js?v=20261119-roadmap-share-r1';
import './prime-communes-stories-2.0.js?v=20261119-roadmap-share-r1';
import './prime-communes-roadmap-1.2.js';
import './chiffrage/view.js?v=20261211-license-references-r1';

// Start only after the canonical data owner and deep-link consumers are ready.
window.loadData().catch(() => {});
