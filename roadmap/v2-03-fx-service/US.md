# V2-03 · fx-service : catalogue des monnaies et taux de change — User stories

> Sources : demande du PO du 2026-11-29 (monnaie de base, taux sans limite de monnaies), `roadmap/v1-11-dividendes-splits-devise/` (conversion EUR actuelle), `roadmap/v1-16-monitoring/` (sondes), maquette `09 · Monitoring · à modifier (F29)`. API Frankfurter v2 relue le 2026-12-22.

## Point de départ

| Couche | Existant | Manque |
| --- | --- | --- |
| `packages/utils/src/fx.ts` | `REFERENCE_CURRENCY = "EUR"`, `fxPairSymbol`, `rateOn` | Taux croisé `crossRate`, devise de référence plus codée en dur (feature V2-04) |
| `apps/backtest-engine/engine/backtest.fx.ts` | `foreignCurrencies`, `toReferenceCurrency` (paires `EURxxx=X` de Yahoo) | Taux lus auprès de fx-service |
| `apps/risk-engine` | `engine/risk.utils.ts`, `services/risk.service.ts` (mêmes paires Yahoo) | Idem |
| `apps/market-service` | `utils/currency.ts` (`toMajorCurrency`) pour les sous-unités | Rien : les sous-unités restent du ressort des cours |
| `packages/market-client` | Client modèle (clé interne, délai, seconde tentative) | `packages/fx-client` |
| `packages/contracts` | `market.ts` (devise de cotation par symbole, ISO 4217) | `fx.ts` : catalogue, taux, erreurs |
| `apps/core-backend` | Proxy vers market-service avec liste blanche ; valorisation du portefeuille réel (V2-01, livrée avant) | Proxy du catalogue de fx-service ; taux de la valorisation par `FxClient` |
| `apps/web/src/features/monitoring`, `packages/contracts/src/monitoring.ts` | Lignes de service lues par `/readiness` ; dépendances en `ok` ou `down` seulement | Ligne `fx-service`, date de dernière synchronisation |
| Base de données | `trading`, `notifications` | Base `fx` (table `Currency`) |
| CI et `deploy/` | Listes d'apps écrites en dur (`ci.yml`, `images.yml`, `bump-tags.sh`, Argo CD) | `fx-service` partout (T-12) |

## Hors périmètre

- Choix de la monnaie par l'utilisateur et propagation dans les moteurs : feature V2-04.
- Cryptos, métaux, taux de change intrajournaliers.
- Stockage des taux en base (décision D3).
- Second fournisseur de taux de repli.

## Décisions à valider

Voir le tableau « Décisions » du `README.md` (D1 à D8), toutes validées par le PO le 2026-11-29 en conversation sauf D7 et D8, proposées.

---

## User stories

### Lot 1 — Service et catalogue

#### US-01 · Connaître les monnaies disponibles — MUST

**En tant qu'** utilisateur, **je veux** une liste des monnaies ISO avec leur date de début d'historique **afin de** choisir une monnaie qui couvre mes périodes.

Critères d'acceptation :
- [ ] `GET /api/fx/currencies` renvoie code, nom, symbole, `startDate` et `endDate` de chaque monnaie, lus en base, triés par code.
- [ ] Aucune crypto dans la liste.
- [ ] La liste reste servie quand Frankfurter est injoignable.
- [ ] La liste est synchronisée au démarrage puis une fois par jour ; une monnaie disparue de la source est retirée.

Tâches : T-01, T-02, T-03, T-04, T-05, T-08, T-12.

### Lot 2 — Taux

#### US-02 · Obtenir un taux fiable entre deux monnaies — MUST

**En tant que** moteur de calcul, **je veux** les taux journaliers entre deux monnaies quelconques sur une période **afin de** convertir les montants sans passer par Yahoo.

Critères d'acceptation :
- [ ] `GET /api/fx/rates` renvoie, par paire demandée, une série `{ date, close }` en unités de la monnaie cotée pour 1 de la monnaie de base de la paire.
- [ ] Un taux croisé (`GBP/USD`) vaut `EUR→USD / EUR→GBP` du même jour.
- [ ] Une monnaie inconnue ou une période non couverte lève `CURRENCY_NOT_COVERED` (avec `since`), sans extrapolation.
- [ ] Un appel échoué sur 502/503/504 ou délai est retenté une fois.
- [ ] backtest-engine et risk-engine lisent leurs taux par `FxClient` ; aucune paire `EURxxx=X` ne passe plus par Yahoo.
- [ ] Le parcours E2E d'un actif en devise étrangère tourne avec un faux fx-service à taux fixes.

Tâches : T-01, T-06, T-07, T-09, T-11, T-12.

### Lot 3 — Exploitation

#### US-03 · Voir l'état du service de change — SHOULD

**En tant qu'** administrateur, **je veux** voir `fx-service` sur la page Monitoring **afin de** savoir si le catalogue est à jour.

Critères d'acceptation :
- [ ] `GET /liveness` répond toujours `200` ; `GET /readiness` répond `200` ou `503` avec `checks` (base, fraîcheur du catalogue).
- [ ] La page Monitoring affiche `fx-service` avec son statut et l'âge de la dernière synchronisation (maquette `09 · Monitoring · à modifier (F29)`).

Tâches : T-10.

---

## Récapitulatif

| US | Titre | Priorité | Lot | Couches |
| --- | --- | --- | --- | --- |
| US-01 | Connaître les monnaies disponibles | MUST | 1 | contracts, fx-service, core-backend, infra |
| US-02 | Obtenir un taux fiable entre deux monnaies | MUST | 2 | fx-service, packages, backtest-engine, risk-engine, core-backend, e2e, infra |
| US-03 | Voir l'état du service de change | SHOULD | 3 | contracts, core-backend, web |
