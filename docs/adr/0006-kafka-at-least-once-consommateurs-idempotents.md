---
status: accepted
date: 2026-10-30
---

# Kafka est at-least-once : tout consommateur est idempotent

Un message peut arriver deux fois. Les transitions sont gardées par statut côté core-backend, les notifications portent un `dedupKey` métier, un message invalide est loggué et ignoré, un handler qui lève est rejoué par kafkajs. Les messages sont compressés en GZIP (limite de 1 Mo du broker). Toute nouvelle écriture déclenchée par un événement ou un webhook (crédits, synchronisation bancaire) reprend ce principe avec une clé d'idempotence. La reprise sans limite d'un message poison est une dette connue (TD-58).

Trace : `AGENTS.md` (« Contrats et événements Kafka »), `roadmap/README.md` (journal du 2026-10-30).
