---
status: proposed
date: 2026-12-08
---

# La synchronisation bancaire passe par Powens, en lecture seule, dans core-backend

Les identifiants bancaires ne transitent jamais par Azimut : l'utilisateur les saisit chez Powens. Les positions arrivent avec la source `AGGREGATOR`, non modifiables à la main. Module de core-backend plutôt que nouveau service (faible volume, une base). Jetons chiffrés en base. Réservé à l'offre Pro (coût par connexion). Le comportement exact de l'API est à vérifier par le spike de la feature 33.

Trace : `roadmap/33-synchronisation-powens/`.
