# Architecture et grammaire visuelle — Prime Communes 2.0

Ce document décrit le socle issu du rebuild lancé depuis la baseline
`b327d57126cf5dd8d5291ff1487d9af21a9c8cb9`. Il complète le contrat de
non-régression de [`STABILISATION-1.1.md`](../STABILISATION-1.1.md) et doit être
lu avant toute modification structurelle.

## Invariants du produit

- Les six vues restent `Communes`, `Carte`, `Stats`, `Radar!`, `Histoires` et
  `Roadmap`, avec les mêmes URL et deep-links.
- Les profils et livraisons live restent lus depuis `public."GemeindeAktuell"`; le fallback
  local reste `public/data/municipalities-v4.json`. La population officielle est jointe
  avant publication depuis `population-statpop.json`, sans fallback démographique Delimo
  (voir [`population-reference.md`](population-reference.md)).
- Les données métier de `public/data/`, le schéma Supabase et les migrations ne
  sont pas une zone d'extension visuelle ou frontend.
- Desktop et Natel sont deux dispositions du même produit, pas deux thèmes.
- Le pied de page produit et son compteur d’évolution, la navigation des six
  vues et le retour en haut global font partie du contrat.
- Radar!, Histoires et le portrait communal/Wikipédia sont trois domaines
  différents, même lorsqu'ils partagent des primitives visuelles.

## Graphe d'exécution

```text
index.html
└── app/main.js                         entrée ES module unique
    ├── core/preferences.js             valeurs locales et contrat de préférences
    ├── core/settings.js                panneau Paramètres
    ├── core/i18n.js                    traduction et formatage localisé
    ├── core/runtime.js                 shell et contrat de compatibilité
    ├── prime-communes-data-1.5.js      lecture, fallback et normalisation
    ├── prime-communes-maplibre-1.2.js  Carte
    ├── prime-communes-1.1-base.js      URL, édition et comportements partagés
    ├── prime-communes-stats-1.5.js     Stats
    ├── prime-communes-communes-1.2.js  Communes et portrait Wikipédia
    ├── prime-communes-news-2.0.js      Radar!
    ├── prime-communes-stories-2.0.js   Histoires
    └── prime-communes-roadmap-1.2.js   Roadmap
```

L'ordre des imports est explicite et testé. Il remplace le chargeur dynamique,
les versions de cache dispersées et le runtime métier inline historiques.
`index.html` conserve la structure sémantique et les gardes synchrones de
premier affichage nécessaires aux deep-links, au Skin et à `html lang`.

### Responsabilités JavaScript

| Propriétaire | Responsabilité | Ne doit pas absorber |
|---|---|---|
| `index.html` | structure, libellés et garde anti-flash | transport, règles métier, moteur de vue |
| `app/main.js` | ordre de chargement déterministe | logique fonctionnelle |
| `core/runtime.js` | shell existant, état partagé et surface de compatibilité isolée | nouveaux domaines métier |
| `data-1.5.js` | Supabase en lecture, fallback, normalisation, snapshot partagé | rendu d'une vue |
| `1.1-base.js` | URL/historique, édition autorisée, stockage local, retour en haut | Radar ou Histoires |
| `communes-1.2.js` | enrichissement Communes, recherche Natel, portrait Wikipédia | récits Histoires |
| `maplibre-1.2.js` | géométrie, carte, recherche et interactions MapLibre | données éditoriales |
| `stats-1.5.js` | périmètres et calculs de présentation Stats | mutation des données sources |
| `news-2.0.js` | registre, état, candidats et signaux Radar | histoires rétrospectives |
| `stories-2.0.js` | récits, angles et sources éditoriales | veille prospective |
| `roadmap-1.2.js` | rendu de la feuille de route | état des autres vues |

Le shell expose encore une petite surface `window` documentée afin que les
modules stabilisés puissent remplacer certaines fonctions historiques sans
double gestionnaire. Cette compatibilité est volontairement confinée dans
`core/runtime.js`. Une nouvelle fonction ne doit pas agrandir cette surface si
un module propriétaire ou l'API `PrimeCommunesData` suffit.

## Cascade CSS

`app/styles/main.css` est l'unique entrée et impose cet ordre :

```text
foundation.css
components.css
product-assets.css
views/map.css
views/stats.css
views/radar.css
views/stories.css
views/roadmap.css
offer.css
views/chiffrage.css
chiffrage-workspace.css
responsive.css
skins.css
settings.css
```

