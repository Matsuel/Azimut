---
status: accepted
date: 2026-10-28
---

# Seul market-service appelle yahoo-finance2

Les données de marché passent par un service unique (cache mémoire, clé interne) appelé par le proxy de core-backend pour le web et directement par les engines via `packages/market-client`. Cela confine la dépendance fournisseur (limites, indisponibilités, conditions d'accès) à un endroit. Aucun autre service ni le web n'appelle Yahoo ; un autre fournisseur de cours se branche derrière market-service.

Trace : `roadmap/v1-06-market-service/`.
