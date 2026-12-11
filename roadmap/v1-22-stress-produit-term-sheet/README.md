# V1-22 · Stress de produit et term sheet

- **Statut** : Livrée
- **Roadmap** : Mois 10 — Pricing et produits structurés (stress de produit sur sous-jacent, volatilité et taux ; term sheet)
- **Période** : 2026-12-04
- **Branche / PR** : livrée directement sur `develop` (commits `0fb115e` à `5f5e43f`), sans PR
- **Points** : 33 (MUST 31, SHOULD 2) — prévus. Replanifiée le 2026-11-30 après la livraison de la V1-21 (19 points au plan initial, écrit avant les lots 5a à 5e)
- **Maquettes** : `40 · Term sheet` (node `467:13542`), à mettre à jour (T-01) : scénarios de D1, produit enregistré, points d'entrée
- **Écrans modifiés** (copies dessinées le 2026-12-04, à valider par l'utilisateur avant le code web) : `39 · Constructeur de produit v3 (parcours) · 6 Résultat` (node `710:19256`) : carte « Stress » sous « Risque du produit » et bouton « Term sheet » à côté de « Enregistrer en brouillon » — dessiné dans la copie `· à modifier (F22)` (node `745:28011`) ; `39.2 · Fiche produit · Émis` (node `714:19590`) : bouton « Term sheet » dans l'en-tête — dessiné dans la copie (node `745:28528`) ; `40 · Term sheet` (node `467:13542`) : retour vers la fiche produit, badge de statut, note sur la ligne « non disponible » — dessiné dans la copie (node `745:27641`). L'ancienne copie `39 · Constructeur de produit · à modifier (F22)` (node `497:17526`, constructeur à une page remplacé en V1-21) est supprimée
- **Dépend de** : V1-13 (vocabulaire du stress), V1-21 (produits enregistrés, risque par bump and reprice)

## Objectif

L'utilisateur voit comment un produit structuré réagit à des chocs de marché (baisse du sous-jacent, volatilité, taux, passage du temps) et lit sa fiche comme un vrai structureur : caractéristiques, stress, scénarios de performance à l'échéance, risques à connaître. Le stress révèle l'exposition cachée ; la term sheet apprend à lire un produit.

## Parcours métier (validé le 2026-12-04)

Ce que fait le structureur avant de remettre un produit à un client :
1. Il fixe les termes du produit (nominal, sous-jacents, niveaux, marge cible) : entrées saisies, déjà livrées en V1-21.
2. Il lit la juste valeur, le prix client et la marge : valeurs calculées par le moteur, jamais saisies.
3. Il **stresse** le produit : marché −30 %, volatilité +10 points, taux +1 point, +1 an écoulé. Rien n'est saisi ; il lit la perte ou le gain de chaque choc pour repérer l'exposition cachée (ce qui varie : un facteur à la fois, conditions offertes fixes).
4. Il simule la **performance à l'échéance** du client dans trois cas (sous-jacent −20 %, +10 %, +40 %) : remboursement et rendement par an.
5. Il rédige la **term sheet** : caractéristiques, chiffres lus aux étapes 2 à 4, risques à connaître. Les cours, volatilités et taux viennent du marché, déjà lus au calcul ; la fiche ne relit rien.

## Comment

- Le stress et les scénarios de performance sont calculés par `backtest-engine/engine/` (reprice du produit, mêmes tirages que le risque de la V1-21) et joints au résultat `STRUCTURED` par `PricingService`, comme le risque (F21 D31). Aucune table ni migration : les champs sont optionnels dans le résultat déjà stocké.
- La term sheet est une **vue d'un produit enregistré** : core-backend assemble les caractéristiques, le dernier résultat et les codes de risque (règles pures dans `services/`). Rien n'est recalculé ; un produit sans résultat n'a pas de fiche.
- Le web affiche : page `structured/[id]/term-sheet`, carte `StressCard` réutilisée à l'étape Résultat.

## Décisions

| # | Décision | Raison | Trace |
| --- | --- | --- | --- |
| D1 | **Quatre scénarios de stress fixes, ceux de la maquette 40** : marché −30 % (tous les sous-jacents d'un panier ensemble), volatilité +10 points, taux +1 point, +1 an écoulé ; une ligne de référence sans choc. Pas de choc de taux à la baisse. Remplace D1 et D4 du plan initial (sous-jacent −20 %, taux ±1 point) | La maquette fait foi ; un choc par facteur de risque plus le passage du temps (theta), qui montre l'effet d'une sortie avant l'échéance. | Décision du 2026-11-30 |
| D2 | **Format de la fiche** : page web, pas de PDF | Pas de dépendance d'export ; un PDF viendra si besoin. | Plan initial |
| D3 | **Stress calculé par l'engine et joint au résultat** (`stress`, optionnel) : conditions offertes fixes (coupon ou participation du résultat, pas de marge cible résolue à nouveau), mêmes tirages que le risque ; une ligne `UNAVAILABLE` si le choc n'a pas de sens (+1 an écoulé avec une échéance restante ≤ 1 an), jamais une erreur | Même mécanisme que D31 de la V1-21 ; une ligne par scénario, pas de seconde simulation lancée par le web. | Décision du 2026-11-30 |
| D4 | **Scénarios de performance à l'échéance, ceux de la maquette 40** : sous-jacent final −20 % (défavorable), +10 % (neutre), +40 % (favorable) ; remboursement en devise et rendement par an. Remplace D5 du plan initial (+20 %, inchangé, −30 %). Un panier applique le même niveau final à chaque sous-jacent ; un autocallable est rejoué sur une trajectoire plate au niveau final dès la première observation. Validée le 2026-12-04. | La maquette fait foi ; la trajectoire plate rend l'autocallable déterministe, hors Monte Carlo. | Décision du 2026-11-30, validée le 2026-12-04 |
| D5 | **Term sheet d'un produit enregistré** : `GET /api/structured-products/:id/term-sheet`, accessible depuis la fiche produit et l'étape Résultat après « Enregistrer ». Pas de fiche pour des termes non enregistrés | La V1-21 a remplacé le constructeur à une page par des produits enregistrés (D22) ; la fiche suit l'entité. | Décision du 2026-11-30 |
| D6 | **Résultat antérieur sans `stress` ni `performance`** : champs nullables ; la fiche affiche `<Dash />` dans ces cartes et n'invente rien. Un nouveau calcul les remplit | Règle des résultats stockés qui évoluent (`AGENTS.md`). | Décision du 2026-11-30 |
| D7 | **Risques de la fiche en codes** : core-backend renvoie une liste de `{ code, params }` selon le type de produit et les chiffres du résultat (jamais de texte rendu) ; le web écrit les phrases depuis ses dictionnaires FR et EN | Règle métier côté backend (`AGENTS.md`), comme l'adéquation en V1-21 (D32). | Décision du 2026-11-30 |
| D8 | **Pas de nouveau service ni de migration** : calcul dans `backtest-engine/engine/`, jointure dans `PricingService`, fiche dans `structured-product.service.ts` | Même raisonnement que D15 de la V1-21. | Décision du 2026-11-30 |
| D9 | **Aide sur les données** : un `InfoHint` par scénario de stress, par scénario de performance et par carte de synthèse ; textes `glossary.<clé>` FR et EN | Règle « Aide sur les données » de `apps/web/AGENTS.md`. | Décision du 2026-11-30 |

## Écarts au plan

Plan initial (2026-11-14) réécrit le 2026-11-30 : écrit avant les lots 5a à 5e de la V1-21, il visait un constructeur à une page et des fichiers qui n'existent pas (`structured.service.ts`). D1 et D4 d'origine remplacées par la maquette (D1, D4 ci-dessus).

## Bilan

Clôturée le 2026-12-09 : code, tests et E2E dans `develop` depuis le 2026-12-04. Les quatre critères de T-01 (copies Figma) restent non recochés : leur état n'a pas été relu dans Figma à la clôture.

- **Calcul** : le stress et la performance sont joints au résultat par le `PricingService` de **backtest-engine** (pas de core-backend, qui stocke le résultat tel quel) : `engine/structured-stress.ts`, `structured-performance.ts` et `structured-reprice.ts` (`offeredFairValue`, extrait de `structured-risk.ts` et partagé avec lui).
- **Temps de calcul (T-03)** : pire cas mesuré, autocallable trimestriel à 10 ans sur un panier de 3 sous-jacents, 100 000 trajectoires : prix seul 0,2 s, stress ajouté 1,3 s (quatre reprices). Acceptable ; au-delà, réduire `AUTOCALL_PATHS` pour le stress.
- **Un an écoulé** : le prix est la valeur du reste de vie ; un reverse convertible y ajoute les coupons déjà versés.
- **Écarts à la maquette 40** : le fil d'Ariane est automatique (V1-fix-09), donc « Dérivés › Produits structurés » ; la date d'échéance et « 100 % du nominal » ne sont pas affichées (valeurs absentes du contrat, TD-78) ; carte Stress générique (note sans l'exposition propre au produit).
- **Dette** : TD-77 (tailles), TD-78 (échéance, part du nominal).
- **Rendu mesuré le 2026-12-04** (E2E réel, 1440 / 1280 / 1024 / 768 / 393 px, captures lues) : aucun débordement horizontal aux 5 largeurs après correction de `PageHeader` (les actions passent à la ligne : la fiche Émis débordait de 112 px à 393 px avec quatre boutons). À 1440 px : cartes de synthèse 268 px aux x des cadres, lignes de tableau 44 px, écart des boutons 12 px. Écarts systémiques aux cadres (marges 24 → 16 px, `StatCard` 136 → 108 px, boutons plus étroits) : mêmes que sur les écrans livrés en 21, voir TD-79.

## Fichiers

- [`US.md`](US.md) — user stories et critères d'acceptation
- [`TASKS.md`](TASKS.md) — tâches, points, dépendances