| Couche | Rôle |
|---|---|
| Fondations | reset, variables, typographie, shell et structure générale |
| Composants | navigation, boutons, filtres, tableaux, cartes, drawers et états partagés |
| Assets produit | dimensions et traitement des marques Prime/partenaires |
| Vues | règles légitimes propres à un seul domaine |
| Responsive | adaptations de disposition et lisibilité, après les vues |
| Skins | trois palettes de tokens sémantiques, dont Dark Jura sur choix explicite ; Automatique résout Prime Dark ou Helvetia Hell avant l'affichage |
| Paramètres | chrome du panneau de préférences, responsive |

### Espace de chiffrage interne

`chiffrage/workspace-ui.js` possède l'identité compacte du dossier, la navigation
des rubriques, la fermeture des menus et le focus au changement de rubrique.
`chiffrage/view.js` conserve les événements, les données et les appels existants ;
`offer-options-editor.js` possède les options préparées et leurs formulaires.
Les fonctions publiques de `offer/presentation.js` restent réservées à l'aperçu
et à l'offre client, sans réintroduire leur grand bandeau dans la saisie interne.

`chiffrage-workspace.css` possède le shell vendeur, les onglets persistants, le
résumé latéral/mobile, les actions et les formulaires d'options. Les contrôles
métier, listes et grilles de prestations restent dans `views/chiffrage.css`,
avec leurs variantes responsive regroupées. Le fichier responsive général ne
redéfinit plus ces lignes de prestations. L'échelle 4/8/12/16/24/32/48 alimente
des alias de relation : éléments liés, titre, champs, panneaux et cartes.

Le shell général est compacté uniquement si l'éditeur est présent dans la vue
visible. Son menu Navigation conserve les destinations et les préférences.
Le `body` utilise alors `overflow-x:clip` pour éviter le conteneur de défilement
intermédiaire créé par `overflow-x:hidden`, qui empêchait les onglets sticky.
La navigation occupe la voie du haut ; une seule barre de sauvegarde occupe le
bas. Sur Natel, le focus d'un champ remet cette dernière dans le flux afin de
laisser la place au clavier. Ce comportement doit aussi être vérifié sur iOS.

Règles :

- pas de nouvelle feuille nommée par date ou version de correction ;
- pas de sélecteur ponctuel lorsqu'un token, composant, état ou variant exprime
  réellement le besoin ;
- pas de redéfinition silencieuse d'un composant partagé dans une vue ;
- pas de nouvelle déclaration `!important` sans justification et test ;
- `[hidden]` est l'exception de cascade autorisée ; les deux autres occurrences
  actuelles sont la garde inline de premier affichage des deep-links ;
- les media queries changent la disposition et la densité, pas le sens métier.
- toute nouvelle couleur globale d'interface exprimant une décision d'apparence
  passe par les tokens de Skin. Les couleurs de statut, de données, de carte,
  de fournisseurs et de produits gardent leur sens indépendamment du Skin.

### Contrat visuel partagé — bêta 2026

Les réglages de la vue Chiffrage ne doivent pas réinventer les contrôles ordinaires.
Le propriétaire canonique de chaque choix visuel est désormais défini :

| Aspect | Propriétaire | Contrat |
|---|---|---|
| Grands titres de vue | `foundation.css` (et `view-intro`) | Un même `h1` et un même retour à la ligne pour les sept vues ; pas de plafond de taille par vue |
| États sélectionnés | `components.css` | `view-tab.active`, `stats-segment button.active` et `chiffrage-work-tabs button[aria-current=page]` utilisent `--pc-control-selected-*` |
| Champs éditables | `skins.css` → `components.css` / vues | `--pc-field-bg` et `--pc-field-border` sont les surfaces sémantiques communes aux filtres, aux Stats et au Chiffrage |
| Actions principales | `skins.css` → composants des vues | `--pc-primary-action` définit le même dégradé pour l'enregistrement communal et les commandes Chiffrage |
| Titres de section | `components.css` | `--pc-section-heading-size`, sans échelle concurrente par écran |
| Mobile | `responsive.css` | Trois colonnes de navigation, la septième entrée Chiffrage sur une ligne complète, aucune valeur de thème codée en dur |
| Mise en page métier | `views/*.css` | Chaque vue conserve ses grilles, ses surfaces spéciales et sa densité spécifique, sans redéfinir les états de base |

Les tokens `--quote-*` restent des alias de compatibilité pour la présentation
financière, qui possède légitimement ses accents numériques propres. Les champs
de devis utilisent les tokens `--pc-field-*` et les onglets les états communs.
Les couleurs de statuts et les données cartographiques ne changent pas.
Les seules utilisations autorisées de `!important` restent les protections
existantes des éléments masqués et du premier affichage.

