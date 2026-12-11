---
status: proposed
date: 2026-12-08
---

# L'assistant IA est un worker dédié, ne calcule rien et ne donne jamais de conseil nominatif

`ai-advisor` consomme `advice.requested` et publie `advice.completed` ; il isole la clé d'API, le coût et la latence. L'IA reçoit des chiffres déjà calculés et renvoie des pistes structurées dont chaque métrique citée est vérifiée côté serveur. Une piste est un test à faire dans le laboratoire, jamais un achat ou une vente d'un titre nommé (le produit est une simulation) ; le cadrage juridique reste à valider. Alternative écartée : appel direct depuis core-backend (clé et coût mêlés au reste, aucun rejeu).

Trace : `roadmap/v2-08-assistant-ia-conseils/` (D1 à D4).
