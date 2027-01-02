# Préparer les soutenances

> **Guide de préparation, pas un texte à dire** : l'agent rassemble les faits, le candidat rédige ses diapositives et son discours ([règles](README.md#règles-de-rédaction)). L'état de chaque compétence reste dans [`competences.md`](competences.md), la matière détaillée dans [`bc01-cadrer.md`](bc01-cadrer.md) et [`bc03-piloter.md`](bc03-piloter.md). Ici : l'ordre, le temps, ce qui se montre, les questions probables et ce qui manque. État au 2027-01-02.

## Les deux oraux

| | BC01 · Cadrer | BC03 · Coordonner et piloter |
| --- | --- | --- |
| Fenêtre | 12 au 16/07/2027 | 06 au 27/09/2027 |
| Durée retenue | 30 min de présentation, 10 min d'échanges | 30 min, démonstration comprise, 10 min d'échanges |
| Auditoire à viser | Le commanditaire, qui décide de lancer ou non | Le commanditaire, qui valide la livraison |
| Compétences | 11, dont 5 éliminatoires | 7, dont 3 éliminatoires |
| État | 5 partielles, 6 absentes | 4 partielles, 3 absentes |
| Seuil | 6 acquises, et les 5 éliminatoires | 4 acquises, et les 3 éliminatoires |

- Les documents de l'école annoncent 45 min mais détaillent 30 + 10 : question ouverte dans le [README](README.md#à-faire-préciser-par-lécole).
- Les deux autres blocs (BC02, BC04) sont des dossiers écrits : pas d'oral prévu.
- Une compétence éliminatoire manquée fait perdre le bloc, même avec toutes les autres : elle reçoit du temps et une preuve visible à l'écran.

## Calendrier de préparation