Avant de créer une nouvelle règle de vue pour un bouton, un champ, un titre ou
un état actif, vérifier que le composant partagé ne couvre pas déjà son besoin.
La recette de cette consolidation porte sur les vues Stats, Communes et
Chiffrage en Helvetia et Prime Dark, à 360, 430, 768, 1366 et 1920 px.
Les contrôles statiques ne remplacent pas la vérification sur iPhone.

## Préférences et langues

`app/core/preferences.js` expose `getPreference`, `setPreference` et un abonnement
aux changements. Les valeurs validées `skin` et `language` sont conservées sous
`prime-communes-skin` et `prime-communes-language` dans `localStorage`, avec
`prime-darkweb` et `fr` par défaut. L'apparence accepte `auto`, `prime-darkweb`,
`jura-dark` et `helvetia` : `auto` suit `prefers-color-scheme` et résout Prime Dark en mode
sombre ou Helvetia Hell en mode clair. L'ancienne valeur `light` est relue comme
`helvetia` pour préserver les navigateurs existants. La garde synchrone dans le
`<head>` pose le Skin résolu et `lang` avant les styles et le rendu ; le module
reprend le même contrat après chargement. Il n'existe pas de compte, d'avatar ou
de profil fictif.
Les vues consomment les rôles partagés de `skins.css` pour les surfaces, le texte,
les bordures, le focus et les états interactifs. Les couleurs de marque, de
séries graphiques et les indicateurs métier gardent des rôles dédiés.
Lorsque les profils existeront, un adaptateur pourra résoudre profil distant >
préférence locale > valeur par défaut sans changer les consommateurs.

`app/core/i18n.js` expose les traductions à clés stables dans les catalogues
séparés `app/i18n/fr.js` et `app/i18n/de.js`. Les libellés statiques portent un
marqueur de clé dans le HTML ; les rendus dynamiques utilisent les mêmes clés.
Le formatage destiné à l'utilisateur emploie `fr-CH` ou `de-CH`. Les noms
officiels, faits stockés, identifiants, produits et sources restent des données,
séparées du texte d'interface. Tout nouveau texte d'interface traduisible doit
passer par i18n ; les données métier et contenus explicitement non traduisibles
sont exclus. Les contenus éditoriaux traduits conservent les mêmes faits et les
mêmes références de source.

Paramètres dans le header héberge les préférences personnelles. Une éventuelle
Administration, réservée aux rôles appropriés, est un domaine fonctionnel
distinct ; aucune console Admin ou authentification n'est créée ici.

## Grammaire visuelle

Prime Communes vient d'une logique de collection et de vignette : unités
d'information autonomes, denses, comparables et immédiatement identifiables.
Cette filiation inspire les cartes, cadres, badges, chiffres et blocs de preuve ;
elle ne constitue pas un gabarit pixel-perfect.

### Primitives communes

- Texte principal : clair, contrasté, réservé au contenu ou à la décision.
- Texte secondaire : visible sans concurrencer le contenu principal.
- Microtexte critique : plancher de 12 px ; champs Natel à 16 px.
- Échelle de lecture commune aux Skins : libellés en capitales à partir de
  12 px, contenu et valeurs usuelles à partir de 14 px, actions textuelles à
  partir de 14 px. Les grands titres gardent leur propre hiérarchie ; les
  détails d'attribution ou icônes purement accessoires peuvent rester compacts.
  Les tokens `--pc-type-*` portent ces rôles dans la couche responsive partagée.
- Les intitulés en capitales des vues sont des titres à 18 px, au-dessus du
  texte d'introduction de 16–17 px. Les intitulés de section utilisent 15 px ;
  12 px est un plancher pour les métadonnées, pas une taille de titre.
- Une étiquette ne doit pas gagner sa visibilité par la seule graisse ou par
  un espacement extrême entre lettres ; vérifier sa taille et son contraste
  réel sur PC et Natel.
- Dans un Skin clair, panneaux, encarts et lignes alternées suivent les
  surfaces sémantiques `--skin-card`, `--skin-tint` et `--skin-hover` ; texte
  principal, secondaire et atténué suivent `--skin-text`, `--skin-secondary`
  et `--skin-muted`. Un ancien fond sombre ne doit pas conserver un texte
  prévu pour fond sombre lorsque le Skin est clair.
- Contrôle interactif Natel : hauteur cible minimale de 40 px.
- Action primaire : gradient Prime et verbe explicite.
- Action secondaire : bordure et fond discret ; `Réinitialiser` doit rester
  identifiable sans ressembler à une action dangereuse.
- Action dangereuse : ne jamais la simuler avec le style d'une action courante.
- Carte/panneau : fond sombre stratifié, bordure fine, rayon cohérent et contenu
  structuré plutôt qu'une accumulation d'ombres.
