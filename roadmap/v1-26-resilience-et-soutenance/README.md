# V1-26 · Résilience et soutenance

- **Statut** : Livrée
- **Roadmap** : Mois 12 — Mois 12 — Résilience et soutenance (reprise des consumers, sauvegarde-restauration, pannes contrôlées, charge, audit, démo)
- **Période** : 2027-01-02
- **Branche / PR** : `feat/v1-26-resilience-et-soutenance` — PR #48 (fusionnée le 2027-01-02)
- **Points** : 44 (MUST 34, SHOULD 10) — prévus, non repris en réalisé (37 au plan précédent ; révisé deux fois le 2026-12-22, voir « Écarts au plan »)
- **Maquettes** : aucune
- **Écrans modifiés** : aucun
- **Dépend de** : V1-25 (observabilité pour mesurer les pannes) ; V1-24 (cluster pour les pannes et la sauvegarde).

## Objectif

Le projet prouve qu'il tient sous panne et qu'une démo se rejoue à l'identique. C'est la dernière étape : elle transforme la stack en preuve pour la soutenance.

## Comment

Tests de reprise automatisés sur la stack jetable, file des messages en échec, pannes contrôlées sous charge, sauvegarde des deux bases PostgreSQL, charge scriptée (k6), audit de base, authentification Kafka, jeu de données fixe et script de démo.

## Décisions

| # | Décision | Raison | Trace |
| --- | --- | --- | --- |
| D1 | **Charge** : k6, script versionné | Outil standard, scripts en JavaScript ; nouvelle dépendance d'outil seulement, pas de code applicatif. | validée le 2027-01-02 |
| D2 | **Sauvegarde** : CronJob `pg_dump` vers un volume, restauration testée | Une sauvegarde non restaurée ne prouve rien. La sauvegarde CloudNativePG demande un stockage objet ou des instantanés de volume, que kind n'a pas. | validée le 2027-01-02 |
| D3 | **Pannes** : Arrêt de Kafka et de PostgreSQL, arrêt du worker | Couvre les trois composants avec état ; pas de chaos aléatoire (COULD). | validée le 2027-01-02 |
| D4 | **Audit** : revue des dix catégories OWASP, `bun audit` et scan de secrets, pas d'audit externe | Compétence éliminatoire C2.2.3 du titre ; un audit externe est hors périmètre. | Revue obligatoire : accord de l'utilisateur du 2026-12-22 ; `bun audit` et scan de secrets validés le 2027-01-02 |
| D5 | **Messages en échec** : 5 tentatives puis `<topic>.dlq` ; une panne passagère, reconnue par chaque service (`isTransient`), n'en use aucune | Un simple compteur viderait des messages valides dans la file à la première coupure de base. | T-09, [ADR 0014](../../docs/adr/0014-file-des-messages-en-echec.md) |

## Écarts au plan

Révision du 2026-12-22 : plan relu contre le code avant de démarrer (37 → 43 points).

- **T-08 découpée** : à 10 points elle sortait de l'échelle et dépendait d'une feature (`V1-24`) au lieu d'une tâche. Elle devient T-08, T-10, T-11 et T-12 (3 + 3 + 2 + 2), selon son propre découpage, à total égal. `user.data.reset`, absent du chart Kafka et de son test, y est rattrapé.
- **T-09 ajoutée** (5 points) : TD-58. Une feature de résilience ne peut pas laisser un message bloquer sa partition sans fin.
- **T-01** : le chemin `tests/resilience/` n'existe pas et un test unitaire n'ouvre aucune connexion ; le test se fait sur la stack jetable des E2E.
- **T-02 et T-04** : la panne se joue pendant la charge, donc T-02 dépend de T-04 (l'ordre était circulaire dans les critères). T-03 ne dépend plus de T-02 et couvre les deux bases.
- **T-05** : 3 → 2 points, Trivy est déjà en CI depuis le 2026-12-10.
- **T-07** : 3 → 5 points, elle reprend les livrables de « Démo et soutenance » du README racine (diagramme de séquence, vidéo de secours) en plus du script. Le rapport lui-même est sorti de la tâche : le candidat rédige les livrables dans V1-29.
- **Titre RNCP39583** (seconde révision du 2026-12-22, 43 → 44 points) : la revue OWASP (T-05) passe de SHOULD à MUST et de 2 à 3 points, car elle couvre les dix catégories avec une preuve chacune. L'authentification Kafka garde sa priorité SHOULD dans une US séparée (US-05).

- **T-09 prend une part de T-08** : `user.data.reset` et `ACCOUNT_TOPICS` entrent dans le chart et son test dès T-09 (TD-111), car sa file d'échec n'a pas de sens sans lui.

## Bilan

- **Livré** : T-01 à T-12. Moteur, Kafka et PostgreSQL coupés sous charge sans perdre ni doubler une simulation acceptée ([mesures](../../docs/resilience.md)) ; sauvegarde des deux bases ; revue OWASP des dix catégories ([`audit/securite.md`](../../audit/securite.md)) ; un compte Kafka par service ; jeu de démo, script, schéma et vidéo de secours.
- **Prouvé sur le cluster** le 2027-01-02 : accès refusés sans identifiant ou sans droit, backtest complet, sauvegarde et restauration des deux bases. Reste à constater : le premier passage nocturne du CronJob.
- **Écarts** : les pannes se jouent sur la stack jetable, pas sur le cluster, où la charge aurait appelé Yahoo Finance ; `deploy/scripts/chaos/` n'existe donc pas. Le passage à l'authentification a rendu l'API de `dev` indisponible environ 4 minutes ([détail](../../deploy/README.md#accès-à-kafka)).
- **Constat** : pendant une panne de Kafka, une demande attend jusqu'à 50 s au lieu de répondre (TD-129).
- **Dette** : fermées TD-58, TD-99, TD-111 ; ajoutées TD-127 (politique de scripts du web), TD-128 (écarts à fermer avant une mise en ligne), TD-129.

## Fichiers

- [`US.md`](US.md) — user stories et critères d’acceptation
- [`TASKS.md`](TASKS.md) — tâches, points, dépendances
