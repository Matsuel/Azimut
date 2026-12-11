# V1-22 · Stress de produit et term sheet — Tâches

> Décisions : `README.md`. Échelle de points, statuts et définition de terminé commune : [`roadmap/README.md`](../README.md). Points prévus.

## Synthèse

| Tâche | Titre | US | Couche | Priorité | Points | Dépend de | Commits |
| --- | --- | --- | --- | --- | --- | --- | --- |
| T-01 | Maquettes : term sheet mise à jour, étape 6 et fiche Émis | US-01, US-02 | Figma | MUST | 2 | — | Figma, validée le 2026-12-04 |
| T-02 | Contrat : stress, performance et term sheet | US-01, US-02 | contracts | MUST | 2 | — | `0fb115e` |
| T-03 | Engine : quatre scénarios de stress | US-01 | backtest-engine | MUST | 5 | T-02 | `3e2d5f0` |
| T-04 | Engine : scénarios de performance à l'échéance | US-02 | backtest-engine | MUST | 3 | T-02 | `b8ab856` |
| T-05 | Jointure du stress et de la performance au résultat | US-01, US-02 | core-backend | MUST | 2 | T-03, T-04 | `84f1575` |
| T-06 | Term sheet d'un produit enregistré (route, service, codes de risque) | US-02 | core-backend | MUST | 5 | T-02, T-05 | `828e1a3` |
| T-07 | Carte « Stress » | US-01 | web | MUST | 2 | T-01, T-05 | `c987a07` |
| T-08 | Page term sheet | US-02 | web | MUST | 5 | T-01, T-06, T-07 | `c987a07` |
| T-09 | Points d'entrée : étape Résultat et fiche produit | US-02 | web | MUST | 2 | T-08 | `c987a07` |
| T-10 | Stress à l'étape Résultat | US-03 | web | SHOULD | 2 | T-07 | `c987a07` |
| T-11 | E2E : parcours term sheet | US-02 | web | MUST | 3 | T-08, T-09 | `5f5e43f` |

**Total** : 33 points — MUST 31, SHOULD 2.

| Lot | Tâches | Points |
| --- | --- | --- |
| 1. Maquette et contrat | T-01, T-02 | 4 |
| 2. Moteur | T-03 → T-05 | 10 |
| 3. Service | T-06 | 5 |
| 4. Écrans | T-07 → T-11 | 14 |

**Chemin critique** (24 points) : T-02 → T-03 → T-05 → T-06 → T-08 → T-09 → T-11. T-03 est la plus risquée : reprice à graine fixe de produits Monte Carlo (panier, autocallable), quatre fois par calcul ; mesurer le temps de pricing dès le début.

**Parallélisable** : T-01 et T-02 dès le début ; T-03 et T-04 après T-02 ; T-07 dès que T-01 et T-05 sont faits, en parallèle de T-06 ; T-10 après T-07.

## Graphe des dépendances

```mermaid
flowchart LR
    T01[T-01 Maquettes]
    T02[T-02 Contrat]
    T03[T-03 Engine stress]
    T04[T-04 Engine performance]
    T05[T-05 Jointure résultat]
    T06[T-06 Term sheet backend]
    T07[T-07 Carte Stress]
    T08[T-08 Page term sheet]
    T09[T-09 Points d'entrée]
    T10[T-10 Stress étape Résultat]
    T11[T-11 E2E]
    T02 --> T03
    T02 --> T04
    T03 --> T05
    T04 --> T05
    T02 --> T06
    T05 --> T06
    T01 --> T07
    T05 --> T07
    T01 --> T08
    T06 --> T08
    T07 --> T08
    T08 --> T09
    T07 --> T10
    T08 --> T11
    T09 --> T11
```

---

## Lot 1 — Maquette et contrat

### T-01 · Maquettes : term sheet mise à jour, étape 6 et fiche Émis

- **US** : US-01, US-02 · **Priorité** : MUST · **Points** : 2 · **Dépend de** : — · **Commits** : —
- **Fichiers** : Figma (page `0:1`, section de la feature V1-22)