- Focus : visible ; ne pas dépendre uniquement de la couleur.
- États : `loading`, `success`, `fallback` et `error` doivent appartenir au
  composant ou à la couche qui exécute réellement l'action.
- Responsive : six onglets en grille 3 × 2 sur Natel, une ligne dès que la place
  est suffisante.

Les tokens racines (`--ink`, `--muted`, `--line`, `--blue`, `--orange`,
`--violet`) portent l'identité commune. Les tokens `--pc-*` expriment un contrat
de composant ou de vue. Une nouvelle valeur récurrente doit devenir un token ;
une valeur réellement locale peut rester locale.

## Frontières éditoriales obligatoires

| Domaine | Temps regardé | Sources | IA | Stockage/rendu |
|---|---|---|---|---|
| Radar! | futur et signaux faibles | sources publiques surveillées | seulement après détection déterministe d'un candidat utile | fichiers `radar-*`, `news-radar-v1.json`, module `news-2.0.js` |
| Histoires | passé et transformation d'un territoire | sources attachées au récit | aucune confusion avec la veille | `stories-v1.json`, module `stories-2.0.js` |
| Portrait communal | état public d'une commune | Wikipédia vérifié contre l'OFS | pas de génération | expérience Communes, chargement à la demande |

Le workflow Radar reste « mécanique d'abord, IA ensuite ». Une source inchangée
ne déclenche pas d'analyse IA. Une erreur d'accès est un état mesurable, jamais
une absence silencieuse de changement.

## Étendre sans recréer les couplages

- Nouvelle vue : créer un module et, si nécessaire, une feuille `views/`, puis
  enregistrer explicitement l'import, le deep-link, la navigation et les tests.
- Nouvelle typologie d'acteur/client : étendre le contrat de données et ses
  composants ; ne pas la coder comme un booléen opportuniste dans Communes.
- Objet non communal ou nouveau domaine métier : lui donner son propre module,
  ses données et sa vue si nécessaire ; ne pas le faire transiter artificiellement
  par le tableau des communes.
- Finance, contrats ou temporalité : modèle dédié et provenance explicite ; pas
  de colonnes improvisées dans le profil communal.
- Utilisateurs, SSO, rôles et droits : chantier authentification/RLS distinct ;
  aucune fausse sécurité frontend.

L'architecture doit rester extensible sans devenir générique par anticipation.
On extrait une abstraction lorsqu'un besoin réel la justifie et on documente le
nouvel invariant.

## Anti-patterns

- nouveau loader runtime, injection de `<script>` ou de `<link>` applicatif ;
- logique métier remise dans `index.html` ;
- `MutationObserver` utilisé pour réparer un rendu propriétaire ;
- version de cache ajoutée au hasard dans plusieurs fichiers ;
- fichier `fix`, `final`, `v2-bis` ou règle CSS placée « tout en bas » ;
- partage de fichiers de données entre Radar! et Histoires ;
- écriture Supabase ou modification de données pour tester une apparence ;
- test qui fige chaque pixel au lieu de protéger un contrat.

## Limites connues et assumées

- Le dashboard statique reste la source publiée. Le prototype React/Next est
  conservé mais n'est pas le runtime produit.
- Le shell de compatibilité global est isolé, pas entièrement supprimé. Il ne
  doit pas redevenir un point d'extension généraliste.
- MapLibre 6.7.0 est chargé depuis `unpkg.com` et exige WebGL2. L'état d'erreur
  est contrôlé, mais le rendu matériel doit être testé sur une machine WebGL2.

### Accent graphique et couleur de lecture

Les skins distinguent `--skin-accent` (bordures et aplats),
`--skin-accent-text` (liens et accents textuels) et `--skin-selected-text`
(texte sur fond sélectionné). Le composant partagé d'état sélectionné utilise
ce dernier token : pas de bleu sombre imposé au texte en Dark.
`--skin-disclosure` conserve la signification orange du déplié avec une teinte
adaptée au contraste du fond. L'éditeur possède une géométrie de triangle
8 × 10 px commune ; l'offre conserve son propriétaire et la même géométrie.
Les trois paires texte/fond et indicateur/fond sont testées dans
`tests/chiffrage-readability.test.mjs`. Ces tests ciblés ne certifient pas
l'accessibilité complète de l'application.


## Chiffrage : organisation après revue du 12 novembre 2026

Le même éditeur sert desktop et Natel avec cinq panneaux : Projet, Modules,
Offre, Comparer et Tarifs. Projet possède les volumes, paramètres techniques,
contrats et prestations. Tarifs possède les marges et inventaires de prix.
Offre possède le périmètre client et le détail du calcul auparavant en Synthèse.
Les anciens identifiants de panneaux sont redirigés lors de la sélection.

