# V2-01 · Portefeuille réel : positions, import et analyse

- **Statut** : Planifiée
- **Roadmap** : hors « Roadmap annuelle » — idée du 2026-11-25 (agrégateur de comptes, volet « portefeuille réel »)
- **Période** : à fixer au démarrage de la feature
- **Branche / PR** : `feat/portefeuille-reel` — PR à ouvrir
- **Points** : 53 (MUST 51, SHOULD 2) — prévus (50 au plan initial ; révisé le 2026-12-22)
- **Maquettes** : section Figma `761:27607` : `47 · Portefeuilles` (`761:27608`), `47.1 · Portefeuille · positions` (`761:28049`), `47.2 · Ajouter une position` (`762:27513`), `47.3 · Importer un relevé · résultat` (`762:27720`) — proposées, à valider
- **Écrans modifiés** : sidebar (`constants/sidebar.tsx`, entrée « Portefeuille ») — à dessiner ; point d'entrée vers les pages Risque et Projection depuis un portefeuille — à trancher (US-05)
- **Dépend de** : V1-13 (risque), V1-14 (projection) et V1-11 (taux de change) livrées. Prépare V2-02 (limites par offre).

## Objectif

L'utilisateur décrit son vrai portefeuille (par exemple un PEA avec trois ETF : symbole, quantité, prix de revient), en saisie ou par import d'un relevé CSV, et le laboratoire travaille directement dessus : valeur actuelle, poids, risque et projection Monte Carlo. Il n'a plus à reconstruire à la main une allocation de backtest pour savoir où il en est.

## Comment

Le portefeuille réel est un nouveau jeu de données de `core-backend`, pas un nouveau moteur. Le modèle `Portfolio` existant (conteneur par utilisateur, hérité du paper trading) reçoit des `PortfolioPosition`. La valeur et les poids sont calculés par un service de `core-backend` avec le `MarketClient` (cours et change de la feature V1-11). L'**analyse** crée un `Backtest` à partir des poids actuels et de la valeur actuelle (D5) : le backtest, le risque et la projection existants se déclenchent sans changement de moteur ni de contrat Kafka. Le web affiche les valeurs reçues.

Une position porte sa `source` (`MANUAL` ou `IMPORT`). Une source `AGGREGATOR` (connexion bancaire DSP2) viendra dans une feature ultérieure ; le modèle n'a rien à changer pour l'accueillir, seule l'énumération s'étend.

## Décisions

| # | Décision | Raison | Trace |
| --- | --- | --- | --- |
| D1 | **Modèle** : réutiliser `Portfolio` et ajouter `PortfolioPosition` ; `TradingAccount` reste pour le paper trading | Évite un second conteneur ; la réinitialisation des données (V1-fix-10) supprime déjà les portefeuilles, les positions suivent en cascade. | `US.md` (à valider) |
| D2 | **Position** : symbole, quantité, prix de revient optionnel, ISIN conservé s'il vient de l'import, source ; 50 positions au plus | Le minimum pour valoriser et calculer la plus-value. | `US.md` (à valider) |
| D3 | **ISIN** : résolu par la recherche de `market-service` si Yahoo le permet ; un ISIN non résolu rejette la ligne, jamais deviné | Un mauvais mapping fausserait le portefeuille ; vérification en T-03. | `US.md` (à valider) |
| D4 | **Valorisation côté backend** (`MarketClient`, EUR via la feature V1-11) ; poids arrondis au pourcent | `BacktestAllocation.weight` est `Decimal(3,2)` (feature V1-08, D2) ; le web n'affiche que ce que l'API renvoie. | `US.md` (à valider) |
| D5 | **Analyse = un backtest créé depuis le portefeuille** (poids actuels appliqués à l'historique) | Risque et projection existent déjà et partent d'un backtest ; zéro nouveau moteur. | `US.md` (à valider) |
| D6 | **Lien analyse → portefeuille** : `Backtest.portfolioId` nullable | Retrouver la dernière analyse ; champ nullable pour les backtests existants. | `US.md` (à valider) |
| D7 | **Historique court** : comportement de la feature V1-12, aucune règle ajoutée | Pas de seconde règle à maintenir. | `US.md` (à valider) |

## Écarts au plan

Révision du 2026-12-22 : plan relu contre le code avant de démarrer (50 → 53 points).

- **T-15 ajoutée** (2 points) : avec 50 positions, une seule paire de change fait dépasser la limite de 50 symboles de market-service, et un symbole inconnu fait échouer toute la lecture.
- **T-09** (3 → 5 points) : aucune tâche ne créait, renommait ni supprimait un portefeuille à l'écran.
- **T-12** (3 → 2 points) : les adresses vers Risque et Projection d'un backtest existent déjà dans `routes`.
- **T-14** : la réinitialisation oublie aussi les produits structurés de V1-21 ; corrigé au même endroit.
- **Accès** : un portefeuille d'un autre utilisateur répond `403`, comme le reste de l'API, et non `404`.
- Formule de la plus-value écrite, limite de débit sur l'analyse, états chargement, erreur et vide, fichier `error.ts`. Chemin critique recalculé (29 points).

## Bilan

Rétro et clôture seulement.

## Fichiers

- [`US.md`](US.md) — user stories et critères d'acceptation
- [`TASKS.md`](TASKS.md) — tâches, points, dépendances
