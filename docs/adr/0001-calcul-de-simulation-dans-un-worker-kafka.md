---
status: accepted
date: 2026-10-26
---

# Le calcul de simulation vit dans un worker Kafka dédié

Les backtests étaient calculés dans l'API. Ils sont devenus un worker `backtest-engine` (sans base, sans API publique) qui consomme `backtest.requested` et publie le résultat. Les calculs lourds ne bloquent pas l'API, un échec reste isolé, et le moteur est un module pur testable sans infrastructure. `risk-engine` (feature 13) suit la même forme. Une nouvelle charge de calcul ou d'appel externe coûteux (par exemple `ai-advisor`, ADR 0009) prend la même forme avant d'entrer dans core-backend.

Trace : `roadmap/05-strategy-lab-mvp/`, `roadmap/README.md` (journal du 2026-10-26).
