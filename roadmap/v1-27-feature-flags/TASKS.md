# V1-27 · Feature flags — Tâches

> Échelle de points, statuts et définition de terminé commune : [`roadmap/README.md`](../README.md). Points prévus.

## Synthèse

| Tâche | Titre | US | Couche | Priorité | Points | Dépend de | Commits |
| --- | --- | --- | --- | --- | --- | --- | --- |
| T-01 | Maquettes de la page Feature flags | US-02 | web (Figma) | MUST | 3 | — | — |
| T-02 | Contrat : registre `FEATURE_FLAGS` et schémas | US-01 | contracts | MUST | 2 | — | — |
| T-03 | Modèle Prisma `FeatureFlag`, migration, repository | US-01 | core-backend | MUST | 3 | T-02 | — |
| T-04 | Service : synchronisation du registre, cache 5 s, bascule | US-01 | core-backend | MUST | 3 | T-03 | — |
| T-05 | Routes `/api/flags` et admin, middleware `requireFlag` | US-01, US-03 | core-backend | MUST | 3 | T-04 | — |
| T-06 | Web : api, hook `useFlag`, `FlagGate` | US-03 | web | MUST | 3 | T-05 | — |
| T-07 | Page d'administration, confirmation, sidebar, textes | US-02 | web | MUST | 5 | T-01, T-06 | — |
| T-08 | E2E, ADR et règle de retrait des flags | US-04 | web, docs | SHOULD | 3 | T-07 | — |
| T-09 | Topic compacté `feature-flag.changed` (publication seule) | US-01 | contracts, core-backend, infra | SHOULD | 5 | T-05 | — |

**Total** : 30 points — MUST 22, SHOULD 8.

| Lot | Tâches | Points |
| --- | --- | --- |
| 1. Socle | T-02, T-03, T-04, T-05, T-06, T-09 | 19 |
| 2. Administration | T-01, T-07 | 8 |
| 3. Exploitation | T-08 | 3 |

**Chemin critique** (22 points) : T-02 → T-03 → T-04 → T-05 → T-06 → T-07 → T-08 ; T-01 (maquette) se fait en parallèle et doit être validée avant T-07.

**Parallélisable** : T-01 (Figma) avec T-02 à T-05.

## Graphe des dépendances

```mermaid
flowchart LR
    T02[T-02 Contrat] --> T03[T-03 Prisma]
    T03 --> T04[T-04 Service]
    T04 --> T05[T-05 Routes]
    T05 --> T06[T-06 Hook web]
    T06 --> T07[T-07 Page admin]
    T01[T-01 Maquettes] --> T07
    T07 --> T08[T-08 E2E et ADR]
    T05 --> T09[T-09 Topic compacté]
```

---

## Lot 1 — Socle

### T-02 · Contrat : registre `FEATURE_FLAGS` et schémas

- **US** : US-01 · **Priorité** : MUST · **Points** : 2 · **Dépend de** : — · **Commits** : —
- **Fichiers** : `packages/contracts/src/feature-flags.ts`, `packages/contracts/src/index.ts`, `packages/contracts/test/`

