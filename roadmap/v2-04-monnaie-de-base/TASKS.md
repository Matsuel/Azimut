# V2-04 · Monnaie de base de l'utilisateur — Tâches

> Décisions : `README.md`. Échelle de points, statuts et définition de terminé commune : [`roadmap/README.md`](../README.md). Points prévus.

## Synthèse

| Tâche | Titre | US | Couche | Priorité | Points | Dépend de | Commits |
| --- | --- | --- | --- | --- | --- | --- | --- |
| T-01 | `User.baseCurrency` : colonne, champ better-auth, migration | US-01 | core-backend | MUST | 3 | — | — |
| T-02 | Route `PUT /api/account/base-currency` | US-01, US-04 | core-backend | MUST | 5 | T-01 | — |
| T-03 | Contrats : `currency` dans les demandes et résultats | US-02, US-03, US-06 | contracts | MUST | 3 | — | — |
| T-04 | backtest-engine : calcul dans la monnaie de base | US-02, US-06 | backtest-engine | MUST | 8 | T-03 | — |
| T-05 | risk-engine : calcul dans la monnaie de base | US-03, US-06 | risk-engine | MUST | 5 | T-03 | — |
| T-06 | Pricing et produits structurés dans la monnaie de base | US-03, US-06 | backtest-engine, core-backend | MUST | 5 | T-03, T-04 | — |
| T-07 | Stockage : colonnes `currency` nullables, DTO, événements | US-02, US-03 | core-backend | MUST | 5 | T-03 | — |
| T-08 | Recalcul en lot : événement, exécutions, verrou, progression | US-04, US-06 | core-backend | MUST | 8 | T-02, T-04, T-05, T-06, T-07 | — |
| T-09 | Notifications de fin de recalcul | US-07 | notification-service, core-backend | SHOULD | 3 | T-08 | — |
| T-10 | market-service : cours convertis, `null` + raison | US-05 | market-service | MUST | 5 | T-03 | — |
| T-11 | Web : Paramètres, sélecteur et dialogs de monnaie | US-01 | web | MUST | 5 | T-02 | — |
| T-12 | Web : monnaie du résultat, badges, bandeaux, états non couverte | US-02, US-03, US-04, US-06 | web | MUST | 8 | T-07, T-11 | — |
| T-13 | Web : Marché, détail et dashboard convertis | US-05 | web | MUST | 5 | T-10, T-11 | — |
| T-14 | E2E : réglage, calcul, recalcul et non couverte | US-01, US-02, US-04, US-06 | web | MUST | 3 | T-08, T-12, T-13 | — |

**Total** : 71 points — MUST 68, SHOULD 3.

| Lot | Tâches | Points |
| --- | --- | --- |
| 1. Réglage | T-01, T-02, T-11 | 13 |
| 2. Calculs dans ma monnaie | T-03 → T-07, T-12 | 34 |
| 3. Recalcul et consultation | T-08 → T-10, T-13, T-14 | 24 |

**Chemin critique** (22 points) : T-03 → T-04 → T-08 → T-14. Les tâches les plus risquées sont T-04 (conversion de tout le moteur de simulation, dividendes et effet de change inclus) et T-08 (recalcul en lot idempotent, verrou, échec partiel) : les commencer tôt.

**Parallélisable** : T-01 et T-03 en même temps ; T-04, T-05, T-07 et T-10 après T-03 ; T-11 dès T-02 ; T-13 dès T-10 et T-11.

## Graphe des dépendances