Repris de [V1-29](../../roadmap/v1-29-dossier-du-titre/README.md#calendrier). Les trois premières lignes ne se rattrapent pas plus tard.

| Avant le | À faire | Sert à | Qui |
| --- | --- | --- | --- |
| 2027-01-15 | Poser les questions à l'école | Durées, dates de dépôt | Candidat |
| 2027-01-31 | Ouvrir la veille et le suivi du temps, premier relevé | C1.3.1, C1.4.1, C3.2.1 | Candidat, agent |
| chaque mois | Une version et son compte rendu au commanditaire `[FICTIF]` | C3.4.1 | Candidat, agent |
| 2027-02-28 | Valider le commanditaire `[FICTIF]` et la carte des acteurs, mener deux entretiens réels | C1.1.1, C1.1.2 | Candidat |
| 2027-03-31 | Première séance de bêta-test | C3.4.1 | Candidat |
| 2027-04-30 | SWOT, faisabilité, risques, comparaison d'architectures | C1.2.1 à C1.3.2, C1.5 | Agent, validé par le candidat |
| 2027-05-31 | Charge, budget, planning, RACI, équipe `[FICTIF]` | C1.4.1, C1.4.2, C3.1, C3.3.1, C3.3.2 | Agent, validé par le candidat |
| 2027-06-15 | Gel des fonctionnalités, script de démonstration | C3.4.2 | Agent |
| 2027-07-09 | Support BC01 répété deux fois | BC01 | Candidat |
| 2027-09-03 | Support BC03 et démonstration répétés deux fois | BC03 | Candidat |

## BC01 · Déroulé proposé (30 min)

L'ordre suit une décision de client : qui demande, quel problème, est-ce faisable, comment, à quel prix, que décider.

| Min | Compétence | Élim. | À montrer | Déjà disponible | Reste à produire |
| --- | --- | --- | --- | --- | --- |
| 3 | C1.1.1 Acteurs | **ÉLIM.** | Carte des parties prenantes, deux profils d'utilisateurs | Cible décrite dans [V3-02](../../roadmap/v3-02-lancement-et-acquisition/README.md), deux rôles dans l'application | Commanditaire `[FICTIF]`, carte, profils |
| 3 | C1.1.2 Demande | | Problématique en une phrase, objectifs et enjeux par acteur | [Vision](../../README.md#vision) et [hors périmètre](../../README.md#hors-périmètre) | Entretiens, état des outils existants |
| 2 | C1.2.1 Opportunités et menaces | | Matrice SWOT | [Anti-patterns](../../README.md#risques-et-décisions-à-éviter) | SWOT, impact environnemental |
| 4 | C1.2.2 Faisabilité | **ÉLIM.** | Tableau des contraintes, avis « on lance, à ces conditions » | Stack, [prérequis du cluster](../../deploy/README.md#prérequis), [audit du web](../../audit/web.md) | Démarche d'audit, contraintes chiffrées, avis |
| 2 | C1.2.3 Risques | | Cinq risques, criticité, un indicateur chacun | [`TECH-DEBT.md`](../../TECH-DEBT.md), mesures de panne (voir plus bas) | Référentiel des risques du projet |
| 2 | C1.3.1 Veille | | Sources, fréquence, trois entrées et la décision prise | Rien | Journal de veille, à ouvrir en janvier |
| 4 | C1.3.2 Architectures comparées | **ÉLIM.** | Tableau de trois solutions sur cinq critères | [ADR](../adr/README.md) 0001 à 0007 | Comparaison complète |
| 3 | C1.5 Schéma | | Un schéma légendé, puis le trajet d'une simulation | [Services réels](../../AGENTS.md#structure) | Schéma à jour, formalisme justifié, sobriété |
| 3 | C1.4.1 Charge | **ÉLIM.** | Fonctions hiérarchisées, jours-homme par lot | [MUST, SHOULD, COULD](../../README.md#fonctionnalités), points par tâche | Conversion des points en jours-homme |
| 2 | C1.4.2 Budget | | Coûts par poste, total | Rien | Budget, montants dans le dossier privé |
| 2 | C1.6 Préconisation | **ÉLIM.** | La solution retenue, la décision demandée au client | [Questions attendues](../../README.md#questions-auxquelles-le-projet-doit-répondre-clairement) | Argumentaire, objections |

C1.6 se juge aussi sur tout l'oral : vocabulaire accessible, objections traitées, support cohérent avec le discours.

## BC03 · Déroulé proposé (30 min)

| Min | Compétence | Élim. | À montrer | Déjà disponible | Reste à produire |
| --- | --- | --- | --- | --- | --- |
| 5 | C3.1 Planifier | **ÉLIM.** | Planning par phase, RACI, chemin critique | [Roadmap](../../roadmap/README.md) : lots, dépendances, points | Méthode justifiée, planning daté, RACI `[FICTIF]` |
| 5 | C3.2.1 Suivre | **ÉLIM.** | Tableau de bord : avancement, délais, coûts, risques, ressources | Statuts et points par feature, registre de dette | Relevés mensuels de janvier à août |
| 3 | C3.2.2 Arbitrer | | Un cas, ses options, le logigramme, le résultat | Images multi-architecture ([faits](bc03-piloter.md#c322--arbitrage)) | Logigramme, effet sur les délais et les coûts |
| 3 | C3.3.1 Piloter l'équipe | | Missions, style managérial, outils | Rien : projet mené seul | Équipe `[FICTIF]`, handicap, contexte multiculturel |
| 3 | C3.3.2 Compétences | | Grille actuelle et visée, plan de formation | Stack réelle, d'où viennent les compétences | Grille et plan `[FICTIF]`, aménagements |
| 3 | C3.4.1 Rendre compte | | Un compte rendu, les points de validation, la satisfaction | [`CHANGELOG.md`](../../CHANGELOG.md), bilans de features | Comptes rendus, questionnaire des bêta-testeurs |
| 7 | C3.4.2 Démontrer | **ÉLIM.** | L'application, en direct | Application, [parcours en 7 étapes](../../README.md#démonstration-principale-5-à-7-minutes) | Deux répétitions, vidéo sur la version figée |
| 1 | Clôture | | La validation demandée au commanditaire | — | — |

Annoncer dès le début que l'équipe est une mise en situation `[FICTIF]` : le reste (planning, suivi, arbitrage, démonstration) est réel, et la différence reste nette si le jury demande.

## Démonstration (7 min, BC03)

| Étape | Durée | Ce que le client comprend | Si ça casse |
| --- | --- | --- | --- |
| 1. Composer un portefeuille et lancer | 1 min | Il décrit sa stratégie sans rien installer | Backtest déjà calculé, ouvert dans un onglet |
| 2. Suivre le calcul, lire le résultat | 1 min | Il sait où en est sa demande, puis ce qu'il aurait gagné et perdu | Idem |
| 3. Comparer deux stratégies | 1 min | Un meilleur rendement a un coût en risque | Comparaison déjà ouverte |
| 4. Projeter | 1 min | Une fourchette de futurs possibles, pas une promesse | Projection déjà calculée |
| 5. Construire un produit à capital garanti | 1 min 30 | Ce qui protège son capital, et ce que le produit coûte | Produit enregistré, term sheet ouverte |
| 6. Suivre une demande dans la trace | 30 s | Un incident se retrouve en quelques clics | Capture de la trace |
| 7. Couper le moteur, le relancer | 1 min | Une panne ne perd ni ne double aucun résultat | Vidéo de secours |

- L'étape 7 est à faire **passer en premier en répétition** : c'est la plus risquée en direct.
- Script détaillé, préparation et plan de secours : [`docs/demo.md`](../demo.md).
- Pendant la présentation : réseau coupé possible, donc aucun cours lu en direct. Vérifier que le jeu de données suffit sans Yahoo Finance.

## Mesures à citer

| Mesure | Valeur | Date et source |
| --- | --- | --- |
| Reprise du moteur tué au milieu de 20 simulations | 3 résultats avant l'arrêt, 20 après ; 2 messages rejoués, aucun résultat ni notification en double | 2027-01-02, stack jetable, V1-26 T-01 |
| Message impossible à traiter | Mis de côté, file débloquée en 4,4 s | 2027-01-02, même test, V1-26 T-09 (`d0f0c63`) |
| Kafka coupé 15 s, sous 3 simulations par seconde | 151 acceptées, 151 résultats ; reprise en 15,8 s ; les demandes attendent jusqu'à 30 s | 2027-01-02, stack jetable ([détail](../resilience.md)) |
| PostgreSQL coupé 15 s, même charge | 106 acceptées, 106 résultats ; 45 refusées tout de suite ; services prêts en 5,2 s | 2027-01-02, même test |
| Réponse et résultat d'une simulation | 10 ms et 275 ms au 95e centile | 2027-01-02, `bun run load`, cours fictifs |
| Sauvegarde et restauration sur le cluster | Deux bases, contenu identique table par table | 2027-01-02, cluster local ([procédure](../../deploy/README.md#sauvegarder-et-restaurer)) |
| Accès à Kafka sans identifiant ou sans droit | Refusé par le broker | 2027-01-02, cluster local ([relevé](../../deploy/README.md#accès-à-kafka)) |
| Alerte après l'arrêt d'un service | Message reçu 3 min 04 après l'arrêt, puis retour à la normale | 2027-01-02, cluster local ([relevé](../../deploy/README.md#alertes)) |
| Parcours de bout en bout | 38 sur 38 | 2027-01-02, `bun run e2e` |
| Trace d'une simulation | 18 étapes, cinq services, aucun maillon manquant | 2026-12-30, cluster local, V1-25 |
| Déploiement complet | 13 applications synchronisées et saines | 2026-12-30, cluster local (`cee1d11`) |
| Tests unitaires | 906 verts, 92,6 % des lignes chargées | 2026-12-22 ([détail](bc02-concevoir-developper.md#c222--tests-unitaires)) |
| Publication des images | 3 min 35 s | 2026-12-09, PR #35 |

Limites à dire si on les demande : tout a tourné sur un poste, jamais chez un hébergeur ; le retard de 15 min du test de reprise a été simulé en vieillissant la demande en base. À remesurer sur la version figée.

## Questions probables du jury

Des faits pour construire ta réponse. Prépare chacune à voix haute, en moins d'une minute, sans lire.

### Architecture et technique

- **Pourquoi Kafka plutôt qu'un appel direct ?**
  - Le calcul était dans l'API, il en est sorti le 2026-10-26 : un calcul lourd ne bloque plus l'API et un échec reste isolé ([ADR 0001](../adr/0001-calcul-de-simulation-dans-un-worker-kafka.md)).
  - Un moteur arrêté rattrape son retard à son retour : mesuré, voir plus haut.
  - Coût accepté : un composant de plus à exploiter, des messages reçus parfois deux fois.
- **Comment évitez-vous les doublons ?**
  - Kafka garantit « au moins une fois », jamais « exactement une fois » ([ADR 0006](../adr/0006-kafka-at-least-once-consommateurs-idempotents.md)).
  - Un résultat n'est accepté que si l'exécution est encore active ; une notification porte une clé unique.
- **Un résultat est-il reproductible ?**
  - Moteurs sans accès réseau, sans horloge ni hasard caché ([ADR 0005](../adr/0005-calculs-cote-engines-le-web-affiche.md)) ; graine fixe pour Monte Carlo.
  - Chaque résultat porte l'empreinte SHA-256 des cours utilisés (V1-07, D6).
- **Pourquoi autant de services pour une personne ?**
  - Chaque séparation a sa raison écrite : calcul isolé (ADR 0001), fournisseur de cours confiné ([ADR 0003](../adr/0003-un-seul-service-appelle-yahoo-finance.md)), notifications à part ([ADR 0004](../adr/0004-notification-service-a-sa-propre-base.md)).
  - Objectif pédagogique assumé dans la [vision](../../README.md#vision). Dis aussi ce que tu simplifierais pour un vrai client de petite taille.
- **Que se passe-t-il si Yahoo Finance s'arrête ?**
  - Un seul service en dépend ; un autre fournisseur se branche derrière lui (ADR 0003).
  - Les résultats déjà calculés restent lisibles ; les nouveaux calculs échouent avec leur cause.

### Métier

- **D'où vient la marge d'un produit à capital garanti ?**
  - Une obligation zéro-coupon rend le capital à l'échéance, le reste achète une option d'achat.
  - Marge = prix client − juste valeur ; coûts de financement et de couverture non inclus dans ce chiffre ([V1-21](../../roadmap/v1-21-produits-structures/README.md), D4, D12).
- **Volatilité implicite ou historique ?**
  - Historique : ce qui s'est passé. Implicite : ce que le prix des options suppose pour la suite.
  - Le moteur la recalcule par bisection ; sur SPY, 91 contrats sur 220 avaient une valeur fournie nulle ou aberrante ([V1-19](../../roadmap/v1-19-grecques-volatilite-implicite/README.md), D1).
- **Est-ce du conseil en investissement ?**
  - Non : simulation pédagogique, sans argent réel, courtage ni recommandation ([hors périmètre](../../README.md#hors-périmètre)).
  - Le cadre légal d'un lancement public est une feature à part, à faire valider par un juriste ([V3-01](../../roadmap/v3-01-cadre-legal-europeen/README.md)).

### Pilotage

- **Une décision que vous avez regrettée ou changée ?**
  - Pivot du 2026-10-29 : de la bourse simulée au laboratoire de portefeuille ([ADR 0002](../adr/0002-pivot-laboratoire-de-portefeuille.md)). Prépare ce qui a été perdu et gagné.
- **Comment avez-vous arbitré entre deux solutions ?**
  - Images qui ne démarraient pas sur un poste ARM : deux options construites, la plus rapide gardée (PR #35), l'autre fermée (PR #36).
- **Vos estimations étaient-elles justes ?**
  - Les points sont relatifs, pas des heures ; plusieurs ont été estimés après coup, et la [roadmap](../../roadmap/README.md#features) le signale.
  - Écarts écrits : V1-25 est passée de 29 à 37 puis 40 points, V1-26 de 37 à 43 puis 44.
- **Comment avez-vous géré la qualité seul ?**
  - Contrôles automatiques avant chaque fusion ([`ci.yml`](../../.github/workflows/ci.yml)), registre de dette, [fiches d'anomalie](anomalies.md).
- **Quelle part l'IA a-t-elle prise dans ce travail ?**
  - Question très probable. Ta réponse t'appartient : décide de ce que tu déclares après la réponse de l'école, puis sois capable d'expliquer chaque choix et chaque extrait montré.

## Pièges à corriger avant l'oral

- Le schéma du [README](../../README.md#architecture-cible) montre encore un moteur d'ordres et Redis, absents du projet réel.
- L'étape 5 de la démonstration y annonce un stress « sous-jacent −20 % » ; l'application applique un marché à −30 % (V1-22, D1).
- Le README cite Redis et ClickHouse dans ses objectifs : savoir dire pourquoi ils ne sont pas là.

## Répétitions

Une ligne par répétition, remplie par le candidat.

| Date | Oral | Durée mesurée | Devant qui | À corriger |
| --- | --- | --- | --- | --- |
| À COMPLÉTER : deux par oral, dont une devant quelqu'un | | | | |

Avant chaque répétition :

- [ ] Chaque compétence éliminatoire a sa diapositive et sa preuve à l'écran.
- [ ] Aucun terme technique sans une explication courte.
- [ ] Trois questions tirées au hasard ci-dessus, réponse en moins d'une minute.
- [ ] BC03 : démonstration jouée sur la version figée, vidéo de secours ouverte dans un onglet.
