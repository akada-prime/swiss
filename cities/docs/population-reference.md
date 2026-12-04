# Population communale : source et contrôles

## Incident du 4 décembre 2026

La colonne Population réutilisait `expected_population` de l'import Delimo P99.
L'import disponible datait du 24 août 2026 (livraison de référence au 30 juin),
sans renouvellement démographique ni millésime visible. L'export reproduisait
ce même champ. Matran affichait ainsi 1'774 (STATPOP 2023, confirmé à l'API) ; ses 2'435 personnes livrées à
Delimo constituaient un autre indicateur, pas une population à substituer.

La population résidante permanente STATPOP au 31.12.2025 est de **2'094** pour
Matran (OFS 2208). Le P99 actuel au 30.09.2026 présente également 2'094 attendus,
mais 2'557 personnes reçues : les deux notions ne doivent jamais être confondues.

## Propriétaires et provenance

- `app/core/population.js` définit et valide la référence démographique.
- `public/data/population-statpop.json` contient uniquement les populations
  officielles, leurs identifiants OFS, le millésime et les sources.
- `app/prime-communes-data-1.5.js` joint cette référence avant toute publication
  aux vues : liste, portrait, recherche, Carte, Stats et sélecteur de chiffrage.
- `population` et l'alias historique `expectedPopulation` portent la même valeur
  officielle normalisée. `delimoExpectedPopulation` et `receivedPopulation`
  conservent séparément les diagnostics de livraison, sans réécrire Supabase.
- `app/core/municipality-export.js` produit le TSV avec source et date de
  population, puis les deux effectifs Delimo explicitement nommés.
- Le nouveau dossier appelle `populationForQuote()` avant le catalogue et
  conserve `population_reference` dans sa saisie. Un dossier existant garde ses
  volumes ; l'éditeur avertit s'ils diffèrent de la référence actuelle.

Le lancement réseau historique du runtime a été retiré : un seul démarrage,
après l'installation du propriétaire DATA et des consommateurs de deep-links.
Aucun consommateur ne reçoit d'abord les anciennes populations brutes.

## Actualisation et refus explicites

`node scripts/population-sync.mjs` interroge l'API officielle STAT-TAB : dernière
année complète disponible, population permanente, total des nationalités,
lieux de naissance, sexes et âges. Les sept dimensions sont contrôlées.

Les communes sont raccordées au registre courant par identifiant OFS. Les
mutations 2026 sont documentées explicitement : Moutier, Fétigny-Ménières,
Gurmels, Kriegstetten et Brugg. La somme des 2'110 communes égale exactement
le total national STATPOP 2025 de 9'127'125. Une mutation inconnue, un identifiant
manquant/dupliqué, une valeur absente ou un total incohérent fait échouer
l'import **avant** le remplacement du fichier valide.

Le workflow `Prime Communes Population` s'exécute les jours ouvrés à 05:43 UTC,
à la demande et lors d'une modification de son importeur sur main. Il vérifie
les régressions et ne persiste que le fichier démographique validé. Il demande
une publication Pages si la dernière construction n'inclut pas la révision
courante : les commits faits avec GITHUB_TOKEN ne déclenchent pas seuls Pages.
Un échec d'import, de tests ou de publication reste un échec Actions visible.

Le navigateur exige au minimum l'année N−2 jusqu'au 30 septembre, puis N−1
à partir du 1er octobre. C'est une garde applicative conservatrice, pas une
promesse de calendrier de l'OFS. Une référence absente, incohérente ou trop
ancienne bloque le chargement initial et le préremplissage d'un nouveau dossier,
avec une erreur explicite ; aucune substitution par Delimo ou par zéro.

Les tests couvrent Matran, les paliers (2'094 → 2'500 habitants retenus), les
exports, les sources live/locales, les erreurs et les changements territoriaux.
Ils ne garantissent ni l'absence de toute future erreur externe ni l'exactitude
d'une surcharge manuelle ; ils empêchent cette confusion de source et ce
vieillissement de rester silencieux.

## Sources publiques

- [STAT-TAB / STATPOP](https://www.pxweb-admin-a.bfs.admin.ch/pxweb/fr/px-x-0103010000_201/-/px-x-0103010000_201.px/)
- [Delimo P99 Fribourg](https://www.delimo.bfs.admin.ch/delimo/P99/FR.html)
- [Mutation Moutier](https://www.agvchapp.bfs.admin.ch/fr/mutations/3999)
- [Mutation Fétigny-Ménières](https://www.agvchapp.bfs.admin.ch/fr/mutations/4000)
- [Mutations territoriales 2026 / swisstopo](https://www.swisstopo.admin.ch/dam/fr/sd-web/GatZCn3GD5L7/swissBOUNDARIES3D_Release2026-FR.pdf)
