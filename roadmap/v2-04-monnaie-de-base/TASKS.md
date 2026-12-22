# V2-04 · Monnaie de base de l'utilisateur — Tâches

> Plan révisé le 2026-12-22 (voir « Écarts au plan » du README). Décisions : `README.md`. Échelle de points, statuts et définition de terminé commune : [`roadmap/README.md`](../README.md). Points prévus.

## Synthèse

| Tâche | Titre | US | Couche | Priorité | Points | Dépend de | Commits |
| --- | --- | --- | --- | --- | --- | --- | --- |
| T-01 | `User.baseCurrency` : colonne, champ better-auth, migration | US-01 | core-backend | MUST | 3 | — | — |
| T-02 | Route `PUT /api/account/base-currency` | US-01, US-04 | core-backend | MUST | 5 | T-01 | — |
| T-03 | Contrats : `currency` dans les demandes et résultats | US-02, US-03, US-06 | contracts | MUST | 3 | — | — |
| T-04 | backtest-engine : cours et dividendes convertis dans la monnaie de base | US-02, US-06 | backtest-engine | MUST | 5 | T-03 | — |
| T-05 | risk-engine : calcul dans la monnaie de base | US-03, US-06 | risk-engine | MUST | 5 | T-03 | — |
| T-06 | Pricing et produits structurés dans la monnaie de base | US-03, US-06 | backtest-engine, core-backend | MUST | 5 | T-03, T-04 | — |
| T-07 | Stockage : colonnes `currency` nullables, DTO, événements | US-02, US-03 | core-backend | MUST | 5 | T-03 | — |
| T-08 | Recalcul en lot : événement, exécutions par vagues, remplacement | US-04, US-06 | core-backend | MUST | 5 | T-02, T-05, T-06, T-07, T-15 | — |
| T-09 | Notifications de fin de recalcul | US-07 | notification-service, core-backend | SHOULD | 3 | T-16 | — |
| T-10 | market-service : cours convertis, `null` + raison | US-05 | market-service | MUST | 5 | T-03 | — |
| T-11 | Web : Paramètres, sélecteur et dialogs de monnaie | US-01, US-04 | web | MUST | 5 | T-02, T-16 | — |
| T-12 | Web : backtests dans la monnaie du résultat ; badge, bandeau et état partagés | US-02, US-04, US-06 | web | MUST | 5 | T-07 | — |
| T-13 | Web : Marché et détail d'un symbole convertis | US-05 | web | MUST | 3 | T-01, T-10 | — |
| T-14 | E2E : réglage, calcul, recalcul et non couverte | US-01, US-02, US-04, US-06 | web | MUST | 3 | T-11, T-12, T-13 | — |
| T-15 | backtest-engine : effet de change et provenance dans la monnaie de base | US-02 | backtest-engine | MUST | 3 | T-04 | — |
| T-16 | Recalcul : verrou, progression et échecs partiels | US-04, US-06 | core-backend | MUST | 3 | T-08 | — |
| T-17 | Web : risque, projection, taux et options dans la monnaie du résultat | US-03, US-04, US-06 | web | MUST | 5 | T-07, T-12 | — |
| T-18 | Web : produits structurés et term sheet dans la monnaie du résultat | US-03, US-04, US-06 | web | MUST | 3 | T-06, T-12 | — |
| T-19 | Portefeuille réel valorisé dans la monnaie de base | US-05 | core-backend, web | MUST | 3 | T-01, T-12 | — |

**Total** : 77 points — MUST 74, SHOULD 3.

| Lot | Tâches | Points |
| --- | --- | --- |
| 1. Réglage | T-01, T-02, T-11 | 13 |
| 2. Calculs dans ma monnaie | T-03 → T-07, T-12, T-15, T-17, T-18 | 39 |
| 3. Recalcul et consultation | T-08 → T-10, T-13, T-14, T-16, T-19 | 25 |

**Chemin critique** (29 points) : T-03 → T-04 → T-06 → T-08 → T-16 → T-11 → T-14. Les tâches les plus risquées sont T-04 (conversion de tout le moteur de simulation) et T-08 (recalcul en lot idempotent, échec partiel) : les commencer tôt.

**Parallélisable** : T-01 et T-03 en même temps ; T-04, T-05, T-07 et T-10 après T-03 ; T-12 dès T-07, puis T-17, T-18 et T-19 ; T-13 dès T-10.

