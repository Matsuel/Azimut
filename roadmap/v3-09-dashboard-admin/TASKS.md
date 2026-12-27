# V3-09 · Tableau de bord administrateur — Tâches

> Décisions : `README.md`. Échelle de points, statuts et définition de terminé commune : [`roadmap/README.md`](../README.md). Points prévus.

## Synthèse

| Tâche | Titre | US | Couche | Priorité | Points | Dépend de | Commits |
| --- | --- | --- | --- | --- | --- | --- | --- |
| T-01 | Contrat : vue d'ensemble, chiffres avec écart, séries, blocs optionnels | US-01 | contracts | MUST | 3 | — | — |
| T-02 | Prisma : instantané quotidien `DailyMetric` et tâche de nuit | US-01 | core-backend | MUST | 5 | T-01 | — |
| T-03 | Service d'agrégation : utilisateurs, inscrits, backtests, taux d'échec | US-01 | core-backend | MUST | 5 | T-01, T-02 | — |
| T-04 | Agrégats d'abonnements et de crédits (V2-02, V2-10) | US-02 | core-backend | SHOULD | 5 | T-03 | — |
| T-05 | Agrégats d'entonnoir et de parrainage (V3-02, V3-04) | US-02 | core-backend | SHOULD | 3 | T-03 | — |
| T-06 | Route administrateur avec période, cache de 60 s, `API.md` | US-01 | core-backend | MUST | 3 | T-03, T-10 | — |
| T-07 | Web : page Tableau de bord (chiffres clés, courbes, états) | US-01 | web | MUST | 5 | T-06 | — |
| T-08 | Web et API : points à surveiller et activité récente (V1-16, V3-06, V3-07) | US-03 | core-backend, web | SHOULD | 5 | T-07 | — |
| T-09 | E2E : la page affiche les chiffres, un bloc indisponible reste lisible | US-01 | web | MUST | 3 | T-07 | — |
| T-10 | Utilisateurs actifs : définition et historique | US-01 | core-backend | MUST | 3 | T-02 | — |
| T-11 | Web : offres, MRR, crédits, entonnoir et parrainage | US-02 | web | SHOULD | 3 | T-04, T-05, T-07 | — |

**Total** : 43 points — MUST 27, SHOULD 16.

| Lot | Tâches | Points |
| --- | --- | --- |
| 1. Le récap | T-01, T-02, T-03, T-06, T-07, T-09, T-10 | 27 |
| 2. Les blocs des autres features | T-04, T-05, T-08, T-11 | 16 |

**Chemin critique** (26 points) : T-01 → T-02 → T-03 → T-06 → T-07 → T-08.

**Parallélisable** : T-03 et T-10 après T-02 ; T-04 et T-05 après T-03, dès que leurs features sont livrées ; T-08 et T-09 après T-07.

## Graphe des dépendances

```mermaid
flowchart LR
    T01[T-01] --> T02[T-02]
    T01[T-01] --> T03[T-03]
    T02[T-02] --> T03[T-03]
    T02[T-02] --> T10[T-10]
    T03[T-03] --> T04[T-04]
    T03[T-03] --> T05[T-05]
    T03[T-03] --> T06[T-06]
    T10[T-10] --> T06[T-06]
    T06[T-06] --> T07[T-07]
    T07[T-07] --> T08[T-08]
    T07[T-07] --> T09[T-09]
    T04[T-04] --> T11[T-11]
    T05[T-05] --> T11[T-11]
    T07[T-07] --> T11[T-11]
```

---

## Lot 1. Le récap

### T-01 · Contrat : vue d'ensemble, chiffres avec écart, séries, blocs optionnels

- **US** : US-01 · **Priorité** : MUST · **Points** : 3 · **Dépend de** : — · **Commits** : —
- **Fichiers** : `packages/contracts/src/admin-overview.ts`, `packages/contracts/test/`

Critères d'acceptation :
- [ ] Schémas zod : période, chiffre clé (valeur, valeur précédente ou `null`), série journalière, répartition, bloc optionnel `available`, unités et dates `YYYY-MM-DD` commentées.

### T-02 · Prisma : instantané quotidien `DailyMetric` et tâche de nuit

- **US** : US-01 · **Priorité** : MUST · **Points** : 5 · **Dépend de** : T-01 · **Commits** : —
- **Fichiers** : `apps/core-backend/prisma/schema.prisma`, `services/metrics-snapshot.service.ts`, `index.ts`, `test/`

Critères d'acceptation :
- [ ] `DailyMetric` (date, clé, valeur ; unique sur date et clé) en écriture idempotente ; migration.
- [ ] La veille est écrite par le même mécanisme que les tâches périodiques de `index.ts` ; au démarrage, les jours manqués sont repris ; deux instances n'écrivent pas deux fois.
- [ ] À la première mise en service, inscriptions et backtests passés sont repris depuis leurs dates de création.

### T-03 · Service d'agrégation : utilisateurs, inscrits, backtests, taux d'échec

- **US** : US-01 · **Priorité** : MUST · **Points** : 5 · **Dépend de** : T-01, T-02 · **Commits** : —
- **Fichiers** : `apps/core-backend/services/admin-overview.service.ts`, `repositories/`, `test/`