`workspace-dialog.js` possède les dialogues natifs (partage et historique),
leur fermeture et le retour du focus. La sélection d'un module remplace sa
ligne seulement ; la liste est regroupée au prochain rendu volontaire.
`subscriptions.js` possède la suggestion du volume portail et son override.
Un jour explicitement vide reste `null`, même en présence d'une référence ;
le serveur et l'éditeur refusent la sauvegarde d'un module retenu sans jours.
`module-scope.js` sépare références internes et projection publique sans codes.
`abacus-components.js` ne contient que des libellés, jamais des tarifs.
`annualOfferBudget` répartit un total inchangé selon le responsable de facture.

Les publications restent figées. Créer une nouvelle publication d'une révision
publiée enregistre une nouvelle révision puis publie celle-ci ; un échec de
publication laisse la nouvelle révision récupérable, sans supprimer les liens.
Le site et la fonction doivent être déployés ensemble pour les nouvelles actions.


### Kanban interne partagé · 12 novembre 2026

`kanban.js` possède les trois groupes et l'interaction à pointeur, sans
bibliothèque UI. La poignée capture le pointeur et déplace une ombre par
transform pendant le geste ; un emplacement matérialise la destination.
Le déplacement de la carte réelle précède l'attente réseau. Le sélecteur
natif offre la même action au tactile et au clavier. En échec réseau/conflit,
le tableau est relu ; aucune réussite silencieuse n'est affichée. Les rafraîchissements
ne remplacent pas le DOM pendant un geste ou un renommage.

`chiffrage_board` possède les trois titres et une version globale. Le RPC
`chiffrage_board_update`, réservé au serveur, sérialise déplacements/renommages
avec contrôle de version. `workflow_stage` est la position fonctionnelle 0–2,
indépendante du texte du titre. Le troisième emplacement verrouille le dossier
via un trigger ; le sortir de cet emplacement n'altère ni prix ni révision.
L'ancien champ archived est conservé pour compatibilité des anciennes révisions
et fonctions SQL, mais ne filtre plus la liste et n'est plus une action.

`save_number` commence à zéro lors de l'introduction de cette fonction. Le RPC
`chiffrage_write_v2` conserve le moteur de révisions et ajoute le compteur dans
la même transaction seulement pour `manual_save=true` provenant du bouton
Enregistrer. L'historique R et les publications client restent indépendants.
Aucune métadonnée Kanban ou de compteur n'entre dans la projection publique.


### Remise commerciale sur l’investissement

`input.investmentDiscount` est un montant CHF HT positif au centime, absent
équivaut à zéro. Le moteur conserve toutes les prestations et jours bruts ;
une ligne `investment_discount` négative porte uniquement la concession PV.
Le résumé contient `investment_gross`, `investment_discount`, `investment`
net ; TCO et revenu cinq ans suivent le net, coûts et récurrence restent
inchangés. Une valeur négative, non numérique, sous-centime ou supérieure au
brut est refusée. Le serveur refuse aussi cette erreur avec allow_incomplete.
Les offres publiques ne reçoivent que la ligne de ventilation et les sommes
nettes autorisées ; aucun brouillon interne supplémentaire. Les publications
existantes restent figées. PDF, Excel, aperçu et vue client rendent le brut,
la remise et le net sans retrancher des jours au périmètre.

Projet / Modules / Offre constituent la navigation principale. Comparaison
et ajustements tarifaires du dossier restent disponibles dans Dossier. Le
Kanban est l’unique contrôle de l’avancement ; l’éditeur final affiche seulement
une indication de lecture seule. Aucun nouveau référentiel tarifaire global.


### Cohérence des présentations et navigation — 12 novembre 2026

Les montants bruts conservés en mémoire, base et exports numériques gardent
leur précision. L’interface et le PDF présentent des francs entiers ; les
cellules monétaires Excel utilisent le format numérique #,##0. Les quantités,
pourcentages et demi-journées ne sont pas assimilés à des coûts.

publicCostDetails distingue le Portail Abacus dans les logiciels. Pour les
anciennes publications figées, le rendu peut isoler ce sous-total de la ligne
Abacus en s’appuyant sur publisher_billing, sans changer le total enregistré.
Le budget annuel additionne Logiciels (facturation éditeur comprise), LCM et
Hébergement. La mention de facturation directe accompagne la ligne du logiciel.
Les nouvelles grilles de prix utilisent la même taille de colonnes ; sur Natel
les libellés Investissement et Annuel accompagnent chacun leur propre montant.

