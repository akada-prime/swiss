# Prime UI — socle commun, adoption initiale Chiffrage

## Périmètre et invariants

Déploiement initial limité au Chiffrage vendeur. Les composants `pc-ui-*` sont
opt-in, indépendants du module métier. Les autres vues peuvent les adopter
ultérieurement, sans réécriture des calculs ni des données. Les skins Prime,
Jura, Helvetia et Light restent les sources de vérité chromatiques.
Les offres publiques, PDF, catalogues tarifaires, snapshots, import historique,
API et migrations restent hors périmètre.

## Inventaire de départ

Les 11 renderers JavaScript de Chiffrage comportant les contrôles recensés
totalisaient 116 éléments `button` et 40 éléments `summary` à l’audit initial.
Trois feuilles spécifiques (vue, espace de travail et Kanban) représentent
environ 101 Ko. Les incohérences observées concernent la hiérarchie des actions,
les retours, les icônes, les hauteurs de contrôle, les marqueurs et la
navigation. La séparation existante entre `calculate.js`,
`workspace-ui.js` et `quote-route.js` est conservée.

## Grammaire de référence

| Composant | Convention | Propriétaire |
|---|---|---|
| Bouton | 44 px minimum, 14 px, rayon 8 px, espace 8 px | `styles/components.css` |
| Action principale | Une par contexte, dégradé `--pc-primary-action` | composants partagés |
| Navigation horizontale | Destinations différenciées des actions | `pc-ui-nav` |
| Fil d’Ariane | Liens, dernière étape non cliquable, libellé dynamique | `uiBreadcrumb` |
| Retour | Bouton sans fond, flèche uniforme | `pc-ui-back` |
| Icônes | 18 px, tracé 1,8, forme stable, décorative | `uiIcon` |
| Dérouleur ordinaire | 48 px minimum, chevron droit/bas, ligne cliquable | token partagé + disposition du propriétaire |
| Menu | Liste d’actions, danger isolé en dernier | disposition du propriétaire |
| Onglet local | Texte + soulignement actif, pas un bouton d’action | espace de travail |
| Espacements | 8 liés, 16 groupes, 24 sections, 32 chapitres | tokens existants et communs |

Le bouton `chiffrage-button` est un alias de compatibilité de `pc-ui-button` :
une seule déclaration de base, et variantes partagées. Ne pas réintroduire une
définition locale. Les contrôles spécialisés (résumé financier, rename, grille
de propositions, tableaux de prix) gardent leur disposition et leurs données.
Le Design System ne doit pas générer de dépendance réseau, de listener DOM
global ni de nouvelle couche de correctifs CSS.

## Navigation

- Chiffrages → colonne réelle (nom personnalisable) → commune → onglet actif.
- La colonne a une ancre canonique ; un lien direct focalise la colonne au
  rendu du Kanban. Le dossier a un lien vers Projet ; les onglets conservent
  leurs URL existantes.
- Compte est distinct des actions de dossier. Le menu Dossier conserve les
  commandes existantes et sépare l’action destructive. Aucune modification
  de ses autorisations.
- Une reprise historique garde ses contraintes de lecture/verrouillage ;
  le fil d’Ariane indique Archives au lieu d’une colonne active.

## Recette

Utiliser `tests/fixtures/coherence-editor.html` et le harnais
`tests/fixtures/coherence-preview.html` sur données synthétiques.
Contrôler 360/430/768/1366/1920/2560 px ; FR et DE ; thèmes clair/foncé ;
liste, projet, modules, offre, comparaison, références, catalogue, Archives.
Vérifier les parcours de retour, l’historique navigateur, les actions
destructives, le focus clavier et les vieux dossiers en lecture seule.

À ce jalon, les tests automatisés et le build sont verts. La recette visuelle
reste explicitement ouverte : aucun navigateur local exécutable n’est fourni
et le navigateur distant ne peut pas joindre le serveur HTTP de développement.

## Retours de recette — lisibilité

- Automatique est le choix de départ : Helvetia Hell en mode clair, Dark Jura
  en mode sombre. Prime Dark est un choix explicite ; les choix enregistrés
  restent inchangés.
- La couleur d'un titre dépend de sa surface, pas du thème de la page : le
  bandeau de dossier et le bandeau d'offre restent des surfaces sombres.
- Réserver les petites tailles aux métadonnées non essentielles. Un texte
  explicatif reste du texte courant ; la hiérarchie repose d'abord sur la
  graisse, la couleur lisible et les espacements, pas la multiplication
  des corps typographiques. Ne pas refondre toutes les tailles à ce jalon.
- Un retour contextuel apparaît seulement si sa destination est distincte
  de la navigation générale.
