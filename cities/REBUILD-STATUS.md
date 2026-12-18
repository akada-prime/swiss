# État de reprise — Prime Communes 2.0

> **Piocher dans un chiffrage · 17.12.2026.** Le sélecteur de références de
> prestations est remplacé par une bibliothèque des chiffrages enregistrés,
> avec recherche, récents, favoris locaux et projets gagnés. Sélection de blocs
> indépendants : prestations Prime, innosolv, ProConcept, Abacus, licences Prime,
> partenaires, LCM et hébergement. Plusieurs dossiers sources peuvent composer
> une seule reprise. Aperçu investissement/annuel avant application, remplacement
> ou ajout des éléments manquants ; montants source uniquement sur choix explicite.
> Les dimensions, contacts, remise et identité du dossier cible restent conservés.
> Les prix fixes sans tarif cible demandent un choix explicite ; correspondances
> historiques ambiguës et doublons bloquent la reprise du bloc. Les historiques
> restent immuables : détails Excel identifiés et totaux officiels PDF conservés.
> Origine/révision des blocs enregistrée en privé ; annulation de la dernière
> reprise disponible dans la session. Le comparateur ouvert depuis un dossier
> préremplit le projet courant et propose de piocher dans les autres projets.
>
> **Technique (Hergé).** La saisie générique Technique est regroupée avec
> installation/Hergé à l’ouverture : jours et montants sont additionnés, avec
> conservation des dérogations et contrôle des totaux, coûts connus et GP.
> Les portées incompatibles et données inconnues empêchent une fusion automatique.
> Aucun changement de tarif, de schéma ou d’authentification ; aucun historique
> ou lien publié réécrit. La normalisation du brouillon est persistée au prochain
> enregistrement explicite. Aucun déploiement Edge requis (API existante).
>
> Validation : 373 tests et build réussis. Recette synthétique navigateur :
> composition à deux sources, annulation, correspondance historique, sauvegarde,
> accès depuis le comparateur, FR sombre / DE clair, blocage client/archive.
> Six viewports réels 360 / 430 / 768 / 1366 / 1920 / 2560 px : contrôles contenus
> dans la fenêtre et absence de débordement horizontal ; application sur Natel.


> **Suggestions suivies par chiffrage · 17.12.2026.** Population officielle,
> compteurs et taxes séparés, volumes licences/collaborateurs/portail/SQL :
> appliquer ou conserver la valeur. Rappels de vérification client, facturation
> éditeur, récurrence et hébergement : « C’est noté ». Les décisions sont privées,
> enregistrées dans le brouillon et réversibles depuis « Conseils traités » / Revoir.
> Une nouvelle valeur, référence ou règle réouvre le conseil ; les quantités
> explicitement conservées restent protégées lors des changements de population.
> Aucun changement de tarif, de schéma ni de données existantes. Prix manquants et
> validations bloquantes restent obligatoires ; archives et historiques verrouillés.
> Validation : 357 tests et build réussis. Recette navigateur sur données
> synthétiques : appliquer la population 961 → 953, conserver puis revoir,
> marquer un rappel lu et enregistrer ; compteurs conservés à 500 lorsque la
> population passe à 4’501 (taxes automatiques à 2’000), puis suggestion appliquée.
> Six viewports réels en iframe 320 / 375 / 768 / 1024 / 1280 / 1440 px : aucun
> débordement des conseils ni défilement horizontal du document, FR sombre et DE
> clair. Actions désactivées pour les dossiers clients finalisés et archivés.
> Clic immédiatement après saisie validé dans l’éditeur direct ; le pilote de
> clic en iframe rencontre une limite de défilement, contournée par le contrôle
> direct. Échappement, confidentialité et sauvegarde authentifiée couverts par tests.


> **Liens d’onglets et renommage indépendant · 15.12.2026.** Projet, Modules et
> Offre ont une adresse canonique ; chargement direct, actualisation et
> Retour/Suivant restaurent l’onglet. Navigation interne sans remplacement du
> brouillon en cours ; anciens liens sans onglet ouverts sur Projet. Le shell
> général conserve les paramètres du dossier dans l’espace Chiffrage.
> Renommage authentifié disponible même pour les dossiers finalisés ou archivés,
> par le crayon puis Renommer ou Entrée. Requête dédiée, limitée au titre et à
> sa date de modification, avec contrôle de l’ancienne valeur et de la révision.
> Aucun déplacement Kanban, nouveau snapshot ni changement financier ; les
> autres champs restent verrouillés. Échap annule la saisie du nom.
> 336 tests et build, liens directs/refresh/historique et saisies conservées
> contrôlés ; renommage Client/Archive et six largeurs sans débordement.
> Aucun schéma ni dossier réel modifié pendant la recette. Cache
> 20261215-quote-links-r1 ; compteur dynamique et fallback attendu #743.


> **Archives qualifiées, comparaison courante et commentaire client · 15.12.2026.**
> Un seul bouton Archiver propose Paske 😂 / Flammes 🔥 / On peut pas tout gagner 😕.
> Motif modifiable et filtrable dans Archives ; cadres bleus pour gagnés, rosés
> pour perdus, neutres pour Paske, également dans la comparaison. Colonne privée
> archive_reason nullable, sans requalification automatique des anciens dossiers ;
> contrôles de révision, ancien état et ancien motif avant modification.
> Depuis un dossier, la référence reprend le formulaire courant (même non enregistré) ;
> le Kanban n'impose aucune référence. Vue rapide par projet avec grands chiffres,
> charge et écarts ; graphiques détaillés séparés. Marges G/D rétablies.
> Champ commentaire public dans Offre, projection explicite et PDF ; notes internes
> conservées privées, aucune note client copiée automatiquement. Accroche décorative
> retirée uniquement dans l'aperçu interne, structure commune conservée.
> 327 tests et build réussis ; six largeurs, FR/DE et thèmes clair/foncé, états
> de référence et motifs vérifiés. Migration appliquée, validation SQL annulée,
> empreinte des sept dossiers inchangée. Fonction Chiffrage v46 déployée.
> Compteur attendu #741. Détails : docs/chiffrage-dashboard-archives.md.


> **Offre, comparateur et archives · 15.12.2026.** Composition complète partagée
> entre l'onglet Offre en direct et le lien client ; les outils de préparation
> restent repliables, le texte commercial reste propre au lien client.
> Dashboard sur sélection explicite de six dossiers au maximum, toutes communes,
> indicateurs cochables et prestations en Jours / CHF / Jours + CHF.
> Archives accessibles par un vrai bouton ; retrait du Kanban réversible,
> consultation protégée et restauration. Réutilisation du champ archived existant,
> contrôle de révision et garde SQL contre les sauvegardes d'onglets obsolètes.
> Aucun tarif changé, aucune archive automatique, aucune source historique importée.
> 323 tests et build réussis, six largeurs et parcours desktop/Natel vérifiés.
> Fonction Chiffrage v45 déployée ; 24 fichiers distants vérifiés identiques au
> bundle attendu, authentification conservée.
> Référence : docs/chiffrage-dashboard-archives.md. Compteur attendu #740.


> **Références PCE / Oracle · 11.12.2026.** Nouvelle grille documentaire dans
> le catalogue commercial protégé `prime-license-references-20261211`, montants
> unitaires et maintenances, sans prix réels dans le dépôt. Libellé dédié dans
> les paramètres actifs et règle P05 : référence par utilisateur distincte de
> l'abonnement communal, aucune remise ou conversion PA/PV implicite.
> La base des montants communiqués (catalogue, PA net ou PV) reste à confirmer :
> paramètres Oracle opérationnels et toutes les autres règles inchangés,
> vérifiés par égalité JSON. Ancienne version et dossiers conservés.
> 314 tests et build réussis ; lecture seule / non-substitution vérifiée.
> Compteur attendu #737.


> **Population officielle et Matran · 04.12.2026.** La démographie était figée
> dans l'import Delimo d'août 2026. Matran passe de 1'774 à 2'094 habitants
> permanents STATPOP 2025 ; les 2'435 personnes livrées restent un diagnostic
> séparé. Référence officielle unique pour les vues, le TSV et les nouveaux
> dossiers, avec millésime visible, provenance sauvegardée et garde de fraîcheur.
> Les dossiers enregistrés ne sont pas recalculés ; les écarts sont signalés.
> Actualisation OFS planifiée, raccordement des mutations 2026, contrôle exact
> des 2'110 communes et du total national 9'127'125, refus sans fallback Delimo.
> 313 tests et build réussis ; six largeurs 360–2560 px sans débordement global,
> sources FR/DE et portrait Matran contrôlés. L'accès aux tarifs privés n'était
> pas configuré dans le preview local : aucun dossier réel créé pour la recette.
> Compteur attendu #733 ; source et maintenance : docs/population-reference.md.


> **Catalogue Prime commun · 18.11.2026.** Le classement par dossier est
> remplacé par un tableau commun : groupes nommés et ordonnés, modules déplacés
> entre groupes et dans un groupe, menus natifs et flèches en complément du
> glisser-déposer. La même organisation alimente les modules inclus, les options
> client et le PDF. Un module ponctuel peut être conservé dans le catalogue
> après revue du formulaire existant ; les doublons ouvrent la définition déjà
> présente. Métadonnées dans prime_layout des paramètres existants, révision
> indépendante du tarif commercial et refus 409 des sauvegardes concurrentes.
> Aucun changement de schéma ni de tarif, aucun dossier réel modifié ou supprimé.
> Tous les dossiers actuels sont des tests Bêta ; aucune nouvelle mécanique de
> conservation historique ajoutée. Recette synthétique : déplacement réel des
> groupes et modules, sauvegarde, promotion, client et six largeurs 360–2560 px.
> 279 tests et build réussis. Fonction Chiffrage v39 déployée et sources distantes vérifiées.
> Ordre commun également appliqué aux lignes déjà incluses dans l’éditeur.
> Compteur attendu #707 après les deux fusions ; le total GitHub reste la référence.

> **Compteur d'évolution retrouvé · 18.11.2026.** Le compteur historique
> compte les commits de main touchant cities/ : vérification API de #450 au
> commit 7163ddf (21.09.2026 21:23:59 Europe/Zurich). #460 a été inscrit le
> 22.09.2026 à 00:03:35 par 591d006 ; la consigne de conservation date du même
> matin à 08:37:07 (42e5213). La progression manuelle avait déjà omis quelques
> changements. #461 était donc un incrément arbitraire, pas une récupération.
> L'API GitHub compte 704 commits à a8f16b1 ; #705 inclut cette correction.
> core/evolution.js lit le total de pagination, cache 15 minutes, conserve un
> fallback de livraison et ne bloque jamais le site si l'API est indisponible.
> Aucun appel authentifié ni donnée métier transmise. Tests de parsing, cache,
> échec réseau et non-régression ; aucune modification de calcul ou catalogue.

> **Options, groupes Prime et présentation · 18.11.2026.** Les suppléments
> annuels innosolv utilisent le loyer du module, sans repricing des licences
> ProConcept déjà incluses. Diagnostic Ballaigues en lecture seule : 189 / 108 /
> 270 / 108 CHF annuels ; le delta global ajoutait 1'500 CHF à chaque option.
> Aucun tarif du catalogue ni dossier réel réécrit. Les publications existantes
> restent figées ; nouvelle publication nécessaire pour leurs nouveaux prix.
> Sous-titres Prime par dossier dans module_groups, validés côté serveur,
> conservés lors des transitions et exposés uniquement sous forme de texte dans
> les modules inclus/options client et PDF. Colonnes de cartes indépendantes,
> même gap de 16 px dans les deux directions. Net bleu indépendant du Skin,
> taille responsive selon la colonne ; budget annuel 22 px conservé.
> Douze options en lignes compactes de 44 px desktop, prix en colonnes.
> Typographie des modules/prix à 14 px ; trois grands indicateurs à 44 px
> desktop. #460 était statique ; passage explicite à #461. 274 tests et build
> réussis ; recette synthétique desktop/Natel et six largeurs sans débordement.
> Safari physique reste ouvert. Fonction Chiffrage v38 déployée.

> **Chiffres alignés · 17.11.2026.** Brut, remise et net partagent une
> colonne numérique alignée à droite ; CHF HT occupe une cellule distincte
> à droite du net. Taille et cadre du budget annuel conservés (22 px).
> Six largeurs sans débordement ; 272 tests et build réussis.
> Aucun calcul ni montant modifié.

