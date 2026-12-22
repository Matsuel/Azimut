# V1-24 · Kubernetes, Helm et Argo CD

- **Statut** : Livrée
- **Roadmap** : Mois 11 — Mois 11 — Plateforme de déploiement (Kubernetes, Helm, Argo CD, environnement dev)
- **Période** : 2026-12-09 → 2026-12-11 (correctifs d'après fusion compris)
- **Branche / PR** : `feat/kubernetes-helm-argocd` — PR #30 (fusionnée le 2026-12-09), puis #34 (adresse interne de l'API), #35 (images amd64 et arm64), #37 (tags `dev` écrits par la CI), #42 (`azimut-demo` supprimé), #43 (image `migrate`)
- **Points** : 45 (MUST 39, SHOULD 6) — prévus (34 au plan initial ; révisé le 2026-12-09, voir « Écarts au plan ») ; non repris en réalisé : les correctifs d'après fusion s'y sont ajoutés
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
- Les topics ne sont pas seulement `backtest.*` : dix topics sont déclarés. Le onzième, `user.data.reset` (V1-fix-10), manque (voir « Bilan »).

Révision du 2026-12-22 : feature clôturée. La PR #30 est fusionnée depuis le 2026-12-09 alors que le statut disait « En cours ». Les critères prouvés par le dépôt ou la CI sont cochés ; ceux qui demandent un cluster allumé restent ouverts.

## Bilan

- **Livré** : les 9 tâches. Huit charts (`deploy/charts/`), Argo CD en app-of-apps, opérateurs épinglés, environnement `dev`, images `migrate`, scripts et `deploy/README.md`. Depuis `9ca9101`, la CI lance `helm lint` et `helm template` sur chaque chart avec les valeurs `dev`.
- **Non prouvé** : une stack complète saine sur kind. Les PR #34 et #35 corrigent des erreurs lues sur le cluster (`azimut-dev`), donc il a tourné, mais aucun relevé « tous les pods prêts, Argo CD `Synced` et `Healthy` » n'est gardé. Le 2026-12-22, Docker est éteint et le contexte `kind-azimut` n'existe pas : rien à relire. À prouver au premier essai de V1-25 ou de V1-26, qui ont besoin de ce cluster.
- **Écart** : `user.data.reset` n'est ni dans `deploy/charts/kafka/values.yaml` ni dans `packages/contracts/test/deploy-topics.test.ts` (qui n'importe pas `ACCOUNT_TOPICS`). core-backend le crée au démarrage (`ensureTopics`), donc rien ne casse, mais la liste déclarée est fausse. Repris par V1-26.
- **Dette** : TD-80 et TD-85 (image web liée à une URL), TD-83 (charts recopiés), TD-86 (reste la validation des CRD par kubeconform et l'essai sur un cluster). TD-81 est réglée par T-06.

## Fichiers

- [`US.md`](US.md) — user stories et critères d’acceptation
- [`TASKS.md`](TASKS.md) — tâches, points, dépendances
