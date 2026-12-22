# V1-25 · Observabilité : OpenTelemetry, traces, runbooks

- **Statut** : Planifiée
- **Roadmap** : Mois 11 — Mois 11 — Plateforme de déploiement (OpenTelemetry, trace d'une simulation de bout en bout, runbooks). Le tableau Grafana de base est un critère MVP du README, non encore coché.
- **Période** : à fixer au démarrage de la feature
- **Branche / PR** : `feat/observabilite` — PR à ouvrir
- **Points** : 40 (MUST 40) — prévus (29 au plan initial ; révisé deux fois le 2026-12-22, voir « Écarts au plan »)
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
| D1 | **Traces** : OpenTelemetry (SDK Node), export OTLP | Standard ouvert ; un seul format pour les cinq services backend. | `US.md` (à valider) |
| D2 | **Métriques** : Prometheus, pas d'outil propriétaire | Standard du déploiement Kubernetes (V1-24). | `US.md` (à valider) |
| D3 | **Corrélation** : `traceId` dans les logs et les traces, `executionId` en attribut | Relie une simulation à ses logs sans changer le format des événements Kafka. | `US.md` (à valider) |
| D4 | **Stockage des traces** : Tempo ou Jaeger, **à trancher avant T-06** (proposition : Tempo) | Les deux sont cités par le README racine ; Grafana lit Tempo sans second écran. | `US.md` (à valider) |
| D5 | **Envoi des alertes** : dans le périmètre, par Grafana ; canal **à trancher avant T-10** (proposition : webhook Discord) | C4.1.2 demande une alerte et sa modalité de signalement. Un webhook n'exige ni serveur d'e-mail ni compte payant. | Accord de l'utilisateur du 2026-12-22 (principe) ; canal à valider |

## Écarts au plan

Révision du 2026-12-22 : plan relu contre le code avant de démarrer (29 → 37 points).

- **Services oubliés** : le plan ne traçait que core-backend et backtest-engine. risk-engine, notification-service et market-service sont ajoutés (T-02, T-04 : 3 → 5 points), avec le retour des résultats dans core-backend.
- **Socle partagé** : l'initialisation va dans `packages/http`, dont les cinq services dépendent déjà, au lieu d'un `lib/telemetry.ts` par service. La compatibilité du SDK avec Bun se vérifie en premier.
- **T-01 dépend de T-02** : sans contexte de trace, il n'y a pas de `traceId` à écrire. T-05 ne dépend plus de T-04 : une métrique ne lit pas les traces.
- **T-06 découpée** : le local (T-06, 3 points) puis le cluster (T-09, 5 points), qui ajoute un chart, Argo CD et des variables dans cinq charts, et relève l'état du cluster laissé ouvert par V1-24.
- **T-08** : aucune tâche ne définissait les alertes dont elle écrivait les runbooks ; elle passe de 2 à 3 points.
- **Titre RNCP39583** (seconde révision du 2026-12-22, 37 → 40 points) : l'envoi d'alertes entre dans le périmètre (T-10, 3 points), T-08 passe de SHOULD à MUST et gagne l'alerte « service indisponible ».
- **V3-06** (logs JSON, Loki) recouvre une partie de T-01 : la limite est écrite dans la tâche.

## Bilan

À écrire à la clôture de la feature.

## Fichiers

- [`US.md`](US.md) — user stories et critères d’acceptation
- [`TASKS.md`](TASKS.md) — tâches, points, dépendances
