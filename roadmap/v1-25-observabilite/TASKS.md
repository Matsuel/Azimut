# V1-25 · Observabilité : OpenTelemetry, traces, runbooks — Tâches

> Décisions : `US.md`. Échelle de points, statuts et définition de terminé commune : [`roadmap/README.md`](../README.md). Points prévus. Plan révisé le 2026-12-22 (voir « Écarts au plan » du README).

## Synthèse

| Tâche | Titre | US | Couche | Priorité | Points | Dépend de | Commits |
| --- | --- | --- | --- | --- | --- | --- | --- |
| T-01 | Logger structuré avec identifiant de trace | US-01 | packages/utils | MUST | 3 | T-02 | `04c52ab` |
| T-02 | Socle OpenTelemetry partagé et traces HTTP | US-01 | packages/http, core-backend, market-service, notification-service | MUST | 5 | — | `759c266` |
| T-03 | Propagation de la trace dans Kafka | US-01 | packages/kafka | MUST | 5 | T-02 | `eb4c912` |
| T-04 | Spans des consommateurs et des appels entre services | US-01 | backtest-engine, risk-engine, core-backend, notification-service, packages/market-client | MUST | 5 | T-03 | `1f54359` |
| T-05 | Métriques : simulations, durée, erreurs, lag | US-02 | packages/http, core-backend, engines | MUST | 5 | T-02 | `22f2ca9` |
| T-06 | Collecteur, Prometheus, traces et Grafana en local | US-02 | infra | MUST | 3 | T-02 | `5523d6d` |
| T-07 | Tableau de bord versionné : simulations, lag, erreurs | US-02 | infra | MUST | 3 | T-05, T-06 | `afd2877` |
| T-08 | Règles d'alerte et un runbook par alerte | US-03 | infra, docs | MUST | 3 | T-07 | `1ba55f6`, `4065367` |
| T-09 | La même chaîne sur le cluster (chart, Argo CD, variables) | US-02 | infra | MUST | 5 | T-07 | `7e76cbf`, `cee1d11` |
| T-10 | Envoi des alertes et preuve de réception | US-03 | infra, docs | MUST | 3 | T-08, T-09 | `615d9a7`, `3c5e777` |

**Total** : 40 points — MUST 40.

| Lot | Tâches | Points |
| --- | --- | --- |
| 1. Logs | T-01 | 3 |
| 2. Traces | T-02 → T-04 | 15 |
| 3. Métriques et alertes | T-05 → T-10 | 22 |

**Chemin critique** (21 points) : T-02 → T-05 → T-07 → T-09 → T-10. T-02 porte le risque : le SDK OpenTelemetry vise Node, les services tournent sous Bun. T-03 : modifier les headers Kafka touche tous les consommateurs ; le test de non-régression sur l'enveloppe doit passer avant.

**Parallélisable** : T-02 d'abord ; T-01, T-03, T-05 et T-06 ensuite ; T-08 et T-09 après T-07 ; T-10 en dernier.

## Graphe des dépendances

```mermaid
flowchart LR
    T01[T-01 Logger structuré avec identifiant de trace]
    T02[T-02 Socle OpenTelemetry partagé et traces HTTP]
    T03[T-03 Propagation de la trace dans Kafka]
    T04[T-04 Spans des consommateurs et des appels entre services]
    T05[T-05 Métriques  simulations, durée, erreurs, lag]
    T06[T-06 Collecteur, Prometheus, traces et Grafana en local]
    T07[T-07 Tableau de bord versionné  simulations, lag, erreurs]
    T08[T-08 Règles d'alerte et runbooks]
    T09[T-09 La même chaîne sur le cluster]
    T10[T-10 Envoi des alertes]
    T02 --> T01
    T02 --> T03
    T03 --> T04
    T02 --> T05
    T02 --> T06
    T05 --> T07
    T06 --> T07
    T07 --> T08
    T07 --> T09
    T08 --> T10
    T09 --> T10
```

---

## Lot 1 — Logs

### T-01 · Logger structuré avec identifiant de trace

- **US** : US-01 · **Priorité** : MUST · **Points** : 3 · **Dépend de** : T-02 · **Commits** : `04c52ab`
- **Fichiers** : `packages/utils/src/logger.ts`, `packages/utils/test/`

