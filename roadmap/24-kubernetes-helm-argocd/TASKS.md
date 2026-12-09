# 24 · Kubernetes, Helm et Argo CD — Tâches

> Décisions : `README.md` (D1 à D10). Échelle de points, statuts et définition de terminé commune : [`roadmap/README.md`](../README.md). Points prévus. Plan révisé le 2026-12-09 (voir « Écarts au plan » du README).

## Synthèse

| Tâche | Titre | US | Couche | Priorité | Points | Dépend de | Commits |
| --- | --- | --- | --- | --- | --- | --- | --- |
| T-01 | Cluster local, scripts de création et des secrets | US-01 | infra | MUST | 4 | — | — |
| T-02 | Chart Helm core-backend | US-01 | infra | MUST | 5 | T-01 | — |
| T-03 | Charts notification-service, market-service, backtest-engine, risk-engine, web | US-01 | infra | MUST | 8 | T-02 | — |
| T-04 | Kafka via l'opérateur Strimzi | US-01 | infra | MUST | 5 | T-01 | — |
| T-05 | PostgreSQL via l'opérateur CloudNativePG (deux bases) | US-01 | infra | MUST | 4 | T-01 | — |
| T-06 | Migrations Prisma : image `migrate` et Job pré-déploiement | US-01 | infra | MUST | 5 | T-02, T-05 | — |
| T-07 | Argo CD en app-of-apps, opérateurs, environnements dev et demo | US-02, US-03 | infra | MUST | 8 | T-02, T-03, T-04, T-05, T-06 | — |
| T-08 | Routage web et API sous un même domaine | US-01 | infra | SHOULD | 3 | T-02, T-03 | — |
| T-09 | Documentation d'exploitation du déploiement | US-01 | docs | SHOULD | 3 | T-07 | — |

**Total** : 45 points — MUST 39, SHOULD 6.

| Lot | Tâches | Points |
| --- | --- | --- |
| 1. Cluster | T-01 | 4 |
| 2. Chart | T-02, T-03, T-06, T-08, T-09 | 24 |
| 3. Données | T-04, T-05 | 9 |
| 4. GitOps | T-07 | 8 |

**Chemin critique** (20 points) : T-01 → T-04 → T-07 → T-09. T-04 et T-05 : les opérateurs ont leurs propres versions de CRD ; épingler les versions dans le dépôt.

**Parallélisable** : T-01 d'abord ; T-02, T-04 et T-05 ensuite en parallèle ; T-03 après T-02 (même structure) ; T-07 après les charts.

## Graphe des dépendances

```mermaid
flowchart LR
    T01[T-01 Cluster local, scripts de création et des secrets]
    T02[T-02 Chart Helm core-backend]
    T03[T-03 Charts des cinq autres services]
    T04[T-04 Kafka via l'opérateur Strimzi]
    T05[T-05 PostgreSQL via CloudNativePG]
    T06[T-06 Image migrate et Job pré-déploiement]
    T07[T-07 Argo CD en app-of-apps, dev et demo]
    T08[T-08 Routage web et API sous un même domaine]
    T09[T-09 Documentation d'exploitation]
    T01 --> T02
    T01 --> T04
    T01 --> T05
    T02 --> T03
    T02 --> T06
    T05 --> T06
    T02 --> T07
    T03 --> T07
    T04 --> T07
    T05 --> T07
    T06 --> T07
    T02 --> T08
    T03 --> T08
    T07 --> T09
```

---

## Lot 1 — Cluster

### T-01 · Cluster local, scripts de création et des secrets

- **US** : US-01 · **Priorité** : MUST · **Points** : 4 · **Dépend de** : — · **Commits** : —
- **Fichiers** : `deploy/kind/cluster.yaml`, `deploy/scripts/cluster-up.sh`, `deploy/scripts/cluster-down.sh`, `deploy/scripts/create-secrets.sh`, `deploy/README.md` (prérequis)

Critères d’acceptation :
- [ ] Un cluster kind se crée et se détruit par une commande documentée.
- [ ] Le script des secrets crée `azimut-secrets` avec des valeurs aléatoires, sans rien écrire dans le dépôt (D9).
- [ ] Le README liste les prérequis : Docker, kind, kubectl, helm.

## Lot 2 — Chart

### T-02 · Chart Helm core-backend

