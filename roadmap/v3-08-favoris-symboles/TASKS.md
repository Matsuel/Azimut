# V3-08 · Favoris de symboles — Tâches

> Décisions : `README.md`. Échelle de points, statuts et définition de terminé commune : [`roadmap/README.md`](../README.md). Points prévus.

## Synthèse

| Tâche | Titre | US | Couche | Priorité | Points | Dépend de | Commits |
| --- | --- | --- | --- | --- | --- | --- | --- |
| T-01 | Contrats : schémas favoris, `MAX_FAVORITES`, query `symbols` | US-01 | contracts | MUST | 2 | — | — |
| T-02 | Prisma `FavoriteSymbol`, migration et repository | US-01 | core-backend | MUST | 3 | T-01 | — |
| T-03 | Service, controller et routes `favorites` | US-01 | core-backend | MUST | 5 | T-02 | — |
| T-04 | Route market-service `assets?symbols=` et liste blanche du proxy | US-02 | market-service, core-backend | MUST | 3 | T-01 | — |
| T-05 | Web : `api.ts` et hooks favoris (liste, bascule optimiste, cotes) | US-01 | web | MUST | 3 | T-03, T-04 | — |
| T-06 | Web : bouton étoile, colonne de la liste, fiche d'un symbole | US-01 | web | MUST | 5 | T-05 | — |
| T-07 | Web : onglets Tous / Favoris et état vide | US-02 | web | MUST | 3 | T-05 | — |
| T-08 | E2E : ajouter un favori et le retrouver dans l'onglet | US-02 | web | MUST | 2 | T-06, T-07 | — |
| T-09 | Web : message à la limite de 50 favoris | US-03 | web | SHOULD | 1 | T-06 | — |

**Total** : 27 points — MUST 26, SHOULD 1.

| Lot | Tâches | Points |
| --- | --- | --- |
| 1. Marquer et retrouver | T-01 → T-09 | 27 |

**Chemin critique** (20 points) : T-01 → T-02 → T-03 → T-05 → T-06 → T-08. La tâche la plus risquée est T-06 (étoile dans une ligne cliquable : le clic ne doit pas ouvrir la fiche).

**Parallélisable** : T-02 → T-03 (core-backend) et T-04 (market-service) en parallèle après T-01 ; T-06 et T-07 en parallèle après T-05.

## Graphe des dépendances

```mermaid
flowchart LR
    T01[T-01] --> T02[T-02]
    T02 --> T03[T-03]
    T01 --> T04[T-04]
    T03 --> T05[T-05]
    T04 --> T05
    T05 --> T06[T-06]
    T05 --> T07[T-07]
    T06 --> T08[T-08]
    T07 --> T08
    T06 --> T09[T-09]
```

---

## Lot 1. Marquer et retrouver

### T-01 · Contrats : schémas favoris, `MAX_FAVORITES`, query `symbols`

- **US** : US-01 · **Priorité** : MUST · **Points** : 2 · **Dépend de** : — · **Commits** : —
- **Fichiers** : `packages/contracts/src/` (favoris, market)

Critères d'acceptation :
- [ ] Schéma du symbole (majuscules, caractères yahoo, longueur bornée), `MAX_FAVORITES = 50`, schéma de réponse `GET /api/favorites`, schéma de query `symbols` (liste séparée par des virgules, 1 à 50) ; types dérivés de zod.

### T-02 · Prisma `FavoriteSymbol`, migration et repository

- **US** : US-01 · **Priorité** : MUST · **Points** : 3 · **Dépend de** : T-01 · **Commits** : —
- **Fichiers** : `apps/core-backend/prisma/schema.prisma`, `prisma/migrations/`, `repositories/favorite.repository.ts`, `test/`

Critères d'acceptation :
- [ ] Modèle `{ id, userId, symbol, createdAt }`, `@@unique([userId, symbol])`, relation `User` en cascade ; migration.
- [ ] Repository (`list`, `add` idempotent, `remove`, `count`) testé sur `trading_test`.
- [ ] Favoris effacés par la réinitialisation des données (`AccountRepository.deleteUserData`) et présents dans l'export (V2-02, T-11, si livré).

### T-03 · Service, controller et routes `favorites`

- **US** : US-01 · **Priorité** : MUST · **Points** : 5 · **Dépend de** : T-02 · **Commits** : —
- **Fichiers** : `apps/core-backend/services/favorite.service.ts`, `controller/`, `routes/favorite/`, `index.ts`, `API.md`, `test/`

