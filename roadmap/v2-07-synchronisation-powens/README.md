# V2-07 · Synchronisation des comptes de bourse par Powens

- **Statut** : Planifiée
- **Roadmap** : hors « Roadmap annuelle » — demande du 2026-12-08 (V2, priorité 8) ; concrétise l'extension « agrégateur DSP2 » du 2026-11-25
- **Période** : à fixer au démarrage
- **Branche / PR** : `feat/v2-07-synchronisation-powens`
- **Points** : 73 (MUST 66, SHOULD 7) — prévus
- **Maquettes** : section Figma `764:28137` : `47.4 · Connecter un compte de bourse` (`764:28677`), `47.5 · Portefeuille synchronisé` (`764:28826`), `48.5 · Paramètres · Connexions bancaires` (`764:29127`) — proposées
- **Écrans modifiés** : `47.1 · Portefeuille · positions` (`761:28049`, feature V2-01) : positions en lecture seule, bouton « Synchroniser maintenant », alerte de consentement — copie `47.5` dessinée ; `47 · Portefeuilles` (`761:27608`) : bouton « Connecter un compte de bourse » (à dessiner avec la copie `· à modifier (F33)`) ; `06 · Paramètres` : onglet « Connexions » — copie dessinée
- **Dépend de** : V2-01 (portefeuille réel, source `AGGREGATOR`), V2-02 (offre Pro), V1-15 (notifications). V3-07 (journal d'audit : connexion et révocation). Le webhook de Powens exige une URL publique HTTPS : l'environnement `dev` de V1-24 est un cluster local en HTTP, la mise en service attend un hébergement public ; en local, par tunnel.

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
| D14 | Porte d'entrée « go / no-go » au spike : si les PEA ou les courtiers visés ne sont pas couverts, ou si le coût par connexion dépasse la marge de l'offre Pro, la feature s'arrête et l'import CSV (V2-01) reste la voie | Couverture et tarif de Powens ne sont pas publics : ne pas construire 73 points sur une hypothèse. | `US.md` |

## Écarts au plan

Révision du 2026-12-22 : plan comparé au code et à la documentation de Powens. Le webhook était décrit deux fois (T-07 et T-16) : il est dans T-16. Les tests rejoignent la tâche du comportement (règle `AGENTS.md`) ; T-13 porte maintenant la révocation à la suppression du compte et à la réinitialisation (D10), qu'aucune tâche ne réalisait. Le chiffrement (T-15) passe avant le premier jeton stocké (T-05). T-06 et T-10 (8 points) découpées : T-18 (ISIN) et T-19 (portefeuille synchronisé). Notifications aux noms du contrat (`BANK_CONSENT_EXPIRING`, `BANK_SYNC_FAILED`), avec catégorie et rendu web. Le rapprochement suit le modèle existant (intervalle dans `index.ts`, garde en base) au lieu d'un `CronJob`. Total de 75 à 73 points.

Vérifié le 2026-12-22 dans la documentation de Powens ([webhooks](https://docs.powens.com/documentation/integration-guides/webhooks), [connexions](https://docs.powens.com/api-reference/user-connections/connections)) : les webhooks n'existent que pour un utilisateur permanent, donc avec un jeton par utilisateur et non par connexion ; la signature est `BI-Signature`, un HMAC-SHA256 de « méthode.chemin.date.corps brut », avec la date dans `BI-Signature-Date` ; `id_webhook_data` identifie l'événement ; une réponse autre que 2XX est renvoyée plus tard ; aucun événement n'annonce la fin du consentement, elle se lit dans le champ `expire` de la connexion.

Les détails de l'API Powens (jeton, webview, investissements, signature du webhook, durée du consentement, couverture des PEA, tarif par connexion) sont vérifiés par le spike T-01, pas supposés ici. Recherche du 2026-12-09 : Powens documente un webhook `CONNECTION_SYNCED` dont la charge contient les investissements trouvés et recommande les webhooks à l'interrogation répétée ; il annonce un rafraîchissement quotidien des données d'actifs, jusqu'à quatre par jour pour certains établissements ; son tarif n'est pas public et la couverture des PEA n'est pas confirmée.

## Bilan

Clôture seulement.

## Fichiers

- [`US.md`](US.md) — user stories et critères d'acceptation
- [`TASKS.md`](TASKS.md) — tâches, points, dépendances
