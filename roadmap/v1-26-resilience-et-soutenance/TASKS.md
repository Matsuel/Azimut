# V1-26 · Résilience et soutenance — Tâches

> Décisions : `US.md`. Échelle de points, statuts et définition de terminé commune : [`roadmap/README.md`](../README.md). Points prévus. Plan révisé le 2026-12-22 (voir « Écarts au plan » du README).

## Synthèse

| Tâche | Titre | US | Couche | Priorité | Points | Dépend de | Commits |
| --- | --- | --- | --- | --- | --- | --- | --- |
| T-01 | Test de reprise du worker pendant des simulations | US-01 | infra | MUST | 5 | — | `9314607` |
| T-02 | Scénarios de panne contrôlés : Kafka et PostgreSQL | US-01 | infra | MUST | 5 | T-04, T-09 | `af7526b` |
| T-03 | Sauvegarde des deux bases et restauration testée | US-02 | infra | MUST | 5 | — | `e7d003b` |
| T-04 | Test de charge scripté | US-01 | infra | MUST | 3 | — | `af7526b` |
| T-05 | Revue de sécurité OWASP, dix catégories | US-04 | docs | MUST | 3 | — | `21ced93`, `80d0b51`, `8480507`, `c653031` |
| T-06 | Jeu de données de démo reproductible | US-03 | core-backend | MUST | 3 | — | `92f3206` |
| T-07 | Script de démo, architecture et vidéo de secours | US-03 | docs | MUST | 5 | T-01, T-02, T-06 | `67fa475` |
| T-08 | Kafka : listener SCRAM, comptes et matrice d'ACL (Strimzi) | US-05 | infra | SHOULD | 3 | — | `0a054bd` |
| T-09 | File des messages en échec (TD-58) | US-01 | packages/kafka | MUST | 5 | — | `d0f0c63` |
| T-10 | Kafka : identifiants facultatifs dans `packages/kafka` | US-05 | packages/kafka | SHOULD | 3 | — | `4009818` |
| T-11 | Kafka : mot de passe de chaque service dans son chart | US-05 | infra | SHOULD | 2 | T-08, T-10 | `75475c7` |
| T-12 | Kafka : vérification des ACL sur kind | US-05 | infra | SHOULD | 2 | T-11 | relevé, sans code |

**Total** : 44 points — MUST 34, SHOULD 10.

| Lot | Tâches | Points |
| --- | --- | --- |
| 1. Résilience | T-01, T-02, T-09 | 15 |
| 2. Données | T-03 | 5 |
| 3. Charge | T-04 | 3 |
| 4. Sécurité | T-05, T-08, T-10, T-11, T-12 | 13 |
| 5. Démo | T-06, T-07 | 8 |

**Chemin critique** (15 points) : T-09 → T-02 → T-07. T-02 : les pannes sur le cluster sont longues à répéter ; les noter dès le premier passage, pas à la répétition finale.

**Parallélisable** : T-01, T-03, T-04, T-05, T-06, T-08, T-09 et T-10 dès le début ; T-02 après T-04 et T-09 ; T-07 en dernier.

## Graphe des dépendances

```mermaid
flowchart LR
    T01[T-01 Test de reprise du worker pendant des simulations]
    T02[T-02 Scénarios de panne contrôlés  Kafka et PostgreSQL]
    T03[T-03 Sauvegarde des deux bases et restauration testée]
    T04[T-04 Test de charge scripté]
    T05[T-05 Revue de sécurité OWASP]
    T06[T-06 Jeu de données de démo reproductible]
    T07[T-07 Script de démo, architecture et vidéo]
    T08[T-08 Listener SCRAM, comptes et ACL]
    T09[T-09 File des messages en échec]
    T10[T-10 Identifiants facultatifs dans packages/kafka]
    T11[T-11 Mot de passe de chaque service dans son chart]
    T12[T-12 Vérification des ACL sur kind]
    T04 --> T02
    T09 --> T02
    T01 --> T07
    T02 --> T07
    T06 --> T07
    T08 --> T11
    T10 --> T11
    T11 --> T12
```

---

## Lot 1 — Résilience

### T-01 · Test de reprise du worker pendant des simulations

- **US** : US-01 · **Priorité** : MUST · **Points** : 5 · **Dépend de** : — · **Commits** : `9314607`
- **Fichiers** : `apps/web/e2e/resilience.ts` (`bun run resilience`) et `services.ts` sur la stack jetable (vrais PostgreSQL et Kafka), lancé à la demande ; pas dans `bun test`, où un test n'ouvre aucune connexion

Critères d’acceptation :
- [x] Worker arrêté pendant N backtests, redémarré : tous les résultats arrivent.
- [x] Aucun double résultat (comptage en base).
- [x] Arrêt plus long que `EXECUTION_TIMEOUT_MS` (15 min) : l'exécution est `FAILED` et le résultat tardif est ignoré ; comportement constaté et noté.

