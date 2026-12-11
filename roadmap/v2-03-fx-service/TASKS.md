# V2-03 · fx-service : catalogue des monnaies et taux de change — Tâches

> Décisions : `README.md`. Échelle de points, statuts et définition de terminé commune : [`roadmap/README.md`](../README.md). Points prévus.

## Synthèse

| Tâche | Titre | US | Couche | Priorité | Points | Dépend de | Commits |
| --- | --- | --- | --- | --- | --- | --- | --- |
| T-01 | Contrat `fx` et taux croisé | US-01, US-02 | contracts, utils | MUST | 3 | — | — |
| T-02 | Squelette du service (env, sondes, clé interne, routes) | US-01 | fx-service | MUST | 5 | T-01 | — |
| T-03 | Base `fx` : table `Currency`, migration, repository | US-01 | fx-service | MUST | 3 | T-02 | — |
| T-04 | Synchronisation du catalogue depuis Frankfurter | US-01 | fx-service | MUST | 5 | T-03 | — |
| T-05 | Route `GET /api/fx/currencies` | US-01 | fx-service | MUST | 2 | T-03 | — |
| T-06 | Route `GET /api/fx/rates` : appel, cache, seconde tentative, taux croisés | US-02 | fx-service | MUST | 5 | T-01, T-02, T-03 | — |
| T-07 | `packages/fx-client` | US-02 | packages | MUST | 3 | T-01 | — |
| T-08 | Proxy du catalogue dans core-backend | US-01 | core-backend | MUST | 2 | T-05 | — |
| T-09 | Engines : taux lus auprès de fx-service, fin des paires Yahoo | US-02 | backtest-engine, risk-engine | MUST | 5 | T-06, T-07 | — |
| T-10 | Page Monitoring : ligne `fx-service` | US-03 | web, core-backend | SHOULD | 3 | T-02 | — |
| T-11 | E2E : faux fx-service, base `fx` dans la stack | US-03 | web | MUST | 3 | T-05, T-06 | — |

**Total** : 39 points — MUST 36, SHOULD 3.

| Lot | Tâches | Points |
| --- | --- | --- |
| 1. Service et catalogue | T-01 → T-05, T-08 | 20 |
| 2. Taux | T-06, T-07, T-09 | 13 |
| 3. Exploitation | T-10, T-11 | 6 |

**Chemin critique** (21 points) : T-01 → T-02 → T-03 → T-06 → T-09 → T-11. La tâche la plus risquée est T-06 (limites de débit de Frankfurter non vérifiées, plage de dates volumineuse, séries avec jours manquants) : à commencer tôt, avec un test contre la vraie API avant la fin.

**Parallélisable** : T-07 dès T-01 ; T-04 et T-05 après T-03 ; T-08 après T-05 ; T-10 dès T-02.

## Graphe des dépendances

```mermaid
flowchart LR
    T01[T-01 Contrat] --> T02[T-02 Squelette]
    T01 --> T06[T-06 Taux]
    T01 --> T07[T-07 fx-client]
    T02 --> T03[T-03 Base]
    T02 --> T06
    T02 --> T10[T-10 Monitoring]
    T03 --> T04[T-04 Synchro]
    T03 --> T05[T-05 Catalogue]
    T03 --> T06
    T05 --> T08[T-08 Proxy]
    T05 --> T11[T-11 E2E]
    T06 --> T09[T-09 Engines]
    T06 --> T11
    T07 --> T09
```

---

## Lot 1 — Service et catalogue

### T-01 · Contrat `fx` et taux croisé

- **US** : US-01, US-02 · **Priorité** : MUST · **Points** : 3 · **Dépend de** : — · **Commits** : —
- **Fichiers** : `packages/contracts/src/fx.ts`, `packages/contracts/src/index.ts`, `packages/utils/src/fx.ts`, `packages/utils/test/fx.test.ts`

