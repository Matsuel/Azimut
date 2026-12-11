# V1-22 · Stress de produit et term sheet — User stories

> Sources : README racine : Structuration (stress de scénarios, term sheet), roadmap mois 10 ; maquettes `40 · Term sheet` (node `467:13542`), `39 · Constructeur de produit v3 (parcours) · 6 Résultat` (node `710:19256`), `39.2 · Fiche produit · Émis` (node `714:19590`). Plan réécrit le 2026-11-30 d'après la V1-21 livrée.

## Point de départ

| Couche | Existant | Manque |
| --- | --- | --- |
| `packages/contracts/src/structured.ts` | `StructuredInput`, `StructuredResult` (avec `risk`, `tradeOff`, `levels`), produits enregistrés. | Schémas `stress`, `performance`, `TermSheet` ; champs optionnels du résultat. |
| `apps/backtest-engine/engine/` | `structured-risk.ts` (`structuredRisk`, reprice par bump à graine fixe via `fairValueFn`), `structured.ts` (`resolveUnderlyings`, `payoffGrid`), `structured-mc.ts`, `structured-life.ts`. | `structured-stress.ts` (quatre scénarios), `structured-performance.ts` (trois niveaux finaux). |
| `apps/core-backend/services/` | `pricing.service.ts` (joint le risque au résultat `STRUCTURED`), `structured-product.service.ts` (`StructuredProduct.result` en `Json?`, déjà stocké). | Jointure du stress et de la performance ; `getTermSheet` ; règles des codes de risque (constantes). |
| `apps/core-backend/routes/` | `structured-product/structured-product.routes.ts`. | `GET /api/structured-products/:id/term-sheet`. |
| `apps/web/src/features/structured/` | `risk-card.tsx`, `result-step.tsx`, `products/product-page.tsx`, `products/terms-card.tsx`, `api.ts`, `hook.ts`. | `term-sheet/` (page, cartes), `stress-card.tsx`, route `app/structured/[id]/term-sheet`. |
| Figma | `40 · Term sheet`, copie `39 · … · à modifier (F22)` (constructeur à une page, périmée). | Cadre 40 mis à jour, copies de l'étape 6 et de la fiche Émis. |

## Hors périmètre

- Scénarios de stress personnalisés (COULD).
- Export PDF de la fiche (D2).
- Stress de portefeuille (V1-13).
- Historique de crises réelles comme scénarios.
- Fiche de termes non enregistrés (D5).
- Choc de taux à la baisse (D1).
- Monnaie de base : la fiche affichera la monnaie de base avec la feature V2-04 (copie `40 · Term sheet · à modifier (F30)`, node `738:20961`, à rapprocher de la maquette F22 au codage).

## Décisions à valider

Voir [`README.md`](README.md) : D1 à D9. À valider : D4 (niveaux finaux de la maquette, trajectoire plate de l'autocallable). D1 (scénarios de la maquette 40), D5 (produit enregistré) et le périmètre du stress d'un panier (tous les sous-jacents ensemble) sont validés le 2026-11-30.

---

## User stories

### Lot 1 — Maquette et contrat

#### US-01 · Voir ce qui arrive au produit si le marché bouge — MUST

**En tant que** structureur, **je veux** voir la valeur du produit dans quatre scénarios de choc **afin de** repérer l'exposition cachée.

Critères d'acceptation :
- [x] Quatre lignes de stress (marché −30 %, volatilité +10 points, taux +1 point, +1 an écoulé) et une référence : prix en devise et variation en devise et en %, définition du choc affichée.
- [x] Un choc non applicable est une ligne « non disponible », jamais une erreur.
- [x] Un panier subit le choc de marché sur tous ses sous-jacents ensemble.
- [x] Aucune valeur n'est calculée par le web ; un résultat antérieur sans stress affiche `<Dash />`.

Tâches : T-01, T-02, T-03, T-05, T-07.

---

### Lot 2 — Term sheet

#### US-02 · Lire la fiche d'un produit enregistré — MUST

**En tant que** structureur, **je veux** lire la term sheet d'un produit enregistré **afin de** savoir ce qu'il promet, ce qu'il vaut, ce qu'il fait si le marché va mal et quels risques il porte.

Critères d'acceptation :
- [x] La fiche contient les caractéristiques, la juste valeur, le prix client, la marge, le stress, les trois scénarios de performance à l'échéance et les risques.
- [x] Les trois scénarios (défavorable −20 %, neutre +10 %, favorable +40 %) donnent le remboursement en devise et le rendement par an.
- [x] La mention « Scénarios historiques ou fixés, pas une promesse » et « document pédagogique, pas un document d'émission » figurent dans la fiche.
- [x] Les risques viennent du backend en codes, le web écrit les phrases FR et EN.
- [x] Un produit sans résultat n'a pas de fiche ; le bouton y mène depuis l'étape Résultat (après « Enregistrer ») et depuis la fiche produit.
- [x] Un `InfoHint` accompagne chaque scénario et chaque carte de synthèse (textes `glossary.<clé>` FR et EN).

Tâches : T-01, T-02, T-04, T-05, T-06, T-08, T-09, T-11.

---

### Lot 3 — Stress à l'étape Résultat

#### US-03 · Voir le stress dès le résultat du produit — SHOULD

**En tant que** structureur, **je veux** voir le stress dès l'étape Résultat **afin de** juger le produit avant de l'enregistrer.

Critères d'acceptation :
- [x] La carte « Stress » est affichée à l'étape Résultat sous la carte Risque, avec le même composant que la fiche.

Tâches : T-10.

---

## Récapitulatif

| US | Titre | Priorité | Lot | Couches |
| --- | --- | --- | --- | --- |
| US-01 | Voir ce qui arrive au produit si le marché bouge | MUST | 1 | Figma, contracts, backtest-engine, core-backend, web |
| US-02 | Lire la fiche d'un produit enregistré | MUST | 2 | Figma, contracts, backtest-engine, core-backend, web, E2E |
| US-03 | Voir le stress dès le résultat du produit | SHOULD | 3 | web |