- **US** : US-01 · **Priorité** : MUST · **Points** : 5 · **Dépend de** : T-01 · **Commits** : —
- **Fichiers** : `deploy/charts/core-backend/`

Critères d’acceptation :
- [ ] Deployment, Service, ConfigMap ; secrets référencés, jamais en clair.
- [ ] Probes `/liveness` et `/readiness` sur le port du service.
- [ ] `helm lint` passe.

### T-03 · Charts notification-service, market-service, backtest-engine, risk-engine, web

- **US** : US-01 · **Priorité** : MUST · **Points** : 8 · **Dépend de** : T-02 · **Commits** : —
- **Fichiers** : `deploy/charts/notification-service/`, `market-service/`, `backtest-engine/`, `risk-engine/`, `web/`

Critères d’acceptation :
- [ ] Un chart par service, même structure que T-02.
- [ ] Probes `liveness` (`/liveness`) et `readiness` (`/readiness`) sur chaque service avec son port (`HEALTH_PORT` pour les deux workers) ; les routes existent déjà (feature 16).
- [ ] Les workers n'ont pas de Service HTTP exposé hors du cluster ; core-backend atteint leurs sondes par leur nom (Monitoring).

### T-06 · Migrations Prisma : image `migrate` et Job pré-déploiement

- **US** : US-01 · **Priorité** : MUST · **Points** : 5 · **Dépend de** : T-02, T-05 · **Commits** : —
- **Fichiers** : `Dockerfile` (étape `migrate`), `.github/workflows/images.yml`, `deploy/charts/core-backend/templates/migrate-job.yaml`, `deploy/charts/notification-service/templates/migrate-job.yaml`

Critères d’acceptation :
- [ ] La migration s'exécute avant le démarrage de l'API ; un échec bloque le déploiement.
- [ ] L'image `migrate` est publiée pour `core-backend` et `notification-service` ; l'image d'exécution reste sans CLI Prisma.

### T-08 · Routage web et API sous un même domaine

- **US** : US-01 · **Priorité** : SHOULD · **Points** : 3 · **Dépend de** : T-02, T-03 · **Commits** : —
- **Fichiers** : `deploy/charts/web/templates/ingress.yaml`, `deploy/argocd/apps/` (contrôleur ingress)

Critères d’acceptation :
- [ ] `/api/*` vers core-backend, le reste vers web.

### T-09 · Documentation d'exploitation du déploiement

- **US** : US-01 · **Priorité** : SHOULD · **Points** : 3 · **Dépend de** : T-07 · **Commits** : —
- **Fichiers** : `deploy/README.md`

Critères d’acceptation :
- [ ] Prérequis, installation pas à pas, mise à jour, retour arrière : une section chacun.

## Lot 3 — Données

### T-04 · Kafka via l'opérateur Strimzi

- **US** : US-01 · **Priorité** : MUST · **Points** : 5 · **Dépend de** : T-01 · **Commits** : —
- **Fichiers** : `deploy/charts/kafka/`

Critères d’acceptation :
- [ ] Un broker KRaft, les dix topics des contrats créés par manifeste `KafkaTopic`.
- [ ] Les services joignent le broker par `KAFKA_BROKERS`.

### T-05 · PostgreSQL via l'opérateur CloudNativePG (deux bases)

- **US** : US-01 · **Priorité** : MUST · **Points** : 4 · **Dépend de** : T-01 · **Commits** : —
- **Fichiers** : `deploy/charts/postgres/`

Critères d’acceptation :
- [ ] Une instance par base (`trading`, `notifications`), identifiants générés par l'opérateur.

## Lot 4 — GitOps

### T-07 · Argo CD en app-of-apps, opérateurs, environnements dev et demo

- **US** : US-02, US-03 · **Priorité** : MUST · **Points** : 8 · **Dépend de** : T-02, T-03, T-04, T-05, T-06 · **Commits** : —
- **Fichiers** : `deploy/argocd/`, `deploy/envs/dev/`, `deploy/envs/demo/`, `deploy/scripts/bootstrap.sh`

Critères d’acceptation :
- [ ] Une modification de `deploy/` sur la branche suivie se déploie sans commande manuelle.
- [ ] Les environnements `dev` et `demo` ont des valeurs séparées (D7).
- [ ] Les opérateurs (Strimzi, CloudNativePG) et l'ingress sont installés par Argo CD, versions épinglées.
