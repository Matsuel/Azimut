# V1-fix-11 · Écran de maintenance automatique — Tâches

> Échelle de points, statuts et définition de terminé commune : [`roadmap/README.md`](../README.md). Points estimés a posteriori.

## Synthèse

| Tâche | Titre | US | Couche | Priorité | Points | Dépend de | Commits |
| --- | --- | --- | --- | --- | --- | --- | --- |
| T-01 | Maquette Figma de l'écran de maintenance | US-01 | web (Figma) | MUST | 2 | — | — |
| T-02 | Route `/health`, garde et écran de maintenance | US-01 | web | MUST | 3 | T-01 | `ac4b2f6` |
| T-03 | Verdict mémorisé côté serveur | US-02 | web | MUST | 2 | T-02 | `ac4b2f6` |
| T-04 | Verdict négatif court et relance à 3 s | US-03 | web | MUST | 1 | T-03 | `6d08bfc` |

**Total** : 8 points — MUST 8, SHOULD 0.

| Lot | Tâches | Points |
| --- | --- | --- |
| 1. Correctif | T-01, T-02, T-03, T-04 | 8 |

**Chemin critique** (8 points) : T-01 → T-02 → T-03 → T-04, enchaînées.

**Parallélisable** : rien, chaque tâche reprend le fichier de la précédente.

## Graphe des dépendances

```mermaid
flowchart LR
    T01[T-01 Maquette] --> T02[T-02 Garde]
    T02 --> T03[T-03 Cache]
    T03 --> T04[T-04 Démarrage]
```

---

## Lot 1 — Correctif

### T-01 · Maquette Figma de l'écran de maintenance

- **US** : US-01 · **Priorité** : MUST · **Points** : 2 · **Dépend de** : — · **Commits** : — (Figma `Trading`, section `870:35102`)
- **Fichiers** : cadres `870:35103` (clair) et `870:35111` (sombre)

Critères d'acceptation :
- [x] Cadres clair et sombre 1440×900, variables et styles du fichier.
- [x] Alignés sur le rendu de `Empty` après mesure (titre 14 px / 500, rayon 10 px).
- [ ] Validés par l'utilisateur (restent `proposée`).

### T-02 · Route `/health`, garde et écran de maintenance

- **US** : US-01 · **Priorité** : MUST · **Points** : 3 · **Dépend de** : T-01 · **Commits** : `ac4b2f6`
- **Fichiers** : `apps/web/src/app/health/route.ts`, `apps/web/src/app/layout.tsx`, `apps/web/src/features/maintenance/{api,hook,constants,maintenance-guard}`, `apps/web/messages/{fr,en}.json`, `apps/web/test/maintenance.test.tsx`, `COMPONENTS.md`

Critères d'acceptation :
- [x] `/health` renvoie `200` ou `503` d'après `/readiness`.
- [x] `MaintenanceGuard` dans `RootLayout`, enfants montés dessous.
- [x] Tests : serveur up sans écran, serveur down avec écran, `/health` 200 / 503 / injoignable.
- [x] Entrées du catalogue et du sommaire.

### T-03 · Verdict mémorisé côté serveur

- **US** : US-02 · **Priorité** : MUST · **Points** : 2 · **Dépend de** : T-02 · **Commits** : `ac4b2f6`
- **Fichiers** : `apps/web/src/features/maintenance/backend-health.ts`, `apps/web/test/maintenance.test.tsx`

Critères d'acceptation :
- [x] `HEALTH_CACHE_MS` (10 s), sondes simultanées fusionnées.
- [x] Test : un seul `fetch` pour des appels simultanés et rapprochés.

### T-04 · Verdict négatif court et relance à 3 s

- **US** : US-03 · **Priorité** : MUST · **Points** : 1 · **Dépend de** : T-03 · **Commits** : `6d08bfc`
- **Fichiers** : `apps/web/src/features/maintenance/{backend-health,hook}.ts`, `apps/web/test/maintenance.test.tsx`

Critères d'acceptation :
- [x] `HEALTH_DOWN_CACHE_MS` (2 s), relance client à 3 s.
- [x] Test : 503 puis 200 trois secondes plus tard ; un verdict prêt reste mémorisé.
