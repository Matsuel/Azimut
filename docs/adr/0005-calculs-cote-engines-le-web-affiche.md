---
status: accepted
date: 2026-10-27
---

# Chaque valeur a un seul propriétaire : les engines calculent, le web affiche

Tout calcul de simulation et de risque est dans `backtest-engine/engine/` et `risk-engine/engine/` (purs, déterministes, seedés, testés). core-backend porte les règles métier et le mappage en DTO. Le web formate et trie, il ne calcule aucune valeur métier. Quand un écran a besoin d'un total ou d'une règle absents de l'API, on l'ajoute côté backend. Test : si deux clients montrent le même chiffre, il vient du backend. Cette règle s'applique aussi à l'IA (ADR 0009) : elle ne calcule rien.

Trace : `AGENTS.md` (« Responsabilités »).