> **Résumé 3 + 2 et unités · 17.11.2026.** Trois indicateurs centrés en
> haut ; détail annuel à gauche et budget annuel à droite, groupe de deux
> cadres centré sur 820 px maximum. Le détail contient uniquement Logiciels,
> LCM et Hébergement, sans total répété ; note Synergie dans le libellé si coché.
> Une fois et Investissement + 4 annuités retirés ; dès la 2e année dans le
> titre Logiciels/an, TCO5 dans le titre du coût sur cinq ans. Sur Natel,
> deux cadres empilés sans défilement horizontal. Oracle rejoint la grille
> des dimensions. CHF HT sans point médian ; total interne cinq ans sans CHF
> isolé après le chiffre, unité dans son libellé. Champs techniques/prix clarifiés.
> Options : titre 24 px comme Ce que comprend votre offre ; mention hors totaux
> dans la première cellule de l'en-tête des prix. 272 tests et build réussis ;
> six formats client, contrôle DE Natel, alignement Oracle et unités internes
> sur données synthétiques. Aucun moteur, montant, tarif, dossier ou serveur
> modifié. Safari physique et vraie session restent ouverts.

> **En-têtes de cadres compacts · 17.11.2026.** Le titre des cadres du détail
> de prix occupe la première cellule de leur en-tête, à côté d'Investissement
> et Annuel. Même grille que les lignes, y compris les cadres à investissement
> seul. Sur Natel : titre et unité commune dans un en-tête flexible ; légendes
> Investissement/Annuel conservées auprès des valeurs. Aucun titre caché.
> 272 tests et build réussis ; six formats client sans débordement, DE sur 360 px.
> Aucun calcul, montant enregistré, serveur, dossier ou accès modifié.
> Safari physique et parcours réel authentifié restent ouverts.

> **Reprise et finitions · 17.11.2026.** Espace local remis au niveau de
> PR132 avant intervention ; les fichiers Radar restent ceux du dépôt distant.
> Votre investissement utilise les tokens de l'offre, y compris sous thème
> général clair : fond sombre et texte lisible. Marge de titre des groupes
> Prime/partenaires réservée à l'état ouvert, écart fermé uniforme de 16 px.
> Un titre unique Périmètre logiciel (modules), texte d'aide conservé.
> Investissement et annuel internes alignés à 32 px desktop (28 px Natel),
> trois lignes conservées avec dégradé ; espacement ramené à 2 px.
> Interface PCE présentée comme FIN/SAL avec 1 module inclus, sans double compte.
> 271 tests et build réussis ; six largeurs internes et client sans débordement,
> fond du détail client vérifié sous Helvetia, module Interface ouvert/fermé.
> Aucun tarif, calcul, dossier, schéma ou serveur modifié. Safari réel reste ouvert.

> **Finitions client 8–12 et dernier retour · 16.11.2026.** N+1 retiré
> de la présentation client. Les options sont des lignes compactes (56 px
> desktop), six visibles sans second « Voir plus » ; bénéfice et description
> restent dépliables. Unités une seule fois en en-tête. Total annuel encadré
> dans la colonne centrale sur ordinateur et centré sur Natel. Note conditionnelle
> « *) Hébergement en synergie » immédiatement sous le montant d'hébergement.
> Brut blanc, remise bordeaux et net dégradé : trois lignes de même typographie,
> héritée du chiffre d'origine (interne clamp 32–44 px / graisse 600), sans badge.
> Un seul séparateur avant Chiffrer l'hébergement dans Projet.
> 270 tests et build réussis ; six formats client sans débordement, détail GED,
> FR et DE/Helvetia sur Natel ; données synthétiques uniquement. Pas de changement
> de moteur, de serveur, de catalogue ou de dossier ; fonction v37 conservée.
> Safari physique et parcours authentifié réel restent ouverts.

> **Finitions des 7 retours · 16.11.2026.** Net de nouveau en grand (48 px
> desktop, 32 px Natel), brut blanc et remise en texte bordeaux sans fond.
> Espacement unique de 16 px entre les groupes Modules, sans marge ajoutée
> pour Prime/partenaires. Proposer ouvre les réglages en dialogue ; fermeture
> revient à Régler sur la ligne, sans saut au bas de page. Fiches et champs
> existants conservés. Catalogue fermé, recherche dès 2 caractères, 12 résultats
> maximum et indication pour affiner. Supplément d'investissement client hors
> GP ; investissement et annuel restent séparés. Fonction serveur v37 active.
> 270 tests et build réussis ; six largeurs Chrome sans débordement, dialogue
> Natel, prix modifié en direct, fermeture/focus et recherche sans résultat
> contrôlés sur données synthétiques. Safari physique et vraie session ouverts.

> **21 retours du 16.11.2026 · publication demandée.** Projet conserve le
> standard. Modules regroupe innosolv, Abacus, ProConcept, Prime et partenaires ;
> Inclure / Proposer sont exclusifs, avec suppléments séparés et valeurs
> conservées. Les modules ne sont plus limités à une sélection innosolv.
> Cible nette fixe ou remise fixe ; brut − remise = net dans les résumés interne
> et client, y compris anciens liens dont le détail conserve la remise. Cible validée côté serveur et persistée dans le snapshot.
> Oracle : calcul visible, tarifs manquants distincts de zéro, volumes uniques
> dans Dimensions. Synergie : 12'000 CHF HT/an au total, investissement et tarif
> habituel conservés ; astérisque et note client. Titres de cadre harmonisés,
> geste commercial compact, Tout déplier aligné sur son titre, unités dans les
> en-têtes, budget annuel regroupé et résumé Natel compact.
> 270 tests et build réussis ; six formats internes/client, contrôles FR/DE et
> trois thèmes sur Natel, calculs et sauvegarde synthétiques. Aucun tarif réel
> ni dossier modifié automatiquement ; publications antérieures figées.
> Calcul serveur déployé en v36 ; schéma, sessions et accès conservés.
> Safari physique et parcours authentifié réel restent ouverts.

> **Kanban compact · 13.11.2026.** Une rangée commune de 56 px remplace les
> deux étages : poignée, qualification native compacte et bouton Liens.
> Liens ouvre le dialogue natif existant ; fermeture et retour du focus conservés.
> Actualisation du tableau suspendue pendant un dialogue ouvert ; révision et
> disponibilité du partage chargées depuis la carte concernée. Aucun calcul,
> enregistrement métier ou verrouillage modifié.
> Validation : 261 tests et build réussis ; contrôles des six formats
> 360/430/768/1366/1920/2560, dialogue Natel, fermeture et focus,
> qualification native et glisser-déposer testés sur données synthétiques.
> Contrôles ciblés FR/DE et thème clair ; Safari physique reste à vérifier.

> **Dernier retour :** ligne Lecture seule et cadenas retirés des cartes. Le
> ruban Finale identifie déjà l’état ; le verrouillage fonctionnel est conservé.
> Copier l’adresse interne retiré du menu Dossier et du gestionnaire d’actions.

> **Geste commercial · complément du 12.11.2026.** Remonté immédiatement après
> les données de base dans Projet ; brut neutre, remise sur fond bordeaux et
> net bleu. Mise à jour du résumé latéral conservée ; aucun calcul modifié.
> Accueil Kanban : retrait des marges et alignements propres au chiffrage ;
> même cadre et même introduction que les autres vues. Éditeur compact conservé.

> **Cohérence du chiffrage · 12.11.2026 — publication autorisée.** Logiciels
> regroupés en innosolv / Abacus / Portail Abacus / Prime ; facturation éditeur
> indiquée dans sa ligne, budget annuel Logiciels / LCM / Hébergement. Deux
> colonnes indépendantes de périmètre, Prime immédiatement sous innosolv.
> Un seul propriétaire des colonnes de prix, mêmes unités CHF, affichage sans
> décimales (calculs conservés), y compris PDF et format numérique Excel.
> Jours fractionnaires conservés dans Excel. Titres, résumé et hébergement
> espacés ; détail et choix d’options sans double dérouleur ; SQL une seule fois.
> GP modifiable sur sa ligne ; modifier les jours recalcule la prestation, sans
> ancien montant particulier caché. Zéros importés des options non retenues
> traités comme inconnus ; vrais zéros saisis conservés. Options innosolv dans
> l’ordre métier du catalogue, retenues aussi. Base nommée Standard Prime,
> aucune prétendue duplication de Tolochenaz. Mention Lecture seule retirée des cartes finales.
> Logos originaux Doc.Series et eAdmin, positif/négatif, sélection selon thème ;
> noms de fournisseurs reconnus sans fuite des champs internes.
> Navigation générale : quatre vues prod, deux bêta, Roadmap ; deux séparations
> discrètes, menu compact sur Natel. 257 tests et build réussis, exports PDF et XLSX relus indépendamment. Recette synthétique aux six formats
> pour l’offre interne : aucun débordement ; contrôle client multi-format et
> thèmes partiel. Instabilité du navigateur sur le menu, Safari réel ouvert.


> **Remise et navigation · 12.11.2026 — publication autorisée.** Trois onglets
> Projet / Modules / Offre ; Comparer et Tarifs et marges dans Dossier. Le
> Kanban est le seul endroit pour changer l’avancement ; le verrou final reste.
> Remise d’investissement en CHF HT, zéro par défaut : jours réels et annuel
> inchangés, brut / remise / net explicites, total sur cinq ans net. Validation
> au centime et plafond au brut côté moteur et serveur, y compris brouillons.
> Projection client, comparaison, PDF et Excel reprennent la remise distincte.
> Aucune remise appliquée aux dossiers existants ; publications figées conservées.
> Icône cadenas SVG en remplacement du carré de lecture seule. 252 tests et
> build réussis, PDF extrait et XLSX relu indépendamment sur cas synthétique.
> Recette visuelle multi-format et Safari physique encore ouverte.


> **Kanban partagé · 12.11.2026 — publication autorisée.** Trois colonnes
> globales renommables (Brouillon / Client / Finale), ordre partagé, glisser à
> poignée avec ombre et position immédiate ; sélection de destination pour
> tactile et clavier. Polling visible 20 s sans interruption d'un déplacement
> ou d'un renommage ; conflits concurrents rechargés sans écrasement.
> Archivage retiré du parcours ; anciennes lignes archivées visibles en
> Brouillon, données et révisions conservées. Troisième colonne en lecture
> seule, garde SQL y compris anciens clients, déverrouillage par déplacement.
> Rubans internes bleu/vert seulement en colonnes 2/3 ; titre éditable au clic.
> Compteur # distinct, initialisé à 0 et incrémenté uniquement par un nouvel
> enregistrement manuel de l'éditeur. Publication/restauration/déplacement ne
> l'incrémentent pas. Accès interne existant conservé, aucun compte ajouté.
> Migration 20261112142426 appliquée, tests SQL transactionnels annulés après
> vérification du verrou, des compteurs, de l'ordre et des conflits. 248 tests
> et build réussis. Recette dédiée synthétique disponible dans tests/fixtures.


> **Correctif ouverture · 12.11.2026.** Les lectures serveur réussissaient mais
> le rendu de l'éditeur échouait : le retrait de Synthèse avait supprimé
> `lineLabel`, toujours appelée par `lineDetail`, rendu même dans un onglet
> masqué. Fonction restaurée, aucune modification métier ou donnée. Deux tests
> ajoutés : résolution des identifiants de l'éditeur et exécution du rendu du
> détail en FR/DE. 243 tests et build réussis. Versions du chargeur renouvelées.
> Lot précédent publié via PR120, site et fonction v30 actifs ; la recette
> visuelle complète reste ouverte.


> **Chiffrage · revue du 12.11.2026 — publié, recette visuelle ouverte.** Projet regroupe
> paramètres et prestations ; Modules, Offre, Comparer et Tarifs restent dédiés.
> Partage et historique en dialogues natifs ; création explicite d'une nouvelle
> publication, anciens liens conservés. Sélection d'un module sur place, jours
> absents conservés à null et sauvegarde bloquée ; volume du portail modifiable.
> Portail Abacus séparé, fonctions des packs développées et références internes.
> Synthèse intégrée à Offre, Tarifs sans doublons, résumé sans ascenseur interne.
> Vue client : budget annuel séparant logiciel/accompagnement, hébergement et
> facturation éditeur ; logos Abacus rouge/blanc et Prime blanc/orange.
> Export XLSX : en-têtes ZIP corrigés et lecture indépendante openpyxl réussie.
> 241 tests et build réussis. Recette six largeurs, trois thèmes et Safari/iPhone
> non effectuée : navigateur natif sans fournisseur AT-SPI et navigateur distant
> sans accès au serveur local. Lot à relire en PR avant déploiement coordonné du
> site et de la fonction. Le Vaud v2 désarchivé sur demande, sans changer son R3.


> **Décisions métier · 11.11.2026** — Standard privé versionné et nouvelle
> révision du Vaud : sélection Abacus et jours alignés sur le classeur validé,
> Chiens à un demi-jour, innoconnect sélectionné à un jour. Welsch ajouté au
> seul dossier du Vaud. Réserve, reprise et autres prestations conservées.
> ESS : abonnement mensuel par utilisateur, moitié des collaborateurs arrondie
> au supérieur, PA = PV, sans remise de première année ; mention de facturation
> directe dans l'aperçu, les nouvelles publications et le PDF. Anciennes
> révisions, références historiques et liens publiés conservés. 235 tests et
> build réussis, rapprochement privé et invariants contrôlés. Serveur v29.
> Safari/iPhone et recette visuelle complète non effectués.

