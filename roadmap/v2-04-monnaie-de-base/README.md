# V2-04 · Monnaie de base de l'utilisateur

- **Statut** : Planifiée
- **Roadmap** : hors « Roadmap annuelle » — idée du 2026-11-29
- **Période** : à planifier
- **Branche / PR** : `feat/v2-04-monnaie-de-base`
- **Points** : 77 (MUST 74, SHOULD 3) — prévus (71 au plan initial ; révisé le 2026-12-22)
- **Maquettes** : section Figma `Features 29–30 · fx-service et monnaie de base (F29–F32)` (node `741:26537`, page `0:1`) ; nouveaux écrans `06.4` (`738:27663`), `06.5` (`738:30752`), `06.6` (`738:31002`), `34.4` (`738:23491`) ; liste complète des cadres et nodes dans `US.md`, § « Maquettes »
- **Écrans modifiés** (copies `<écran> · à modifier (F30)`, nodes dans `US.md`) : `06.2` Apparence, `07` Marché, `08` Détail d'un symbole, `11` Liste des backtests, `12` Nouveau backtest, `13` Résultat, `31` Résultat avec dividendes, `33` Risque, `34` Projection, `35` Taux et obligations, `36` Calculateur d'option, `38` Pricing Monte Carlo, `39` Constructeur, `39.1` Mes produits, `39.2` Fiche produit, `40` Term sheet — dessinés dans les copies le 2026-11-29, à mettre à jour au codage
- **Dépend de** : V2-03 (fx-service), V2-01 (portefeuille réel, T-19), V1-fix-10 (page Paramètres)

## Objectif

L'utilisateur choisit sa monnaie de base dans Paramètres. Tous ses calculs (backtest, risque, projection, pricing, produits structurés) tournent dans cette monnaie et tous ses écrans l'affichent. Changer de monnaie recalcule ses anciens résultats. Une monnaie dont l'historique ne couvre pas la période demandée est refusée avec un message qui dit depuis quand elle est disponible.

## Parcours métier (proposé le 2026-12-22, à valider)

1. L'investisseur choisit sa monnaie de référence : c'est la seule chose qu'il **saisit**.
2. Les cours et les dividendes sont **lus sur le marché**, chacun dans sa devise de cotation.
3. Le taux de change de chaque jour est **lu** chez le fournisseur ; il varie chaque jour, on ne le lui demande jamais.
4. Chaque flux (achat, dividende, valeur) est **converti à sa date** ; le rendement total se **décompose** en rendement local et effet de change.
5. S'il change de monnaie de référence, l'historique est **refait** aux taux de chaque date, pas converti au taux du jour.

## Comment