Critères d'acceptation :
- [ ] `FEATURE_FLAGS` : liste de `{ key, description }` (clé en kebab-case, éteint par défaut), vide à la livraison (D1 hors périmètre : le premier flag vient d'une autre feature).
- [ ] Schémas zod : `FeatureFlagsResponse` (`Record<clé, boolean>`), `AdminFeatureFlag` (`key`, `description`, `enabled`, `createdAt`, `updatedAt` en ISO 8601, `updatedByName` ou `null`), corps du `PATCH` (`{ enabled }`).
- [ ] Test : forme des schémas et clés uniques du registre.

### T-03 · Modèle Prisma `FeatureFlag`, migration, repository

- **US** : US-01 · **Priorité** : MUST · **Points** : 3 · **Dépend de** : T-02 · **Commits** : —
- **Fichiers** : `apps/core-backend/prisma/schema.prisma`, `apps/core-backend/prisma/migrations/`, `apps/core-backend/repositories/feature-flag.repository.ts`, `apps/core-backend/test/feature-flag.repository.test.ts`

Critères d'acceptation :
- [ ] Modèle `FeatureFlag` (`key` clé primaire, `enabled` `@default(false)`, `createdAt`, `updatedAt`, `updatedById` nullable, `onDelete: SetNull` : supprimer un administrateur ne supprime pas un flag) ; migration sans donnée à migrer.
- [ ] Repository : `findAll`, `createMissing(keys)` (ignore les clés existantes), `setEnabled(key, enabled, userId)` ; aucune règle métier.
- [ ] Test sur la base `trading_test` (`describeWithDb`).

### T-04 · Service : synchronisation du registre, cache 5 s, bascule

- **US** : US-01 · **Priorité** : MUST · **Points** : 3 · **Dépend de** : T-03 · **Commits** : —
- **Fichiers** : `apps/core-backend/services/feature-flag.service.ts`, `apps/core-backend/index.ts`, `apps/core-backend/test/feature-flag.service.test.ts`

Critères d'acceptation :
- [ ] `syncRegistry()` au démarrage : crée les lignes manquantes éteintes, `logger.warn` pour une ligne hors registre.
- [ ] `isEnabled(key)` et `getAll()` lisent un cache mémoire de 5 s ; `setEnabled` lève `NotFoundError` pour une clé hors registre et vide le cache.
- [ ] Tests (faux repository) : synchronisation, cache (un seul appel au repository dans la fenêtre), bascule visible immédiatement sur l'instance.

### T-05 · Routes `/api/flags` et admin, middleware `requireFlag`

- **US** : US-01, US-03 · **Priorité** : MUST · **Points** : 3 · **Dépend de** : T-04 · **Commits** : —
- **Fichiers** : `apps/core-backend/routes/feature-flag/{index,feature-flag.routes}.ts`, `apps/core-backend/controller/feature-flag.controller.ts`, `apps/core-backend/middleware/require-flag.middleware.ts`, `packages/contracts/src/error.ts`, `apps/web/messages/{fr,en}.json` (`errors.FEATURE_DISABLED`), `apps/core-backend/API.md`, `apps/core-backend/test/`

Critères d'acceptation :
- [ ] `GET /api/flags` (session), `GET /api/admin/feature-flags` et `PATCH /api/admin/feature-flags/:key` (`freshAuthMiddleware` puis `requireAdmin`, comme les autres routes d'administration) ; entrées dans `API.md`.
- [ ] `requireFlag(key)` : `404` `FEATURE_DISABLED` si éteint, passe sinon ; code ajouté à `API_ERROR_CODES` et `API_ERROR_MESSAGES`, traduit en français et en anglais.
- [ ] Tests de route (`startApp`) : visiteur `401`, non-administrateur `403`, clé inconnue `404`, bascule `200`.

### T-06 · Web : api, hook `useFlag`, `FlagGate`

- **US** : US-03 · **Priorité** : MUST · **Points** : 3 · **Dépend de** : T-05 · **Commits** : —
- **Fichiers** : `apps/web/src/features/flags/{api,hook,types,flag-gate}.ts(x)`, `apps/web/src/features/flags/COMPONENTS.md`, `apps/web/COMPONENTS.md`, `apps/web/test/flags.test.tsx`

Critères d'acceptation :
- [ ] `useFlags()` (clé `["flags"]`, relue toutes les 30 s et au focus) et `useFlag(key)` : `false` tant que la réponse n'est pas arrivée.
- [ ] `FlagGate` n'affiche rien avant la réponse ni quand le flag est éteint.
- [ ] Entrées de catalogue et tests (éteint, allumé, chargement).

## Lot 2 — Administration

### T-01 · Maquettes de la page Feature flags

- **US** : US-02 · **Priorité** : MUST · **Points** : 3 · **Dépend de** : — · **Commits** : — (Figma `Trading`, section `V1-27 · Feature flags (62 à 62.4)`)
- **Fichiers** : cadres `62`, `62.1`, `62.2`, `62.3`, `62.4` et `Sidebar · à modifier (V1-27)`

Critères d'acceptation :
- [x] Cinq écrans et la copie de sidebar, variables et styles du fichier.
- [x] Validés par l'utilisateur le 11/12/2026 et notés dans `US.md` avec leur node-id.

### T-07 · Page d'administration, confirmation, sidebar, textes

- **US** : US-02 · **Priorité** : MUST · **Points** : 5 · **Dépend de** : T-01, T-06 · **Commits** : —
- **Fichiers** : `apps/web/src/app/app/(admin)/feature-flags/page.tsx`, `apps/web/src/features/flags/feature-flags-overview.tsx` (+ ligne, dialogue), `apps/web/src/constants/sidebar.tsx`, `apps/web/src/lib/routes.ts`, `apps/web/messages/{fr,en}.json`, `apps/web/test/`

Critères d'acceptation :
- [ ] Route dans `routes`, entrée de sidebar (`navigation.tabs.featureFlags`), page fine.
- [ ] Liste, interrupteur `Switch`, `AlertDialog` avant d'allumer, états chargement, erreur et vide.
- [ ] Textes `featureFlags.*` en français et en anglais ; test du composant (bascule, confirmation).
- [ ] `/verifier-rendu` : écart nul aux cinq largeurs contre la maquette validée.

## Lot 3 — Exploitation

### T-08 · E2E, ADR et règle de retrait des flags

- **US** : US-04 · **Priorité** : SHOULD · **Points** : 3 · **Dépend de** : T-07 · **Commits** : —
- **Fichiers** : `apps/web/e2e/`, `docs/adr/` (nouvel ADR et index), `AGENTS.md`

Critères d'acceptation :
- [ ] Spec E2E : un administrateur ouvre la page (état « Aucun flag déclaré » tant que le registre est vide), un non-administrateur est écarté.
- [ ] ADR « Feature flags en base dans core-backend » (accepté) : alternatives écartées (variables d'environnement, Unleash, GrowthBook), cycle de vie d'un flag.
- [ ] Règle dans `AGENTS.md` : un flag ajouté crée sa ligne `TECH-DEBT.md` avec la condition de retrait.

### T-09 · Topic compacté `feature-flag.changed` (publication seule)

- **US** : US-01 · **Priorité** : SHOULD · **Points** : 5 (estimé le 2026-12-11) · **Dépend de** : T-05 · **Commits** : —
- **Fichiers** : `packages/contracts/src/feature-flags.ts`, `deploy/charts/kafka/` (`values.yaml`, `templates/topics.yaml`), `packages/contracts/test/deploy-topics.test.ts`, `packages/kafka/src/kafka.client.ts`, `apps/core-backend/services/feature-flag.service.ts`, `docs/adr/` (révision de D4)

Découpage : contrat `feature-flag.changed` (clé du flag, état, `occurredAt`) et mise à jour de D4 dans l'ADR (1) ; topic compacté dans le chart Kafka (`cleanup.policy: compact`, liste de topics qui passe de chaînes à objets) et test `deploy-topics` adapté (2) ; `KafkaClient.ensureTopics` accepte des `configEntries` pour que le topic soit compacté aussi en dev (1) ; publication à chaque bascule et republication de l'état complet au démarrage, avec test (1).

Critères d'acceptation :
- [ ] Une bascule publie `feature-flag.changed` avec la clé du flag ; un test du service le vérifie (faux producteur).
- [ ] Au démarrage, core-backend republie l'état de tous les flags du registre.
- [ ] Le topic est déclaré compacté dans `deploy/` et créé compacté par `ensureTopics` en dev.
- [ ] `deploy-topics.test.ts` passe ; aucun consommateur n'est ajouté (D8).
