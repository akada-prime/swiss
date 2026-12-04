# Prime Communes

Observatoire interne du marché communal suisse de Prime Technologies, construit à partir des populations officielles STATPOP et données de livraison Delimo P99 de l’Office fédéral de la statistique et enrichi avec les informations marché Prime.

## Version 1.1

La 1.1 est une **Base Delivery** : elle consolide l’état courant des informations disponibles. Elle n’a pas vocation à historiser les modifications. L’audit fonctionnel commencera avec la 2.5 technique, en même temps que les utilisateurs, rôles et droits nominatifs.

Fonctions livrées :

- 2’110 communes, données OFS / Delimo et districts ;
- Client Prime distinct de l’intégrateur ;
- logiciel métier, ERP et produits/modules séparés ;
- recherche, filtres, tri et export TSV ;
- liens partageables conservant l’onglet et les filtres ;
- carte suisse interactive ;
- statistiques Romandie / cantons / Jura bernois ;
- fiches communales avec données OFS verrouillées et écosystème éditable ;
- interface desktop et Natel ;
- affichage minimal par défaut, ERP + Modules dépliables via **Logiciels**.

Les données live sont lues depuis la vue Supabase `public."GemeindeAktuell"`. Une copie locale reste disponible uniquement comme fallback de lecture.

## Architecture 2.0

Le produit actuellement publié est le dashboard statique `index.html`, complété par :

- `app/main.js` : graphe ES module déterministe ;
- `app/core/runtime.js` : shell partagé et contrat de compatibilité ;
- `app/prime-communes-data-1.5.js` : transport et normalisation des données ;
- les modules `maplibre`, `stats`, `communes`, `news`, `stories` et `roadmap` : responsabilités propres aux six vues ;
- `app/styles/main.css` : entrée unique de la cascade fondations → composants → vues → responsive ;
- `public/` : données de fallback, carte et assets ;
- `supabase/migrations/` : évolution de la base.

Le prototype React/Next présent dans `app/*.tsx` n’est pas la source du dashboard actuellement publié. Il est conservé comme ancien prototype tant que la future migration vers l’infrastructure Prime n’a pas fixé la cible technique définitive.

Références techniques :

- [`STABILISATION-1.1.md`](./STABILISATION-1.1.md) : contrat de non-régression fonctionnel ;
- [`docs/architecture-design.md`](./docs/architecture-design.md) : responsabilités et grammaire visuelle ;
- [`docs/rebuild-playbook.md`](./docs/rebuild-playbook.md) : maintenance, recette et reprise ;
- [`docs/rebuild-report.md`](./docs/rebuild-report.md) : bilan concret du rebuild avant merge.

## Développement

```bash
npm ci
npm run dev
```

Contrôles de non-régression :

```bash
npm run check
```

Construction de production :

```bash
npm run build
```

Une GitHub Action exécute automatiquement le contrôle statique et le build Vite à chaque modification de `cities/`.

## NEWS 2.0

La phase 2.0 fait parler les communes. Sa première fonction est le **Radar communal** : un flux éditorial de signaux reliés aux communes, avec niveau, intérêt, provenance et confiance. Cette V0 lit `public/data/news-radar-v1.json` et n'ajoute aucune écriture Supabase.

La roadmap complète validée est conservée dans [`Prime-Communes-Roadmap.md`](./Prime-Communes-Roadmap.md).

## Suite technique

La 2.5 introduira notamment l’authentification professionnelle, les rôles/RLS, l’audit trail propre, la provenance, la collecte Web, les données commerciales plus sensibles et les futurs objets financiers. Les futurs produits restent extensibles via `Product` + `GemeindeProduct` ; les valeurs financières/LCM devront disposer d’un modèle dédié plutôt que d’être ajoutées comme colonnes improvisées au profil communal.

La référence démographique est distincte des effectifs de livraison Delimo :
voir [source, actualisation et garde de fraîcheur](docs/population-reference.md).
