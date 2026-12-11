---
status: proposed
date: 2026-12-08
---

# Le serveur MCP est monté sur core-backend, authentifié par jeton personnel haché

Les outils appellent les services existants (pas l'API HTTP), donc la même autorisation et la même propriété des données que le web. Le jeton est stocké haché, montré une seule fois, en lecture par défaut ; un seul outil d'écriture (`create_backtest`). Offre Pro. Un service séparé a été écarté : même base, mêmes règles, aucun gain.

Trace : `roadmap/v2-09-serveur-mcp/` (D1, D3, D4).
