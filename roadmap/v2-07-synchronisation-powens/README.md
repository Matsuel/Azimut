# V2-07 · Synchronisation des comptes de bourse par Powens

- **Statut** : Planifiée
- **Roadmap** : hors « Roadmap annuelle » — demande du 2026-12-08 (V2, priorité 8) ; concrétise l'extension « agrégateur DSP2 » du 2026-11-25
- **Période** : à fixer au démarrage
- **Branche / PR** : `feat/v2-07-synchronisation-powens`
- **Points** : 75 (MUST 68, SHOULD 7) — prévus
- **Maquettes** : section Figma `764:28137` : `47.4 · Connecter un compte de bourse` (`764:28677`), `47.5 · Portefeuille synchronisé` (`764:28826`), `48.5 · Paramètres · Connexions bancaires` (`764:29127`) — proposées
- **Écrans modifiés** : `47.1 · Portefeuille · positions` (`761:28049`, feature V2-01) : positions en lecture seule, bouton « Synchroniser maintenant », alerte de consentement — copie `47.5` dessinée ; `47 · Portefeuilles` (`761:27608`) : bouton « Connecter un compte de bourse » (à dessiner avec la copie `· à modifier (F33)`) ; `06 · Paramètres` : onglet « Connexions » — copie dessinée
- **Dépend de** : V2-01 (portefeuille réel, source `AGGREGATOR`), V2-02 (offre Pro), V1-15 (notifications). Le webhook de Powens exige une URL publique HTTPS : mise en service sur un environnement déployé (V1-23, V1-24) ; en local, par tunnel.

## Objectif

L'utilisateur connecte son PEA ou son compte-titres : ses positions arrivent seules et restent à jour, sans export CSV ni ressaisie. Le laboratoire analyse alors son vrai portefeuille avec le risque et la projection existants. C'est la bascule de la V1 (je décris ce que je détiens) à la V2 (Azimut le sait déjà).

## Comment

Powens est l'agrégateur DSP2 : l'utilisateur est redirigé vers son interface (webview), saisit ses identifiants **chez Powens**, jamais chez Azimut. Azimut reçoit un identifiant de connexion et lit les investissements en lecture seule. Un module de core-backend porte le client Powens, la table `BankConnection` et le webhook ; les positions reçues alimentent `PortfolioPosition` avec la source `AGGREGATOR` (feature V2-01). L'analyse, le risque et la projection ne changent pas.

## Décisions

| # | Décision | Raison | Trace |
| --- | --- | --- | --- |
| D1 | Powens, lecture seule, aucun ordre | Choix du 2026-11-25 ; hors périmètre : passer des ordres. | `US.md` |
| D2 | Offre Pro seulement (5 connexions) | Chaque connexion coûte ; c'est l'argument de l'offre payante (V2-02). | `US.md` |
| D3 | Positions `AGGREGATOR` non modifiables à la main | Sinon la prochaine synchronisation écrase la saisie. | `US.md` |
| D4 | Module de core-backend, pas un nouveau service | Faible volume, une seule base ; un service dédié est une extraction ultérieure. | `US.md` |
| D5 | Synchronisation par webhook, plus un bouton manuel | Le webhook garde les données fraîches, le bouton lève le doute. | `US.md` |
| D6 | Jetons chiffrés en base (clé en env), jamais loggués | Un jeton Powens donne accès aux données bancaires. | `US.md` |
| D7 | Un consentement bancaire expire : la durée réelle est lue chez Powens (spike T-01), pas supposée ; notification à l'approche de l'expiration | Sans renouvellement la synchronisation s'arrête sans bruit ; la durée de 180 jours évoquée au départ n'est pas confirmée par la documentation de Powens. | `US.md` |
| D8 | Déconnecter détache le portefeuille : positions conservées en `MANUAL` | L'utilisateur ne perd pas son analyse ; à valider. | `US.md` |
| D9 | ISIN résolu par la recherche de market-service ; non résolu = position « non valorisée » | Même règle que l'import CSV (V2-01, D3). | `US.md` |
| D10 | Suppression de compte et réinitialisation révoquent les connexions chez Powens | Droit à l'effacement (V2-02). | `US.md` |
| D11 | Mode de synchronisation : webhook `CONNECTION_SYNCED` en voie principale, rapprochement nocturne en filet de sécurité, synchronisation à la demande | Powens recommande les webhooks plutôt que l'interrogation répétée ; un webhook peut être perdu, le rapprochement le rattrape sans coût continu. | `US.md` |
| D12 | Le webhook ne traite rien : il vérifie la signature, enregistre l'événement (boîte de réception idempotente) et publie `bank.sync.requested` ; un consommateur fait la synchronisation | Réponse rapide à Powens, rejeu sûr (Kafka at-least-once, ADR 0006), reprise après panne. | `US.md` |
| D13 | Une synchronisation est un instantané daté : un instantané plus ancien que le dernier appliqué est ignoré | Les événements peuvent arriver dans le désordre ; jamais de retour à un état ancien. | `US.md` |
| D14 | Porte d'entrée « go / no-go » au spike : si les PEA ou les courtiers visés ne sont pas couverts, ou si le coût par connexion dépasse la marge de l'offre Pro, la feature s'arrête et l'import CSV (V2-01) reste la voie | Couverture et tarif de Powens ne sont pas publics : ne pas construire 75 points sur une hypothèse. | `US.md` |

## Écarts au plan

Aucun (planification). Les détails de l'API Powens (jeton, webview, investissements, signature du webhook, durée du consentement, couverture des PEA, tarif par connexion) sont vérifiés par le spike T-01, pas supposés ici. Recherche du 2026-12-09 : Powens documente un webhook `CONNECTION_SYNCED` dont la charge contient les investissements trouvés et recommande les webhooks à l'interrogation répétée ; il annonce un rafraîchissement quotidien des données d'actifs, jusqu'à quatre par jour pour certains établissements ; son tarif n'est pas public et la couverture des PEA n'est pas confirmée.

## Bilan

Clôture seulement.

## Fichiers

- [`US.md`](US.md) — user stories et critères d'acceptation
- [`TASKS.md`](TASKS.md) — tâches, points, dépendances