> **Chiffrage · revue du 11.11.2026** — Lot préparé, non publié : navigation
> générale sur ordinateur, commandes visibles en haut, barre mobile conservée,
> identité Hell lisible, renommage explicite, liens et hébergement réorganisés,
> logos négatifs originaux sur supports cohérents, contours d'onglets uniformes.
> Sélection de commune en liste accessible avec clavier, sans datalist native.
> Les règles concurrentes du composant de partage ont été regroupées.
> 232 tests réussis (4 nouveaux) et build. Recette visuelle à terminer : le
> navigateur distant ne joint pas le serveur local. Six formats, trois thèmes
> et Safari/iPhone non validés pour ce lot. Aucune donnée, référence métier,
> offre publiée ni règle de calcul modifiée. Le rapprochement Excel du Vaud
> est livré séparément et reste soumis à validation métier.

> **Liste des communes · 07.11.2026** — Recherche et résultats placés sous
> l'introduction, avant les indicateurs. Barre d'actions compacte, état sans
> résultat FR/DE et retour au tableau depuis le contrôle Delimo.

> **Navigation du chiffrage et recherche · 07.11.2026** — Onglets mieux
> délimités avec un repère actif, effacement du texte seul par × et défilement
> vertical explicite après une recherche mobile. 228 tests et build réussis.

> **Signature visuelle · 07.11.2026** — Dark Jura reprend le dégradé de titre
> de Prime Dark. Le sélecteur d'apparence affiche trois pictogrammes vectoriels :
> chapeau et engrenage pour Automatique, fichier PNG Prime 1 original pour Prime Dark et crosse
> bâloise bleutée pour Dark Jura. 228 tests et build réussis.
> Ancienne approximation SVG retirée après vérification de ses références.

> **Dark Jura · 07.11.2026** — Troisième palette disponible dans Apparence,
> mémorisée et appliquée avant le rendu. Le mode Automatique continue de suivre
> Prime Dark et Helvetia Hell. Les rôles communs pilotent les surfaces, le texte,
> les bordures, les sélections et les champs des vues internes. Les couleurs
> de marque, de données et d'états gardent leur signification. Les anciennes
> exceptions Helvetia et le style dédié de l'offre publique restent distincts.
> Contrôles locaux : 228 tests et build.

> **Options commerciales Prime · 06.11.2026 :** 0 jour était déjà valide ;
> l'interface registre foncier était bloquée par un prix annuel absent du catalogue.
> Ajout d'un prix annuel PV personnalisé dans les options à présenter, limité aux
> produits Prime, enregistré dans client_options.annual_override. 0 CHF est explicite,
> une valeur vide reprend le tarif de référence ; le catalogue général reste intact.
> Le calcul accepte aussi les tarifs Prime annual_pricing sans prix fixe. Les prix
> éditeur innosolv/Abacus/PCE ne deviennent pas modifiables par ce champ.
> Message de complétude ciblé : titre, bénéfice, jours ou prix annuel manquant ;
> aucune injonction à ressaisir des jours valables ni répétition du même message.
> 12 tests ciblés passent, build réussi ; suite complète vérifiée par la CI de ce lot.
> Recette synthétique des saisies 0/0, 0/500 et retour au tarif de référence ;
> six largeurs 360–2560 sans débordement. Aucun chiffrage réel ni tarif de référence
> modifié. Les publications existantes restent figées ; enregistrer et publier
> une nouvelle révision pour transmettre un prix personnalisé au client.

> **Gestion des publications · 05.11.2026 :** retrait du bouton Fermer redondant ;
> bouton Supprimer explicite par publication, classe de bouton danger partagée,
> confirmation native identique au reste du chiffrage. Suppression limitée au lien
> demandé et à son chiffrage parent ; les révisions et le chiffrage restent intacts.
> Actif/Inactif reste la suspension réversible. Aucun lien réel supprimé en recette.
> Edge v27 déployé ; session d'éditeur et contrôle d'origine conservés, accès DELETE
> réservé au serveur. 214 tests et build passent ; six largeurs sans débordement,
> bouton lisible de 96 px, annulation et suppression sur données synthétiques vérifiées.
> Diagnostic des options : zéro client_options dans les huit offres actives et zéro
> optional_options publié. La vitrine existe ; configurer Offre > Options à présenter
> au client, enregistrer et publier une nouvelle révision. Aucune option commerciale
> ni aucun montant ajoutés automatiquement aux offres existantes.

> **Cohérence de la liste et du partage · 04.11.2026 :** une seule grille financière :
> le montant cinq ans commence sous l'annuel. Métadonnées alignées sur le titre.
> Suppression du bouton Partager des cartes ; un seul dérouleur natif « Lien »
> à triangle orange contient toutes les commandes et explications. Partage client /
> Fermer sur la même ligne, adresse et Copier/Ouvrir sur toute la largeur ;
> rafraîchissement placé à côté des ouvertures. Une révision non publiée peut être
> publiée depuis le dérouleur, seulement si ses montants sont finalisés.
> Actif/Inactif met à jour le bouton en place : panneau, historique et focus conservés,
> y compris en cas d'échec. Le rafraîchissement conserve aussi l'historique ouvert.
> Hauteur financière réservée pendant le chargement pour éviter les sauts de cible.
> Aucun serveur, tarif ou contenu d'offre modifié. Contrôles fonctionnels synthétiques,
> 213 tests et build ; recette responsive 360–2560 px avant publication.

> **Partage et liste des chiffrages · 04.11.2026 :** GO utilisateur pour compacter
> les cartes et uniformiser les quatre actions. Investissement/annuel prioritaires,
> total cinq ans secondaire, Partager/Liens côte à côte. Un seul panneau refermable.
> Publication idempotente par chiffrage/révision ; adresse lisible sous la forme
> `offre.html#commune-canton/v1.0r5`, sans suffixe aléatoire. Variante distincte de la
> même commune : incrément du mineur v1.1, v1.2 ; révision conservée en rN.
> Activation/désactivation manuelle réversible ; aucune expiration automatique.
> Migration `20261104222332_named_client_publications.sql` appliquée : 7 publications
> nommées, 5 actives, 0 expiration ; états révoqués, compteurs et contenus figés
> conservés. Fonctions RPC accessibles seulement au rôle serveur. Risque d'adresse
> devinable expliqué et accepté par l'utilisateur avant ce lot.
> PDF A4 issu exclusivement de la publication publique figée, tous modules présents,
> options séparées et hors totaux. Logo Prime, pagination et en-têtes financiers
> répétés ; téléchargement depuis le haut et le bas de la page client. Le PDF ne
> gonfle pas les ouvertures web. Une erreur réseau est distinguée d'un lien désactivé.
> Serveur Edge v26 actif avec pdf-lib 1.17.1. Contrôles : 212 tests, check/build,
> six largeurs 360/430/768/1366/1920/2560 sans débordement et quatre boutons égaux,
> cycle ouvrir/fermer et activation réversible sur données synthétiques, PDF trois
> pages rendu et contrôlé. PDF Ballaigues récupéré en production (HTTP 200, application/pdf, nom de fichier lisible), sans incrément du compteur ; déclenchement vérifié dans Chrome ; l'événement de
> téléchargement du navigateur distant n'a pas remonté, pas de recette iOS physique.
> Aucun prix ni règle de calcul modifiés. PR #105 fusionnée en 24aa7b4 ; CI 843 puis 844 réussies.
> Déploiement Pages 41927450128 terminé avec succès.

> **Radar · qualification du lot de 200 candidats · 29.10.2026 :** cinq candidats
> analysés regroupés en trois nouveaux signaux communaux : Lausanne Abacus
> (45018-01, offres 02.11 à 11 h 30), Lausanne ressources projet/Business Analysis
> (45005-01, offres 02.11 à 16 h), Yverdon recherche documentaire/accessibilité
> (réponse municipale du 28.05.2026, pp. 1–2 ; COGE et postulat regroupés).
> Statuts commerciaux inconnus explicités ; aucune exclusion au seul motif client.
> 195 candidats écartés avec motif : archives, bruit, hors périmètre communal ou
> métier, adjudications confirmées, procédure interrompue ou calendrier non actualisé.
> Les marchés cantonaux (dont M-Files RCJU et guichet virtuel SITel FR) sont identifiés
> comme tels dans les candidats, sans rattachement artificiel à une commune.
> Sources SIMAP primaires consultées par projet ; réponse Yverdon scannée vérifiée
> visuellement. Aucun scan général, appel IA automatique, changement de code,
> de calcul ou de données Supabase. Cinq signaux antérieurs conservés.
> Contrôles : JSON, correspondance des 200 URL, statuts terminaux, cohérence
> signaux/analyses, 18 tests Radar ciblés. Date figée du test adaptée au nouveau lot.
> Publication sur main explicitement autorisée par l’utilisateur le 29.10.2026 ;
> seuls les fichiers de qualification Radar, le test daté et ce statut sont intégrés.

> **Radar → ChatGPT · 29.10.2026 :** ancien lien vers une conversation privée
> supprimé. Demande copiée, nouvel onglet réservé pendant le clic puis ouvert
> sur ChatGPT ; onglet Radar conservé. Message explicite de collage/envoi,
> traitement du blocage des fenêtres et de l’échec de copie, FR/DE.
> Retours à la ligne du prompt corrigés. Données de veille inchangées.

> **Retours métier · 28.10.2026 :** Modules / Accompagnement, totaux des groupes
> fermés, prix et jours des options avant sélection, ouvertures et recherche
> conservées. ProConcept rejoint les groupes de modules ; récapitulatif des
> prestations par solution sans double comptage, puis GP/reprise/formation/aide
> et prestations complémentaires nommées. Nouveau détail client PV par logiciel
> et ventilation annuelle Solutions/LCM/hébergement sur les futurs liens ; les
> liens existants restent figés et compatibles. Offre : accompagnement avant
> logiciels, puis technique/services/support. Question éditoriale en graisse
> normale, même police. Abacus négatif vectoriel pour les fonds foncés.
> Aucun tarif, calcul, catalogue, schéma ni donnée métier modifié.
> Validation : 179 tests, build, navigateur 360/430/768/1366/1920/2560 px,
> dérouleurs et sélection, états éditoriaux ouvert/fermé sans débordement.
> Publication demandée explicitement par Alex (GOGOGO et ajout du point 9).

> **Services partagés, blason Gollion et alignement · 28.10.2026 :**
> le même rendu des cartes Hébergement/LCM est utilisé par l’offre interne
> et le lien client. Suppression du doublon « Hébergement : Oui » pour AZ.
> Les deux colonnes de montants du détail sont alignées à droite, avec
> chiffres tabulaires existants. Gollion OFS 5484 ajouté au registre vérifié
> (Wikidata Q70594 / Commons CHE Gollion COA.svg, domaine public) ; son image
> est chargée depuis upload.wikimedia.org, autorisé explicitement dans la CSP
> client. Cache des entrées et des armoiries actualisé.

> **AZ originaux et ligne LCM · 28.10.2026 :** semi-négatif transparent
> fourni par Alex pour les fonds sombres ; original positif pour les fonds
> clairs. Fichiers copiés sans transformation, filtres et mélange retirés.
> Ligne LCM Gold rendue en texte courant avec espaces normaux dans la carte.
> Cache des deux entrées actualisé. Publication autorisée par Alex.

> **Offre client · séparation éditorial/chiffres · 28.10.2026 :** espace
> réservé de 32 px sous le contenu éditorial, défini par un seul paramètre
> du bandeau et appliqué par la règle propriétaire existante du hero.
> Suppression de la surcharge padding-bottom à 18 px. Dernière marge de
> paragraphe et padding de copie restent nuls ; même séparation ouvert/fermé.
> Valeur choisie pour retrouver la respiration de la capture de référence.

> **Offre client · espacement et texte des services · 28.10.2026 :** marges
> cumulées sous le bloc éditorial retirées, espace final de 18 px. Textes des
> cartes Hébergement/LCM harmonisés à 14 px ; titres et emphases à graisse 700.
> Logo AZ conservé à la demande d’Alex, qui prépare les originaux.

> **Optimisation offre communale · 28.10.2026 :** deux paragraphes éditoriaux,
> coûts d’investissement / fonctionnement annuels / total cinq ans sur trois
> colonnes, unités CHF HT, référence rapprochée de l’identité et blocs
> Hébergement/LCM cohérents, alternative Platinum intégrée au bloc LCM.
> Empilement des chiffres et services sous 850 px. Montants inchangés.
> Huit tests ciblés réussis ; publication autorisée par Alex.

