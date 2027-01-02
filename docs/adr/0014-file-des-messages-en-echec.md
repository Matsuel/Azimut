---
status: accepted
date: 2027-01-02
---

# Un message impossible à traiter part dans une file d'échec, une panne passagère attend

Un handler qui lève était rejoué sans limite : un seul message impossible à traiter bloquait sa partition, donc tous les suivants. Après `MAX_HANDLER_ATTEMPTS` échecs (5, environ 5 s avec les délais de kafkajs), `KafkaConsumer` publie le message intact dans `<topic>.dlq`, avec son topic, sa partition, son offset, le service et la cause en en-têtes (`dlq-*`), écrit un log `error`, et la partition avance.

Une panne passagère ne compte pas : chaque service déclare `isTransient`, qui reconnaît sa dépendance éteinte (base pour `core-backend` et `notification-service`, `MarketUnavailableError` pour `risk-engine`). Le message est alors rejoué aussi longtemps que dure la panne, comme avant. L'alternative, un simple compteur, aurait vidé des messages valides dans la file à la première coupure de PostgreSQL. Si Kafka est éteint, la publication dans la file échoue aussi : le message reste à sa place.

Limites acceptées : le compteur est en mémoire (un redémarrage repart de zéro) ; rien ne relit une file automatiquement, un message se republie à la main sur son topic d'origine après correction, sans risque de doublon puisque les consommateurs sont idempotents (ADR 0006). Un message illisible ou hors contrat reste loggué et ignoré, sans passer par la file.

Trace : `packages/kafka/src/kafka.consumer.ts`, `roadmap/v1-26-resilience-et-soutenance/` (D5, T-09), TD-58.
