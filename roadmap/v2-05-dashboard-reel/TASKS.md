# V2-05 · Dashboard réel — Tâches

> Plan révisé le 2026-12-22 (voir « Écarts au plan » du README). Décisions : `README.md`. Échelle de points, statuts et définition de terminé commune : [`roadmap/README.md`](../README.md). Points prévus.

## Synthèse

| Tâche | Titre | US | Couche | Priorité | Points | Dépend de | Commits |
| --- | --- | --- | --- | --- | --- | --- | --- |
| T-01 | Contrat `DashboardSummary` | US-01 | contracts | MUST | 2 | — | — |
| T-02 | Service d'agrégation (backtests, analyses, produits, notifications) | US-01 | core-backend | MUST | 5 | T-01 | — |
| T-03 | Règles des signaux « À surveiller » | US-02 | core-backend | MUST | 5 | T-01 | — |
| T-04 | Route `GET /api/dashboard` et `API.md` | US-01 | core-backend | MUST | 3 | T-02, T-03 | — |
| T-05 | Feature web `dashboard` : `api.ts`, hook, cartes de chiffres | US-01 | web | MUST | 3 | T-04 | — |
| T-06 | Sections : derniers backtests, analyses, produits, à surveiller | US-01, US-02 | web | MUST | 5 | T-05 | — |
| T-07 | États : premiers pas, chargement, erreur par carte | US-03, US-04 | web | MUST | 3 | T-05 | — |
| T-08 | Textes FR/EN et glossaire (`InfoHint`) | US-01, US-02 | web | MUST | 2 | T-06 | — |
| T-09 | E2E : compte vide, premier backtest, carte remplie | US-03 | web | MUST | 3 | T-06, T-07 | — |
| T-10 | Preuve de rendu : trois états à 5 largeurs | US-01, US-03, US-04 | web | MUST | 3 | T-07, T-08 | — |

**Total** : 34 points — MUST 34, SHOULD 0.

| Lot | Tâches | Points |
| --- | --- | --- |
| 1. Agrégat | T-01 → T-06, T-08 | 25 |
| 2. États | T-07, T-09, T-10 | 9 |

**Chemin critique** (23 points) : T-01 → T-02 → T-04 → T-05 → T-06 → T-08 → T-10. La tâche la plus risquée est T-03 : le signal « proche de la barrière » n'a pas de donnée source aujourd'hui (question ouverte du README, à trancher avant le code).

**Parallélisable** : T-02 et T-03 après T-01 ; T-07 en parallèle de T-06.

## Graphe des dépendances

```mermaid
flowchart LR
    T01[T-01 Contrat] --> T02[T-02 Agrégation]
    T01 --> T03[T-03 Signaux]
    T02 --> T04[T-04 Route]
    T03 --> T04
    T04 --> T05[T-05 Web socle]
    T05 --> T06[T-06 Sections]
    T05 --> T07[T-07 États]
    T06 --> T08[T-08 Textes]
    T06 --> T09[T-09 E2E]
    T07 --> T09
    T07 --> T10[T-10 Rendu]
    T08 --> T10
```

---

## Lot 1 — Agrégat

### T-01 · Contrat `DashboardSummary`

- **US** : US-01 · **Priorité** : MUST · **Points** : 2 · **Dépend de** : — · **Commits** : —
- **Fichiers** : `packages/contracts/src/dashboard.ts`, `index.ts`

Critères d'acceptation :
- [ ] Schéma zod par bloc (`stats`, `recentBacktests`, `recentAnalyses`, `products`, `signals`, `unreadNotifications`), chaque bloc nullable (D6).
- [ ] Chaque champ numérique documente son unité (ratio, montant dans la `currency` portée par la ligne, date `YYYY-MM-DD`) : V2-04, livrée avant, a retiré l'euro implicite.

### T-02 · Service d'agrégation

- **US** : US-01 · **Priorité** : MUST · **Points** : 5 · **Dépend de** : T-01 · **Commits** : —
- **Fichiers** : `apps/core-backend/services/dashboard.service.ts`, `repositories/`, `test/dashboard.service.test.ts`

Critères d'acceptation :
- [ ] Le service réutilise les repositories existants ; aucun SQL brut ; toutes les lectures sont limitées à l'utilisateur de la session (test avec deux utilisateurs).
- [ ] Le compteur de non lues n'est pas dans la base `trading` : il est lu auprès de notification-service (clé interne, délai court) ; service injoignable = bloc `null`.
- [ ] Un bloc en échec renvoie `null` et est loggué, sans faire échouer l'agrégat.
- [ ] Tests avec faux repository : compte vide, compte plein, un bloc en échec.