Critères d'acceptation :
- [ ] `currencySchema` (`code` ISO 4217, `name`, `symbol`, `startDate` et `endDate` en `YYYY-MM-DD`) et `ratesSchema` (par paire, série `{ date, close }`) ; unités commentées (`close` = unités de la monnaie cotée pour 1 de la base).
- [ ] Codes d'erreur stables : `CURRENCY_NOT_COVERED` (avec `since`), `INVALID_QUERY`.
- [ ] `crossRate(rates, from, to, date)` dans `packages/utils/src/fx.ts`, testé (monnaie identique = 1, via EUR, jour sans taux = dernier connu).

### T-02 · Squelette du service

- **US** : US-01 · **Priorité** : MUST · **Points** : 5 · **Dépend de** : T-01 · **Commits** : —
- **Fichiers** : `apps/fx-service/{index.ts,env.ts,package.json,tsconfig.json,bunfig.toml,AGENTS.md,CLAUDE.md,API.md}`, `routes/`, `controller/`, `services/`, `middleware/internal-auth.middleware.ts`, `test/setup.ts`, `package.json` racine (scripts `dev`)

Critères d'acceptation :
- [ ] Copie la forme de `market-service` (couches, nommage `<domaine>.<couche>.ts`, clé interne, `registerProbes`, `onShutdown`, `main().catch`).
- [ ] Port lu dans `env.ts` (8005) ; `GET /liveness` et `GET /readiness` répondent.
- [ ] `bun run dev` démarre le service avec les autres.
- [ ] `AGENTS.md` du service et ligne dans la table « Structure » de l'`AGENTS.md` racine.

### T-03 · Base `fx` et repository

- **US** : US-01 · **Priorité** : MUST · **Points** : 3 · **Dépend de** : T-02 · **Commits** : —
- **Fichiers** : `apps/fx-service/prisma/schema.prisma`, `prisma/migrations/`, `prisma.ts`, `repositories/currency.repository.ts`, `test/currency.repository.test.ts`

Critères d'acceptation :
- [ ] Modèle `Currency` (`code` clé, `name`, `symbol`, `startDate`, `endDate`, `syncedAt`) ; Prisma Client uniquement, aucun SQL brut.
- [ ] Repository : `findAll`, `replaceAll(currencies)` en transaction (ajoute, met à jour, retire les absents), `lastSyncedAt`.
- [ ] Test sur la base de test, ignoré si PostgreSQL est éteint.

### T-04 · Synchronisation du catalogue

- **US** : US-01 · **Priorité** : MUST · **Points** : 5 · **Dépend de** : T-03 · **Commits** : —
- **Fichiers** : `apps/fx-service/services/currency-sync.service.ts`, `utils/frankfurter.client.ts`, `index.ts`, `test/currency-sync.service.test.ts`

Critères d'acceptation :
- [ ] Au démarrage puis toutes les 24 h, lit `/v2/currencies`, ne garde que `type = currency`, appelle `replaceAll`.
- [ ] Une réponse invalide ou un échec de Frankfurter est loggué (`logger.warn`), garde la liste en base et ne fait pas tomber le service.
- [ ] Tests : filtre des cryptos, retrait d'une monnaie disparue, échec de la source.

### T-05 · Route `GET /api/fx/currencies`

- **US** : US-01 · **Priorité** : MUST · **Points** : 2 · **Dépend de** : T-03 · **Commits** : —
- **Fichiers** : `apps/fx-service/routes/fx.routes.ts`, `controller/fx.controller.ts`, `services/fx.service.ts`, `API.md`, `test/fx.routes.test.ts`

Critères d'acceptation :
- [ ] Renvoie le catalogue lu en base, validé par le contrat ; catalogue vide = `[]`, pas d'erreur.
- [ ] Entrée de catalogue dans `apps/fx-service/API.md`.

### T-08 · Proxy du catalogue dans core-backend

- **US** : US-01 · **Priorité** : MUST · **Points** : 2 · **Dépend de** : T-05 · **Commits** : —
- **Fichiers** : `apps/core-backend/` (liste blanche du proxy), `env.ts` (`FX_SERVICE_URL`), `API.md`