## Graphe des dépendances

```mermaid
flowchart LR
    T01[T-01 baseCurrency] --> T02[T-02 Route réglage]
    T03[T-03 Contrats] --> T04[T-04 Backtest]
    T03 --> T05[T-05 Risque]
    T03 --> T06[T-06 Pricing]
    T04 --> T06
    T04 --> T15[T-15 Effet de change]
    T03 --> T07[T-07 Stockage]
    T03 --> T10[T-10 Cours]
    T02 --> T08[T-08 Recalcul]
    T05 --> T08
    T06 --> T08
    T07 --> T08
    T15 --> T08
    T08 --> T16[T-16 Verrou et progression]
    T16 --> T09[T-09 Notifications]
    T02 --> T11[T-11 Web réglage]
    T16 --> T11
    T07 --> T12[T-12 Web backtests]
    T07 --> T17[T-17 Web risque et options]
    T12 --> T17
    T06 --> T18[T-18 Web structurés]
    T12 --> T18
    T01 --> T13[T-13 Web cours]
    T10 --> T13
    T01 --> T19[T-19 Portefeuille réel]
    T12 --> T19
    T11 --> T14[T-14 E2E]
    T12 --> T14
    T13 --> T14
```

---

## Lot 1 — Réglage

### T-01 · `User.baseCurrency`

- **US** : US-01 · **Priorité** : MUST · **Points** : 3 · **Dépend de** : — · **Commits** : —
- **Fichiers** : `apps/core-backend/prisma/schema.prisma`, `prisma/migrations/`, config better-auth (`lib/`), `test/`