Critères d'acceptation :
- [ ] `40 · Term sheet` (`467:13542`) montre les scénarios de D1, les niveaux de D4, un produit enregistré (nom, statut) et la ligne « non disponible » ; l'original n'est modifié qu'au codage, la mise à jour se fait dans la copie `40 · Term sheet · à modifier (F22)`.
- [ ] Copies `39 · Constructeur de produit v3 (parcours) · 6 Résultat · à modifier (F22)` (carte « Stress », bouton « Term sheet ») et `39.2 · Fiche produit · Émis · à modifier (F22)` (bouton dans l'en-tête).
- [ ] L'ancienne copie `39 · Constructeur de produit · à modifier (F22)` (`497:17526`) est supprimée.
- [ ] Les nodes sont reportés dans `README.md` (« Écrans modifiés ») et le code des écrans attend la validation de l'utilisateur.

## Lot 1 bis — Contrat

### T-02 · Contrat : stress, performance et term sheet

- **US** : US-01, US-02 · **Priorité** : MUST · **Points** : 2 · **Dépend de** : — · **Commits** : `0fb115e`
- **Fichiers** : `packages/contracts/src/structured.ts`, `packages/contracts/test/structured.test.ts`

Critères d'acceptation :
- [x] `stress` optionnel dans `StructuredResult` : une ligne par scénario (`id`, `status` `OK` ou `UNAVAILABLE`, prix en devise, variation en devise et en ratio), plus la référence ; unités commentées (devise, ratio, points de volatilité, points de taux).
- [x] `performance` optionnel : trois lignes (`FAVORABLE`, `NEUTRAL`, `UNFAVORABLE`) avec niveau final (ratio), remboursement (devise) et rendement par an (ratio).
- [x] `TermSheet` : caractéristiques, résultat, `risks` en `{ code, params }` ; aucun texte rendu.
- [x] Champs additifs : aucun résultat stocké ni test existant ne casse (D6).

## Lot 2 — Moteur

### T-03 · Engine : quatre scénarios de stress

- **US** : US-01 · **Priorité** : MUST · **Points** : 5 · **Dépend de** : T-02 · **Commits** : `3e2d5f0`
- **Fichiers** : `apps/backtest-engine/engine/structured-stress.ts`, `apps/backtest-engine/test/structured-stress.test.ts`

Critères d'acceptation :
- [x] Marché −30 % (tous les sous-jacents), volatilité +10 points, taux +1 point, +1 an écoulé, plus la référence sans choc ; reprice aux conditions offertes du résultat, mêmes tirages que `structuredRisk`.
- [x] Pur : graine et horloge en paramètre. +1 an écoulé avec une échéance restante ≤ 1 an : ligne `UNAVAILABLE`.
- [x] Tests : capital garanti (le marché −30 % baisse la valeur, le taux +1 point aussi), reverse convertible, autocallable et panier ; la référence égale la juste valeur du résultat.
- [x] Temps de pricing d'un autocallable en panier mesuré et noté dans le README de la feature.

### T-04 · Engine : scénarios de performance à l'échéance

- **US** : US-02 · **Priorité** : MUST · **Points** : 3 · **Dépend de** : T-02 · **Commits** : `b8ab856`
- **Fichiers** : `apps/backtest-engine/engine/structured-performance.ts`, `apps/backtest-engine/test/structured-performance.test.ts`

Critères d'acceptation :
- [x] Trois niveaux finaux fixes (−20 %, +10 %, +40 %), constantes nommées ; remboursement en devise et rendement par an à partir du nominal.
- [x] Capital garanti : plancher à la garantie ; reverse convertible : perte sous la barrière ; autocallable : trajectoire plate au niveau final dès la première observation (D4) ; panier : même niveau pour chaque sous-jacent.
- [x] Déterministe, sans Monte Carlo ; tests par type de produit.

### T-05 · Jointure du stress et de la performance au résultat

- **US** : US-01, US-02 · **Priorité** : MUST · **Points** : 2 · **Dépend de** : T-03, T-04 · **Commits** : `84f1575`
- **Fichiers** : `apps/core-backend/services/pricing.service.ts`, `apps/core-backend/test/pricing.service.test.ts`

Critères d'acceptation :
- [x] Un résultat `STRUCTURED` porte `stress` et `performance`, joints comme le risque (D31 de la V1-21), sans migration.
- [x] Un résultat déjà stocké sans ces champs reste valide (D6).
- [x] `API.md` précise les nouveaux champs de la réponse de `POST /api/pricing`.

## Lot 3 — Service

### T-06 · Term sheet d'un produit enregistré

- **US** : US-02 · **Priorité** : MUST · **Points** : 5 · **Dépend de** : T-02, T-05 · **Commits** : `828e1a3`
- **Fichiers** : `apps/core-backend/routes/structured-product/structured-product.routes.ts`, `controller/structured-product.controller.ts`, `services/structured-product.service.ts`, `services/structured-term-sheet.service.ts`, `constants/`, `API.md`, tests

Critères d'acceptation :
- [x] `GET /api/structured-products/:id/term-sheet` : propriétaire seulement, `404` pour un produit d'un autre utilisateur, erreur à code stable (`STRUCTURED_PRODUCT_NOT_PRICED`) pour un produit sans résultat.
- [x] La fiche assemble les caractéristiques, le résultat, le stress et la performance sans rien recalculer ; un résultat antérieur donne `stress` et `performance` à `null`.
- [x] Les codes de risque (règles pures, tableau en constantes) dépendent du type et des chiffres du résultat ; aucun texte.
- [x] Controller sans règle métier, service sans `prisma` ; entrée dans `API.md`.

## Lot 4 — Écrans

### T-07 · Carte « Stress »

- **US** : US-01 · **Priorité** : MUST · **Points** : 2 · **Dépend de** : T-01, T-05 · **Commits** : `c987a07`
- **Fichiers** : `apps/web/src/features/structured/stress-card.tsx`, `apps/web/messages/fr.json`, `en.json`, `apps/web/src/constants/glossary.ts`, `features/structured/COMPONENTS.md`, `apps/web/test/`

Critères d'acceptation :
- [x] Une ligne par scénario : définition, prix, variation en devise et en % ; ligne « non disponible » ; `<Dash />` si `stress` est absent.
- [x] Un `InfoHint` par scénario (`glossary.<clé>` FR et EN) ; aucun calcul dans le web.
- [x] Conforme au cadre T-01 ; mesure `verifier-rendu`.

### T-08 · Page term sheet

- **US** : US-02 · **Priorité** : MUST · **Points** : 5 · **Dépend de** : T-01, T-06, T-07 · **Commits** : `c987a07`
- **Fichiers** : `apps/web/src/app/app/structured/[id]/term-sheet/page.tsx`, `apps/web/src/features/structured/term-sheet/`, `api.ts`, `apps/web/messages/*.json`, `COMPONENTS.md`, `apps/web/test/`

Critères d'acceptation :
- [x] Page conforme à la maquette 40 mise à jour : quatre cartes de synthèse, caractéristiques, `StressCard`, scénarios de performance, risques (phrases depuis `messages/`).
- [x] Fil d'Ariane et retour à la fiche produit ; chargement, erreur (code traduit) et produit sans résultat gérés.
- [x] Mentions pédagogiques de US-02 ; `<Dash />` pour un résultat antérieur ; aucun texte ni locale en dur.
- [x] Mesure `verifier-rendu` contre le cadre.

### T-09 · Points d'entrée : étape Résultat et fiche produit

- **US** : US-02 · **Priorité** : MUST · **Points** : 2 · **Dépend de** : T-08 · **Commits** : `c987a07`
- **Fichiers** : `apps/web/src/features/structured/result-step.tsx`, `product-actions.tsx`, `products/sheet-header.tsx`, `apps/web/test/`

Critères d'acceptation :
- [x] Bouton « Term sheet » à l'étape Résultat, actif après « Enregistrer » ; bouton dans l'en-tête de la fiche produit (brouillon, émis, remboursé) quand le produit a un résultat.
- [x] Conforme aux copies `· à modifier (F22)` de T-01 ; l'original Figma est mis à jour au codage.

### T-10 · Stress à l'étape Résultat

- **US** : US-03 · **Priorité** : SHOULD · **Points** : 2 · **Dépend de** : T-07 · **Commits** : `c987a07`
- **Fichiers** : `apps/web/src/features/structured/result-step.tsx`, `structured-cards.tsx`, tests

Critères d'acceptation :
- [x] `StressCard` sous la carte Risque, alimentée par le résultat du calcul en cours.

### T-11 · E2E : parcours term sheet

- **US** : US-02 · **Priorité** : MUST · **Points** : 3 · **Dépend de** : T-08, T-09 · **Commits** : —
- **Fichiers** : `apps/web/e2e/structured.e2e.ts`

Critères d'acceptation :
- [x] Parcours : produit enregistré, bouton « Term sheet », la fiche affiche les cartes de synthèse, le stress, la performance et les risques (sans vérifier les chiffres exacts).
- [x] `bun run e2e` passe.