La navigation générale est possédée par styles/navigation.css ; les anciennes
grilles permanentes mobiles ont été retirées de foundation/responsive.
core/navigation.js ne gère que le dévoilement mobile, la fermeture à la sélection,
au clic extérieur et avec Échap. Le routeur existant garde les sept vues et les
liens profonds. L’avancement demeure exclusivement au Kanban ; le ruban Finale
suffit à identifier la carte. La ligne Lecture seule a été retirée des cartes.

La fixture coherence-preview utilise le vrai éditeur avec une API entièrement
synthétique ; aucun identifiant réel ni requête Supabase n’y est incorporé.

Les logos Doc.Series/eAdmin originaux sont conservés dans public/assets/logos.
partnerBrand est une liste de reconnaissance fermée ; elle n’accepte jamais
un chemin fourni par l’utilisateur. Le périmètre peut exposer un nom de marque
connu pour une ligne partenaire, sans sérialiser son fournisseur libre. Les
variantes positif/négatif suivent les mêmes classes de thème que les éditeurs.


### 2026-11-13 — Commandes compactes du Kanban

`kanban.js/cardTools` rend une seule rangée poignée / qualification native /
Liens ; `chiffrage-kanban.css` possède ses colonnes et cibles tactiles de 44 px.
Le dialogue natif de partage conserve les commandes existantes et le focus.
Dans la liste, le partage utilise la révision et la disponibilité de la carte
identifiée par son ID, sans dépendre du brouillon de l'éditeur. Un échec de
chargement évince sa promesse du cache pour permettre Réessayer. Le polling
ne reconstruit pas le tableau pendant qu'un dialogue est ouvert.


### 2026-11-16 — Disposition du logiciel et prix cible

`software-selection.js` réalise les transitions atomiques Inclure / Proposer /
Retirer. Les exceptions de prix et de prestations des modules retirés restent
dans `retainedModules`, puis sont restaurées lors de leur réinclusion. Les tableaux de calcul gardent leur format : seuls les éléments inclus
alimentent le moteur ; les propositions `client_options` sont calculées sur une
copie sans cible ni remise, pour ne pas absorber leur supplément. Les lignes
libres Prime/partenaire conservent leur source financière dans le snapshot privé ;
la projection client ne publie que textes et prix de vente. Le bénéfice éditorial
est facultatif. Les logiciels sont détaillés dans Modules, le standard reste
dans Projet ; aucun catalogue ou préréglage partagé n'est réécrit.

`investmentTarget`, lorsqu'il est défini, fixe le net et recalcule la remise au
changement du périmètre. Une saisie de remise efface la cible. Une cible négative,
non numérique ou supérieure au brut est refusée, y compris en brouillon.
`hosting.synergy` remplace l'annuel combiné d'hébergement par 12'000 CHF ; les
valeurs habituelles restent intactes. Le serveur et le navigateur exécutent le
même moteur ; les anciennes publications ne sont jamais recalculées.

`offer/presentation.js` possède l'équation brut / remise / net et l'en-tête
Logiciels / Tout déplier. `offer.css` possède les grilles financières communes,
les unités en en-tête et la composition Natel ; `chiffrage-workspace.css` possède
les titres et le formulaire compact. Les quantités Oracle/SQL n'ont qu'un champ
dans Dimensions ; les prix et exceptions restent dans Technique. Oracle utilise
null pour un tarif inconnu, et zéro uniquement pour une quantité ou un prix
explicitement nul. Les résumés et la complétude signalent ces prix inconnus.

### 2026-11-16 — Propositions contextuelles et hiérarchie des montants

Le même renderer de fiche sert dans Offre et dans le dialogue ouvert depuis
Modules. Les événements de saisie ciblent leur dialogue pour éviter les doublons
cachés de l'onglet Offre ; la fermeture restaure la ligne et son focus. La
recherche du catalogue est repliée et bornée à 12 résultats, à partir de deux
caractères. Les fiches déjà proposées restent accessibles sans recherche.

Le supplément d'une proposition exclut les lignes `project_management` du delta
d'investissement ; le moteur du devis inclus reste inchangé. Le net est le
montant principal ; brut et remise composent une ligne secondaire au-dessus.
Les groupes Modules ont un seul espacement propriétaire, sans marges cumulées.
Les tokens de formulaire sont partagés entre l'éditeur et le dialogue.

### 2026-11-16 — Options client compactes

`offerOptions` présente tous les prix publics en lignes, avec unités dans un
unique en-tête ; chaque ligne disposant de texte est un `details` natif. Le
repliage d'une option est indépendant de celui du périmètre inclus. Aucun
sélecteur ou calcul côté client n'est ajouté. L'ancien second dérouleur après
les trois premières options est retiré.

