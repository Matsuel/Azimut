# V1-25 · Observabilité : OpenTelemetry, traces, runbooks — User stories

> Sources : README racine : Observabilité (logs, métriques, dashboard minimal ; traces distribuées, alertes) ; objectif pédagogique 6.

## Point de départ

| Couche | Existant | Manque |
| --- | --- | --- |
| `packages/utils/src/logger.ts` | `Logger.here()` : logs texte, date en français. | Champs `traceId` et `executionId`, format JSON. |
| `packages/kafka/src/` | `KafkaProducer` (transmet déjà `headers`), `KafkaConsumer`, `createKafkaEvent`. | Écriture et lecture du contexte de trace. |
| `packages/http/src/` | Sondes `/liveness` et `/readiness` des cinq services backend (V1-16), serveur de sondes des workers. | Initialisation de la télémétrie, `/metrics`. |
| `packages/market-client/`, proxy de core-backend | Appels HTTP à market-service. | Transmission du contexte de trace. |
| `docker-compose.yml` | Kafka, PostgreSQL et Conduktor (interface Kafka). | Collecteur, Prometheus, stockage des traces, Grafana. |
| `deploy/` | Six charts de service, Kafka, PostgreSQL, Argo CD (V1-24). | Chart d'observabilité, variables du collecteur. |

## Hors périmètre

- Astreinte, escalade et plusieurs destinataires : une alerte part vers un seul canal.
- Traces du web (navigateur).
- ClickHouse ou stockage long terme des métriques.
- Chaos testing (V1-26).
- Recherche dans les logs (Loki) et masquage des secrets : V3-06.

## Décisions à valider

| # | Sujet | Proposition | Raison |
| --- | --- | --- | --- |
| D1 | Traces | OpenTelemetry (SDK Node), export OTLP | Standard ouvert ; un seul format pour les cinq services backend. |
| D2 | Métriques | Prometheus, pas d'outil propriétaire | Standard du déploiement Kubernetes (V1-24). |
| D3 | Corrélation | `traceId` dans les logs et les traces, `executionId` en attribut | Relie une simulation à ses logs sans changer le format des événements Kafka. |
| D4 | Stockage des traces | **À trancher avant T-06** : Tempo ou Jaeger (les deux noms cités par le README racine). Proposition : Tempo | Grafana, déjà retenu pour les métriques, lit Tempo sans second écran. |
| D6 | Canal d'alerte | **À trancher avant T-10** : webhook Discord (proposition), e-mail (demande un serveur d'envoi) ou autre messagerie | Un webhook se teste en local et sur le cluster sans compte payant ; son adresse est un secret. |

---

## User stories

### Lot 1 — Logs

#### US-01 · Suivre une simulation de bout en bout — MUST

**En tant que** mainteneur, **je veux** suivre une simulation de la requête HTTP jusqu'au résultat, avec le même identifiant **afin de** démontrer le parcours asynchrone à la soutenance.

Critères d’acceptation :
- [x] Une trace relie requête, message Kafka, traitement des workers et retour dans core-backend.
- [x] Les logs portent le même identifiant.

Tâches : T-01, T-02, T-03, T-04 (détail dans `TASKS.md`).

---

### Lot 2 — Traces

### Lot 3 — Métriques

#### US-02 · Voir l'état de la plateforme — MUST

**En tant que** mainteneur, **je veux** un tableau de bord avec simulations, lag et erreurs **afin de** détecter une panne avant qu'elle ne se voie.

Critères d’acceptation :
- [x] Le tableau affiche simulations par statut, lag et erreurs.
- [x] Les métriques arrivent dans Grafana en local et sur le cluster.

Tâches : T-05, T-06, T-07, T-09 (détail dans `TASKS.md`).

---

#### US-03 · Être prévenu d'une panne et savoir quoi faire — MUST

**En tant que** mainteneur, **je veux** recevoir une alerte avec son runbook **afin de** réagir sans surveiller l'écran ni chercher.

Critères d’acceptation :
- [x] Les alertes sont définies dans le dépôt ; chacune a son runbook.
- [x] Chaque seuil d'alerte est justifié.
- [ ] Une panne provoquée sur le cluster arrive au destinataire, puis son retour à la normale.

Tâches : T-08, T-10 (détail dans `TASKS.md`).

---

## Récapitulatif

| US | Titre | Priorité | Lot | Couches |
| --- | --- | --- | --- | --- |
| US-01 | Suivre une simulation de bout en bout | MUST | 1 | packages/utils, packages/http, packages/kafka, packages/market-client, les cinq services backend |
| US-02 | Voir l'état de la plateforme | MUST | 3 | packages/http, core-backend, engines, infra |
| US-03 | Être prévenu d'une panne et savoir quoi faire | MUST | 3 | infra, docs |
