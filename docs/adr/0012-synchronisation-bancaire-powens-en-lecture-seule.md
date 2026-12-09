---
status: proposed
date: 2026-12-08
---

# La synchronisation bancaire passe par Powens, en lecture seule, dans core-backend

Les identifiants bancaires ne transitent jamais par Azimut : l'utilisateur les saisit chez Powens. Les positions arrivent avec la source `AGGREGATOR`, non modifiables à la main. Module de core-backend plutôt que nouveau service (faible volume, une base). Jetons chiffrés en base. Réservé à l'offre Pro (coût par connexion). Synchronisation : webhook en voie principale (boîte de réception idempotente, instantané daté), rapprochement nocturne en filet, à la demande. Un spike de la feature 33 vérifie couverture des PEA, tarif et durée du consentement avant tout développement (porte go / no-go).

Trace : `roadmap/33-synchronisation-powens/`.