- **Préférence** : colonne `User.baseCurrency` (`@default("EUR")`), champ additionnel better-auth. Modifiée par `PUT /api/account/base-currency` de core-backend, qui valide le code contre le catalogue de fx-service (`FxClient`).
- **Calcul** : les contrats `backtest.requested` et `pricing.requested` portent `currency` (monnaie de base de l'utilisateur au lancement) ; risk-engine la lit dans `backtest.completed`. Les engines convertissent les cours, dividendes et montants dans cette monnaie avec les taux de fx-service (taux croisés) ; `REFERENCE_CURRENCY` (`packages/utils/src/fx.ts`) cesse d'être la monnaie de calcul et reste la monnaie de repli pour les anciens résultats.
- **Résultat** : chaque résultat porte `currency`. Colonne nullable : `null` = calculé en EUR avant cette feature (règle « résultats stockés qui évoluent »), le web n'invente rien.
- **Recalcul** : un changement de monnaie publie `user.currency.changed`. core-backend relance une exécution par résultat de l'utilisateur dans la nouvelle monnaie ; l'ancien résultat reste affiché, grisé, avec « Recalcul en cours » jusqu'à ce que le nouveau le remplace (transition gardée par statut, idempotente). Un deuxième changement est refusé pendant ce temps (`409 CURRENCY_RECALCULATION_IN_PROGRESS`).
- **Consultation** : market-service renvoie les cours convertis dans la monnaie demandée (`?currency=`), via `FxClient`. Une conversion impossible renvoie `null` et une raison.
- **Web** : l'affichage seul. Les constantes `BACKTEST_CURRENCY`, `PRICING_CURRENCY`, `STRUCTURED_CURRENCY`, `OPTION_DEFAULT_CURRENCY` disparaissent au profit de la monnaie portée par la donnée reçue.

## Décisions

| # | Décision | Raison | Trace |
| --- | --- | --- | --- |
| D1 | La monnaie de base est une colonne de `User`, pas une préférence locale. | Les engines et le recalcul la lisent côté serveur ; une préférence locale ne peut pas servir à un calcul. | `US.md` |
| D2 | Les calculs tournent dans la monnaie de base ; on ne convertit pas un résultat EUR après coup. | Le rendement dépend du moment de chaque conversion ; demande du PO le 2026-11-29. | `US.md` |
| D3 | Changer de monnaie **recalcule les anciens résultats** (décision du PO le 2026-11-29). | Cohérence de l'historique ; coût : un recalcul en lot, un statut visible. | `US.md` |
| D4 | Pendant le recalcul, l'ancien résultat reste visible, grisé, avec le statut « Recalcul en cours » ; un deuxième changement de monnaie est refusé. | Pas de résultat qui disparaît ni qui change sans explication ; pas de recalculs en concurrence. | `US.md` |
| D5 | Un résultat antérieur à la feature (`currency` nul) est lu comme calculé en EUR ; il est recalculé comme les autres au premier changement. | Règle des résultats stockés qui évoluent. | `AGENTS.md` racine |
| D6 | Une monnaie dont la `startDate` suit le début de la période fait échouer le calcul (`CURRENCY_NOT_COVERED`) ; les écrans reçoivent `null` + raison et affichent `<Dash />` + `InfoHint`. | Aucun taux inventé ; le web n'a rien à vérifier lui-même (propriété des valeurs). | feature V2-03 D6 |
| D7 | Un produit structuré **émis** garde son nominal contractuel dans sa monnaie d'émission ; la fiche l'affiche converti en monnaie de base en plus. | Un contrat signé ne change pas de monnaie parce que l'utilisateur change son réglage. | `US.md` |
| D8 | Les cours de la page Marché sont convertis par market-service (`?currency=`), pas par le web ni par core-backend. | market-service est le propriétaire des cours ; « le web affiche ». | `US.md` |
| D9 | Les suites F31 (vue deux monnaies) et F32 (backtest multi-monnaies) de cette feature, étiquettes des copies Figma sans lien avec V2-05 ni V2-06, sont dessinées (`· à modifier (F31)`, `(F32)`) mais hors de cette feature. | Découpage décidé avec le PO le 2026-11-29 ; elles réutilisent cette feature sans la modifier. | « Suites » ci-dessous |

## Suites prévues

- **F31 · Vue deux monnaies** : une valeur dans la monnaie de base et la même dans une deuxième monnaie, avec l'écart en pourcentage et en montant (« dont change »), sur Marché, Détail d'un symbole, Résultat, Risque, Projection, Fiche produit.
- **F32 · Backtest multi-monnaies** : interrupteur « Tester dans plusieurs monnaies » à la création ; un test lance un calcul par monnaie ; les résultats se regroupent (liste, bascule dans le résultat) et se comparent (page 14).

Chacune aura son dossier `roadmap/<NN>-<slug>/` à sa planification.

## Écarts au plan

Révision du 2026-12-22 : plan relu contre le code (71 → 77 points).

- **Trois tâches de 8 points découpées** : T-04 (T-04 et T-15, 5 + 3), T-08 (T-08 et T-16, 5 + 3), T-12 (T-12, T-17 et T-18, 5 + 5 + 3 pour 16 écrans).
- **T-19 ajoutée** (3 points) : le portefeuille réel de V2-01, livré avant, restait en euros.
- **T-13** (5 → 3 points) : le dashboard sort de la feature, V2-05 le remplace juste après.
- **Demande de risque** : elle n'existe pas ; risk-engine calcule à partir de `backtest.completed`. Il n'a pas non plus d'événement d'échec.
- **T-08** : recalcul par vagues (délai de 15 minutes d'une exécution) et sans une notification par résultat. Le verrou et le refus `409` sont en T-16, pas en T-02.
- Chemins corrigés (aucun dossier `utils/` de mappers dans core-backend), topic déclaré dans le chart, chemin critique recalculé (29 points).
- Cette feature ferme **TD-57**.

## Questions ouvertes

À trancher avant la tâche citée :

- **Montants saisis** (T-08) : un backtest de 10 000 € devient-il un backtest de 10 000 $, ou reste-t-il 10 000 € convertis à la date de chaque versement ? Les deux donnent un historique différent.
- **Pricings passés** (T-08) : D3 recalcule aussi les demandes de pricing, mais aucun écran ne les liste (seul `GET /api/pricing/:id` existe) : le recalcul serait invisible.

## Fichiers

- [`US.md`](US.md) — user stories et critères d'acceptation
- [`TASKS.md`](TASKS.md) — tâches, points, dépendances
