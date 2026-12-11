# V1-24 · Kubernetes, Helm et Argo CD

- **Statut** : En cours (code livré sur la branche, PR à ouvrir)
- **Roadmap** : Mois 11 — Mois 11 — Plateforme de déploiement (Kubernetes, Helm, Argo CD, environnement dev)
- **Période** : à fixer au démarrage de la feature
- **Branche / PR** : `feat/kubernetes-helm-argocd` — PR à ouvrir
- **Points** : 45 (MUST 39, SHOULD 6) — prévus (34 au plan initial ; révisé le 2026-12-09, voir « Écarts au plan »)
- **Maquettes** : aucune (infrastructure)
- **Écrans modifiés** : aucun (infrastructure)
- **Dépend de** : V1-23 (images publiées) ; V1-16 (routes `/liveness` et `/readiness` des services, à déclarer comme probes).

## Objectif

La stack complète tourne sur un cluster, déployée depuis Git. C'est la preuve de reproductibilité de déploiement demandée par le README, avec un environnement `dev`.

## Comment

Un chart Helm par service (six : core-backend, notification-service, market-service, backtest-engine, risk-engine, web), Kafka (Strimzi) et PostgreSQL (CloudNativePG, une instance par base) par opérateurs, Argo CD en app-of-apps. Cluster local kind. Les valeurs par environnement sont dans le dépôt (`deploy/envs/`).

## Décisions

| # | Décision | Raison | Trace |
| --- | --- | --- | --- |
| D1 | **Cluster** : kind en local ; aucun cloud | Pas de coût ni de compte cloud ; suffisant pour la démo et la soutenance. | `US.md` (à valider) |
| D2 | **Kafka sur le cluster** : Opérateur Strimzi | Standard pour Kafka sur Kubernetes ; évite un StatefulSet écrit à la main. | `US.md` (à valider) |
| D3 | **PostgreSQL** : Opérateur CloudNativePG | Sauvegarde et restauration natives, reprises en V1-26. | `US.md` (à valider) |
| D4 | **Packaging** : Un chart par service, valeurs par environnement | Un chart unique pour tout serait plus difficile à lire pour un débutant. | `US.md` (à valider) |
| D5 | **GitOps** : Argo CD en app-of-apps | Une application racine qui déclare les autres ; un seul point d'entrée. | `US.md` (à valider) |
| D6 | **Périmètre déployé** : six services (`notification-service` et `risk-engine` inclus), deux bases CloudNativePG (`trading`, `notifications`), dix topics Kafka déclarés par `KafkaTopic` | Le plan initial datait d'avant les features V1-13 et V1-15 : sans eux la stack ne démarre pas. | Conversation du 2026-12-09 |
| D7 | **Environnement** : un seul, `dev` (namespace `azimut-dev`, suit la branche `develop`) ; `azimut-demo` est supprimé le 2026-12-11. Les opérateurs et l'ingress s'installent une fois par cluster. Le tag d'image de chaque service est écrit dans `deploy/envs/dev/<service>.yaml` par la CI après chaque publication sur `develop` | Deux stacks complètes (Kafka, bases, six services) ne tiennent pas sur le cluster local ; la démo se joue sur `dev` figé à un SHA. Les images ne sont taguées que par SHA (V1-23). | Conversation du 2026-12-09 ; révisée le 2026-12-11 |
| D8 | **Migrations** : image `azimut-<app>-migrate` (étape `migrate` du `Dockerfile`, publiée par `images.yml` pour les deux services avec base), lancée en Job `PreSync` Argo CD avec `prisma migrate deploy` | L'image d'exécution n'a volontairement pas la CLI Prisma (V1-23) ; `migrate dev` est réservé au poste de dev. | Conversation du 2026-12-09 |
| D9 | **Secrets** : un Secret `azimut-secrets` créé par script hors Git (`INTERNAL_API_KEY`, `BETTER_AUTH_SECRET`) ; `DATABASE_URL` lue dans le Secret généré par CloudNativePG | Jamais de secret dans le dépôt ; le chart ne référence que des noms de Secret. | Conversation du 2026-12-09 |
| D10 | **Adresses locales** : `dev.azimut.localtest.me` (résolue vers `127.0.0.1` sans toucher à `/etc/hosts`), une seule entrée Ingress par environnement | `NEXT_PUBLIC_API_URL` est figée dans l'image web au build : une image web = un environnement. | Conversation du 2026-12-09 |

## Écarts au plan

Plan révisé le 2026-12-09, avant le premier commit de code :

- **Services manquants** : `TASKS.md` ne citait que quatre services. `notification-service` (base `notifications`) et `risk-engine` sont ajoutés (D6) : T-03 passe de 5 à 8 points, T-05 de 3 à 4.
- **Migrations** : T-06 passe de 3 à 5 points : il faut une image `migrate` (D8), donc une étape de `Dockerfile` et deux entrées de `images.yml`.
- **Argo CD** : T-07 passe de 5 à 8 points : il installe aussi les opérateurs et l'ingress, et gérait deux environnements (D7, réduit à un le 2026-12-11 : les 8 points restent comptés, effort non recalculé).
- **Cluster** : T-01 passe de 3 à 4 points (script des secrets, D9). T-09 passe de 2 à 3 (prérequis et installation pas à pas).
- Les topics ne sont pas seulement `backtest.*` : les dix topics des contrats sont déclarés.

## Bilan

À écrire à la clôture de la feature.

## Fichiers

- [`US.md`](US.md) — user stories et critères d’acceptation
- [`TASKS.md`](TASKS.md) — tâches, points, dépendances