Les trois montants brut/remise/net héritent de la typographie du nombre d'origine,
sans taille ou graisse renforcée ; le net reprend le dégradé original. Le budget
annuel occupe la colonne centrale de la grille commune. La note Synergie reste
conditionnelle, dans le montant Hébergement. Les prix des anciens liens restent
figés ; seuls leurs composants de présentation communs évoluent.

### 2026-11-17 — Tokens publics et état replié

Le cadre Votre investissement dépend exclusivement des tokens `--offer-*`,
comme les autres cadres de la présentation commerciale ; il ne reprend plus
le fond clair global sous un texte blanc de l'offre. L'espacement des groupes
repliés appartient à leur grille ; la marge sous summary ne concerne que
l'état ouvert. Interface réutilise le renderer de groupes existant avec un
module, sans changement du scope métier ni comptage d'un enfant supplémentaire.
Les chiffres internes investissement/annuel partagent 32 px sur ordinateur.

### 2026-11-17 — Titre intégré aux colonnes de prix

`offerBreakdown` transmet le titre à l'en-tête de son unique table par cadre.
Il partage les colonnes des montants, avec un h3 dans la première cellule.
Sur Natel, l'en-tête conserve son h3 et l'unité commune ; les libellés près des
valeurs restent visibles. Les cadres à une ou deux colonnes financières suivent
la même règle ; aucun total n'est calculé par la présentation.

### 2026-11-17 — Résumé centré 3 + 2 et unités communes

Le résumé municipal a trois indicateurs puis deux cadres annuels distincts :
détail à gauche, total à droite. Le groupe inférieur possède sa largeur et
son centrage, indépendants de la grille supérieure. Les trois lignes de détail
ne calculent aucun nouveau total ; l'unique montant mis en évidence vient du
budget annuel existant. La note Synergie est inline dans le libellé Hébergement.
Les repères temporels sont dans les titres, les unités des colonnes dans les
en-têtes ; les grands totaux publics conservent CHF HT auprès du montant.

Oracle utilise la grille des autres dimensions, avec les mêmes data-field.
Le résumé interne retire l'unité du nombre TCO5 et la conserve dans son libellé.
`priceLabel` harmonise les libellés des champs de prix techniques sans modifier
leur valeur. La mention hors totaux des options utilise la première colonne
de leur en-tête ; leurs unités financières et valeurs restent séparées.

### 2026-11-18 — Groupes Prime et suppléments isolés

`module-groups.js` possède les sous-titres éditoriaux par dossier ; les clés
restent les identifiants de disposition logicielle. Le classement ne change
ni fournisseur, ni montant, ni catalogue partagé. L'éditeur les saisit dans
Modules ; `module-scope` et `offerOptionReview` n'en publient que le texte.
Le serveur valide cette carte avant sauvegarde. Les transitions conservent
les sous-titres, y compris quand une proposition redevient incluse.

Le supplément annuel d'un module utilise sa propre ligne du moteur. Le delta
global de l'annuel ne convient pas, car une option innosolv peut faire franchir
un palier aux licences PCE existantes. Les investissements restent des deltas
hors gestion de projet. Les anciens liens ne sont jamais réécrits par ce correctif.

`offerScope` reçoit les services à disposer sous chaque colonne indépendante.
Le même token possède les gaps verticaux et horizontaux. Les nombres du résumé
utilisent la largeur de leur colonne avec des container queries ; aucune mesure
JavaScript ni position absolue n'est nécessaire. Les composants des propositions
interne et client utilisent des lignes de prix, et les sous-titres sont repris
au PDF. Le numéro #461 est un numéro explicite de livraison, pas un compteur
calculé depuis les commits.

### 2026-11-18 — Compteur d'évolution depuis l'origine

Le # du pied de page correspond aux commits de main touchant cities/, comme
le #450 historique vérifié contre l'API et git rev-list. core/evolution.js lit
le total de pages de l'API commits avec per_page=1, sans authentification ; le
cache local expire après 15 minutes. Seul data-evolution-count est actualisé.
Le texte de version et les traductions ne sont pas réécrits. Le fallback de
livraison reste affiché en cas de panne, limitation API ou stockage désactivé.
Le compteur ne compte ni appels d'outils ni manipulations dans les chiffrages.
Cette règle remplace le passage manuel à #461 décrit dans le lot précédent.

### Notes, contacts et documents client (19 novembre 2026)

- `chiffrage/dossier-editor.js` possède les notes privées du premier onglet et
  l'affectation des interlocuteurs (glisser-déposer et choix par clic).
  `dossier-data.js` valide les seuls champs de contact autorisés.
- Notes et contact client appartiennent au snapshot du dossier. La fiche Prime
  appartient au répertoire central privé `chiffrage_team_contacts` ; le dossier
  et sa publication conservent sa référence. Le serveur résout cette référence
  à chaque lecture publique. Les modifications concurrentes d'une fiche sont
  protégées par `updated_at`. Ajout et édition exigent la session vendeur.