```mermaid
flowchart LR
    T01[T-01 baseCurrency] --> T02[T-02 Route réglage]
    T03[T-03 Contrats] --> T04[T-04 Backtest]
    T03 --> T05[T-05 Risque]
    T03 --> T06[T-06 Pricing]
    T04 --> T06
    T03 --> T07[T-07 Stockage]
    T03 --> T10[T-10 Cours]
    T02 --> T08[T-08 Recalcul]
    T04 --> T08
    T05 --> T08
    T06 --> T08
    T07 --> T08
    T08 --> T09[T-09 Notifications]
    T02 --> T11[T-11 Web réglage]
    T07 --> T12[T-12 Web monnaie]
    T11 --> T12
    T10 --> T13[T-13 Web cours]
    T11 --> T13
    T08 --> T14[T-14 E2E]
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
- [ ] Recalcul en cours : `409 CURRENCY_RECALCULATION_IN_PROGRESS`.
- [ ] Enregistre la monnaie puis publie `user.currency.changed` (T-08) ; le service porte la règle, le controller ne fait que HTTP.
- [ ] Entrée dans `API.md`.

### T-11 · Web : Paramètres, sélecteur et dialogs

- **US** : US-01 · **Priorité** : MUST · **Points** : 5 · **Dépend de** : T-02 · **Commits** : —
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
- [ ] `currency` (code ISO 4217, commenté) dans `backtest.requested`, `pricing.requested`, la demande de risque et leurs résultats ; optionnel dans les résultats (anciens messages).
- [ ] Topic `user.currency.changed` (`userId`, `currency`, `changeId`).
- [ ] Code d'erreur `CURRENCY_NOT_COVERED` (avec `since`) propagé jusqu'aux événements `*.failed`.

### T-04 · backtest-engine

- **US** : US-02, US-06 · **Priorité** : MUST · **Points** : 8 · **Dépend de** : T-03 · **Commits** : —
- **Fichiers** : `apps/backtest-engine/engine/backtest.fx.ts`, `engine/*`, `services/backtest.service.ts`, `test/`

Critères d'acceptation :
- [ ] `toReferenceCurrency` généralisé : conversion de chaque symbole vers `currency` (taux croisé), cours et dividendes ; un symbole déjà dans la monnaie de base reste inchangé.
- [ ] L'effet de change (`returnBreakdown`) se calcule par rapport à la monnaie de base.
- [ ] `REFERENCE_CURRENCY` n'est plus utilisé comme monnaie de calcul.
- [ ] Période avant la `startDate` de la monnaie : `BacktestError` `CURRENCY_NOT_COVERED`.
- [ ] Tests : base EUR (résultats inchangés), base USD avec titre EUR et GBP, période non couverte.

### T-05 · risk-engine

- **US** : US-03, US-06 · **Priorité** : MUST · **Points** : 5 · **Dépend de** : T-03 · **Commits** : —
- **Fichiers** : `apps/risk-engine/engine/risk.utils.ts`, `services/risk.service.ts`, `test/`

Critères d'acceptation :
- [ ] Rendements, VaR, CVaR et contributions calculés dans la monnaie de base.
- [ ] Base EUR : résultats identiques à l'existant.
- [ ] Période non couverte : événement d'échec avec `CURRENCY_NOT_COVERED`.

### T-06 · Pricing et produits structurés

- **US** : US-03, US-06 · **Priorité** : MUST · **Points** : 5 · **Dépend de** : T-03, T-04 · **Commits** : —
- **Fichiers** : `apps/backtest-engine/services/pricing.service.ts`, `engine/options.ts`, `apps/core-backend/services/structured.*`, `prisma/schema.prisma` (`StructuredProduct.issueCurrency`), `test/`

Critères d'acceptation :
- [ ] Primes, juste valeur, marge et chocs de stress en monnaie de base ; le spot d'un sous-jacent reste dans sa monnaie d'origine, converti pour le calcul.
- [ ] `StructuredProduct.issueCurrency` (nullable, `null` = EUR) fixée à l'émission ; l'émis garde son nominal dans cette monnaie (D7).
- [ ] Tests : option sur titre USD pour un utilisateur CHF, produit émis puis changement de monnaie.

### T-07 · Stockage, DTO et événements

- **US** : US-02, US-03 · **Priorité** : MUST · **Points** : 5 · **Dépend de** : T-03 · **Commits** : —
- **Fichiers** : `apps/core-backend/prisma/schema.prisma` et migration, `interfaces/*.interface.ts`, `services/backtest.service.ts`, `utils/*.mapper.ts`, `consumers/`, `API.md`, `test/`

Critères d'acceptation :
- [ ] Colonne `currency` nullable sur `BacktestResult`, `PricingRequest` et les résultats de risque et de projection ; migration additive.
- [ ] Le service lit `User.baseCurrency` et l'ajoute aux événements `*.requested` ; le consumer l'enregistre avec le résultat.
- [ ] DTO : `currency` (`null` lu comme `EUR` par le mapper, une seule fois, côté backend).
- [ ] `API.md` mis à jour pour chaque réponse qui gagne `currency`.

### T-12 · Web : monnaie du résultat partout

- **US** : US-02, US-03, US-04, US-06 · **Priorité** : MUST · **Points** : 8 · **Dépend de** : T-07, T-11 · **Commits** : —
- **Fichiers** : `apps/web/src/features/{backtest,risk,projection,pricing,structured}/`, `constants.ts` (suppression de `BACKTEST_CURRENCY`, `PRICING_CURRENCY`, `STRUCTURED_CURRENCY`), `lib/format.ts`, `constants/glossary.ts`, `messages/fr.json`, `en.json`, `COMPONENTS.md`

Critères d'acceptation :
- [ ] Les montants s'affichent dans la `currency` portée par la donnée reçue ; plus de monnaie codée en dur.
- [ ] Badge « Calculé en … », bandeau « Recalcul en cours » (chiffres grisés), état « monnaie non couverte » : conformes aux copies `(F30)` des 17 écrans listés dans le `README.md`.
- [ ] Valeur `null` = `<Dash />` + `InfoHint` (« Historique de CODE disponible depuis le … ») ; aucune conversion côté web.
- [ ] Textes dans `messages/fr.json` et `en.json` ; `glossary.<clé>` pour chaque donnée interprétée ajoutée.

## Lot 3 — Recalcul et consultation

### T-08 · Recalcul en lot

- **US** : US-04, US-06 · **Priorité** : MUST · **Points** : 8 · **Dépend de** : T-02, T-04, T-05, T-06, T-07 · **Commits** : —
- **Fichiers** : `apps/core-backend/consumers/currency.consumer.ts`, `services/currency-recalculation.service.ts`, `repositories/*`, `prisma/schema.prisma` (statut de recalcul, progression), `test/`

Critères d'acceptation :
- [ ] `user.currency.changed` crée une exécution par résultat de l'utilisateur dans la nouvelle monnaie ; transition gardée par statut et par `changeId` : message rejoué = aucun doublon.
- [ ] L'ancien résultat reste servi (statut « recalcul en cours ») jusqu'au remplacement ; un échec garde l'ancien résultat et le signale (`CURRENCY_NOT_COVERED` inclus).
- [ ] Progression exposée (`n / total`) pour la page Paramètres ; fin de recalcul = verrou levé.
- [ ] Un message invalide : `logger.warn` et retour, jamais un crash.

### T-09 · Notifications de fin de recalcul

- **US** : US-07 · **Priorité** : SHOULD · **Points** : 3 · **Dépend de** : T-08 · **Commits** : —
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

### T-13 · Web : Marché, détail et dashboard

- **US** : US-05 · **Priorité** : MUST · **Points** : 5 · **Dépend de** : T-10, T-11 · **Commits** : —
- **Fichiers** : `apps/web/src/features/market/`, `apps/web/src/features/` (dashboard), `messages/`, `COMPONENTS.md`

Critères d'acceptation :
- [ ] Les trois écrans appellent les routes avec la monnaie de base et affichent le cours converti, la monnaie de cotation en gris (copies `05`, `07`, `08` `(F30)`).
- [ ] `null` : `<Dash />` + `InfoHint`.

### T-14 · E2E

- **US** : US-01, US-02, US-04, US-06 · **Priorité** : MUST · **Points** : 3 · **Dépend de** : T-08, T-12, T-13 · **Commits** : —
- **Fichiers** : `apps/web/e2e/*.e2e.ts`, `e2e/fake-fx.ts`, `e2e/fake-market.ts`

Critères d'acceptation :
- [ ] Parcours : changer de monnaie, voir « Recalcul en cours » puis les montants dans la nouvelle monnaie ; un backtest sur période non couverte affiche le message.
- [ ] Vérifie que chaque étape arrive à l'écran, jamais les chiffres exacts.
