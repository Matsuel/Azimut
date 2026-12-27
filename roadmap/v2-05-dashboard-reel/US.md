# V2-05 · Dashboard réel — User stories

> Sources : revue « client » du 2026-12-08, `apps/web/src/app/app/page.tsx` (page vide), `GET /api/backtest/stats` (`API.md`), maquettes `05 · Dashboard · à modifier (F31)` et variantes (section `756:26914`, validées le 2026-12-09).

## Point de départ

| Couche | Existant | Manque |
| --- | --- | --- |
| `apps/web/src/app/app/page.tsx` | `DashboardPage` : `PageHeader` seul | Feature web `dashboard` |
| `apps/core-backend` | `GET /api/backtest/stats`, `GET /api/backtest`, `GET /api/risk/:backtestId`, `GET /api/projection/:backtestId`, `GET /api/structured-products`, proxy `notifications/unread-count` | Agrégat `GET /api/dashboard`, règles de signaux |
| `packages/contracts` | `BacktestStats` et schémas de risque, projection, produit | `DashboardSummary` |
| `apps/web/src/features/backtest` | `useBacktestStats`, tableau de liste | Réutilisation des cellules de statut |

## Hors périmètre

- Graphique de valeur de portefeuilles (D4), marge cumulée des produits (D5).
- Personnalisation des cartes, widgets déplaçables : jamais demandé.
- Portefeuilles réels sur le dashboard : absents de la maquette validée. V2-01 est livrée avant cette feature : voir la question ouverte du `README.md`.

## Décisions à valider

Voir le tableau D1 à D6 du `README.md`.

---

## User stories

### Lot 1 — Agrégat

#### US-01 · Voir mon activité d'un coup d'œil — MUST

**En tant qu'** utilisateur, **je veux** voir quatre chiffres clés, mes derniers backtests, mes analyses récentes et mes produits **afin de** reprendre où je m'étais arrêté.

Critères d'acceptation :
- [ ] Quatre cartes : backtests (total, en cours, échoués), VaR de la dernière analyse (portefeuille et date), produits structurés (émis, brouillons), notifications non lues.
- [ ] Un tableau des 5 derniers backtests (période, CAGR, Sharpe, statut) et un bloc des analyses de risque et de projection récentes.
- [ ] Un tableau des produits (type, statut, juste valeur, marge) ; `<Dash />` quand la valeur n'existe pas.
- [ ] Toutes les valeurs viennent de `GET /api/dashboard` ; le web ne calcule rien.
- [ ] Les données calculées affichées portent une aide contextuelle (`InfoHint`, entrées `glossary.<clé>` FR et EN).
- [ ] Chaque montant s'affiche dans la monnaie portée par la donnée (V2-04).

Tâches : T-01, T-02, T-04, T-05, T-06, T-08, T-10.

#### US-02 · Savoir ce qui demande mon attention — MUST

**En tant qu'** utilisateur, **je veux** une liste « À surveiller » **afin de** ne pas rater une contrainte non respectée, un backtest échoué ou un produit près de sa barrière.

Critères d'acceptation :
- [ ] Signaux : contrainte de risque non respectée, backtest en échec, produit dont le niveau est proche de la barrière ; un administrateur voit aussi un service dégradé.
- [ ] Chaque signal porte un niveau (critique, avertissement, information), un titre, un détail chiffré et un lien vers l'écran concerné.
- [ ] Aucun signal : l'état « rien à signaler » s'affiche.
- [ ] Les règles et seuils vivent dans un service de core-backend, testés.

Tâches : T-03, T-06, T-08.

### Lot 2 — États

#### US-03 · Un premier passage guidé — MUST

**En tant que** nouvel utilisateur, **je veux** être guidé vers mon premier backtest **afin de** ne pas arriver sur une page vide.

Critères d'acceptation :
- [ ] Sans backtest, le dashboard montre les cartes à `—` et trois étapes : choisir un actif, lancer un backtest, lire le risque.
- [ ] Un bloc « Aller plus loin » mène à Taux, Options et Structuration.
- [ ] Dès le premier backtest, l'écran rempli remplace les premiers pas, sans recharger à la main.

Tâches : T-07, T-09, T-10.

#### US-04 · Chargement et erreurs partielles — SHOULD

**En tant qu'** utilisateur, **je veux** voir un chargement lisible et qu'une carte en échec ne bloque pas les autres **afin de** rester informé même si un service ralentit.

Critères d'acceptation :
- [ ] L'état de chargement reprend la maquette `05.3` (squelettes).
- [ ] Un bloc `null` affiche son erreur et un bouton « Réessayer » sans toucher aux autres.

Tâches : T-07, T-10.

---

## Récapitulatif

| US | Titre | Priorité | Lot | Couches |
| --- | --- | --- | --- | --- |
| US-01 | Voir mon activité d'un coup d'œil | MUST | 1 | contracts, core-backend, web |
| US-02 | Savoir ce qui demande mon attention | MUST | 1 | core-backend, web |
| US-03 | Un premier passage guidé | MUST | 2 | web |
| US-04 | Chargement et erreurs partielles | SHOULD | 2 | web |