### T-03 · Règles des signaux

- **US** : US-02 · **Priorité** : MUST · **Points** : 5 · **Dépend de** : T-01 · **Commits** : —
- **Fichiers** : `apps/core-backend/services/dashboard.signals.ts`, `constants/dashboard.constants.ts`, `test/dashboard.signals.test.ts`

Critères d'acceptation :
- [ ] Contrainte de drawdown : le statut `VIOLATED` de `risk.service.ts` est réutilisé, pas recalculé. Barrière : règle retenue à la question ouverte du README, seuil éventuel en constante nommée.
- [ ] Un signal de service dégradé n'est émis que pour un administrateur, à partir de `MonitoringService.getServices()` ; les sondes ne partent pas pour les autres utilisateurs.
- [ ] Tests : un cas par signal, aucun signal, ordre par gravité.

### T-04 · Route `GET /api/dashboard`

- **US** : US-01 · **Priorité** : MUST · **Points** : 3 · **Dépend de** : T-02, T-03 · **Commits** : —
- **Fichiers** : `apps/core-backend/routes/dashboard/`, `controller/dashboard.controller.ts`, `API.md`, `test/`

Critères d'acceptation :
- [ ] Session requise ; réponse validée par `DashboardSummary`.
- [ ] Entrée de `API.md` selon le gabarit ; test de route avec `startApp`.

### T-05 · Feature web `dashboard`

- **US** : US-01 · **Priorité** : MUST · **Points** : 3 · **Dépend de** : T-04 · **Commits** : —
- **Fichiers** : `apps/web/src/features/dashboard/{api.ts,hook.ts,types.ts,COMPONENTS.md}`, `apps/web/COMPONENTS.md`

Critères d'acceptation :
- [ ] `getDashboard()` dans `api.ts`, hook `useDashboard()`, types dérivés du contrat.
- [ ] Le dashboard se recharge à chaque notification reçue (flux SSE de `features/notifications/stream.tsx`) et après le lancement d'un backtest, sans recharger la page.
- [ ] Quatre `StatCard` branchées ; formatters de `lib/format.ts`.

### T-06 · Sections

- **US** : US-01, US-02 · **Priorité** : MUST · **Points** : 5 · **Dépend de** : T-05 · **Commits** : —
- **Fichiers** : `apps/web/src/features/dashboard/`, `apps/web/src/app/app/page.tsx`

Critères d'acceptation :
- [ ] Quatre sections conformes à `05 · Dashboard · à modifier (F31)` ; primitives shadcn, pas d'élément brut.
- [ ] Liens des signaux vers Risque, Structuration, Backtests, Monitoring.

### T-08 · Textes FR/EN et glossaire

- **US** : US-01, US-02 · **Priorité** : MUST · **Points** : 2 · **Dépend de** : T-06 · **Commits** : —
- **Fichiers** : `apps/web/messages/fr.json`, `en.json`, `constants/glossary.ts`

Critères d'acceptation :
- [ ] Aucun texte en dur ; clés FR et EN identiques.
- [ ] `InfoHint` sur la VaR, le CAGR, le Sharpe et la juste valeur.

## Lot 2 — États

### T-07 · États : premiers pas, chargement, erreur par carte

- **US** : US-03, US-04 · **Priorité** : MUST · **Points** : 3 · **Dépend de** : T-05 · **Commits** : —
- **Fichiers** : `apps/web/src/features/dashboard/`

Critères d'acceptation :
- [ ] `05.2` pour un compte sans backtest, `05.3` pendant le chargement.
- [ ] Une carte `null` montre son erreur et « Réessayer ».

### T-09 · E2E

- **US** : US-03 · **Priorité** : MUST · **Points** : 3 · **Dépend de** : T-06, T-07 · **Commits** : —
- **Fichiers** : `apps/web/e2e/dashboard.e2e.ts`

Critères d'acceptation :
- [ ] Compte neuf : premiers pas visibles ; après un backtest terminé, le tableau le montre sans rechargement manuel.

### T-10 · Preuve de rendu

- **US** : US-01, US-03, US-04 · **Priorité** : MUST · **Points** : 3 · **Dépend de** : T-07, T-08 · **Commits** : —
- **Fichiers** : aucun (mesure)

Critères d'acceptation :
- [ ] `/verifier-rendu` sur les trois états à 393, 768, 1024, 1280 et 1440 px ; écarts notés dans le bilan.