Critères d'acceptation :
- [ ] `GET /api/favorites`, `PUT /api/favorites/:symbol` (`204`, idempotent, `409` au-delà de `MAX_FAVORITES`), `DELETE /api/favorites/:symbol` (`204`, idempotent) ; `401` sans session ; symbole invalide : `400`.
- [ ] Règle du plafond dans le service ; entrées documentées dans `API.md` ; tests service (faux repository) et routes (`startApp`).

### T-04 · Route market-service `assets?symbols=` et liste blanche du proxy

- **US** : US-02 · **Priorité** : MUST · **Points** : 3 · **Dépend de** : T-01 · **Commits** : —
- **Fichiers** : `apps/market-service/` (route, controller, service), `apps/core-backend/routes/market/market.routes.ts`, deux `API.md`, `apps/web/e2e/fake-market.ts`, `test/`

Critères d'acceptation :
- [ ] `GET /api/market/assets?symbols=A,B` renvoie `MarketAsset[]` dans l'ordre demandé, en réutilisant la construction de `defaults` ; un symbole en échec est omis et loggué.
- [ ] Route ajoutée à la liste blanche du proxy (huit routes) ; les deux `API.md` à jour ; réponse ajoutée à `fake-market.ts`.

### T-05 · Web : `api.ts` et hooks favoris

- **US** : US-01 · **Priorité** : MUST · **Points** : 3 · **Dépend de** : T-03, T-04 · **Commits** : —
- **Fichiers** : `apps/web/src/features/market/api.ts`, `hook.ts`, `COMPONENTS.md`, `test/`

Critères d'acceptation :
- [ ] `getFavorites`, `addFavorite`, `removeFavorite`, `getAssets` ; hooks `useFavorites`, `useToggleFavorite` (mise à jour optimiste, retour arrière sur erreur), `useFavoriteAssets` (désactivé si la liste est vide).
- [ ] Tests de hook avec `@testing-library/react`.

### T-06 · Web : bouton étoile, colonne de la liste, fiche d'un symbole

- **US** : US-01 · **Priorité** : MUST · **Points** : 5 · **Dépend de** : T-05 · **Commits** : —
- **Fichiers** : `apps/web/src/features/market/favorite-button.tsx`, `column.tsx`, `symbol-detail.tsx`, `messages/fr.json`, `messages/en.json`, `COMPONENTS.md`, `test/`

Critères d'acceptation :
- [ ] Maquettes `07` et `08` modifiées : bouton étoile (primitive shadcn, `aria-pressed`, libellé traduit) dans la première colonne et dans l'en-tête de la fiche ; le clic sur l'étoile n'ouvre pas la fiche.
- [ ] Copies Figma `07` et `08` « à modifier (F44) » reportées sur les originaux au codage ; entrée `COMPONENTS.md`.

### T-07 · Web : onglets Tous / Favoris et état vide

- **US** : US-02 · **Priorité** : MUST · **Points** : 3 · **Dépend de** : T-05 · **Commits** : —
- **Fichiers** : `apps/web/src/features/market/market-list.tsx`, `messages/`, `COMPONENTS.md`, `test/`

Critères d'acceptation :
- [ ] `FilterTabs` `Tous` / `Favoris` ; l'onglet Favoris affiche `59` (mêmes colonnes) ou l'état vide `59.1` dont le bouton ramène à `Tous`.
- [ ] Textes dans `messages/` ; entrée `MarketList` du `COMPONENTS.md` à jour.

### T-08 · E2E : ajouter un favori et le retrouver dans l'onglet

- **US** : US-02 · **Priorité** : MUST · **Points** : 2 · **Dépend de** : T-06, T-07 · **Commits** : —
- **Fichiers** : `apps/web/e2e/market.e2e.ts` (ou le spec du domaine), `e2e/fake-market.ts`

Critères d'acceptation :
- [ ] Parcours : onglet Favoris vide, ajout d'une étoile depuis la liste, le symbole apparaît dans l'onglet, retrait et retour à l'état vide ; aucun chiffre exact vérifié.

### T-09 · Web : message à la limite de 50 favoris

- **US** : US-03 · **Priorité** : SHOULD · **Points** : 1 · **Dépend de** : T-06 · **Commits** : —
- **Fichiers** : `apps/web/src/features/market/hook.ts`, `messages/`, `test/`

Critères d'acceptation :
- [ ] Sur `409`, l'étoile revient creuse et un toaster affiche le texte traduit de la limite.

---

## Récapitulatif

| US | Titre | Priorité | Lot | Couches |
| --- | --- | --- | --- | --- |
| US-01 | Marquer un symbole en favori | MUST | 1 | contracts, core-backend, web |
| US-02 | Voir mes favoris dans la page Marché | MUST | 1 | market-service, web |
| US-03 | Être prévenu à la limite | SHOULD | 1 | web |