> **Offre client · rubrique de journal · 28.10.2026 :** variante validée
> « Filet orange » : libellé blanc, capitales espacées à 14 px, filet orange
> fin prolongé à droite. Espacement adapté sur Natel. Changement uniquement
> visuel du nom de rubrique ; texte, question et dérouleur conservés.
> Cache CSS actualisé. Publication expressément autorisée par Alex.

> **Offre client · invitation toujours visible · 28.10.2026 :** libellé
> « Le bon sens paysan de Prime. ». La question est le summary natif cliquable,
> visible en entier lorsque le bloc est fermé, avec chevron adjacent. À
> l’ouverture, la question occupe la colonne gauche et la réponse la droite ;
> sur Natel, la réponse apparaît dessous. Même graisse 700, taille et approche
> typographique que le titre principal ; aucun texte de question dupliqué.
> Validation ciblée : 10 tests réussis, dont FR/DE, texte exact, typographie
> française et question présente une seule fois dans le summary.
> Publication expressément autorisée par Alex ; améliorations LCM/AZ conservées.

> **Offre client · composition éditoriale validée · 28.10.2026 :** le bloc
> utilise toute la largeur : grande question à gauche, argumentaire à droite.
> Sur Natel (jusqu’à 600 px), question, texte et montants se suivent sur une
> colonne. Deux tailles dans le bandeau : 44/14 px, puis 32/14 px sur Natel.
> Texte français exact et emphases conservés ; ouverture via « Le bon sens
> Prime. », repliée par défaut. Publication explicitement autorisée par Alex.
> Vérification ciblée : 8 tests du rendu public FR/DE et versions 1/2 réussis.

> **Offre client · Le bon sens Prime · 28.10.2026 :** texte français repris
> exactement selon la validation utilisateur, libellé allemand actualisé, phrase
> ajoutée sur le chiffrage estimatif retirée du bloc éditorial. Une seule taille
> de 14 px pour le bloc ; hiérarchie par le gras et l’orange, sans séparateur.
> Le dérouleur reste fermé par défaut, après la référence et avant les montants.
> Vérification ciblée : 8 tests réussis, dont rendu public FR/DE et versions 1/2.

> **Lecture des prestations et des marges · 24.10.2026 :** le résumé par solution
> additionne les jours des lignes de module et des forfaits de groupes dans
> Projet et Prestations, puis distingue les prestations communes. Les jours
> connus restent visibles quand une option manque. L’accès interne conserve
> son ouverture sur les taux et affiche d’abord les marges logicielles en CHF
> et % du PV, selon les mesures existantes du moteur. Les coûts inconnus sont
> explicités, sans présenter ces marges comme la marge globale du projet.
> Une référence supplémentaire de prestations a été ajoutée dans une version
> protégée, sans changement de taux, de référence par défaut ou d’anciennes
> offres. Les données financières d’audit restent hors du dépôt public.
> Validation : 160 tests, 24 parcours + 12 cas partiels, six largeurs, deux
> apparences et FR/DE. [Recette](docs/chiffrage-lecture-prestations-marges.md).

> **Check-up fonctionnel · 24.10.2026 :** reprise de la production `aec6d002`.
> Les points bloquants sont listés et reliés aux champs précis, avec ouverture
> des détails et focus. L’alerte SQL suit le prix retenu, y compris zéro, et se
> réactive si ce prix est effacé. Le zéro de référence ou d’une prestation
> facultative absente est visible, sans inventer les prix inconnus. Les offres
> sans référence ne font plus planter Synthèse ni déclencher à tort l’étiquette
> « ancien standard ». Partage à finaliser et export conduisent à la correction ;
> les liens publics et leurs compteurs sont conservés. La cascade des champs
> utilise réellement les surfaces communes, teintées et bordées dans les deux
> apparences. Moteur/catalogues inchangés. 157 tests, 24 parcours sur six largeurs.
> Voir [la recette](docs/chiffrage-checkup-20261024.md).

> **Chiffrage · cadre commun bêta design, 23.10.2026 (r6) :** les six onglets
> partagent l’en-tête issu de l’Offre. Navigation et identité précèdent une grille
> de contenu indépendante ; le résumé Natel suit le contenu. Plus de bandeau
> tarifaire au-dessus des onglets ni de deuxième champ de titre dans Projet.
> Hébergement et « Prime et partenaires » sont deux postes distincts dans les
> trois présentations financières. Les messages suivent les changements FR/DE,
> avec suffixe de copie localisé et affichage localisé des références prévues.
> 128 tests, build, 144 contrôles de structure et parcours d’édition/comparaison
> réussis. [Recette r6](docs/chiffrage-structure-r6.md). Moteur inchangé.

> **Chiffrage · offre et liste, 23.10.2026 (r5) :** repère vert agrandi,
> fond avec le PNG original du symbole Prime, trois compositions documentées.
> L’offre résume les thèmes des solutions sélectionnées sans limiter la liste
> aux quatorze premières lignes. La liste affiche le canton, l’investissement,
> l’annuel et le total cinq ans (investissement + quatre annuités), depuis les
> révisions enregistrées, avec chargement paresseux limité à trois lectures.
> Prix indisponibles et totaux provisoires restent explicites. Références
> tarifaires consultables dans un volet replié. Moteur et données inchangés.
> Validation : 126 tests, build, 48 contrôles de rendu, erreur de lecture et
> état incomplet. Voir [la recette r5](docs/chiffrage-affinage-r5.md).

> **Chiffrage · hébergement Abacus, 23.10.2026 :** Alex confirme la même règle
> d'hébergement que ProConcept. La version commerciale privée r3 reprend le
> montant ProConcept pour Abacus, sans changer les autres paramètres ni les
> anciens chiffrages. Vérification de l'égalité des montants et de l'absence de
> doublon si les deux ERP sont choisis.

> **Chiffrage 3.0 — essai d’interface, 29.09.2026 :** l’éditeur réorganise le
> chiffrage en Composer, Licences et options, Prestations, PV et taux, Analyse.
> Le résumé client distingue investissement, annuel et cinq ans ; les marges et
> coûts incomplets sont dans Analyse. Les taux commerciaux peuvent être adaptés
> par chiffrage, avec recalcul identique côté client et serveur. Le choix ERP
> relie les modules d’intégration innosolv 21 (Abacus) et 22 (ProConcept).
> Les modules compteurs 501/502/533 restent bloqués tant que leurs règles
> tarifaires Versorger sont non vérifiées. Aucun prix n’est déduit pour eux.

> **Affinage 2.5 — 27.09.2026 :** le panneau Paramètres n’utilise plus d’emoji dépendant du rendu Windows ; la roadmap produit est volontairement synthétique, la 3.0 reste dédiée au Chiffrage et une 3.5 regroupe infrastructure Prime, accès et historique du marché.

> **Jalon produit 2.5 — 27.09.2026 : terminé.** La roadmap affichée dans l’application est alignée sur le socle consolidé 2.5 ; la prochaine grande version est **3.0 — Chiffrage**. Les idées de copilote IA sont déplacées en brainstorming futur non planifié.

## Maintenance après intégration

2026-09-26 : préférences d'apparence simplifiées à deux Skins, Prime Dark et
Helvetia Hell. Le nouveau mode Automatique suit le thème clair/sombre du système
et réagit à ses changements ; l'ancienne préférence Clair est relue comme
Helvetia Hell pour préserver les navigateurs existants.

2026-09-25 : séparation discrète entre les filtres de Communes et les boutons
« Territoire » / « Systèmes ». Trait vertical sur grand écran, horizontal sur
écran plus étroit ; aucune logique de filtre modifiée. `npm run check` (65 tests)
et `npm run build` réussis.

Le rebuild et l'édition de l'hébergeur sont intégrés à `main` au commit
`a03838c`. La migration d'édition de l'hébergeur a été installée en production.
Les consignes de branche ci-dessous décrivent le chantier historique, clôturé.

Correction de suivi sur `fix/commune-search-render` : retour de la
recherche dédiée sur Natel, avec le champ en haut et les résultats dessous.
Choisir un résultat filtre la liste normale sur la commune et fait défiler
jusqu'à sa ligne ; seul un clic ultérieur sur cette ligne ouvre le portrait.
La vérification en production a révélé que les événements de saisie utilisaient
encore l'ancien rendu des lignes, ce qui rouvrait directement l'édition.
Les événements utilisent désormais le rendu communal enrichi courant.
Le desktop conserve son filtre direct. Aucun changement de données ou de SQL.
Vérifications locales : `npm run check` (63 tests) et `npm run build` réussis.

Dernière mise à jour : 2026-09-22 UTC

## Point sûr

- Branche locale et distante : `rebuild/prime-communes-2.0`
- Baseline `main` : `b327d57126cf5dd8d5291ff1487d9af21a9c8cb9`
- Checkpoint applicatif et CSS déjà publié :
  `09b1328cf334bddd32f0621c68879ccdd32784de`
- Le commit qui contient ce document est le checkpoint final de clôture.
- `main` est intact ; aucun merge automatique n'a été effectué.

## État du chantier

Le rebuild est terminé et prêt pour inspection humaine. Aucun nouveau chantier
CSS ou JavaScript n'est ouvert.

- `app/main.js` est l'unique entrée JavaScript produit et importe explicitement
  le shell, DATA et les six vues.
- `app/core/runtime.js` isole le shell et la compatibilité requise par les
  runtimes historiques conservés.
- `app/styles/main.css` est l'unique entrée CSS.
- La cascade est organisée selon les quatre responsabilités du cahier des
  charges : fondations, composants, vues et responsive.
- Les douze anciennes feuilles chronologiques ou de compensation ont été
  supprimées après consolidation.
- Les occurrences de `!important` passent de 184 à 3, toutes justifiées.
- Les six onglets restent accessibles sur Natel dans une grille 3 × 2.
- Les données, Supabase, les six vues, les workflows et l'identité visuelle sont
  conservés.

## Correction finale du raster Carte

Le premier build de clôture a révélé un chemin CSS hérité vers
`swiss-base.webp`, devenu invalide après le déplacement de la feuille Carte.

- `vite.config.ts` utilise une base relative (`./`) pour rendre la sortie
  déployable sous un sous-chemin.
- Le runtime Carte résout le raster depuis `import.meta.env.BASE_URL`, avec le
  repli source `public/`.
- `styles/views/map.css` ne porte plus de chemin relatif fragile.
- La sortie contient `dist/swiss-base.webp` et le bundle référence
  `./swiss-base.webp`.
- Une barrière de test protège ce contrat.

## Contrôles finaux

- `git diff --check` : réussi.
- `npm run check` : 60/60 tests réussis.
- `npm run build` : réussi, 16 modules transformés.
- Sortie de clôture : HTML 35,15 kB (gzip 12,37 kB), CSS 131,60 kB
  (gzip 36,01 kB), JavaScript 113,18 kB (gzip 34,96 kB).
- Aucun avertissement de ressource non résolue. L'avertissement npm relatif à
  `http-proxy` appartient uniquement à l'environnement d'exécution.

## Recette visuelle et fonctionnelle acquise

La recette post-CSS du checkpoint `09b1328c` a été menée aux six largeurs
réelles : 360 × 780, 430 × 932, 768 × 1 024, 1 366 × 768,
1 920 × 1 080 et 2 560 × 1 440.

- Six onglets et six vues contrôlés sur Natel et desktop, sans collision ni
  débordement global.
- Recherche Lausanne, état vide, réinitialisation, filtre Clients Prime
  (74 résultats) et contrôle Delimo validés.
- Portrait Zürich, correspondance OFS 261, Wikipédia et passage à la
  modification validés.
- Actualisation manuelle et états `loading`, `success`, `fallback` et `error`
  couverts ; succès observé avec 2 110 communes.
- Scroll profond, retour en haut, deep-links, refresh, Retour/Suivant et
  navigation des six vues validés.
- Carte : interface, données et état d'échec WebGL2 contrôlé.
- Aucune erreur applicative console sur ces parcours hors état MapLibre/WebGL2 ;
  les messages d'extension navigateur ont été identifiés comme externes.

## Documentation finale

- `docs/architecture-design.md` : architecture, responsabilités et règles
  d'extension.
- `docs/rebuild-playbook.md` : commandes, matrice de recette et procédure de
  reprise.
- `docs/rebuild-report.md` : rapport avant/après, suppressions, validations,
  différences et risques.
- `docs/rebuild-baseline.md` : preuve et architecture cible de la baseline.
- `AGENTS.md` : règles locales pérennes pour les prochains travaux.

## Limites connues

- Le navigateur distant ne fournit pas WebGL2. Le fallback MapLibre est validé,
  mais le rendu GPU doit être confirmé sur un navigateur matériel avant merge.
- L'ancienne URL GitHub Pages répond 404 ; la recette a utilisé des URLs CDN
  immuables basées sur les SHA.
- `core/runtime.js` conserve une surface de compatibilité globale isolée et
  testée ; elle ne doit pas être étendue.
- MapLibre et ses glyphes restent des dépendances réseau externes.