Critères d'acceptation :
- [ ] Colonne `baseCurrency String @default("EUR")` ; migration additive, comptes existants en `EUR`.
- [ ] Champ lisible dans la session ; non modifiable par `updateUser` du client (seule la route de T-02 l'écrit).

### T-02 · Route `PUT /api/account/base-currency`

- **US** : US-01, US-04 · **Priorité** : MUST · **Points** : 5 · **Dépend de** : T-01 · **Commits** : —
- **Fichiers** : `apps/core-backend/{routes,controller,services,repositories}/account.*`, `API.md`, `test/`

Critères d'acceptation :
- [ ] Valide le code contre le catalogue de fx-service ; hors catalogue : `400 INVALID_CURRENCY`.
- [ ] Même monnaie que l'actuelle : no-op `200`, aucun événement.
- [ ] Le refus pendant un recalcul (`409`) arrive avec le verrou, en T-16.
- [ ] Enregistre la monnaie puis publie `user.currency.changed` (T-08) ; le service porte la règle, le controller ne fait que HTTP.
- [ ] Entrée dans `API.md`.

### T-11 · Web : Paramètres, sélecteur et dialogs

- **US** : US-01, US-04 · **Priorité** : MUST · **Points** : 5 · **Dépend de** : T-02, T-16 · **Commits** : —
- **Fichiers** : `apps/web/src/features/settings/`, `apps/web/messages/fr.json`, `en.json`, `COMPONENTS.md`

Critères d'acceptation :
- [ ] Carte « Monnaie de base » de l'onglet Apparence conforme à `06.2 · … (F30)` ; liste recherchable lue sur `GET /api/fx/currencies`.
- [ ] Dialog `06.4`, état de recalcul `06.5` (sélecteur désactivé, progression), état d'erreur `06.6`.
- [ ] Primitives shadcn (combobox, dialog), aucun texte en dur, aide `InfoHint`.

## Lot 2 — Calculs dans ma monnaie

### T-03 · Contrats : `currency`

- **US** : US-02, US-03, US-06 · **Priorité** : MUST · **Points** : 3 · **Dépend de** : — · **Commits** : —
- **Fichiers** : `packages/contracts/src/{backtest,pricing,structured,risk,account}.ts`, `packages/contracts/test/`

Critères d'acceptation :
- [ ] `currency` (code ISO 4217, commenté) dans `backtest.requested`, `pricing.requested` et leurs résultats ; optionnel dans les résultats (anciens messages). risk-engine n'a pas de demande propre : il lit `backtest.completed`, dont la copie `request` gagne `currency`.
- [ ] Topic `user.currency.changed` (`userId`, `currency`, `changeId`), déclaré dans `deploy/charts/kafka/values.yaml` et couvert par `deploy-topics.test.ts`.
- [ ] Code d'erreur `CURRENCY_NOT_COVERED` (avec `since`) dans `backtest.failed` (`EXECUTION_ERROR_CODES`) et `pricing.failed` ; `INVALID_CURRENCY` et `CURRENCY_RECALCULATION_IN_PROGRESS` dans `packages/contracts/src/error.ts`, traduits en FR et EN.

### T-04 · backtest-engine : cours et dividendes convertis dans la monnaie de base

- **US** : US-02, US-06 · **Priorité** : MUST · **Points** : 5 · **Dépend de** : T-03 · **Commits** : —
- **Fichiers** : `apps/backtest-engine/engine/backtest.fx.ts`, `engine/*`, `services/backtest.service.ts`, `test/`

Critères d'acceptation :
- [ ] `toReferenceCurrency` généralisé : conversion de chaque symbole vers `currency` (taux croisé), cours et dividendes ; un symbole déjà dans la monnaie de base reste inchangé.
- [ ] `REFERENCE_CURRENCY` n'est plus utilisé comme monnaie de calcul.
- [ ] Période avant la `startDate` de la monnaie : `BacktestError` `CURRENCY_NOT_COVERED`.
- [ ] Tests : base EUR (résultats inchangés), base USD avec titre EUR et GBP, période non couverte.

### T-05 · risk-engine

- **US** : US-03, US-06 · **Priorité** : MUST · **Points** : 5 · **Dépend de** : T-03 · **Commits** : —
- **Fichiers** : `apps/risk-engine/engine/risk.utils.ts`, `services/risk.service.ts`, `test/`

Critères d'acceptation :
- [ ] Rendements, VaR, CVaR et contributions calculés dans la monnaie de base.
- [ ] Base EUR : résultats identiques à l'existant.
- [ ] Période non couverte : le backtest a déjà échoué avant d'arriver ici ; risk-engine n'a pas d'événement d'échec et n'en gagne pas.

### T-06 · Pricing et produits structurés

- **US** : US-03, US-06 · **Priorité** : MUST · **Points** : 5 · **Dépend de** : T-03, T-04 · **Commits** : —
- **Fichiers** : `apps/backtest-engine/services/pricing.service.ts`, `engine/options.ts`, `apps/core-backend/services/structured-product.service.ts`, `services/structured-term-sheet.service.ts`, `prisma/schema.prisma` (`StructuredProduct.issueCurrency`), `test/`

Critères d'acceptation :
- [ ] Primes, juste valeur, marge et chocs de stress en monnaie de base ; le spot d'un sous-jacent reste dans sa monnaie d'origine, converti pour le calcul.
- [ ] `StructuredProduct.issueCurrency` (nullable, `null` = EUR) fixée à l'émission ; l'émis garde son nominal dans cette monnaie (D7).
- [ ] Tests : option sur titre USD pour un utilisateur CHF, produit émis puis changement de monnaie.

### T-07 · Stockage, DTO et événements

- **US** : US-02, US-03 · **Priorité** : MUST · **Points** : 5 · **Dépend de** : T-03 · **Commits** : —
- **Fichiers** : `apps/core-backend/prisma/schema.prisma` et migration, `interfaces/*.interface.ts`, `services/` (le passage entrée → DTO y vit), `consumers/`, `API.md`, `test/`

Critères d'acceptation :
- [ ] Colonne `currency` nullable sur `BacktestResult` (risque et projection y sont des colonnes `Json`, ils partagent sa monnaie), `PricingRequest` et `StructuredProduct` ; date `since` stockée avec l'échec d'une exécution ; migration additive.
- [ ] Le service lit `User.baseCurrency` et l'ajoute aux événements `*.requested` ; le consumer l'enregistre avec le résultat.
- [ ] DTO : `currency` (`null` lu comme `EUR`, une seule fois, côté backend).
- [ ] `API.md` mis à jour pour chaque réponse qui gagne `currency`.

### T-12 · Web : backtests dans la monnaie du résultat ; badge, bandeau et état partagés

- **US** : US-02, US-04, US-06 · **Priorité** : MUST · **Points** : 5 · **Dépend de** : T-07 · **Commits** : —
- **Fichiers** : `apps/web/src/components/` (badge, bandeau, état), `apps/web/src/features/backtest/`, `constants.ts` (suppression de `BACKTEST_CURRENCY`), `lib/format.ts`, `constants/glossary.ts`, `messages/fr.json`, `en.json`, `COMPONENTS.md`

Critères d'acceptation :
- [ ] Badge « Calculé en … », bandeau « Recalcul en cours » (chiffres grisés) et état « monnaie non couverte » sont des composants partagés, réutilisés par T-17, T-18 et T-19.
- [ ] Écrans `11`, `12`, `13`, `31` conformes aux copies `(F30)`, états de recalcul et de monnaie non couverte compris ; la page Comparaison affiche deux monnaies différentes sans les comparer en silence.
- [ ] Les montants s'affichent dans la `currency` portée par la donnée reçue ; plus de monnaie codée en dur ; aucune conversion côté web.
- [ ] Valeur `null` = `<Dash />` + `InfoHint` (« Historique de CODE disponible depuis le … »).
- [ ] Textes dans `messages/fr.json` et `en.json` ; `glossary.<clé>` pour chaque donnée interprétée ajoutée.

### T-15 · backtest-engine : effet de change et provenance dans la monnaie de base

- **US** : US-02 · **Priorité** : MUST · **Points** : 3 · **Dépend de** : T-04 · **Commits** : —
- **Fichiers** : `apps/backtest-engine/engine/`, `services/backtest.service.ts`, `test/`

Critères d'acceptation :
- [ ] L'effet de change (`returnBreakdown`) se calcule par rapport à la monnaie de base.
- [ ] `fingerprintMarket` couvre les taux utilisés : deux monnaies de base donnent deux empreintes.
- [ ] Les commentaires d'unité « EUR » des contrats de résultat deviennent « monnaie `currency` ».

### T-17 · Web : risque, projection, taux et options dans la monnaie du résultat

- **US** : US-03, US-04, US-06 · **Priorité** : MUST · **Points** : 5 · **Dépend de** : T-07, T-12 · **Commits** : —
- **Fichiers** : `apps/web/src/features/{risk,projection,pricing}/`, `constants.ts` (suppression de `PRICING_CURRENCY` et de `OPTION_DEFAULT_CURRENCY`), `messages/`, `COMPONENTS.md`

Critères d'acceptation :
- [ ] Écrans `33`, `34`, `34.4`, `35`, `36`, `38` conformes aux copies `(F30)` ; badge, bandeau et état de T-12 réutilisés.
- [ ] La VaR et la CVaR en montant viennent de l'API, pas d'une multiplication dans le web.

### T-18 · Web : produits structurés et term sheet dans la monnaie du résultat

- **US** : US-03, US-04, US-06 · **Priorité** : MUST · **Points** : 3 · **Dépend de** : T-06, T-12 · **Commits** : —
- **Fichiers** : `apps/web/src/features/structured/`, `constants.ts` (suppression de `STRUCTURED_CURRENCY`), `messages/`, `COMPONENTS.md`

Critères d'acceptation :
- [ ] Écrans `39`, `39.1`, `39.2`, `40` conformes aux copies `(F30)`.
- [ ] Un produit émis montre son nominal dans sa monnaie d'émission, et sa conversion reçue de l'API (D7).

## Lot 3 — Recalcul et consultation

### T-08 · Recalcul en lot : événement, exécutions par vagues, remplacement

- **US** : US-04, US-06 · **Priorité** : MUST · **Points** : 5 · **Dépend de** : T-02, T-05, T-06, T-07, T-15 · **Commits** : —
- **Fichiers** : `apps/core-backend/consumers/currency.consumer.ts`, `services/currency-recalculation.service.ts`, `repositories/*`, `test/`

Critères d'acceptation :
- [ ] La règle des montants saisis (capital, versements) au changement de monnaie est tranchée avant le code (question ouverte du README).
- [ ] `user.currency.changed` crée une exécution par résultat de l'utilisateur dans la nouvelle monnaie ; transition gardée par statut et par `changeId` : message rejoué = aucun doublon.
- [ ] Les exécutions partent par vagues : une exécution en attente plus de 15 minutes (`EXECUTION_TIMEOUT_MS`) est déclarée échouée par le balayage, ce qu'un gros lot déclencherait (test).
- [ ] L'ancien résultat reste servi jusqu'au remplacement ; un échec garde l'ancien résultat et le signale (`CURRENCY_NOT_COVERED` inclus).
- [ ] Un recalcul ne publie pas une notification par backtest, risque ou projection : seule celle de T-09 part.
- [ ] Un message invalide : `logger.warn` et retour, jamais un crash.

### T-16 · Recalcul : verrou, progression et échecs partiels

- **US** : US-04, US-06 · **Priorité** : MUST · **Points** : 3 · **Dépend de** : T-08 · **Commits** : —
- **Fichiers** : `apps/core-backend/prisma/schema.prisma` (recalcul en cours, total, terminés, échoués), `services/`, `routes/account/`, `API.md`, `test/`

Critères d'acceptation :
- [ ] Un deuxième changement pendant un recalcul : `409 CURRENCY_RECALCULATION_IN_PROGRESS`.
- [ ] Progression exposée (`n / total`, nombre d'échecs) pour la page Paramètres ; fin de recalcul = verrou levé.
- [ ] Le verrou ne reste jamais fermé : une exécution perdue finit en échec par le balayage et compte dans la progression (test) ; la réinitialisation du compte lève le verrou.

### T-09 · Notifications de fin de recalcul

- **US** : US-07 · **Priorité** : SHOULD · **Points** : 3 · **Dépend de** : T-16 · **Commits** : —
- **Fichiers** : `packages/contracts/src/notification.ts`, `apps/core-backend/services/`, `apps/notification-service/`, `apps/web/messages/`, `test/`

Critères d'acceptation :
- [ ] Types `CURRENCY_RECALCULATION_COMPLETED` / `_FAILED` avec valeurs chiffrées, `dedupKey` = `changeId`.
- [ ] Publiés par core-backend après la transition gardée qui lève le verrou.

### T-10 · market-service : cours convertis

- **US** : US-05 · **Priorité** : MUST · **Points** : 5 · **Dépend de** : T-03 · **Commits** : —
- **Fichiers** : `apps/market-service/{routes,controller,services}/`, `API.md`, `test/`

Critères d'acceptation :
- [ ] Paramètre `currency` sur les routes de cours : cours convertis au taux du jour par `FxClient`, monnaie de cotation renvoyée aussi.
- [ ] Conversion impossible : valeur `null` et `reason` (`CURRENCY_NOT_COVERED` + `since`), pas d'erreur HTTP globale.
- [ ] Sans paramètre : comportement actuel inchangé ; `API.md` et le proxy de core-backend à jour.

### T-13 · Web : Marché et détail d'un symbole convertis

- **US** : US-05 · **Priorité** : MUST · **Points** : 3 · **Dépend de** : T-01, T-10 · **Commits** : —
- **Fichiers** : `apps/web/src/features/market/`, `messages/`, `COMPONENTS.md`

Critères d'acceptation :
- [ ] Les deux écrans appellent les routes avec la monnaie de base et affichent le cours converti, la monnaie de cotation en gris (copies `07`, `08` `(F30)`).
- [ ] Le dashboard n'est pas traité ici : la page est vide aujourd'hui et V2-05, livrée après, la construit directement dans la monnaie de base.
- [ ] `null` : `<Dash />` + `InfoHint`.

### T-14 · E2E

- **US** : US-01, US-02, US-04, US-06 · **Priorité** : MUST · **Points** : 3 · **Dépend de** : T-11, T-12, T-13 · **Commits** : —
- **Fichiers** : `apps/web/e2e/*.e2e.ts`, `e2e/fake-fx.ts`, `e2e/fake-market.ts`

Critères d'acceptation :
- [ ] Parcours : changer de monnaie, voir « Recalcul en cours » puis les montants dans la nouvelle monnaie ; un backtest sur période non couverte affiche le message.
- [ ] Vérifie que chaque étape arrive à l'écran, jamais les chiffres exacts.

### T-19 · Portefeuille réel valorisé dans la monnaie de base

- **US** : US-05 · **Priorité** : MUST · **Points** : 3 · **Dépend de** : T-01, T-12 · **Commits** : —
- **Fichiers** : `apps/core-backend/services/portfolio.valuation.ts` (V2-01), `API.md`, `apps/web/src/features/portfolio/`, `test/`

Critères d'acceptation :
- [ ] Valeur, plus-value et total sont calculés dans la monnaie de base, portée par la réponse ; ils se recalculent à la lecture, donc sans exécution de recalcul.
- [ ] L'analyse lancée depuis un portefeuille part de sa valeur dans la monnaie de base.
- [ ] Une copie Figma des écrans `47` et `47.1` montre la monnaie avant le code (ces écrans ne font pas partie des copies `(F30)`).