Critères d’acceptation :
- [x] Chaque ligne de log écrite dans un span porte son `traceId` et, si présent, `executionId` ; `Logger.here()` ne change pas pour ses appelants.
- [x] Format JSON en production, lisible en développement.
- [x] Hors périmètre : masquage des secrets, `LOG_FORMAT` et `requestId` sont dans V3-06 (T-01, T-02). Si V3-06 est livrée avant, cette tâche n'ajoute que `traceId`.

## Lot 2 — Traces

### T-02 · Socle OpenTelemetry partagé et traces HTTP

- **US** : US-01 · **Priorité** : MUST · **Points** : 5 · **Dépend de** : — · **Commits** : `759c266`
- **Fichiers** : `packages/http/src/telemetry.ts` (les cinq services backend en dépendent déjà), `apps/*/env.ts`, `apps/*/index.ts`, `apps/*/.env.example`

Critères d’acceptation :
- [x] À vérifier en premier : un span créé sous Bun arrive au collecteur. L'instrumentation automatique du SDK s'appuie sur le chargement de modules de Node ; si elle ne prend pas sous Bun, les spans sont posés à la main dans `packages/http` et `packages/kafka`. Résultat (2026-12-30) : sous Bun 1.4.2, l'instrumentation automatique crée le span HTTP mais aucun span Express (pas de nom de route) ; spans posés à la main.
- [x] Une seule initialisation, partagée : aucun service ne recopie la configuration du SDK.
- [x] Chaque requête HTTP des trois services Express produit un span (routes de sonde exclues) ; export OTLP vers un collecteur.
- [x] Adresse du collecteur lue dans `env.ts`, facultative : absente, rien n'est exporté et le service démarre (tests, E2E, poste sans collecteur). Collecteur injoignable : le service continue.
- [x] Les spans en attente sont envoyés à l'arrêt (`onShutdown`).

### T-03 · Propagation de la trace dans Kafka

- **US** : US-01 · **Priorité** : MUST · **Points** : 5 · **Dépend de** : T-02 · **Commits** : `eb4c912`
- **Fichiers** : `packages/kafka/src/kafka.producer.ts` (transmet déjà `headers`), `kafka.consumer.ts`, `packages/kafka/test/`

Critères d’acceptation :
- [x] Le contexte de trace part dans les headers du message ; `KafkaConsumer` le relit et le rend actif pendant le handler.
- [x] `createKafkaEvent` ne change pas de forme (enveloppe inchangée).
- [x] Un message sans header, ou avec un header illisible, est traité comme avant (test).

### T-04 · Spans des consommateurs et des appels entre services

- **US** : US-01 · **Priorité** : MUST · **Points** : 5 · **Dépend de** : T-03 · **Commits** : `1f54359`
- **Fichiers** : `apps/{backtest-engine,risk-engine,core-backend,notification-service}/consumers/`, `packages/market-client/src/`, proxy de core-backend

Critères d’acceptation :
- [x] Le traitement d'un `backtest.requested` apparaît dans la même trace que la requête HTTP, puis `backtest.completed`, `risk.completed`, `projection.completed` et `notification.requested`.
- [x] Les appels HTTP à market-service (moteurs par `MarketClient`, web par le proxy de core-backend) transmettent le contexte de trace.
- [x] Le span porte `executionId` en attribut (D3) ; un échec du handler marque le span en erreur.

## Lot 3 — Métriques

### T-05 · Métriques : simulations, durée, erreurs, lag

- **US** : US-02 · **Priorité** : MUST · **Points** : 5 · **Dépend de** : T-02 · **Commits** : `22f2ca9`
- **Fichiers** : `packages/http/src/probes.ts` (serveur des sondes, seul port des deux workers), `apps/core-backend/`, `apps/backtest-engine/`, `apps/risk-engine/`

