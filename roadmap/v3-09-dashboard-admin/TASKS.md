# V3-09 · Tableau de bord administrateur — Tâches

> Décisions : `README.md`. Échelle de points, statuts et définition de terminé commune : [`roadmap/README.md`](../README.md). Points prévus.

## Synthèse

| Tâche | Titre | US | Couche | Priorité | Points | Dépend de | Commits |
| --- | --- | --- | --- | --- | --- | --- | --- |
| T-01 | Contrat : vue d'ensemble, chiffres avec écart, séries, blocs optionnels | US-01 | contracts | MUST | 3 | — | — |
| T-02 | Prisma : instantané quotidien `DailyMetric` et tâche de nuit | US-01 | core-backend | MUST | 5 | T-01 | — |
| T-03 | Service d'agrégation : utilisateurs, inscrits, actifs, backtests, taux d'échec | US-01 | core-backend | MUST | 8 | T-01, T-02 | — |
| T-04 | Agrégats d'abonnements et de crédits (V2-02, V2-10) | US-02 | core-backend | SHOULD | 5 | T-03 | — |
| T-05 | Agrégats d'entonnoir et de parrainage (V3-02, V3-04) | US-02 | core-backend | SHOULD | 3 | T-03 | — |
| T-06 | Route administrateur avec période, cache de 60 s, `API.md` | US-01 | core-backend | MUST | 3 | T-03 | — |
| T-07 | Web : page Tableau de bord (chiffres clés, courbes, états) | US-01 | web | MUST | 8 | T-06 | — |
| T-08 | Web et API : points à surveiller et activité récente (V1-16, V3-06, V3-07) | US-03 | core-backend, web | SHOULD | 5 | T-06 | — |
| T-09 | E2E : la page affiche les chiffres, un bloc indisponible reste lisible | US-01 | web | MUST | 3 | T-07 | — |

**Total** : 43 points — MUST 30, SHOULD 13.

| Lot | Tâches | Points |
| --- | --- | --- |
| 1. Le récap | T-01, T-02, T-03, T-04, T-05, T-06, T-07, T-08, T-09 | 43 |

**Chemin critique** (30 points) : T-01 → T-02 → T-03 → T-06 → T-07 → T-09.

**Parallélisable** : T-04, T-05 et T-06 en parallèle après T-03 ; T-07 et T-08 en parallèle après T-06.

## Graphe des dépendances

```mermaid
flowchart LR
    T01[T-01] --> T02[T-02]
    T01[T-01] --> T03[T-03]
    T02[T-02] --> T03[T-03]
    T03[T-03] --> T04[T-04]
    T03[T-03] --> T05[T-05]
    T03[T-03] --> T06[T-06]
    T06[T-06] --> T07[T-07]
    T06[T-06] --> T08[T-08]
    T07[T-07] --> T09[T-09]
```

---

## Lot 1. Le récap

### T-01 · Contrat : vue d'ensemble, chiffres avec écart, séries, blocs optionnels

- **US** : US-01 · **Priorité** : MUST · **Points** : 3 · **Dépend de** : — · **Commits** : —
- **Fichiers** : `packages/contracts/src/admin-overview.ts`

Critères d'acceptation :
- [ ] Schémas zod : période, chiffre clé (valeur, valeur précédente), série journalière, répartition, bloc optionnel `available`, unités et dates `YYYY-MM-DD` commentées.

### T-02 · Prisma : instantané quotidien `DailyMetric` et tâche de nuit

- **US** : US-01 · **Priorité** : MUST · **Points** : 5 · **Dépend de** : T-01 · **Commits** : —
- **Fichiers** : `apps/core-backend/prisma/schema.prisma`, `services/metrics-snapshot.service.ts`, `test/`

Critères d'acceptation :
- [ ] `DailyMetric` (date, clé, valeur) en écriture idempotente ; tâche de nuit qui écrit la veille ; reprise possible sur plusieurs jours manqués ; migration.

### T-03 · Service d'agrégation : utilisateurs, inscrits, actifs, backtests, taux d'échec

- **US** : US-01 · **Priorité** : MUST · **Points** : 8 · **Dépend de** : T-01, T-02 · **Commits** : —
- **Fichiers** : `apps/core-backend/services/admin-overview.service.ts`, `repositories/`, `test/`

Critères d'acceptation :
- [ ] Prisma seul (`count`, `groupBy`) ; « actif » défini une fois dans une constante (D5) ; période courante complétée à la demande ; horloge en paramètre pour les tests.

### T-04 · Agrégats d'abonnements et de crédits (V2-02, V2-10)

- **US** : US-02 · **Priorité** : SHOULD · **Points** : 5 · **Dépend de** : T-03 · **Commits** : —
- **Fichiers** : `apps/core-backend/services/admin-overview.service.ts`, `test/`

Critères d'acceptation :
- [ ] Répartition des offres, MRR estimé (D6), crédits vendus et dépensés, paiements refusés ; `available: false` tant que les features V2-02 et V2-10 ne sont pas là.

### T-05 · Agrégats d'entonnoir et de parrainage (V3-02, V3-04)

- **US** : US-02 · **Priorité** : SHOULD · **Points** : 3 · **Dépend de** : T-03 · **Commits** : —
- **Fichiers** : `apps/core-backend/services/admin-overview.service.ts`, `test/`

Critères d'acceptation :
- [ ] Entonnoir (visiteurs, inscrits, premier backtest, abonnés) et conversion du parrainage ; `available: false` sans leurs sources.

### T-06 · Route administrateur avec période, cache de 60 s, `API.md`

- **US** : US-01 · **Priorité** : MUST · **Points** : 3 · **Dépend de** : T-03 · **Commits** : —
- **Fichiers** : `apps/core-backend/routes/`, `controller/`, `API.md`, `test/`

Critères d'acceptation :
- [ ] `GET /api/admin/overview?period=7|30|90` ; administrateur seulement ; cache de 60 s ; réponse validée par le contrat.

### T-07 · Web : page Tableau de bord (chiffres clés, courbes, états)

- **US** : US-01 · **Priorité** : MUST · **Points** : 8 · **Dépend de** : T-06 · **Commits** : —
- **Fichiers** : `apps/web/src/features/admin-overview/`, `messages/`, `COMPONENTS.md`, `test/`

Critères d'acceptation :
- [ ] Maquettes `60`, `60.1`, `60.2` : cartes de chiffres, courbes, entonnoir, états de chargement et « non disponible » (tiret) ; le web ne calcule aucun total ni taux ; entrée « Tableau de bord » dans la sidebar.

### T-08 · Web et API : points à surveiller et activité récente (V1-16, V3-06, V3-07)

- **US** : US-03 · **Priorité** : SHOULD · **Points** : 5 · **Dépend de** : T-06 · **Commits** : —
- **Fichiers** : `apps/core-backend/services/`, `apps/web/src/features/admin-overview/`

Critères d'acceptation :
- [ ] Points à surveiller (services, échecs, erreurs de logs, paiements refusés, comptes non vérifiés) avec liens ; dernières lignes du journal d'audit sans détail sensible.

### T-09 · E2E : la page affiche les chiffres, un bloc indisponible reste lisible

- **US** : US-01 · **Priorité** : MUST · **Points** : 3 · **Dépend de** : T-07 · **Commits** : —
- **Fichiers** : `apps/web/e2e/admin-overview.e2e.ts`

Critères d'acceptation :
- [ ] Un administrateur voit les chiffres ; un utilisateur ordinaire reçoit un refus ; un bloc sans source affiche « non disponible ».
