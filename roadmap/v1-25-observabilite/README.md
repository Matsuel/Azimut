# V1-25 · Observabilité : OpenTelemetry, traces, runbooks

- **Statut** : Livrée
- **Roadmap** : Mois 11 — Mois 11 — Plateforme de déploiement (OpenTelemetry, trace d'une simulation de bout en bout, runbooks). Le tableau Grafana de base est un critère MVP du README, non encore coché.
- **Période** : 2026-12-30 → 2027-01-02
- **Branche / PR** : `feat/v1-25-observabilite` — PR #46 (T-01 à T-09), puis `feat/v1-25-alertes` — PR #50 (T-08 terminée, T-10)
- **Points** : 40 (MUST 40) — prévus, non repris en réalisé (29 au plan initial ; révisé deux fois le 2026-12-22, voir « Écarts au plan »)
- **Maquettes** : aucune (tableau de bord Grafana, pas de maquette Figma)
- **Écrans modifiés** : aucun (Grafana, pas d’écran web)
- **Dépend de** : V1-24 (cluster où déployer le collecteur) ; V1-23 pour les images.

## Objectif

Une simulation se suit de la requête à son résultat, et l'état de la plateforme se lit sur un tableau de bord. Une panne prévient le mainteneur, qui n'a pas à regarder l'écran. C'est la preuve d'observabilité exigée par l'objectif pédagogique 6 et par la compétence éliminatoire C4.1.2 du titre.

## Comment

OpenTelemetry dans les cinq services backend (exécutés par Bun), initialisé une seule fois dans `packages/http`, contexte propagé dans les headers Kafka et dans les appels à market-service. Métriques Prometheus sur le port des sondes, Grafana avec un tableau versionné. Un collecteur OTLP commun, en local d'abord, puis sur le cluster.

## Décisions

| # | Décision | Raison | Trace |
| --- | --- | --- | --- |
| D1 | **Traces** : OpenTelemetry (SDK Node), export OTLP | Standard ouvert ; un seul format pour les cinq services backend. | Validée le 2026-12-30 |
| D2 | **Métriques** : Prometheus, pas d'outil propriétaire | Standard du déploiement Kubernetes (V1-24). | Validée le 2026-12-30 |
| D3 | **Corrélation** : `traceId` dans les logs et les traces, `executionId` en attribut | Relie une simulation à ses logs sans changer le format des événements Kafka. | Validée le 2026-12-30 |
| D4 | **Stockage des traces** : Tempo | Les deux sont cités par le README racine ; Grafana lit Tempo sans second écran. | Validée le 2026-12-30 |
| D5 | **Lag** : `kafka-exporter`, la même image en local et sur le cluster | Une seule source, sans code dans les services. | 2026-12-30 (T-05) |
| D6 | **Envoi des alertes** : dans le périmètre, par Grafana ; vers un salon Discord, par webhook. Les règles passent de Prometheus à Grafana, seul des deux à envoyer | C4.1.2 demande une alerte et sa modalité de signalement. Un webhook n'exige ni serveur d'e-mail ni compte payant. | Principe validé le 2026-12-22, canal le 2027-01-02 |

## Écarts au plan

Révision du 2026-12-22 : plan relu contre le code avant de démarrer (29 → 37 points).

- **Services oubliés** : le plan ne traçait que core-backend et backtest-engine. risk-engine, notification-service et market-service sont ajoutés (T-02, T-04 : 3 → 5 points), avec le retour des résultats dans core-backend.
- **Socle partagé** : l'initialisation va dans `packages/http`, dont les cinq services dépendent déjà, au lieu d'un `lib/telemetry.ts` par service. La compatibilité du SDK avec Bun se vérifie en premier.
- **T-01 dépend de T-02** : sans contexte de trace, il n'y a pas de `traceId` à écrire. T-05 ne dépend plus de T-04 : une métrique ne lit pas les traces.
- **T-06 découpée** : le local (T-06, 3 points) puis le cluster (T-09, 5 points), qui ajoute un chart, Argo CD et des variables dans cinq charts, et relève l'état du cluster laissé ouvert par V1-24.
- **T-08** : aucune tâche ne définissait les alertes dont elle écrivait les runbooks ; elle passe de 2 à 3 points.
- **Titre RNCP39583** (seconde révision du 2026-12-22, 37 → 40 points) : l'envoi d'alertes entre dans le périmètre (T-10, 3 points), T-08 passe de SHOULD à MUST et gagne l'alerte « service indisponible ».
- **Fusion des deux plans** (2027-01-02) : la PR #46 a livré le plan à 37 points pendant que la seconde révision attendait sur sa branche. Restent T-10, l'alerte « service indisponible » et la justification des seuils (T-08).
- **V3-06** (logs JSON, Loki) recouvre une partie de T-01 : la limite est écrite dans la tâche.

## État des preuves (2026-12-30)

- **Prouvé** par la stack E2E (38 tests) avec un faux collecteur : une même trace va de `POST /api/backtest` à `backtest.requested`, `backtest.completed`, `risk.completed`, `projection.completed` et `notification.requested` ; aucun parent manquant ; `/metrics` compte 10 simulations demandées et 10 terminées. `market-service` (remplacé par un faux en E2E) a été vérifié seul.
- **Vérifié à sec** : `helm lint` et `helm template` de tous les charts.
- **Prouvé en local** (profil `observability`, services lancés par `bun run dev`, un vrai backtest) : six cibles Prometheus `up` ; une trace unique avec les cinq services, `market-service` compris ; les trois panneaux répondent (simulations, lag, erreurs) ; les trois règles sont visibles dans Grafana.
- **Prouvé sur kind** (branche déployée par Argo CD, commit `cee1d11`, un backtest lancé depuis le web) : 13 applications `Synced` et `Healthy`, tous les pods prêts ; six cibles Prometheus `up` ; une trace unique de 18 spans, de `POST /api/backtest` à `notification.requested`, avec les cinq services et aucun parent manquant ; les requêtes des trois panneaux répondent (1 simulation demandée, 1 terminée, lag 0, aucune erreur) ; trois règles chargées, inactives ; sources Prometheus et Tempo valides dans Grafana ; `/metrics` répond 404 par l'ingress.
- **Limite de cette preuve** : les images venaient de la branche, construites sur le poste et chargées dans kind sous le tag de `develop` (`7220c1f`). Les images publiées par la CI après la fusion n'ont pas encore tourné sur le cluster. Levé le 2027-01-02 : les images publiées par la CI tournent sur le cluster, et une alerte y a été déclenchée.

## Bilan

- **Livré** (PR #46) : T-01 à T-09. Traces et métriques des cinq services, logs avec `traceId`, tableau de bord et alertes versionnés, un runbook par alerte, même chaîne en local et sur le cluster. Le relevé que V1-24 n'avait pas gardé est dans `deploy/README.md`.
- **Écart** : le premier déploiement a montré que l'image `migrate` (V1-24) échouait avec l'utilisateur `bun`, faute de moteur Prisma installé. Corrigé par `cee1d11`.
- **Constat** : `notification-service` n'écrit aucun log quand un message est traité sans incident ; son traitement se lit dans la trace.
- **Alertes** (PR #50) : quatre règles évaluées par Grafana, envoyées dans un salon Discord, seuils justifiés dans les runbooks, réception testée par `bun run alerts`. Panne réelle sur le cluster le 2027-01-02 : message envoyé 3 min 04 après l'arrêt de `risk-engine` ([relevé](../../deploy/README.md#alertes)).
- **Écart** : les règles quittent Prometheus, qui n'envoie rien seul. `/readiness` n'a pas de métrique : sur le cluster, un pod pas prêt sort de son Service et Prometheus le voit arrêté.
- **Dette** : TD-130 (web non surveillé), TD-122 (`.DS_Store`), TD-123 (migrations en attente en dev), TD-124 (images `migrate` non exécutées en CI), TD-125 (pod de migration visé par le Service), TD-126 (`bootstrap.sh` suit `main` par défaut).

## Fichiers

- [`US.md`](US.md) — user stories et critères d’acceptation
- [`TASKS.md`](TASKS.md) — tâches, points, dépendances