- `client-projection.mjs` exclut les notes internes. `offer/presentation.js`
  rend les coordonnées publiques après le détail d'investissement, sans
  dépendre du formulaire interne. Les anciens liens sans contact restent lisibles.
- `offer/pdf.js` compose les deux PDF depuis le même article client, dans
  `offre-pdf.html` : mise en page native du navigateur, images embarquées,
  rasterisation haute définition A4, couche de texte sélectionnable et liens
  mail/téléphone. `offer-pdf.css` porte uniquement l'adaptation papier claire.
  Le moteur est chargé à la demande ; `pdf-lib` est embarqué et licencié dans
  `public/vendor/`. L'ancien endpoint PDF est conservé pour compatibilité.
- `chiffrage/coats.js` résout d'abord les blasons locaux, puis l'Edge Function
  publique `communal-coat`. Celle-ci vérifie l'identité P771 et P94 avant de
  stocker l'image dans `communal_coat_cache` (accès service uniquement).
  Les échecs sont temporisés ; les images vérifiées sont réutilisées entre
  visiteurs. La vérification d'existence ne lit que `Gemeinde.bfs_id`.

### 2026-11-19 — Papier A4 et titres des propositions

`offer/pdf.js` possède la réserve de 12 mm en haut et 18 mm en bas et le fond de chaque
feuille, indépendamment des blocs HTML. Les calques sélectionnables et les
liens emploient le même décalage ; confidentialité et pagination appartiennent
au pied de page papier. Les fonds de section sont transparents uniquement dans
le rendu PDF foncé ; la page internet garde sa composition existante.

`offerOptionTitle` possède la composition Titre (bénéfice), réutilisée par le
renderer public et l'aperçu de saisie. Le bénéfice reste un champ indépendant
dans le dossier et la projection ; seul le détail non vide crée un dérouleur.

### 2026-11-19 — Suivi du dossier et identité des documents

`dossier-editor.js` regroupe notes privées, date et interlocuteurs dans le seul
accordéon Suivi du dossier, fermé par défaut. `offer_date` est une date civile
YYYY-MM-DD du snapshot, proposée à la création en heure suisse et modifiable.
Les anciens dossiers proposent leur date de création ; une sauvegarde la fixe.
La projection publique inclut cette date sans les notes. `offer/document-data.js`
valide la date et compose les références communes au client et au PDF. Les
anciennes publications utilisent leur `issued_at`, jamais l'heure du téléchargement.
Le pied de chaque feuille PDF réserve deux lignes : commune/canton, date,
version publique et révision à 35 pt du bas ; confidentialité/pagination à 22 pt.
Les intitulés Côté [commune] et Côté Prime Technologies SA sont partagés avec
l'aperçu. Fonction Chiffrage v43 : validation et projection uniquement, sans
migration de schéma ni réécriture des dossiers ou publications existants.

Le fournisseur de chaque logiciel partenaire devient un libellé public explicite.
`module-scope.js` conserve uniquement son nom et les modules sûrs ; aucun prix
interne, note ou référence technique n'est ajouté. `offerScope` regroupe les
lignes par fournisseur, ignore les différences de casse/espaces, et crée un
accordéon par nom. Sans fournisseur ancien, la marque du groupe sert de titre.
`module-labels.js` retire uniquement les tirets de liste initiaux des libellés
innosolv à la lecture du catalogue et des contenus inclus ; le renderer nettoie
aussi les publications anciennes. Codes, prix et traits d'union internes restent
intacts. Aucun catalogue stocké ni dossier client n'est réécrit pour ce nettoyage.

### 2026-11-19 — Prestations initiales et abonnements séparés

`publicCostDetails(lines,input)` sépare les prestations initiales Prime et
partenaires des abonnements : les jours deviennent Mise en œuvre, les récurrents
Logiciels et maintenance. Seul investment_fixed_pv explicite représente un achat
de licence dans une ligne avec des jours ; plafonnement au montant initial
réellement facturé en présence de dérogation. Les anciens achats sans jours sont
conservés. Oracle/SQL restent techniques. Cette projection ne change pas les
montants calculés. Le total de chaque ligne est conservé, quantité comprise.
`public-cost-details.mjs` applique le même classement aux anciennes publications
via leur révision sauvegardée, après vérification des deux totaux gelés. Le serveur
résout le lien autorisé avant cette lecture ; aucun input, jour, PA ou note privée
n'est retourné. Le champ cost_details_version=2 évite cette lecture pour les
nouvelles publications. Le catalogue courant n'intervient jamais dans ce chemin.
