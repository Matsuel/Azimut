# 33 · Synchronisation des comptes de bourse par Powens

- **Statut** : Planifiée
- **Roadmap** : hors « Roadmap annuelle » — demande du 2026-12-08 (V2, priorité 8) ; concrétise l'extension « agrégateur DSP2 » du 2026-11-25
- **Période** : à fixer au démarrage
- **Branche / PR** : `feat/33-synchronisation-powens`
- **Points** : 69 (MUST 62, SHOULD 7) — prévus
- **Maquettes** : section Figma `764:28137` : `47.4 · Connecter un compte de bourse` (`764:28677`), `47.5 · Portefeuille synchronisé` (`764:28826`), `48.5 · Paramètres · Connexions bancaires` (`764:29127`) — proposées
- **Écrans modifiés** : `47.1 · Portefeuille · positions` (`761:28049`, feature 27) : positions en lecture seule, bouton « Synchroniser maintenant », alerte de consentement — copie `47.5` dessinée ; `47 · Portefeuilles` (`761:27608`) : bouton « Connecter un compte de bourse » (à dessiner avec la copie `· à modifier (F33)`) ; `06 · Paramètres` : onglet « Connexions » — copie dessinée
- **Dépend de** : 27 (portefeuille réel, source `AGGREGATOR`), 28 (offre Pro), 15 (notifications). Le webhook de Powens exige une URL publique HTTPS : mise en service sur un environnement déployé (23, 24) ; en local, par tunnel.

## Objectif

L'utilisateur connecte son PEA ou son compte-titres : ses positions arrivent seules et restent à jour, sans export CSV ni ressaisie. Le laboratoire analyse alors son vrai portefeuille avec le risque et la projection existants. C'est la bascule de la V1 (je décris ce que je détiens) à la V2 (Azimut le sait déjà).

## Comment

Powens est l'agrégateur DSP2 : l'utilisateur est redirigé vers son interface (webview), saisit ses identifiants **chez Powens**, jamais chez Azimut. Azimut reçoit un identifiant de connexion et lit les investissements en lecture seule. Un module de core-backend porte le client Powens, la table `BankConnection` et le webhook ; les positions reçues alimentent `PortfolioPosition` avec la source `AGGREGATOR` (feature 27). L'analyse, le risque et la projection ne changent pas.

## Décisions

| # | Décision | Raison | Trace |
| --- | --- | --- | --- |
| D1 | Powens, lecture seule, aucun ordre | Choix du 2026-11-25 ; hors périmètre : passer des ordres. | `US.md` |
| D2 | Offre Pro seulement (5 connexions) | Chaque connexion coûte ; c'est l'argument de l'offre payante (28). | `US.md` |
| D3 | Positions `AGGREGATOR` non modifiables à la main | Sinon la prochaine synchronisation écrase la saisie. | `US.md` |
| D4 | Module de core-backend, pas un nouveau service | Faible volume, une seule base ; un service dédié est une extraction ultérieure. | `US.md` |
| D5 | Synchronisation par webhook, plus un bouton manuel | Le webhook garde les données fraîches, le bouton lève le doute. | `US.md` |
| D6 | Jetons chiffrés en base (clé en env), jamais loggués | Un jeton Powens donne accès aux données bancaires. | `US.md` |
| D7 | Consentement DSP2 de 180 jours : notification à l'approche de l'expiration | Sans renouvellement la synchronisation s'arrête sans bruit. | `US.md` |
| D8 | Déconnecter détache le portefeuille : positions conservées en `MANUAL` | L'utilisateur ne perd pas son analyse ; à valider. | `US.md` |
| D9 | ISIN résolu par la recherche de market-service ; non résolu = position « non valorisée » | Même règle que l'import CSV (27, D3). | `US.md` |
| D10 | Suppression de compte et réinitialisation révoquent les connexions chez Powens | Droit à l'effacement (28). | `US.md` |

## Écarts au plan

Aucun (planification). Les détails de l'API Powens (jeton, webview, investissements, signature du webhook) sont vérifiés par le spike T-01, pas supposés ici.

## Bilan

Clôture seulement.

## Fichiers

- [`US.md`](US.md) — user stories et critères d'acceptation
- [`TASKS.md`](TASKS.md) — tâches, points, dépendances