## Reprise ou inspection

```sh
git branch --show-current
git rev-parse HEAD
git status --short --branch
cd cities
npm run check
npm run build
```

La branche attendue est `rebuild/prime-communes-2.0`, propre et alignée sur son
homologue distant. La prochaine action est une inspection humaine, complétée si
possible par un contrôle Carte avec WebGL2 matériel. Ne pas rejouer l'audit ou
la baseline, ne pas travailler sur `main` et ne rien merger automatiquement.
# Chiffrage — corrections de configuration du 22 octobre 2026

- Commune et volumes : compteurs et taxes suggérés à un tiers des habitants,
  arrondi au multiple de 500 supérieur, avec respect des valeurs modifiées.
- Énergie : sélection groupée des licences 501/502/533 du catalogue Versorger.
  Les tarifs privés sont toujours marqués non validés : aucune interpolation
  inventée ; PA/PV annuels manuels possibles et brouillon incomplet conservable.
- Hébergement : Oui/Non avant les montants, exclusion effective des calculs sans
  effacer les lignes, compatibilité avec les anciennes révisions. Aucun tarif
  AZ n'est supposé. LCM : ajustements manuels repliés.
- Choix radio/cases de même taille, composition en colonnes sur ordinateur,
  empilement sur Natel. Les identifiants de cache sont synchronisés pour éviter
  de mélanger les nouveaux messages avec un ancien module après publication.
- Sauvegarde : brouillons explicitement incomplets sans faux total, refus de
  l'export correspondant ; messages ciblés pour SQL, paliers, LCM et session.
  Une panne de liste après une écriture réussie n'est plus présentée comme une
  perte de la sauvegarde. Reconnexion possible sans perdre le formulaire.
- Diagnostic en lecture seule : refus HTTP 400 observé sur une sauvegarde du
  22 octobre ; deux causes reproduites (prix SQL par cœur manquant et palier
  Abacus inférieur absent). Le contenu du brouillon refusé n'était pas disponible,
  donc sa cause exacte n'est pas affirmée. Les trois révisions existantes ont
  été recalculées localement avec leur catalogue privé, sans écriture distante.
- Schéma, données privées et paramètres commerciaux distants inchangés.
- Aperçu isolé : `docs/chiffrage-preview.html`, uniquement données fictives et
  API en mémoire, avec six largeurs, FR/DE, deux Skins et simulation d'erreurs.
- Publication coordonnée nécessaire : frontend + fonction Edge et ses modules
  calculate/configuration/errors. Aucun déploiement ni merge de main automatique.

## Refonte du configurateur · en cours · 22 octobre 2026

- Espace de configuration unifié, synthèse latérale sur ordinateur, barre compacte sur Natel ; apparences et FR/DE préservés.
- Présentation client par défaut. Les PA, coefficients et marges ne sont construits dans le DOM qu'après accès interne volontaire ; retour client explicite.
- Références de prestations chargées uniquement depuis le catalogue privé, clonées dans chaque chiffrage ; réapplication confirmée et ajustements conservés lors des désactivations temporaires.
- GP en pourcentage opt-in, assiette de jours Prime explicable, arrondi provenant de la référence ; compatibilité des anciennes lignes fixes.
- Contrôles à ce stade : 105 tests réussis, build réussi. Recette visuelle en cours.
- Aucun tarif privé, aucune source Excel commerciale dans le dépôt. Aucune modification de données Supabase.
- Activation d'une nouvelle référence privée et publication coordonnée à préparer après vérification des sources ; les prix énergie restent non vérifiés.

### Contrôle fonctionnel du configurateur

- 110 tests réussis et build réussi ; contrôles financiers des trois anciennes
  révisions : lignes et montants identiques avec le moteur antérieur.
- 59 vérifications privées des arrondis énergie et de l'assiette GP, sans données
  commerciales dans le dépôt ni écriture distante.
- Préparation reproductible de quatre références privées ; source absente
  explicitement signalée pour certaines prestations Abacus. Référence hébergement
  limitée au périmètre prouvé par le fichier, aucune généralisation tarifaire.
- Export client par liste positive, distinct de l'export interne complet.
- Publication de production et activation privée non effectuées : voir
  `docs/chiffrage-configurateur.md` pour la coordination et les limites de source.

### Recette du configurateur · préparation de publication

- Les six formats ont été mesurés dans le navigateur : 360 × 780, 430 × 932,
  768 × 1 024, 1 366 × 768, 1 920 × 1 080 et 2 560 × 1 440 ; aucun
  débordement horizontal du configurateur.
- Parcours réel sur données fictives : changement ERP avec interface, jours de
  formation personnalisés conservés, GP recalculée, hébergement ajouté/retiré
  sans duplication, sauvegarde et lien de reprise disponibles.
- Accès interne : confirmation affichée, bandeau visible, puis retour client
  retirant les champs PA/marges du DOM.
- Contrôles finaux : 111 tests, build, trois révisions historiques inchangées.
- Une référence d'hébergement liée à un ERP nécessite une confirmation explicite
  si le périmètre change ; les montants ne sont ni effacés ni réappliqués.
- SQL privé prêt pour import inactif, activation protégée et retour aux versions
  antérieures ; aucune écriture ou activation de données effectuée.

### Rapprochement métier final

- Contrôle d'une référence commerciale complète : écarts de 0,00 CHF pour
  investissement, coût annuel et TCO cinq ans, sur le périmètre Excel fourni.
- Nouvelle politique privée PCE : base des finances et options, interface séparée,
  vente des salaires selon la formule source ; aucune modification des versions
  historiques. SQL par utilisateur selon la même source, prix par cœur non inventé.
- Options Prime et partenaires inclus au premier chiffrage selon la référence ;
  jours et prix journalier propres aux partenaires, GP sans double comptage.
- Déplacements calculés après GP sur les jours du projet, partenaires inclus ;
  remise explicitement distincte et modifiable selon la source.
- 114 tests réussis, build réussi, trois révisions historiques inchangées.
- Le rapprochement porte sur ce cas complet, pas sur tous les périmètres possibles.

### Présentation finale

- Les deux apparences ont été mesurées aux six formats ; FR et DE contrôlés,
  dont DE à 360 et 1 366 px, sans débordement horizontal.
- Aperçus de contrôle et captures réalisés sur données entièrement fictives,
  avec le module de vue et le moteur réellement livrés.
- PR de livraison : #41. Production et activation de la nouvelle version privée
  en attente du GO ; aucune modification de données Supabase effectuée.

### Publication et retours Natel · 22 octobre 2026

- PR #41 fusionné dans `main` (`8058b15`) ; CI et Pages réussis, fonction
  `chiffrage` version 9 et références privées du configurateur actives.
- Le premier essai Bex a conservé un ancien catalogue dans un onglet déjà
  ouvert. Les nouvelles créations rechargent désormais les versions actives.
- Une ancienne révision propose une variante explicite avec la référence
  actuelle ; le snapshot original et les valeurs saisies restent intacts.
- Sur Natel, contrôles ERP homogènes, lignes de prestations par module
  compactées, chiffres alignés et répétitions supprimées. Les noms métiers
  remplacent les codes techniques dans le détail client.
- La synthèse affiche le prix LCM disponible même lorsqu'un autre élément
  rend le chiffrage incomplet.
- Préparation Excel : les jours Abacus du fichier Fribourg étaient lus depuis
  une colonne monétaire à cause d'un décalage. La colonne de jours est
  identifiée par le libellé et sa valeur source, puis contrôlée séparément.

### Configurateur · présentation de l’offre et corrections · 23 octobre 2026

- Évolution du moteur partagé : SQL sans prix par cœur et hébergement sans
  référence laissent les montants connus visibles, avec état incomplet et export
  bloqué. Aucun tarif SQL extrapolé de Fribourg ni modification des catalogues
  privés et des anciennes révisions.
- Estimation des collaborateurs selon la grille fournie, en conservant les
  nombres personnalisés. Gold et Platinum, SQL et hébergement montrent les
  valeurs effectives directement dans leurs contrôles.
- Choix initiaux, dimensionnement et références visibles ensemble ; modules
  retenus par logiciel et domaine, recherche des options ; prestations en
  lignes compactes. Carte communale issue de la géométrie publique existante,
  avec repli sur le canton sans faux blason.
- Une vue Offre client distincte utilise les mêmes résultats : investissement,
  annuel dès la deuxième année et un seul coût sur cinq ans. Comparaison de
  deux ou trois variantes enregistrées de la commune, écarts de montants et de
  périmètre, signalement des versions tarifaires différentes.
- Vérification : 116 tests, build, rapprochement Tolochenaz à 0,00 CHF sur le
  périmètre déjà fourni. Aperçu fictif servi sur un commit immuable dans le
  navigateur distant : configuration desktop, offre, les six largeurs et
  apparence claire/allemand à 360 px contrôlés sans débordement. Le repère
  territorial et le contraste du titre en clair ont été corrigés. L’interface réelle
  authentifiée et les tarifs privés restent à contrôler après publication.

### Chiffrage · reprise visuelle · 23 octobre 2026

- Reprise de la livraison #45 : logo officiel, tableaux alignés, titres lisibles,
  licences et partenaires compacts, comparaison structurée de 2–3 variantes.
- Chemins publics corrigés pour la carte, les emblèmes cantonaux et le logo,
  selon le mode source GitHub Pages ou le build Vite. Six blasons communaux
  vérifiés et stockés avec leur provenance ; recherche OFS vérifiée pour les autres.
- Résultats sauvegardés utilisés en priorité en comparaison, requêtes concurrentes
  protégées et variations financières visibles après modification.
- 122 tests et build réussis ; matrice statique de 144 contrôles (six largeurs,
  deux apparences, FR/DE), plus parcours de saisie/sauvegarde/comparaison sur
  données fictives. Captures et limites : `docs/chiffrage-validation-visuelle.md`.
- Moteur et catalogues privés inchangés. Pas de modification de données live.
  Les catalogues privés, le rapprochement Excel et l’export réel n’ont pas été
  revérifiés faute de session privée ; ne pas annoncer une recette métier complète.

## Consolidation graphique offre — 27.10.2026

Branche `refactor/chiffrage-shared-presentation`, base `034bdd4`. Composants
purs et CSS communs extraits, bandeau/fonds unifiés, anciennes surcharges
retirées. Moteur et serveur inchangés. 170 tests et build réussis.
Recette navigateur et Safari non réalisée : intégration en attente de contrôle
visuel. Diagnostic et critères : [rapport](docs/chiffrage-shared-presentation.md).

## Finition commerciale offre — 28.10.2026

Logo AZ horizontal officiel, traitement clair/négatif dans le composant partagé.
LCM : bénéfice support/hotline explicite, Gold et Platinum comparés dans le
même détail, phrase de remplacement unique. Règle typographique française
centralisée dans i18n et les adaptateurs chiffrage/client ; ponctuation double
protégée, sans toucher aux chiffres ni aux données sauvegardées.
Recette technique : 175 tests et build. Pas de validation Safari réelle.

## Offre client · identité communale compacte — 02.11.2026