Constaté le 2027-01-02 (deux passages) : 3 résultats sur 20 au moment du SIGKILL, 20 après la relance ; retard rattrapé en 1,6 s ; 2 messages rejoués, aucun résultat ni notification en double ; message empoisonné mis dans `backtest.failed.dlq`, partition débloquée en 3,8 s et 4,4 s. Limite : les 15 min ne sont pas attendues, l'exécution est vieillie en base de 16 min.

### T-02 · Scénarios de panne contrôlés : Kafka et PostgreSQL

- **US** : US-01 · **Priorité** : MUST · **Points** : 5 · **Dépend de** : T-04, T-09 · **Commits** : `af7526b`
- **Fichiers** : `apps/web/e2e/load.ts` (`bun run chaos`), `docs/resilience.md`

Critères d’acceptation :
- [x] Arrêt de Kafka puis de PostgreSQL pendant la charge de T-04 : comportement et délai de reprise mesurés et notés, avec les écarts de latence avant et après.
- [x] Une panne de base n'envoie aucun message valide dans une file d'échec (T-09).

Constaté le 2027-01-02, panne de 15 s sous 3 simulations par seconde ([détail](../../docs/resilience.md)) : Kafka, 151 acceptées et 151 résultats, reprise en 15,8 s ; PostgreSQL, 106 et 106, services prêts en 5,2 s ; aucun message mis de côté.

### T-09 · File des messages en échec (TD-58)

- **US** : US-01 · **Priorité** : MUST · **Points** : 5 · **Dépend de** : — · **Commits** : `d0f0c63`
- **Fichiers** : `packages/kafka/src/kafka.consumer.ts`, `packages/kafka/test/`, `deploy/charts/kafka/values.yaml`, `packages/contracts/test/deploy-topics.test.ts`, `docs/adr/`, `TECH-DEBT.md`

Pourquoi : un handler qui lève rejoue son message sans limite ; un seul message impossible à traiter bloque sa partition, donc tous les suivants.

