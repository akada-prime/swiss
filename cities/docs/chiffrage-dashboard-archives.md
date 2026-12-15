# Comparateur et archives · 15 décembre 2026

Intervention structurelle de niveau 5, publiée à la demande après recette.

## Sélection et indicateurs

Le bouton Comparer du Kanban et le menu Dossier ouvrent le même composant.
Jusqu'à six dossiers sont cochés explicitement, toutes communes confondues.
Les archives sont proposées uniquement après activation de leur filtre. Aucun
projet n'est sélectionné automatiquement et aucun agrégat global n'est produit.
Les statistiques en tête donnent les plages des seuls dossiers sélectionnés.

Le module pur `app/chiffrage/comparison-dashboard.js` normalise les snapshots
sauvegardés. Habitants réels/licenciés, compteurs retenus, collaborateurs,
modules par outil, options proposées hors totaux, charge par outil et nature,
investissement net, annuel et TCO disposent de cases à cocher. Les journées de
formation incluent l'aide au démarrage. Les déplacements sont exclus de la
charge ; les licences fixes sont exclues des montants de prestations.

Jours, CHF et Jours + CHF s'appliquent à la lecture des prestations. Dans le
mode combiné, les barres représentent les jours et les CHF restent adjacents.
Chaque indicateur garde son unité et sa propre échelle. Par outil et par nature
sont deux ventilations de la même charge, explicitement non additionnables.
Les zéros sont conservés, les absences restent à préciser. Les tarifs distincts
sont signalés et jamais remplacés par les tarifs actuels.

Les futurs projets historiques pourront alimenter cette normalisation une fois
leurs sources fournies et rapprochées du modèle. Aucun classeur historique n'a
été importé et aucune valeur de projet gagnant n'est inventée dans cette livraison.

## Archivage réversible

Un bouton Archives est visible dans la barre principale. L'action Archiver d'une
carte masque le dossier du Kanban, conserve sa qualification, ses révisions et
ses liens, et le rend consultable en lecture seule. Archives permet de rechercher,
ouvrir et restaurer. Aucun dossier réel n'est archivé automatiquement.

Le champ `chiffrages.archived` existait déjà : aucune colonne ajoutée.
L'API authentifiée `setArchived` n'écrit que ce champ et `updated_at`, sous contrôle
de la révision attendue. Les listes active/archived/all sont paginées en interne.
La migration `20261215093116_chiffrage_archive_write_guard.sql` ajoute au RPC de
sauvegarde le contrôle archived sous verrou de ligne, avant toute écriture de
snapshot. Une sauvegarde depuis un onglet obsolète reçoit 423 quoteArchived.
Les droits service_role, le mode invoker et le search_path sont conservés.

## Recette

323 tests Node et compilation réussis. Tests dédiés : projection interne/publique,
non-divulgation des prix d'achat, Platinum vers Gold, métriques, quantités, zéros,
données manquantes, sélection et unités, autorisation, validation et conflit de
révision de l'archivage. Le verrou a été exécuté sur une ligne synthétique dans
une transaction intégralement annulée ; empreinte des six dossiers inchangée.

Navigateur : aperçu Offre actualisé sans sauvegarde, remise rouge et net/TCO,
comparaison A/B puis inclusion volontaire d'une archive, changement d'unité et
d'indicateur, conservation des panneaux ouverts, archive/restauration et lecture
seule. Six largeurs réelles 360, 430, 768, 1366, 1920, 2560 sans débordement global
pour le document et le dashboard ; français/allemand, thèmes clair/foncé.
Six vues existantes parcourues sur ordinateur et Natel ; 2'110 communes et
179 résultats initiaux. Aucun essai Safari/iPhone matériel dans cette recette.


## Complément du 15 décembre · issues, référence et communication client

L'archivage possède trois motifs stockés en métadonnée privée `archive_reason` :
`paske`, `won`, `lost`. Un dialogue au clic conserve le bouton unique. Les motifs
se corrigent dans Archives, avec un filtre et des cadres bleu/rose/neutre. Les
mêmes motifs suivent les cartes comparées. Les anciens NULL sont présentés comme
Paske, sans décider rétrospectivement d'un gain ou d'une perte. Restaurer efface
le motif. L'API valide l'enum ; le PATCH vérifie aussi l'état et le motif attendus
lorsque le poste les transmet. La migration ne touche ni aux montants ni aux
révisions, aux liens ou aux statuts du Kanban.

Depuis Dossier → Comparer, le projet courant est coché comme référence avec une
copie du formulaire courant et un repère pour les changements non enregistrés.
Une nouvelle visite prend les nouvelles valeurs. Le Kanban démarre sans référence.
`isReference` est un booléen distinct du libellé historique `reference` de la
configuration tarifaire. Les cartes rapides affichent les chiffres de chaque
projet et les écarts à la référence ; la lecture Jours/CHF reste explicite.
Les graphiques détaillés sont accessibles par un dérouleur séparé. Les panneaux
intégré et autonome possèdent désormais des marges intérieures symétriques.

Dans Offre, « Ajouter un commentaire pour le client » ouvre un champ texte de
8'000 caractères, avec paragraphes, affiché en direct avant les logiciels retenus.
La projection ne publie que `client_comment`, jamais les notes internes. Les deux
PDF navigateur et le PDF serveur reçoivent ce texte échappé. Le champ reste
facultatif : vide, aucune section ajoutée. Il faut enregistrer et créer une nouvelle
publication pour diffuser une modification ; les publications passées restent
figées. Aucun texte issu d'un échange n'a été injecté dans un dossier réel.
L'accroche « Votre projet, en chiffres. » est masquée uniquement dans l'interne ;
le bandeau, ses identités et les chiffres emploient toujours le renderer commun.

Recette : 327 tests et build réussis, contrôle des commentaires (validation, HTML,
confidentialité), des motifs et conflits, de la référence courante et de son absence
au Kanban. Vue rapide et Offre à 360/430/768/1366/1920/2560 px sans débordement ;
archives et comparaison DE en thème clair sur Natel. Gouttières intégrées G/D
mesurées à 40 px en desktop. Remise non enregistrée reprise correctement dans la
référence et les écarts. Génération PDF navigateur observée jusqu'à « PDF prêt » ;
l'événement de téléchargement n'a pas été capturé par l'outil. Texte du commentaire
vérifié par extraction dans un PDF serveur synthétique. Aucun test iPhone matériel.
Validation SQL des trois motifs et du verrou, dans une transaction annulée,
avec empreinte des sept dossiers identique avant et après. Fonction v46 active.
