# V1-fix-12 · Dettes hautes de l'audit du 2026-12-22 — Tâches

> Échelle de points, statuts et définition de terminé commune : [`roadmap/README.md`](../README.md). Points estimés a posteriori.

## Synthèse

| Tâche | Titre | US | Couche | Priorité | Points | Dépend de | Commits |
| --- | --- | --- | --- | --- | --- | --- | --- |
| T-01 | Autocallable repricé aux cours et dates réels | US-01 | backtest-engine | MUST | 5 | — | `c6f5fb7`, `b69a45f` |
| T-02 | Indice TWR net de frais | US-02 | backtest-engine | MUST | 5 | — | `6f249e7` |
| T-03 | Cours écartés avant le premier taux | US-03 | utils, engines | MUST | 3 | T-02 | `0e5bf2a` |
| T-04 | Cache vidé au changement de compte | US-04 | web | MUST | 1 | — | `4d5e03e` |
| T-05 | Bornes de dates et de montants | US-05 | contracts, core-backend, web | MUST | 3 | — | `2731c15` |
| T-06 | Produits structurés supprimés à la réinitialisation | US-06 | core-backend, web | MUST | 2 | — | `fb8d6b5` |
| T-07 | Risque et projection gardés avant le résultat | US-07 | core-backend | MUST | 5 | — | `66ce9c9` |
| T-08 | Lien dans la première cellule des tableaux | US-08 | web | MUST | 2 | — | `7c02d48` |
| T-09 | CI : packages, PR vers `main`, check `ci-ok` | US-09 | CI | MUST | 1 | — | `aae617a` |
| T-10 | Clé de `bump-dev` et règles de branche | US-09 | GitHub | MUST | 1 | T-09 | — |

**Total** : 28 points — MUST 28, SHOULD 0.

| Lot | Tâches | Points |
| --- | --- | --- |
| 1. Chiffres justes | T-01, T-02, T-03 | 13 |
| 2. Données sûres | T-04, T-05, T-06, T-07 | 11 |
| 3. Accès et livraison | T-08, T-09, T-10 | 4 |

**Chemin critique** (8 points) : T-02 → T-03.

**Parallélisable** : tout le reste ; cinq lots ont été corrigés en parallèle.

## Graphe des dépendances

```mermaid
flowchart LR
    T02[T-02 Frais] --> T03[T-03 Change]
    T09[T-09 CI] --> T10[T-10 Règles de branche]
    T01[T-01 Autocallable]
    T04[T-04 Cache]
    T05[T-05 Bornes]
    T06[T-06 Réinitialisation]
    T07[T-07 Risque en avance]
    T08[T-08 Clavier]
```

---

## Lot 1 — Chiffres justes

### T-01 · Autocallable repricé aux cours et dates réels

- **US** : US-01 · **Priorité** : MUST · **Points** : 5 · **Dépend de** : — · **Commits** : `c6f5fb7`, `b69a45f`
- **Fichiers** : `apps/backtest-engine/engine/{structured-life,structured-mc}.ts`, `services/pricing.service.ts`, `constants/pricing.constants.ts`

Critères d'acceptation :
- [x] Niveaux lus dans une seule série de clôtures, split compris.
- [x] Produit en vie toujours repricé, période restante en fraction.
- [x] Prix à l'émission inchangé.

### T-02 · Indice TWR net de frais

- **US** : US-02 · **Priorité** : MUST · **Points** : 5 · **Dépend de** : — · **Commits** : `6f249e7`
- **Fichiers** : `apps/backtest-engine/engine/backtest.{engine,utils,rolling}.ts`, `packages/contracts/src/backtest.ts`, `apps/web/messages/{fr,en}.json`

Critères d'acceptation :
- [x] Base 1 avant le premier achat, frais lus et non déduits.
- [x] D3 et D4 de V1-08 amendées, glossaire à jour.

### T-03 · Cours écartés avant le premier taux

- **US** : US-03 · **Priorité** : MUST · **Points** : 3 · **Dépend de** : T-02 · **Commits** : `0e5bf2a`
- **Fichiers** : `packages/utils/src/fx.ts`, `apps/backtest-engine/engine/backtest.fx.ts`, `apps/risk-engine/engine/risk.utils.ts`

Critères d'acceptation :
- [x] `rateOn` rend `null` au-delà de 7 jours.
- [x] Même règle dans les deux moteurs, D3 de V1-11 amendée.

## Lot 2 — Données sûres

### T-04 · Cache vidé au changement de compte

- **US** : US-04 · **Priorité** : MUST · **Points** : 1 · **Dépend de** : — · **Commits** : `4d5e03e`
- **Fichiers** : `apps/web/src/features/auth/clear-user-data.tsx`, `app/(auth)/layout.tsx`

Critères d'acceptation :
- [x] Test unitaire et E2E du second compte.

### T-05 · Bornes de dates et de montants

- **US** : US-05 · **Priorité** : MUST · **Points** : 3 · **Dépend de** : — · **Commits** : `2731c15`
- **Fichiers** : `packages/contracts/src/{backtest,error}.ts`, `apps/core-backend/interfaces/backtest.interface.ts`, `apps/web/src/features/backtest/`

Critères d'acceptation :
- [x] Trois codes d'erreur traduits.
- [x] Copie web des bornes comparée aux contrats par un test.

### T-06 · Produits structurés supprimés à la réinitialisation

- **US** : US-06 · **Priorité** : MUST · **Points** : 2 · **Dépend de** : — · **Commits** : `fb8d6b5`
- **Fichiers** : `apps/core-backend/repositories/account.repository.ts`, `apps/web/src/features/settings/reset-data-dialog.tsx`

Critères d'acceptation :
- [x] Un modèle lié à l'utilisateur et oublié fait échouer un test.
- [x] D7 de V1-fix-10 à jour.

### T-07 · Risque et projection gardés avant le résultat

- **US** : US-07 · **Priorité** : MUST · **Points** : 5 · **Dépend de** : — · **Commits** : `66ce9c9`
- **Fichiers** : `apps/core-backend/prisma/`, `repositories/{backtest,risk,projection}.repository.ts`, `services/pending-analysis.service.ts`

Critères d'acceptation :
- [x] Migration de cinq colonnes nullables.
- [x] Rattachement dans la transaction de fin.

## Lot 3 — Accès et livraison

### T-08 · Lien dans la première cellule des tableaux

- **US** : US-08 · **Priorité** : MUST · **Points** : 2 · **Dépend de** : — · **Commits** : `7c02d48`
- **Fichiers** : `apps/web/src/components/data-table/`, listes de backtests, lots et marché

Critères d'acceptation :
- [x] Souris, clavier et nouvel onglet.
- [x] Rendu identique à l'ancien.

### T-09 · CI : packages, PR vers `main`, check `ci-ok`

- **US** : US-09 · **Priorité** : MUST · **Points** : 1 · **Dépend de** : — · **Commits** : `aae617a`
- **Fichiers** : `.github/workflows/ci.yml`

Critères d'acceptation :
- [x] Matrice applications et packages.
- [x] `ci-ok` échoue si un contrôle requis échoue ou est annulé.

### T-10 · Clé de `bump-dev` et règles de branche

- **US** : US-09 · **Priorité** : MUST · **Points** : 1 · **Dépend de** : T-09 · **Commits** : —
- **Fichiers** : `.github/workflows/images.yml`, réglages du dépôt

Critères d'acceptation :
- [ ] Étapes de D10 de V1-23 appliquées après la fusion.