Critères d'acceptation :
- [x] Après un nombre de tentatives fixé (constante nommée), le message part dans `<topic>.dlq` avec son topic, sa partition, son offset et la cause, un log `error` est écrit et la partition avance (test).
- [x] Une panne passagère (base éteinte) n'use pas ces tentatives : aucun message valide n'est écarté (test).
- [x] Les topics `.dlq` sont déclarés dans le chart Kafka et couverts par `deploy-topics.test.ts`.
- [x] La règle est écrite dans un ADR (l'ADR 0006 note cette dette) et dans `AGENTS.md` ; TD-58 fermée.

## Lot 2 — Données

### T-03 · Sauvegarde des deux bases et restauration testée

- **US** : US-02 · **Priorité** : MUST · **Points** : 5 · **Dépend de** : — · **Commits** : `e7d003b`
- **Fichiers** : `deploy/charts/postgres/templates/`, `deploy/scripts/restore.sh`, `deploy/README.md`

Critères d’acceptation :
- [x] Sauvegarde quotidienne de `trading` et de `notifications`, avec une durée de conservation écrite ; une restauration dans une base vide reproduit les données (test manuel documenté).

Constaté le 2027-01-02 sur la stack jetable, avec les mêmes commandes : 14 et 3 tables, contenu identique. Puis sur le cluster, avec le CronJob (lancé à la main) et `restore.sh` : les deux bases identiques.

## Lot 3 — Charge

### T-04 · Test de charge scripté

- **US** : US-01 · **Priorité** : MUST · **Points** : 3 · **Dépend de** : — · **Commits** : `af7526b`
- **Fichiers** : `deploy/load/simulations.js` (k6), `apps/web/e2e/load.ts` (`bun run load`)

Critères d’acceptation :
- [x] Le script lance des simulations et relève latence et erreurs ; il se rejoue à l'identique pendant et après les pannes de T-02.
- [x] Il ne touche pas Yahoo Finance (cours servis par le faux market-service ou par le cache) et ne mesure pas les limites de débit (`backtestCreateRateLimit`) à la place du système.

## Lot 4 — Sécurité

### T-05 · Revue de sécurité OWASP, dix catégories

- **US** : US-04 · **Priorité** : MUST · **Points** : 3 · **Dépend de** : — · **Commits** : `21ced93`, `80d0b51`, `8480507`, `c653031`
- **Fichiers** : `audit/securite.md`, `TECH-DEBT.md`

Critères d’acceptation :
- [x] `bun audit` passé une fois, résultat écrit. Les failles HIGH et CRITICAL des dépendances et les secrets committés bloquent déjà la CI (Trivy, `ci.yml` et `images.yml`) : rien à refaire.
- [x] Les dix catégories de l'OWASP Top 10:2025, relevées sur le site de l'OWASP, ont chacune : le risque pour Azimut, la mesure en place avec son fichier ou son test, le statut (couvert, partiel, absent) et la date.
- [x] Les trois catégories encore sans matière sont traitées : cryptographie, conception, journalisation et alerte (avec V1-25).
- [x] Un écart grave est corrigé avant d'être publié : le dépôt est public. Les autres ont une ligne dans `TECH-DEBT.md`, sans mode d'emploi pour les exploiter.

### T-08 · Kafka : listener SCRAM, comptes et matrice d'ACL (Strimzi)

- **US** : US-05 · **Priorité** : SHOULD · **Points** : 3 · **Dépend de** : — · **Commits** : `0a054bd`
- **Fichiers** : `deploy/charts/kafka/`, `packages/contracts/test/deploy-topics.test.ts`

Pourquoi : le listener Strimzi actuel est sans authentification (`plain`, port 9092) ; tout pod du cluster peut publier `backtest.requested` ou `notification.requested`. La V2 (comptes bancaires Powens, crédits) fait circuler des données sensibles : l'authentification se met en place tant que le cluster est petit.

Critères d'acceptation :
- [x] Listener `scram-sha-512`, `authorization: simple`, un `KafkaUser` par service ; matrice écrite topic par topic (producteurs et consommateurs des contrats).
- [x] (fait en T-09) `user.data.reset` (publié par core-backend, lu par notification-service) est ajouté au chart et au test, qui l'oublient aujourd'hui ; le test lit aussi `ACCOUNT_TOPICS`.
- [x] La matrice laisse passer `ensureTopics` (liste et création au démarrage de quatre services) et la sonde `kafkaCheck`.

### T-10 · Kafka : identifiants facultatifs dans `packages/kafka`

- **US** : US-05 · **Priorité** : SHOULD · **Points** : 3 · **Dépend de** : — · **Commits** : `4009818`
- **Fichiers** : `packages/kafka/src/config/kafka.config.ts`, `kafka.client.ts`, `packages/kafka/test/`

Critères d'acceptation :
- [x] `KAFKA_USERNAME` et `KAFKA_PASSWORD` : SASL seulement si les deux sont présents ; un seul des deux est refusé au démarrage (test).
- [x] `bun run dev` (docker-compose) et les E2E fonctionnent sans ces variables.

### T-11 · Kafka : mot de passe de chaque service dans son chart

- **US** : US-05 · **Priorité** : SHOULD · **Points** : 2 · **Dépend de** : T-08, T-10 · **Commits** : `75475c7`
- **Fichiers** : les charts `core-backend`, `notification-service`, `backtest-engine`, `risk-engine`

Critères d'acceptation :
- [x] Chaque service lit son mot de passe dans le Secret créé par Strimzi pour son `KafkaUser` ; aucun mot de passe dans le dépôt.

### T-12 · Kafka : vérification des ACL sur kind

- **US** : US-05 · **Priorité** : SHOULD · **Points** : 2 · **Dépend de** : T-11 · **Commits** : —
- **Fichiers** : `deploy/README.md`

Critères d'acceptation :
- [x] Un client sans identifiant ou sans ACL sur un topic est refusé par le broker ; vérifié sur le cluster.
- [x] `/readiness` de chaque service reste `200` avec l'authentification activée.
- [x] Un backtest va jusqu'à son résultat et sa notification.

Constaté le 2027-01-02 sur le cluster (`1a93487`, [relevé](../../deploy/README.md#accès-à-kafka)) : client sans identifiant coupé, mauvais mot de passe refusé, compte `kafka-risk-engine` refusé en lecture et en écriture sur `notification.requested` ; backtest terminé en 0,6 s, risque, projection et notifications reçus.

## Lot 5 — Démo

### T-06 · Jeu de données de démo reproductible

- **US** : US-03 · **Priorité** : MUST · **Points** : 3 · **Dépend de** : — · **Commits** : `92f3206`
- **Fichiers** : `apps/core-backend/prisma/seed.ts` (aucun seed aujourd'hui), `README.md`

Critères d’acceptation :
- [x] Une commande crée le même jeu de données (dates fixes) ; la relancer ne crée pas de doublon.
- [x] Les résultats viennent des moteurs, pas de chiffres écrits dans le seed (règle « qui calcule quoi »).
- [x] Mot de passe du compte de démo lu dans l'environnement, jamais dans le dépôt.
- [x] V3-05 T-14 (données d'exemple de développement) étend ce fichier, elle n'en crée pas un second.

### T-07 · Script de démo, architecture et vidéo de secours

- **US** : US-03 · **Priorité** : MUST · **Points** : 5 · **Dépend de** : T-01, T-02, T-06 · **Commits** : `67fa475`
- **Fichiers** : `docs/demo.md`, `docs/architecture.md`, `README.md`

Critères d’acceptation :
- [x] Le script suit les 7 étapes du README ; il utilise le tableau et les traces de V1-25 (étape 6) et le rattrapage du worker (étape 7).
- [x] Un schéma d'architecture d'une page, légendé, et un diagramme de séquence d'une simulation ; ils servent aussi à C1.5 (V1-29).
- [x] Vidéo de secours enregistrée (`bun run demo:video`, hors dépôt ; l'étape 6 y est seulement annoncée, Grafana ne tourne pas sur la stack jetable).
- [x] Les cases « MVP terminé lorsque » du README racine sont relues et cochées quand elles sont prouvées (sept sur dix, raisons écrites pour les trois autres).
