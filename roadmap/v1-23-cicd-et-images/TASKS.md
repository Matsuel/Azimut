# V1-23 · Pipeline CI/CD et images — Tâches

> Décisions : `US.md`. Échelle de points, statuts et définition de terminé commune : [`roadmap/README.md`](../README.md). Points prévus.

## Synthèse

| Tâche | Titre | US | Couche | Priorité | Points | Dépend de | Commits |
| --- | --- | --- | --- | --- | --- | --- | --- |
| T-01 | Workflow CI : types, tests et format à chaque PR | US-01 | infra | MUST | 3 | — | V1-fix-05 (`ci.yml` existant) |
| T-02 | Dockerfile core-backend (Prisma generate, multi-stage) | US-02 | infra | MUST | 5 | — | `c5eafab` |
| T-03 | Dockerfile backtest-engine | US-02 | infra | MUST | 3 | — | `c5eafab` |
| T-04 | Dockerfile market-service | US-02 | infra | MUST | 3 | — | `c5eafab` |
| T-05 | Dockerfile web (sortie standalone Next.js) | US-02 | infra | MUST | 5 | — | `26593ab` |
| T-06 | Build et publication des images par SHA | US-02 | infra | MUST | 3 | T-02, T-03, T-04, T-05 | `4d119a2` |
| T-07 | Test de migration Prisma en CI | US-01 | infra | SHOULD | 3 | T-01 | `f2b9b74` |
| T-08 | Protection de branche documentée | US-03 | docs | SHOULD | 1 | T-01 | README de la feature |

**Total** : 26 points — MUST 22, SHOULD 4.

| Lot | Tâches | Points |
| --- | --- | --- |
| 1. CI | T-01 → T-08 | 7 |
| 2. Images | T-02 → T-06 | 19 |

**Chemin critique** (8 points) : T-05 → T-06. T-06 : le build de l'image web est le plus long et casse souvent à cause de Prisma ; il faut le tester sur une branche avant la fusion.

**Parallélisable** : T-01, T-02, T-03, T-04, T-05 dès le début ; T-01 à T-05 dès le début ; T-06 après les quatre Dockerfiles ; T-07 et T-08 après T-01.

## Graphe des dépendances

```mermaid
flowchart LR
    T01[T-01 Workflow CI  types, tests et format à chaque PR]
    T02[T-02 Dockerfile core-backend Prisma generate, multi-stage]
    T03[T-03 Dockerfile backtest-engine]
    T04[T-04 Dockerfile market-service]
    T05[T-05 Dockerfile web sortie standalone Next.js]
    T06[T-06 Build et publication des images par SHA]
    T07[T-07 Test de migration Prisma en CI]
    T08[T-08 Protection de branche documentée]
    T02 --> T06
    T03 --> T06
    T04 --> T06
    T05 --> T06
    T01 --> T07
    T01 --> T08
```

---

## Lot 1 — CI

### T-01 · Workflow CI : types, tests et format à chaque PR

- **US** : US-01 · **Priorité** : MUST · **Points** : 3 · **Dépend de** : — · **Commits** : V1-fix-05 (`ci.yml` existant)
- **Fichiers** : `.github/workflows/ci.yml`

Critères d’acceptation :
- [x] `bunx tsc --noEmit` dans chaque app et package touché.
- [x] `bun test` dans `apps/backtest-engine`, `bun run lint` et `format:check` dans `apps/web`.
- [x] Un échec bloque la PR.

### T-07 · Test de migration Prisma en CI

- **US** : US-01 · **Priorité** : SHOULD · **Points** : 3 · **Dépend de** : T-01 · **Commits** : `f2b9b74`
- **Fichiers** : `.github/workflows/ci.yml`

Critères d’acceptation :
- [x] Une base PostgreSQL éphémère reçoit `prisma migrate deploy` à chaque PR.
- [x] Une migration cassée fait échouer la CI.

### T-08 · Protection de branche documentée

- **US** : US-03 · **Priorité** : SHOULD · **Points** : 1 · **Dépend de** : T-01 · **Commits** : README de la feature
- **Fichiers** : `roadmap/v1-23-cicd-et-images/README.md`

Critères d’acceptation :
- [x] Les checks requis sont listés dans le `README.md`.
- [ ] Le réglage GitHub est fait par l'utilisateur (non fait : action de l'utilisateur).

## Lot 2 — Images

### T-02 · Dockerfile core-backend (Prisma generate, multi-stage)

- **US** : US-02 · **Priorité** : MUST · **Points** : 5 · **Dépend de** : — · **Commits** : `c5eafab`
- **Fichiers** : `apps/core-backend/Dockerfile`, `.dockerignore`

Critères d’acceptation :
- [x] L'image démarre et répond sur le port 8000.
- [x] Aucun `.env` ni secret dans l'image (vérifié par test).

### T-03 · Dockerfile backtest-engine

- **US** : US-02 · **Priorité** : MUST · **Points** : 3 · **Dépend de** : — · **Commits** : `c5eafab`
- **Fichiers** : `apps/backtest-engine/Dockerfile`

Critères d’acceptation :
- [x] Le worker démarre et se connecte à Kafka via variables d'environnement.

### T-04 · Dockerfile market-service

- **US** : US-02 · **Priorité** : MUST · **Points** : 3 · **Dépend de** : — · **Commits** : `c5eafab`
- **Fichiers** : `apps/market-service/Dockerfile`

Critères d’acceptation :
- [x] Le service répond sur le port 8001 (`/liveness` : 200, vérifié dans l'image).

### T-05 · Dockerfile web (sortie standalone Next.js)

- **US** : US-02 · **Priorité** : MUST · **Points** : 5 · **Dépend de** : — · **Commits** : `26593ab`
- **Fichiers** : `apps/web/Dockerfile`, `apps/web/next.config.ts`

Critères d’acceptation :
- [x] `output: 'standalone'` activé ; l'image démarre sans `node_modules` complet.

### T-06 · Build et publication des images par SHA

- **US** : US-02 · **Priorité** : MUST · **Points** : 3 · **Dépend de** : T-02, T-03, T-04, T-05 · **Commits** : `4d119a2`
- **Fichiers** : `.github/workflows/images.yml`

Critères d’acceptation :
- [x] Chaque commit sur `develop` et `main` publie les 6 images taggées par SHA sur GHCR (D4, D6) ; build seul sur les PR (D5).
- [x] Aucun secret dans le dépôt : identifiants via secrets GitHub.