- Nom communal et canton agrandis (22–28 px selon l'écran), sur une première
  ligne ; OFS et habitants en gras à 14 px, référence/version et révision en
  poids normal sur la deuxième ligne, avec retour naturel si nécessaire.
- Suppression de la répétition du nom dans la référence ; titres personnalisés
  conservés. Présentation interne, données et montants inchangés.
- 179 tests réussis et build Vite réussi. Contrôle navigateur non réalisé :
  l'aperçu géré est refusé par Vite (`terminal.local` non autorisé).

## Offre client · répartition annuelle — 02.11.2026

- « Logiciels » remplace « Solutions » dans le détail annuel. Unité CHF HT / an
  affichée une seule fois ; troisième colonne de parts annuelles arrondies au
  pourcent, calculées depuis le total sauvegardé. Total nul : part non applicable.
- Tableau compact de trois postes, montants alignés et pourcentages secondaires.
  Les tarifs et les montants sauvegardés ne changent pas.
- Tests de présentation (FR/DE, arrondis, total nul et absence de détail),
  contrôles complets et build Vite ; contrôle navigateur non réalisé, aperçu
  géré précédemment refusé par la configuration d'hôte Vite.

## Catalogue et offre client — 02.11.2026

- Mise en oeuvre regroupée en paramétrage/intégration et accompagnement au
  déploiement, avec sous-totaux, total, lignes compactes et colonne annuelle
  seulement si elle contient un montant non nul. Prime identifié explicitement ;
  déplacements estimés distingués des déplacements offerts.
- Répartition annuelle repliable sous les trois montants. Corps de lecture
  client à 16 px sur desktop, rendu Natel conservé.
- Fonctions incluses génériques rattachées à un parent, affichées sans
  sélection et sans prix supplémentaire. Catalogue éditable dans l'éditeur
  authentifié, avec versions commerciales et contrôle de concurrence.
- ProConcept : 8 fonctions financières et 2 fonctions salaires ; 4 options
  Prime indépendantes avec jours proposés et annuel fixe explicite.
- Les contenus sont figés dans les révisions et les publications. L'enrichissement
  des offres PCE en cours est explicitement autorisé par Alex dans ce chantier ;
  montants, jetons, échéances et compteurs des liens doivent être conservés.
- Migration 20261102164122 appliquée : une RPC invoker, réservée à
  service_role, clone atomiquement le catalogue commercial. Essai transactionnel
  de clonage annulé après vérification. Pas de nouvel accès public aux tables.
- Vérifications : compilation syntaxique des sources, tests de domaine et CI.
  Environnement local et navigateur indisponibles : pas de recette visuelle ni
  de validation Safari. Ne pas annoncer une validation visuelle complète.


## Offre client · rubriques et repères éditoriaux — 02.11.2026

- Trait éditorial court de 48 px avant la signature sur PC, ligne droite
  conservée ; triangle annuel orange et logo Prime agrandi de 10 %, proportionnel.
- Rubriques génériques repliées par défaut et commande commune Tout déplier /
  Tout replier, après clarification de l'utilisateur. Le module parent apparaît
  en première puce : Finances + 8 inclus = 9 ; Salaires + 2 inclus = 3.
- Puces pleines, retrait et taille identiques aux listes ordinaires ; espacement
  de 6 px entre titre ouvert et liste. Composant commun à tous les logiciels.
- Aucun changement de tarif, de catalogue ni de données sauvegardées.
- Contrôles ciblés de présentation et navigation de l'aperçu avec les sources
  réelles sur six largeurs. Le contrôle navigateur concerne cet aperçu isolé ;
  aucune ouverture de lien client et aucun compteur consommé pour la recette.
- Validation finale : `npm run check` (188 tests), `npm run build` et `git diff --check` réussis ; ouverture globale, fermeture et état partiel contrôlés au navigateur.

## Offre client · alignement des triangles — 02.11.2026

- Le marqueur natif des rubriques passe en position extérieure : triangle et puces partagent le même retrait, titre et modules le même départ de texte.
- Correction CSS ciblée, commune à tous les logiciels ; aucun changement fonctionnel ni financier.
- Cache des feuilles actualisé pour les liens existants.

## Classement des modules · 04.11.2026

- Classement commun interne / projection client : standard Prime dans l'ordre
  Licences&Presta, compteurs 501/502/533, options retenues ; options disponibles
  réparties entre sélection commerciale et autres options, puis chapitres Gemeinde.
- Sélection commerciale validée par Alex, incluant les ajouts 207, 138 et 136.
  Les modules déjà retenus restent affichés quelle que soit leur catégorie.
- Abacus : responsables de visa rattachés aux créanciers ; familles transversales
  regroupées sous Fonctions complémentaires, CRM/Tool-Kit sous Programmes obligatoires.
- La vue client ne publie que les noms et rubriques des modules retenus. Les
  nouveaux classements ne modifient ni calcul, ni prix, ni jours, ni sélection.
- Rubriques repliées par défaut et commande Tout déplier / Tout replier conservée.
- Validation : 192 tests et build réussis, puis 13 tests ciblés après le dernier
  ajustement de libellé. Aperçu client sur six largeurs sans débordement ; aperçu
  du vrai rendu productSection avec les libellés Ballaigues : recherche Archivage,
  visibilité des 20 modules retenus et présence des trois ajouts vérifiées.
- Publication serveur préparée à partir de la version live 20 vérifiée identique
  aux sources main ; authentification inchangée. Actualisation des cinq scopes
  des liens actifs préparée avec garde sur l'ancien scope et invariance de tout
  le reste du payload. Aucun lien client ouvert pour la recette.
- Roadmap et repères Bêta Radar!/Histoires : propositions uniquement à ce stade.

## Roadmap et statuts bêta · 04.11.2026

- Validation utilisateur de la roadmap proposée : Chiffrage disponible et en
  évolution, prochaines étapes catalogue/règles/Excel, comparaison PV et marges,
  calibration des jours, configuration client à préciser ; UX transversale.
- Radar! et Histoires partagent le badge Bêta dans les onglets et une courte
  mention dans leur page, en français et en allemand, PC et natel.
- Rubrique innosolv renommée Modules de base innosolv, selon la nuance donnée.
- Références de cache des traductions et de leurs consommateurs actualisées.
- Validation : 192 tests et build, navigation et traductions FR/DE, six largeurs
  sans débordement et statut visible dans les deux apparences.

## 2026-11-04 · Référentiel global des règles

- Dictionnaire indépendant des communes : 53 articles, 11 chapitres, origine et
  validation métier séparées ; intentions futures explicitement identifiées.
- Recherche accent-insensible, filtres chapitre/état, détails et tout déplier/replier.
- Paramètres actifs et grilles par article lus via le catalogue authentifié ;
  aucune copie de tarif privé dans le dépôt et aucune écriture en base.
- Accès depuis le header du chiffrage. Retour au contexte et brouillon conservés ;
  catalogue actif du référentiel distinct du catalogue d'une offre historique.
- Documentation : `docs/chiffrage-rules-reference.md`. Contrôle ciblé registre,
  exemples du moteur, échappement des données et absence de mutation.
- Vérification : 198 tests passent et build réussi ; 11 contrôles ciblés repassés
  après finition. Six largeurs 360–2560 px sans débordement du registre,
  recherche, ouverture/fermeture, réinitialisation, grilles et paramètres vérifiés.
  Commandes FR/DE et apparences Prime Dark/Helvetia contrôlées sur recette
  synthétique ; rédaction métier française explicitement indiquée en allemand.

## 2026-11-04 · Défilement horizontal du référentiel sur Natel

- Le conteneur des paramètres limite désormais sa largeur et porte le
  défilement horizontal natif ; tableau à largeur minimale lisible, cellules
  autorisées à revenir à la ligne. Région accessible au clavier et au toucher.
- Recette réelle à 360 px : document 345 px sans débordement global,
  tableau 600 px dans un conteneur 225 px ; scrollLeft passe de 0 à 40
  avec une action clavier. 11 contrôles ciblés passent.

## 2026-11-04 · Tableaux métier compacts dans tout le référentiel

- Remplacement du déroulé de chemins techniques par des tables adaptées : LCM
  tranche/Gold/Platinum, Oracle Full/Light × acquisition/annuel, SQL paramètres
  courts et repères habitants/utilisateurs, PA/PV par classe, options/prestations
  en colonnes et grilles par palier. Tous les autres groupes utilisent des
  libellés locaux, sans répéter le chemin parent à chaque ligne.
- Conditions supplémentaires, explications et sources conservées dans des
  replis distincts ; les noms des modules sont lus dans le catalogue chargé.
  Les articles n'affichent que leurs paramètres pertinents. Aucun tarif,
  calcul, droit, enregistrement ou lien client modifié.
- 14 contrôles ciblés passent. LCM/SQL vérifiés à 360 px et LCM sur les six
  largeurs 360–2560 px, sans débordement global. Recette synthétique uniquement.

## 2026-11-04 · Vitrine consultative d'options
- Pour aller plus loin, replié, distinct des licences et fonctions incluses.
  Trois vignettes, trois possibilités supplémentaires au maximum derrière
  un deuxième repli. Aucune liste automatique côté client.
- Offre → Options à présenter au client : sélection, rédaction, jours,
  ordre et retrait. Compatibilité et présence dans le périmètre vérifiées.
- Suppléments via le moteur sur une copie ; aucun effet sur les totaux.
  Métadonnées conservées dans le JSON d'entrée ; publication de textes/PV
  seulement. Aucun changement de schéma, tarifs ou offre existante.
- 208 tests et build passent avant perte de l'environnement de travail ;
  30 contrôles ciblés après finition, six largeurs sans débordement.
  Replis inclus/options indépendants et détails vérifiés en recette synthétique.
- Publication poursuivie depuis le dépôt après indisponibilité de l'environnement.
  CI requise sur les sources finales avant intégration. Règle S08 documentée.


## 2026-11-06 — Finition de la présentation client

- CSS partagé : échelle 4/8/12/16/24/32/48 et relations sémantiques ;
  cartes 16 px, rubriques 32 px, padding 16/24 px. Cumul avant les options
  supprimé, variantes responsive regroupées, focus et triangles unifiés.
- Hiérarchie des montants : investissement/annuel alignés ; cinq ans secondaire.
  Colonnes des prestations stables, logos proportionnés, footer PDF compact.
- Recette : 48 cas Chrome (six largeurs, FR/DE, ouvert/replié, public et fixture
  des composants internes). Aucun débordement ; écart financier 0 px ;
  cible minimale 44 px. 219 tests et build réussis, commande PDF vérifiée
  sur réponse locale. Aucun appel aux publications ni écriture métier.
- Détails et limites : docs/offer-presentation-qa.md. Pas de validation Safari
  ni d'iPhone physique ; parcours interne authentifié non rejoué.
- Sources préparées pour revue ; pas de merge automatique de main.

## 2026-11-06 — Espace de travail interne du chiffrage

- Bandeau communal reconstruit pour le vendeur, renommage explicite, navigation
  générale compacte limitée à l'éditeur. Résumé mobile/latéral et onglets sticky ;
  une seule barre Enregistrer/état/Actions en bas, menus clavier et focus direct.
- Options en fiches repliées, champs rédactionnels en une colonne sur Natel,
  jours/annuel alignés par subgrid. Prestations et ajustements compactés ;
  synthèse financière avant les justificatifs dépliables.
- Propriétaires CSS séparés, anciennes surcharges des prestations retirées du
  responsive général. Aucun moteur, tarif, schéma, publication ou offre modifié.
- Premier champ à 570 px au lieu de 1409 px sur 430 px ; 589 au lieu de 1476
  sur 360 px. 168 cas navigateur finaux sur six formats, FR/DE, deux skins.
  223 tests et build réussis. Détails : docs/chiffrage-workspace-qa.md.
- Données de recette synthétiques, vrai runtime ; pas de Safari/iPhone physique
  ni d'actions serveur en production. PR préparée pour revue, sans merge auto.

## 2026-11-06 — Ouverture du dossier au sommet

- Nouveau chiffrage et ouverture d'un dossier existant demandent explicitement
  un départ en haut. Les rafraîchissements pendant le travail conservent leur
  position ; changer de rubrique garde son accès direct au panneau.
- Politique de défilement dans workspace-ui.js, test des trois états (ouvrir,
  conserver, position nulle). 224 tests et build réussis. Ouverture depuis la
  liste vérifiée en recette Natel, position 0 ; saisie ensuite à 626 px.
- Aucun style ou calcul modifié ; audit des triangles/couleurs communiqué
  séparément, sans élargir ce correctif. Cache du runtime renouvelé.

## 2026-11-07 — Indicateurs et textes lisibles

- Dépliés de l'éditeur : triangle plein 8 × 10 px, même géométrie que l'offre
  publique, indépendant de la police et du marqueur Safari. Orientation seule
  différente selon l'état. Orange clair en Dark, orange foncé en Helvetia.
- Séparation des tokens d'accent graphique, texte d'action et texte sélectionné.
  Les onglets actifs sont clairs en Dark ; les liens du chiffrage deviennent
  bleu clair. Les couleurs graphiques, fonds et dégradés restent inchangés.
- 227 tests, build et diff propres ; 3 tests de contraste sur les palettes et
  fonds sélectionnés composités. 96 cas Chrome sur six formats, FR/DE et deux
  skins sans débordement ; marqueurs fermé/ouvert mesurés. Pas d'iPhone physique.
- Dark Jura reste une proposition de troisième thème, sans changement de
  préférence, mode automatique, thème par défaut ou présentation publique.

## 2026-11-19 — Offre Boécourt : corrections 1 à 5

- Reprise après interruption : aucun commit du 19 novembre pour ce lot au
  démarrage. Offre concernée : Boécourt JU, OFS 6702, v1.0 révision 4.
- Détails financiers et listes de modules partagent le même rôle de lecture :
  16 px sur PC, 14 px en affichage compact, aperçu interne et page publique.
- Signature native dépliable : colonnes centrées verticalement dès 601 px avec
  `::details-content`; empilement sur Natel. Fallback lisible pour les anciens
  moteurs qui ne prennent pas en charge ce pseudo-élément.
- Unité du montant net alignée sur la baseline de sa ligne ; remise du détail
  d'investissement en rouge doux contrasté, sans changement des montants.
- Blason de Boécourt embarqué localement : Wikidata Q69942, P771=6702,
  P94=CHE Boécourt COA.svg, Commons, domaine public. Même registre dans les
  deux points d'entrée ; caches des dépendances et entrées renouvelés.
- 279 tests passent, build Vite réussi. Chrome : six largeurs 360/430/768/
  1366/1920/2560, FR et DE, groupes et signature ouverts/repliés. Aucun
  débordement ; centrage mesuré à 0 px dès 768 px. Pas de validation sur
  iPhone physique ou ancien Safari. Recette depuis la projection client figée,
  sans écriture métier ni incrément du compteur de consultations.
- Points 6 et 7 : analyse de la page client et du PDF après livraison de ce lot.

## 2026-11-19 — Rythme des cadres et libellés financiers

- Cadres sans total : marge finale de carte distincte de l'espacement des
  lignes, 24 px sur PC, 16 px en affichage compact. Total existant conservé.
- Lignes financières PC : pas vertical réduit de 48 à 40 px, sans réduire
  le texte. Les variantes Natel conservent leurs montants légendés lisibles.
- Titres des trois indicateurs, détail annuel et libellés de répartition
  utilisent le même rôle de lecture que les modules : 16 px PC, 14 px compact.
- Budget annuel total : libellé gris identique à Logiciels/LCM/Hébergement ;
  montant blanc. Carte Hébergement non inclus dans le style des cartes LCM,
  uniquement lorsque l'exclusion est explicite, aperçu et publication client.
  L'ancien paragraphe Hébergement : Non de l'aperçu est supprimé.
- 16 tests ciblés réussis ; nouveau contrat couvrant absence d'hébergement,
  autre prestataire, AZ et état inconnu. Recette Chrome : six largeurs FR/DE,
  groupes dépliés/repliés, aucun débordement ; égalité des tailles et gris
  vérifiée. Tests et build complets confiés à la CI avant intégration.
- Les analyses initiales 6 et 7 restent en attente de retour utilisateur.

## 2026-11-19 — Dossier, interlocuteurs, PDF et réserve de blasons

- Premier onglet : notes internes multilignes explicites, contact client et
  répertoire partagé Prime. Affectation par glisser-déposer ou clic, ajout de
  personnes, édition partagée et protection contre les écrasements concurrents.
  Les profils initiaux sans coordonnées restent à compléter dans l'application.
- Projection publique limitée aux coordonnées choisies ; aucune note privée
  dans la vue client ou les PDF. Contacts placés après Votre investissement.
  Une fiche Prime modifiée est résolue à nouveau lors des lectures publiques.
- Brut bleu avec libellé brut, remise rouge avec libellé remise, net blanc ;
  annotations sur la même baseline et à la taille des unités CHF HT.
- Deux téléchargements locaux : consultation foncée et impression claire,
  même HTML que l'offre, groupes dépliés, cadres conservés ensemble quand ils
  tiennent dans une page, texte sélectionnable et liens mail/téléphone actifs.
- Blasons : registre local prioritaire ; recherche distante par OFS vérifié,
  image persistée dans une réserve commune. Delémont testé réellement : premier
  appel miss, suivant hit. Gollion désormais embarqué comme les huit autres.
- Backend déployé : chiffrage v40, communal-coat v4 ; migrations contacts/cache,
  création de contacts et lecture OFS étroite appliquées. Aucun snapshot ou lien
  de chiffrage existant modifié lors de la recette.
- Recette Chrome : six largeurs 360/430/768/1366/1920/2560 sans débordement,
  offre FR/DE et formulaire privé. Choix par clic et glisser-déposer, ajout,
  édition, sauvegarde et changement d'onglet vérifiés sur dossier synthétique.
  Deux PDF A4 de quatre pages relus visuellement ; notes sentinelles absentes,
  montants cohérents, quatre liens mail/téléphone actifs. Pas d'iPhone physique.
- Contrôles complets : 291 tests réussis et build Vite réussi avant intégration ;
  dépendances et entrées invalidées avec 20261119-dossier-r6. Compteur main :
  fallback attendu 711, résolution dynamique conservée.

## 2026-11-19 — Finitions du dossier et du Kanban

- Survol du Kanban porté par la tuile complète, pied de carte compris ;
  rotation et transparence du déplacement conservées.
- Avatars Prime : initiale du prénom puis deux premières lettres du nom,
  sans accents et en capitales. Codes fournis AKO/OFI/NHI utilisés pour les
  trois fiches historiques qui ne contiennent encore qu'un prénom.
- Notes privées conservées dans Projet, dans un dérouleur fermé au départ.
  Ouverture et texte préservés lors du changement d'interlocuteur et des
  rafraîchissements ; les contacts restent directement accessibles.
- Montant TCO du résumé interne à 32 px, comme l'investissement. Rappel dans
  Partage : enregistrer, publier la nouvelle version et utiliser son nouveau
  lien pour un ajout/changement d'interlocuteurs. Les anciennes publications
  restent figées ; les coordonnées du profil Prime référencé restent courantes.
- 16 tests ciblés réussis. Recette Chrome six largeurs sans débordement ;
  repliage/sauvegarde des notes, initiales, égalité investissement/TCO et fond
  de la tuile entière vérifiés. Contrat et build complets exécutés en CI.
  Aucun dossier, profil ou lien client réel modifié pendant cette recette.
- Dépendances et entrées invalidées avec 20261119-refinements-r1 ; compteur
  dynamique conservé, fallback de la prochaine livraison : 712.

## 2026-11-19 — Marges PDF et options compactes

- PDF A4 : réserve de 12 mm en haut et en bas de chaque page, coordonnées du
  texte sélectionnable et des liens décalées avec le contenu. Confidentialité
  et pagination dans la marge basse, sans page finale dédiée au pied de page.
- Fond foncé peint une seule fois sur toute la feuille avec le dégradé Prime,
  sans bandes aux limites des sections ou dans les espaces de pagination.
  Version claire blanche ; logo Prime positif visible aussi dans les logiciels.
- Titres, unités des options et première proposition restent ensemble ; cadres
  et propositions restent entiers lorsqu'ils tiennent sur une page.
- Options : titre et bénéfice réunis en Titre (bénéfice), parenthèses ajoutées
  par le renderer. Le dérouleur individuel dépend uniquement du détail rempli,
  jamais du bénéfice. Le détail ne répète plus le bénéfice.
- Deux champs de saisie sur une ligne chacun, aperçu explicite Résultat côté
  client actualisé à chaque frappe, dans Offre et le dialogue de proposition.
- 293 tests réussis, dont contrats de marge A4 et options FR/DE avec/sans détail.
  Contrôle Chrome de l'aperçu en direct et de la bascule DIV/DETAILS sans changer
  les prix. Les deux PDF de l'offre Boécourt révision 9 ont été téléchargés et
  relus : quatre pages, fond continu, options compactes, quatre liens actifs,
  aucune note privée. Options ouvertes vérifiées sur six largeurs FR/DE sans
  débordement. Données de recette isolées ; aucun dossier réel réécrit.
- Entrées et dépendances invalidées avec 20261119-pdf-options-r4. Compteur
  dynamique conservé ; fallback attendu : 713. Build complet avant intégration.

## 2026-11-19 — Logiciels en deux colonnes

- Deux colonnes éditoriales partagées par l'aperçu, la page client et les PDF :
  innosolvcity, Prime et hébergement à gauche ; ProConcept/Abacus puis autres
  logiciels/partenaires et LCM à droite. Ordre stable, indépendant de la largeur.
- Maximum deux colonnes sur PC, empilement sous 661 px. Une seule colonne de
  contenu utilise toute la largeur, sans colonne vide artificielle.
- 34 tests ciblés réussis, dont le regroupement explicite des logiciels/services.
  Six largeurs Chrome : deux colonnes PC, une colonne Natel, aucun débordement.
  Les deux PDF de recette Boécourt r9 ont été relus en quatre pages, avec les
  nouvelles marges et les options compactes. Prix et publications inchangés.
- Entrées/dépendances : 20261119-two-columns-r1. Compteur dynamique conservé,
  fallback attendu 714 ; contrôles complets et build en CI avant intégration.

## 2026-11-19 — Suivi du dossier, références PDF et fournisseurs

- Un seul accordéon Suivi du dossier fermé par défaut contient notes privées,
  date et interlocuteurs. Date suisse proposée à la création, éditable et fixée
  dans le snapshot à la sauvegarde. Les anciens liens gardent leur date de
  publication ; télécharger plus tard ne change pas la date du document.
- Contacts : Côté [commune] et Côté Prime Technologies SA dans le formulaire,
  l'aperçu, la page client et les deux PDF. Notes toujours exclues de la projection.
- Pied de chaque feuille PDF sur deux lignes remontées : commune/canton,
  date, version publique et révision ; confidentialité puis pagination à droite.
  Réserve haute 12 mm/basse 18 mm. Les contraintes des colonnes parallèles ne
  doivent plus produire une feuille contenant seulement un titre ou une bordure.
  Espacement papier des logiciels adapté sans réduire la taille des caractères.
- Tirets de liste initiaux innosolv supprimés à la lecture du catalogue et des
  fonctions incluses ; correction compatible avec les anciennes publications et
  les propositions. Les traits d'union internes, codes et tarifs sont préservés.
- Logiciels partenaires : un accordéon par fournisseur nommé, ses lignes restent
  ensemble ; fournisseurs distincts séparés. Marque existante comme repli pour
  les anciennes publications sans fournisseur. Champ fournisseur public explicite.
- Fonction Chiffrage v43 déployée : date, normalisation des libellés et projection
  fournisseur. Sans migration SQL, sans modifier les dossiers réels de recette.
- Cache 20261119-dossier-date-r2 ; compteur dynamique conservé, fallback 715.
- Validation : 301 tests et build réussis. Six largeurs réelles 360–2560 px,
  bloc complet replié puis ouvert, date préremplie et conservée après sauvegarde.
  Deux PDF de recette en quatre pages relus, références sur chaque feuille,
  liens actifs et aucune note privée. Notes et contacts de recette fictifs.

## 2026-11-19 — Déplacements offerts et champs compacts

- Toute ligne financière négative porte la même couleur de remise sur son libellé
  et ses montants, notamment Déplacements offerts, dans l'aperçu, le client et
  les deux PDF. Aucun calcul, tarif ou snapshot modifié.
- Date de l'offre : largeur maximale de 18 rem, identique à Habitants retenus ;
  la règle du formulaire ne peut plus l'étendre sur toute la ligne.
- Colonnes financières de 160 px, en-têtes sur une seule ligne. Même alignement
  pour toutes les lignes et les deux PDF ; la présentation Natel est conservée.
- 20 tests ciblés réussis. Recette sur six largeurs : date compacte, titres
  financiers non coupés sur PC, pas de débordement ; contrôle des deux PDF.
- Cache 20261119-price-polish-r3, compteur dynamique conservé, fallback 716.

## 2026-11-19 — Annuel à gauche, investissement à droite

- Les tableaux de prix client présentent l'annuel avant l'investissement, en
  gardant les valeurs nulles visibles dans les deux colonnes. Mise en œuvre :
  les montants uniques restent à droite ; Natel conserve aussi cet emplacement.
- Même renderer pour aperçu interne, lien client et PDF foncé/clair. Les idées
  supplémentaires restent dans leur tableau indépendant. Aucun montant recalculé,
  aucun dossier, catalogue ou lien métier réécrit pendant la vérification.
- Comparaison du classeur fourni avec la révision enregistrée réalisée en lecture
  seule et communiquée séparément ; données de cette comparaison hors dépôt.
- Tests d'ordre des en-têtes et valeurs, y compris zéro annuel explicite ;
  recette six largeurs et deux PDF. Cache 20261119-annual-left-r2 ; compteur
  dynamique conservé, fallback 718 après actualisation Radar indépendante.

- Correction du classement commercial : journées Prime/partenaires dans Mise en
  œuvre, abonnements dans Logiciels et maintenance, achats fixes explicites dans
  l'investissement logiciel, Oracle/SQL dans Technique. Décomposition issue des
  montants enregistrés, sans recalcul des tarifs ni modification des totaux.
- Les publications anciennes sont reclassées en lecture depuis leur révision
  d'origine uniquement, avec garde d'égalité des deux totaux. En cas de révision
  indisponible ou de désaccord, leur projection reste inchangée. Aucune migration
  ni réécriture des snapshots ou liens. Les nouvelles publications portent la
  version de classement et n'ont pas besoin de cette lecture complémentaire.
- Fonction Chiffrage v44 active, dépendances serveur sans paramètres de cache
  frontend. Contrôle d'un ancien lien : classement corrigé et totaux identiques.
  305 tests et build réussis ; six largeurs sans débordement, investissements
  alignés à droite y compris sur Natel ; deux exports en quatre pages relus.

## 2026-11-19 — Lisibilité des remises internes et référence Oracle Light

- L'onglet Offre utilise le même rouge clair de remise que la page client,
  depuis le jeton commun de présentation ; la version papier blanche garde
  son rouge adapté à l'impression, comme le thème clair interne.
- Correction autorisée du tarif d'acquisition Oracle Light dans les onze
  références privées de paramètres, actives ou encore liées à des dossiers.
  Seul ce champ a changé ; Full et les deux maintenances sont conservés.
  Le moteur et le tableau Règles lisent cette référence, sans valeur parallèle.
  Les snapshots enregistrés et les publications ne sont pas réécrits : une
  sauvegarde recalcule le dossier, une publication actualise son lien client.
- Rapprochement du nouveau classeur en lecture seule, communiqué hors dépôt.
  Les montants et données du client restent hors des sources publiques.
- Cache CSS 20261119-oracle-color-r2 ; compteur dynamique, fallback 719.
- Vérification : check (305 tests), build, six largeurs de 360 à 2560 px ;
  contrôle direct du moteur et du tableau Règles avec la référence corrigée.

### 19 novembre 2026 · Dernier ajustement du partage client

- Le lien et ses actions Copier/Ouvrir remontent avant la gestion du lien.
  Actif/Supprimer rejoignent la dernière ligne, avec les statistiques.
- Réorganisation du rendu commun aux dossiers et à leur historique ; aucun
  changement des publications, des prix ni des actions de gestion.
- Cache du module 20261119-share-layout-r1 ; compteur dynamique, fallback 720.
- Contrôles ciblés du partage et des liens, syntaxe, recette desktop/Natel.

### 19 novembre 2026 · Décomptes accessible parmi les options à proposer

- Le module Innosolv 501 rejoint 502 et 533 dans la sélection courte
  « Options à proposer », rubrique « Fournisseur intégré », même sans énergie.
- Présentation seulement : aucune sélection automatique, quantité, prestation
  ou tarification modifiée ; les offres enregistrées restent intactes.
- Contrôles ciblés classification et configuration énergie ; cache du module
  20261119-decomptes-options-r1, compteur dynamique et fallback 721.

### 19 novembre 2026 · Parcours du chiffrage et partage compact

- Roadmap 3.0 : un dérouleur natif fermé par défaut retrace sept évolutions
  livrées, des grilles fournisseurs aux offres et PDF. Texte FR/DE anonyme,
  sans notes privées, chiffres client ni attribution personnelle. Les prochains
  travaux ne présentent plus les options client comme non livrées.
- Liens client : version à gauche et Copier/Ouvrir/Actif/Supprimer à droite
  sur une seule ligne sur ordinateur ; URL puis statistiques en dessous.
  Repli naturel des commandes sur Natel, sans changement de leurs actions.
- Cache des traductions, de leurs consommateurs et des deux vues actualisé
  avec 20261119-roadmap-share-r1 ; compteur dynamique et fallback 722.
- Vérification : 305 tests et build réussis ; dérouleur ouvert/replié, sept
  étapes anonymes et traduction DE contrôlés. Partage/copier vérifié avec
  données fictives. Six largeurs sans débordement ; quatre commandes sur une
  ligne dès 430 px, repli sur le Natel le plus étroit.

## 2026-12-02 — Platinum retenu, argumentaire conservé

- Le bloc LCM reste dépliable avec Gold comme avec Platinum. Platinum explique
  les mises à jour annualisées, le support et la hotline inclus dans son forfait.
- Gold est présenté comme alternative de périmètre : mises à jour annualisées,
  support/hotline facturés séparément. Prix retenu, prix alternatif et écart
  signé proviennent exclusivement des prix disponibles ; aucune économie
  affichée comme telle si les montants ne la confirment pas.
- Le comparatif vers Platinum reste disponible pour Gold. Une seule formule
  est retenue ; la présentation ne modifie ni le choix ni les totaux du dossier.
- Rendu FR/DE commun à l'aperçu interne, au lien client et aux deux PDF. Cache
  du renderer et de ses entrées actualisé : 20261202-lcm-platinum-r1.
  Compteur dynamique préservé, fallback attendu 730 après actualisations Radar.
- Validation : 16 tests ciblés de présentation/PDF réussis, dont le comparatif
  Platinum → Gold avec écart négatif, prix manquants, zéro, égalité, dérogations
  et traduction DE. Ouverture/repliage et six largeurs vérifiés en navigateur,
  sans débordement ; texte DE et version papier claire contrôlés.


## 2026-12-15 — Référence Abacus au choix de l’ERP

- Le choix d’Abacus applique un périmètre privé versionné : modules et jours
  propres à l’ERP. Les habitants, collaborateurs, volumes, prestations
  transversales et autres solutions restent ceux du dossier cible.
- À la première activation d’une nouvelle référence, les anciens modules
  Abacus mémorisés ne remplacent plus le nouveau panier. Un retrait puis ajout
  ultérieur de cette même référence conserve les ajustements manuels.
- La version Abacus et ses classes de facturation sont épinglées séparément
  des conditions commerciales et de la version innosolv. Les dossiers déjà
  équipés ne changent pas à l’ouverture ; leurs historiques restent inchangés.
- Les données de référence et les tarifs restent dans le catalogue privé,
  sans copie des données client dans le dépôt. Activation privée après
  publication du chargeur compatible. Aucun dossier client réécrit.
- Validation : 332 tests, build, six largeurs de 360 à 2560 px sans débordement,
  retrait/ajout de l’ERP sur desktop et Natel avec un catalogue synthétique.
  Recalcul indépendant des deux snapshots réels et adaptation de la référence
  aux dimensions du dossier cible vérifiés hors dépôt, sans écriture client.
- Cache 20261215-abacus-reference-r1 ; compteur dynamique, fallback 742.


### Reprises historiques gagnées · 16 décembre 2026

- Origine `historical`, résultat commercial gagné et archivage : lecture isolée des catalogues et du moteur de calcul.
- Sources privées PDF/Excel référencées dans les snapshots, montants PDF conservés même incohérents ; coûts, formules et marges historiques restent propres à chaque source. Aucun chiffre client dans le dépôt public.
- Vue dédiée : totaux officiels, rapprochement, volumes/jours Excel, PA/PV, sources. Comparateur existant sur sélection explicite, valeurs inconnues laissées inconnues et périmètre visible. Un paiement de première année n’est pas assimilé à un investissement unique.
- Double protection : contrôles serveur et triggers Postgres (métadonnées financières, révisions, suppression, restauration). Seuls titre et date technique de renommage peuvent changer. Le garde des dossiers finalisés autorise aussi le titre, conformément au contrat du renommage indépendant.
- Recette : suite Node, build Vite, reprise synthétique aux six largeurs, comparaison préremplie et renommage. Test transactionnel Postgres : neuf mutations refusées, titre accepté, transaction annulée sans donnée de test persistante.
- Livraison additive : aucune modification CSS, aucun recalcul des dossiers natifs ; chantier UX indépendant préservé. Pied de page dynamique maintenu, fallback de livraison #745.

- Import exécuté et relu : huit dossiers gagnés historiques, une révision chacun ; empreinte des sept dossiers natifs et de leurs 69 révisions inchangée. Contrôles Supabase avant/après : mêmes classes de constats, aucun nouveau constat de sécurité/performance/santé.
- Entrée JavaScript renouvelée pour charger la nouvelle lecture historique après rafraîchissement ; identité communale historique utilise le même chargement de carte/blason que les dossiers natifs. Fallback de livraison #746.


### Rapprochement de la facturation 2026 · 16 décembre 2026

- Preuves ultérieures privées, ajoutées sans modifier les offres historiques : 213 positions réparties sur six communes, absence explicitée sur deux autres, confirmation de sélection LCM conservée séparément sans inventer de facture.
- Lecture détaillée des codes, contrats, libellés, deux colonnes de prix et coordonnées de source. Références répétées conservées ; aucun rapprochement communal par sous-chaîne, aucune assimilation de l’absence à zéro.
- « Prix période initiale » conservé tel que fourni pour 2026 ; prorata non vérifié. Aucun recalcul d’un tarif annualisé à partir du début de contrat. Le comparateur conserve le budget PDF et ajoute un indicateur source 2026 distinct.
- Table append-only protégée et privée, lue uniquement après authentification éditeur et seulement pour une reprise historique. Aucun endpoint d’édition de preuve et aucun tarif client dans le dépôt.
- Validation : 342 tests et build ; six largeurs (360/430/768/1366/1920/2560), détail des positions et comparateur. Test transactionnel des protections de preuve et du schéma, annulé sans données persistantes.
- Empreintes des 15 dossiers et de leurs 77 révisions identiques avant/après ajout des preuves : montants PDF, coûts et marges historiques inchangés. CSS du chantier UX préservé. Fallback d’évolution #747, compteur dynamique maintenu.

### UX 1.0 — lot de présentation et navigation (branche dédiée)

- Base b07acbc : rapprochement de facturation 2026 inclus, sans modification des preuves historiques.
- Socle opt-in `pc-ui-*` dans components.css ; alias du bouton existant, anciens cadres de toolbar retirés.
- Navigation horizontale, Compte et Dossier séparés, fil d’Ariane contextuel et retour colonne ; chevrons et onglets harmonisés.
- 346 tests réussis ; build Vite réussi. Aucun changement de moteur, serveur, données, migrations, PDF ou publication client.
- Documentation : docs/prime-ui-design-system.md. Recette visuelle six largeurs et publication branche de test encore ouvertes ; aucun merge ni déploiement production.

### UX 1.0 — retours Helvetia, 16 décembre 2026

- Mode Automatique : Helvetia Hell / Dark Jura selon l’OS ; Prime Dark sur choix explicite, préférences existantes préservées.
- Titres lisibles sur surfaces sombres, espacement du détail interne et des familles du catalogue, retour au dossier uniquement en contexte.
- Texte explicatif du référentiel traité comme texte courant. Aucun changement de moteur, catalogue tarifaire, API ou données.
- Cache synchronisé pour l’unique module de préférences et ses consommateurs, fallback de livraison #750.
- Comparateur : victoires en vert sémantique de succès, sélection distincte des couleurs de séries ; en-têtes, libellés financiers, valeurs, unités, charge et contexte alignés entre cartes avec les lignes partagées. Notes historiques après les indicateurs ; aucune modification des valeurs comparées.

### Liens client — vigilance de publication, 18 décembre 2026

- Bannière intégrée dans tous les onglets natifs : comparaison du contenu public actuel avec la dernière publication active, écarts d’investissement et d’annuel, catégories modifiées et publication directe sans confirmation ajoutée. Les compteurs de sauvegarde et de révision ne servent pas à déduire une différence commerciale.
- Liens : activation séparée de la conformité du contenu, copie explicite d’un lien ancien et vérification à la copie. Les notes privées, rappels lus, dates techniques et coordonnées Prime synchronisées ne créent pas de fausse obsolescence.
- Client : avertissement uniquement en présence d’une publication active plus récente du même dossier, navigation explicite, aucun brouillon divulgué. Anciennes offres, montants et PDF conservés ; erreur de vérification signalée sans fermer l’offre. Actualisation au retour de fenêtre et chaque minute, sans compter une nouvelle ouverture.
- Publication liée à la révision consultée : conflit détecté côté serveur avant création ; sauvegarde préalable si l’aperçu diffère du contenu réellement enregistré, y compris une date complétée à l’ouverture. Aucun changement de schéma, migration, catalogue, tarification ou dossiers réels.
- Validation : 380 tests, dont comparaison de contenu, écart 15’000 CHF, confidentialité publique, liens révoqués/expirés, compteur de lecture et conflits. Build Vite validé ; recette six largeurs réelles et parcours desktop/Natel. Fallback d’évolution #755, compteur dynamique conservé.

### Carte — netteté, frontières et accès communal, 18 décembre 2026

- Fond image unique remplacé par les tuiles officielles swisstopo adaptées au zoom ; polices locales, suppression de la dépendance demotiles, attribution visible. En-tête compact, légende lisible et statistiques conservées sous la carte.
- Reprise du GeoPackage officiel 2026 pour les communes et les cantons, en évitant les réponses 2027 de l’API courante. Topologie commune avant simplification, trous/multipolygones conservés, maillages dédupliqués par niveau et marqueurs intérieurs. 621 OFS et 26 cantons ; aucun fichier métier ni schéma modifié.
- Liens « Voir sur la carte » dans les résultats, le portrait et la recherche Natel : OFS, nom, cadrage et sélection automatiques, filtres de liste conservés. Anciens liens `mq` compatibles. Repli SVG 2D fonctionnel sans WebGL2, libellés espacés, statut de sélection et commandes tactiles/clavier.
- Validation : 390 tests, build, géométrie livrée contrôlée (points intérieurs, anneaux fermés et segments non dupliqués) ; six largeurs réelles, FR/DE, sombre/clair, Neyruz et Boécourt. GPU : couches et sélection testées automatiquement ; navigateur de recette sans WebGL2, rendu visuel vérifié en 2D. Détails et reproduction : docs/map-precision.md.
- Fallback d’évolution #756 ; compteur dynamique conservé. Aucun changement au chiffrage, aux publications client, aux marges ou aux reprises historiques.
