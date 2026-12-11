# V3-07 · Journal d'audit des actions sensibles — Tâches

> Décisions : `README.md`. Échelle de points, statuts et définition de terminé commune : [`roadmap/README.md`](../README.md). Points prévus.

## Synthèse

| Tâche | Titre | US | Couche | Priorité | Points | Dépend de | Commits |
| --- | --- | --- | --- | --- | --- | --- | --- |
| T-01 | Prisma, constantes d'actions et service d'écriture, purge à 12 mois | US-01 | core-backend, contracts | MUST | 3 | — | — |
| T-02 | Route administrateur de lecture filtrée | US-02 | core-backend | MUST | 3 | T-01 | — |
| T-03 | Web : page Journal d'audit (tableau, filtres, détail) | US-02 | web | MUST | 5 | T-02 | — |
| T-04 | E2E : une action sensible apparaît dans le journal | US-02 | web | MUST | 2 | T-03 | — |

**Total** : 13 points — MUST 13, SHOULD 0.

| Lot | Tâches | Points |
| --- | --- | --- |
| 1. Tracer et lire | T-01, T-02, T-03, T-04 | 13 |

**Chemin critique** (13 points) : T-01 → T-02 → T-03 → T-04.

**Parallélisable** : T-01 d'abord ; les features V2-09, V3-05 et V3-06 n'écrivent dans le journal qu'après T-01.

## Graphe des dépendances

```mermaid
flowchart LR
    T01[T-01] --> T02[T-02]
    T02[T-02] --> T03[T-03]
    T03[T-03] --> T04[T-04]
```

---

## Lot 1. Tracer et lire

### T-01 · Prisma, constantes d'actions et service d'écriture, purge à 12 mois

- **US** : US-01 · **Priorité** : MUST · **Points** : 3 · **Dépend de** : — · **Commits** : —
- **Fichiers** : `apps/core-backend/prisma/schema.prisma`, `services/audit.service.ts`, `packages/contracts`, `test/`

Critères d'acceptation :
- [ ] `AuditLog` en ajout seul (acteur, action, cible, détails JSON validé, horodatage, `requestId`) ; migration ; service `record()` appelé dans la transaction de l'action.
- [ ] Tâche planifiée de purge à 12 mois ; test : aucune méthode de modification ni de suppression exposée.

### T-02 · Route administrateur de lecture filtrée

- **US** : US-02 · **Priorité** : MUST · **Points** : 3 · **Dépend de** : T-01 · **Commits** : —
- **Fichiers** : `apps/core-backend/routes/`, `controllers/`, `API.md`, `test/`

Critères d'acceptation :
- [ ] Filtres validés (acteur, action, cible, période), curseur, 100 lignes par page ; `403` sans rôle administrateur.

### T-03 · Web : page Journal d'audit (tableau, filtres, détail)

- **US** : US-02 · **Priorité** : MUST · **Points** : 5 · **Dépend de** : T-02 · **Commits** : —
- **Fichiers** : `apps/web/src/features/audit/`, `messages/`, `COMPONENTS.md`, `test/`

Critères d'acceptation :
- [ ] Maquettes `58` et `58.1` : tableau, filtres, détail d'une ligne ; entrée dans le groupe Administration de la sidebar.

### T-04 · E2E : une action sensible apparaît dans le journal

- **US** : US-02 · **Priorité** : MUST · **Points** : 2 · **Dépend de** : T-03 · **Commits** : —
- **Fichiers** : `apps/web/e2e/audit.e2e.ts`

Critères d'acceptation :
- [ ] Une action d'administration apparaît dans le journal avec son acteur et sa cible.
