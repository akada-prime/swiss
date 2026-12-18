# Carte — précision, sources et maintenance

Livraison du 18 décembre 2026. Les données métier et le schéma Supabase ne sont pas modifiés.

## Sources

- Fond : tuiles WMTS EPSG:3857 `ch.swisstopo.swisstlm3d-karte-grau`, servies à leur niveau de zoom ; mention © swisstopo sur la carte. Service gratuit, sans inscription, sous conditions de fair use et de disponibilité : https://www.geo.admin.ch/en/general-terms-of-use-fsdi
- Géométrie locale : archive officielle `swissboundaries3d_2026-01_2056_5728.gpkg.zip` du catalogue STAC swisstopo. URL et SHA-256 conservés dans `public/data/swiss-map-v2.json`.
- Le millésime est fixé à **2026-01-01**. L’API REST renvoie déjà des communes 2027 par défaut et la couche cantonale ne propose pas les mêmes identifiants historiques. Communes et cantons sont donc tous extraits de la même archive datée.
- Polices : MapLibre 6.7 utilise les polices locales du navigateur avec `text-font: Arial` et sans URL `glyphs`. Aucun appel à `demotiles.maplibre.org`. La documentation confirme ce mode depuis MapLibre 5.11 : https://maplibre.org/maplibre-style-spec/glyphs/
- Le décodeur TopoJSON est embarqué localement, avec sa licence ISC. Aucune dépendance de données métier envoyée à un serveur de polices.

## Préparation des frontières

1. `cache-map-source.py` télécharge l’archive datée puis extrait, avec les bibliothèques standard Python, les 621 identifiants OFS déjà approuvés dans `swiss-map-v1.json` et les 26 cantons. Les populations et attributs commerciaux ne viennent pas du GeoPackage.
2. `map-topology.mjs` construit les arcs communs sur l’ensemble avant toute simplification. Les enclaves et les polygones multiples sont conservés.
3. La simplification conserve les mêmes arcs pour toutes leurs communes voisines. Un maillage dédupliqué est produit pour chaque niveau ; les arcs cantonaux sont retirés du maillage communal et la frontière nationale est distincte.
4. Les marqueurs sont placés dans le plus grand polygone communal par recherche d’un point intérieur, en respectant ses trous. Ils ne représentent pas nécessairement le bâtiment administratif.
5. Le fichier publié contient les arcs quantifiés et les points. Les géométries et les miniatures sont décodées dans le navigateur. Environ 1,6 Mo de JSON, 608 ko gzip.

Reproduction :

```sh
npm ci
node scripts/build-map-decoder.mjs
node scripts/build-map-geometry.mjs
npm run check
npm run build
```

Le générateur géographique nécessite Python 3 et l’accès à l’archive officielle au premier passage. Le cache `/tmp/prime-communes-map-2026-archive` conserve les données source et leur manifeste ; le build Vite ordinaire ne télécharge ni ne régénère la géographie.

## Navigation et accessibilité

- Liens « Voir sur la carte » depuis les lignes, le portrait et la recherche mobile. L’URL conserve les filtres de liste et porte `mapCommune=OFS` et `mq=nom`.
- Les anciens liens `?view=map&mq=Neyruz+%28FR%29` restent acceptés : correspondance exacte du nom puis sélection et cadrage automatiques. L’OFS prime lorsqu’il est présent ; aucune substitution silencieuse d’une commune inconnue.
- La sélection reste visible hors du canvas, avec ouverture de la fiche et effacement. Une commune absente du périmètre cartographique est explicitement signalée.
- Légende textuelle, commandes clavier de recherche et cibles tactiles d’au moins 44 px. Noms locaux espacés et sélection prioritaire.
- Sans WebGL2, un rendu SVG 2D utilise les mêmes géométries locales, avec recherche, sélection, déplacement et commandes de zoom. Il n’affiche pas les tuiles de fond et signale ce mode. Les statistiques et les six vues restent disponibles.

## Vérifications

- Tests des arcs communs, trous et multipolygones, points intérieurs, décodeur, liens par OFS et anciens liens nominatifs.
- Contrôle du fichier livré : 621 OFS inchangés, 26 cantons, anneaux fermés, marqueurs intérieurs et absence de segments dupliqués entre les trois classes de frontières.
- Le test du moteur GPU vérifie les sources et les couches réelles, le fond par tuiles et la sélection automatique sans attendre un second événement `load`.
- Recette navigateur aux six largeurs 360/430/768/1366/1920/2560, parcours Communes → Neyruz, recherche clavier de Boécourt, modes de couleur, thème clair/sombre et FR/DE. Le navigateur de recette ne fournit pas WebGL2 : la validation visuelle porte sur le repli 2D ; la composition GPU est contrôlée automatiquement, pas par capture visuelle.