Critères d'acceptation :
- [ ] Prisma seul (`count`, `groupBy`) ; période courante complétée à la demande ; horloge en paramètre pour les tests.
- [ ] Taux d'échec : exécutions en échec sur exécutions terminées de la période, `null` sans exécution ; un jour est un jour UTC.

### T-10 · Utilisateurs actifs : définition et historique

- **US** : US-01 · **Priorité** : MUST · **Points** : 3 · **Dépend de** : T-02 · **Commits** : —
- **Fichiers** : `apps/core-backend/services/`, `repositories/`, `constants/`, `test/`

Critères d'acceptation :
- [ ] Actif défini une fois (D5) : un backtest lancé, ou une session créée ou prolongée, dans les 7 jours ; une même personne compte une fois.
- [ ] Le nombre d'actifs de chaque jour est figé dans `DailyMetric`, car les sessions expirées ou fermées disparaissent ; avant la mise en service, la valeur est `null`, jamais 0.

### T-06 · Route administrateur avec période, cache de 60 s, `API.md`

- **US** : US-01 · **Priorité** : MUST · **Points** : 3 · **Dépend de** : T-03, T-10 · **Commits** : —
- **Fichiers** : `apps/core-backend/routes/`, `controller/`, `API.md`, `test/`

Critères d'acceptation :
- [ ] `GET /api/admin/overview?period=7|30|90` ; administrateur seulement ; cache de 60 s ; réponse validée par le contrat.

### T-07 · Web : page Tableau de bord (chiffres clés, courbes, états)

- **US** : US-01 · **Priorité** : MUST · **Points** : 5 · **Dépend de** : T-06 · **Commits** : —
- **Fichiers** : `apps/web/src/features/admin-overview/`, `app/app/(admin)/`, `constants/sidebar.tsx`, `constants/glossary.ts`, `messages/`, `COMPONENTS.md`, `test/`

Critères d'acceptation :
- [ ] Maquettes `60`, `60.1`, `60.2` : cartes de chiffres, courbes, états chargement, erreur et « non disponible » (tiret) ; le web ne calcule aucun total ni taux.
- [ ] Entrée « Tableau de bord » en tête du groupe Administration ; page d'arrivée d'un administrateur.
- [ ] `InfoHint` et entrées `glossary` (français, anglais) pour « actif », le taux d'échec et l'écart à la période précédente.

### T-09 · E2E : la page affiche les chiffres, un bloc indisponible reste lisible

- **US** : US-01 · **Priorité** : MUST · **Points** : 3 · **Dépend de** : T-07 · **Commits** : —
- **Fichiers** : `apps/web/e2e/admin-overview.e2e.ts`

Critères d'acceptation :
- [ ] Un administrateur voit les chiffres ; un utilisateur ordinaire reçoit un refus ; un bloc sans source affiche « non disponible ».

---

## Lot 2. Les blocs des autres features

### T-04 · Agrégats d'abonnements et de crédits (V2-02, V2-10)

- **US** : US-02 · **Priorité** : SHOULD · **Points** : 5 · **Dépend de** : T-03 · **Commits** : —
- **Fichiers** : `apps/core-backend/services/admin-overview.service.ts`, `test/`

Critères d'acceptation :
- [ ] Répartition des offres, MRR estimé (D6), crédits vendus et dépensés, paiements refusés, lus dans la base et non chez Stripe ; `available: false` tant que les features V2-02 et V2-10 ne sont pas là.

### T-05 · Agrégats d'entonnoir et de parrainage (V3-02, V3-04)

- **US** : US-02 · **Priorité** : SHOULD · **Points** : 3 · **Dépend de** : T-03 · **Commits** : —
- **Fichiers** : `apps/core-backend/services/admin-overview.service.ts`, `test/`

Critères d'acceptation :
- [ ] Entonnoir (visiteurs, inscrits, premier backtest, abonnés) lu dans le service de V3-02 (T-06), sans second calcul ; conversion du parrainage ; `available: false` sans leurs sources.

### T-11 · Web : offres, MRR, crédits, entonnoir et parrainage

- **US** : US-02 · **Priorité** : SHOULD · **Points** : 3 · **Dépend de** : T-04, T-05, T-07 · **Commits** : —
- **Fichiers** : `apps/web/src/features/admin-overview/`, `constants/glossary.ts`, `messages/`, `COMPONENTS.md`, `test/`

Critères d'acceptation :
- [ ] Maquette `60` : répartition des offres, MRR, crédits, entonnoir et parrainage tels que reçus ; tiret pour un bloc non disponible (`60.2`).
- [ ] `InfoHint` et `glossary` pour le MRR (D6) et le taux de conversion.

### T-08 · Web et API : points à surveiller et activité récente (V1-16, V3-06, V3-07)

- **US** : US-03 · **Priorité** : SHOULD · **Points** : 5 · **Dépend de** : T-07 · **Commits** : —
- **Fichiers** : `apps/core-backend/services/`, `apps/web/src/features/admin-overview/`, `messages/`, `API.md`, `test/`

Critères d'acceptation :
- [ ] Points à surveiller (services, échecs, erreurs de logs, paiements refusés, comptes non vérifiés) avec liens ; dernières lignes du journal d'audit sans détail sensible.
- [ ] Une source absente (logs avant V3-06, adresses vérifiées avant V2-06 T-14) retire son point de la liste, sans compteur à zéro.