Critères d’acceptation :
- [x] Compteurs par statut, histogramme de durée, taux d'erreur HTTP et lag de consumer exposés en Prometheus.
- [x] `GET /metrics` répond sur le port des sondes des cinq services et n'est pas joignable par l'ingress.
- [x] Le lag a une seule source, la même en local et sur le cluster (exporter Kafka ou client d'administration de kafkajs) ; le choix est écrit dans le README de la feature.
- [x] `executionId` et `userId` ne sont jamais des étiquettes de métrique (une série par valeur).

### T-06 · Collecteur, Prometheus, traces et Grafana en local

- **US** : US-02 · **Priorité** : MUST · **Points** : 3 · **Dépend de** : T-02 · **Commits** : `5523d6d`
- **Fichiers** : `docker-compose.yml` (profil séparé : `bun run dev` n'en a pas besoin), `infra/observability/`

Critères d’acceptation :
- [x] Les métriques et les traces arrivent dans Grafana en local ; les sources de données sont déclarées par fichier, sans clic.
- [x] Les services tournent sur le poste (`bun run dev`) et sont lus par Prometheus depuis son conteneur.

### T-07 · Tableau de bord versionné : simulations, lag, erreurs

- **US** : US-02 · **Priorité** : MUST · **Points** : 3 · **Dépend de** : T-05, T-06 · **Commits** : `afd2877`
- **Fichiers** : `deploy/dashboards/azimut.json`

Critères d’acceptation :
- [x] Trois panneaux : simulations par statut, lag, erreurs ; le JSON est dans le dépôt et chargé au démarrage de Grafana.
- [x] Le critère MVP du README racine (« un dashboard montre au moins simulations, lag et erreurs ») est coché.

### T-08 · Règles d'alerte et un runbook par alerte

- **US** : US-03 · **Priorité** : MUST · **Points** : 3 · **Dépend de** : T-07 · **Commits** : `1ba55f6`, `4065367`
- **Fichiers** : `deploy/alerts/`, `deploy/runbooks/`

Critères d’acceptation :
- [x] Au moins une règle versionnée pour chacun des trois signaux du tableau (simulations en échec, lag qui ne baisse plus, erreurs HTTP) ; état visible dans Grafana ; l'envoi est en T-10.
- [x] Une page par alerte : symptôme, cause probable, action.
- [x] Une règle pour le quatrième signal : service indisponible (`/readiness`).
- [x] Chaque seuil est justifié par une mesure ou par un objectif écrit (temps de réponse, durée d'un backtest) : ce sont les critères de qualité et de performance de C4.1.2.

### T-09 · La même chaîne sur le cluster (chart, Argo CD, variables)

- **US** : US-02 · **Priorité** : MUST · **Points** : 5 · **Dépend de** : T-07 · **Commits** : `7e76cbf`, `cee1d11`
- **Fichiers** : `deploy/charts/observability/`, `deploy/argocd/root/`, `deploy/envs/dev/`, ConfigMap des cinq charts de service, `deploy/README.md`

Critères d’acceptation :
- [x] Collecteur, Prometheus, stockage des traces et Grafana installés par Argo CD, versions épinglées ; mot de passe Grafana hors Git (`create-secrets.sh`).
- [x] Les métriques et les traces des cinq services arrivent dans Grafana sur kind ; `helm lint` et `helm template` passent en CI.
- [x] Le relevé qui manque à V1-24 est gardé dans `deploy/README.md` : pods prêts, Argo CD `Synced` et `Healthy`, mémoire Docker réellement nécessaire (6 Go annoncés sans l'observabilité).

### T-10 · Envoi des alertes et preuve de réception

- **US** : US-03 · **Priorité** : MUST · **Points** : 3 · **Dépend de** : T-08, T-09 · **Commits** : `615d9a7`, `3c5e777`
- **Fichiers** : `deploy/alerts/`, `deploy/charts/observability/`, `deploy/scripts/create-secrets.sh`, `deploy/README.md`

Critères d’acceptation :
- [x] Le canal est choisi (D6) et déclaré par fichier ; son adresse est un secret, hors Git.
- [x] Le message dit quel service est touché, depuis quand, avec quelle gravité, et porte le lien du runbook ; aucune donnée d'utilisateur n'y figure.
- [x] Une même panne n'envoie pas une rafale de messages (regroupement et délai de répétition écrits).
- [x] Preuve sur le cluster : un service arrêté exprès déclenche l'alerte, elle est reçue, puis le retour à la normale aussi ; heures relevées et capture gardées pour C4.1.2 (heures dans [`deploy/README.md`](../../deploy/README.md#alertes), réception des deux messages confirmée par capture, gardée par le candidat hors dépôt).
