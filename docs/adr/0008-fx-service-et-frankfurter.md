---
status: proposed
date: 2026-11-29
---

# Les taux de change viennent d'un service dédié (`fx-service`, base `fx`) et de Frankfurter

Yahoo ne couvre pas toutes les monnaies. Un service dédié tient le catalogue des monnaies (avec la date de début d'historique) dans sa base `fx` et lit les taux en direct chez Frankfurter ; les moteurs passent par `packages/fx-client`. Une monnaie dont l'historique ne couvre pas la période est refusée avec la date de début, jamais complétée par un taux inventé. Décision proposée, feature 29 non livrée.

Trace : `roadmap/29-fx-service/`.