Critères d'acceptation :
- [ ] `GET /api/fx/currencies` est relayée par core-backend aux utilisateurs connectés ; `/api/fx/rates` ne l'est pas (interne).
- [ ] `API.md` de core-backend à jour.

## Lot 2 — Taux

### T-06 · Route `GET /api/fx/rates`

- **US** : US-02 · **Priorité** : MUST · **Points** : 5 · **Dépend de** : T-01, T-02, T-03 · **Commits** : —
- **Fichiers** : `apps/fx-service/services/rates.service.ts`, `utils/frankfurter.client.ts`, `routes/fx.routes.ts`, `controller/fx.controller.ts`, `test/rates.service.test.ts`, `API.md`

Critères d'acceptation :
- [ ] Paramètres : paires `base/quote`, `start`, `end` ; valide la monnaie contre le catalogue de la base.
- [ ] Appel `/v2/rates` en base `EUR`, cache mémoire par (monnaie, plage), seconde tentative sur 502/503/504 ou délai.
- [ ] Taux croisé calculé par `crossRate` ; monnaie hors catalogue ou période avant `startDate` : `CURRENCY_NOT_COVERED` + `since`, jamais de taux inventé.
- [ ] Tests : taux croisé, monnaie identique, période non couverte, retry, cache.
- [ ] Un essai manuel contre la vraie API de Frankfurter est noté dans le bilan.

### T-07 · `packages/fx-client`

- **US** : US-02 · **Priorité** : MUST · **Points** : 3 · **Dépend de** : T-01 · **Commits** : —
- **Fichiers** : `packages/fx-client/{package.json,src/index.ts,AGENTS.md,test/}`

Critères d'acceptation :
- [ ] `FxClient` : `getRates(pairs, start, end)` et `getCurrencies()`, clé interne, délai, seconde tentative, réponse validée par le contrat ; interface `IFxClient` pour les faux des tests.
- [ ] Un échec lève une erreur dont le message porte le code stable de fx-service.

### T-09 · Engines : taux lus auprès de fx-service

- **US** : US-02 · **Priorité** : MUST · **Points** : 5 · **Dépend de** : T-06, T-07 · **Commits** : —
- **Fichiers** : `apps/backtest-engine/engine/backtest.fx.ts`, `services/backtest.service.ts`, `apps/risk-engine/engine/risk.utils.ts`, `services/risk.service.ts`, `test/`

Critères d'acceptation :
- [ ] Les deux engines lisent leurs taux par `FxClient`, plus de paires `EURxxx=X` demandées à market-service.
- [ ] La conversion garde sa forme (taux du jour, `rateOn`) ; les tests existants passent, adaptés.
- [ ] `fingerprintMarket` couvre les taux de fx-service.
- [ ] `fxPairSymbol` supprimé s'il n'a plus d'usage (grep).

## Lot 3 — Exploitation

### T-10 · Page Monitoring : ligne `fx-service`

- **US** : US-03 · **Priorité** : SHOULD · **Points** : 3 · **Dépend de** : T-02 · **Commits** : —
- **Fichiers** : `apps/core-backend/` (liste des services sondés), `apps/web/src/features/monitoring/`, `apps/web/messages/fr.json`, `en.json`, `COMPONENTS.md` de la feature

Critères d'acceptation :
- [ ] La page affiche `fx-service` avec son statut et l'âge de la dernière synchronisation (états « opérationnel » et « dégradé » de la maquette).
- [ ] Textes dans `messages/fr.json` et `en.json`.

### T-11 · E2E : faux fx-service et base `fx`

- **US** : US-03 · **Priorité** : MUST · **Points** : 3 · **Dépend de** : T-05, T-06 · **Commits** : —
- **Fichiers** : `apps/web/e2e/stack.ts`, `e2e/docker-compose.yml`, `e2e/fake-fx.ts`, `e2e/*.e2e.ts`

Critères d'acceptation :
- [ ] La stack jetable démarre une base `fx` et un faux fx-service à catalogue et taux fixes.
- [ ] Un parcours existant qui convertit une devise passe contre le faux service.
