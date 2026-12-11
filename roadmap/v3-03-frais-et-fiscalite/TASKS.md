# V3-03 · Frais et fiscalité (France) — Tâches

> Décisions : `README.md`. Échelle de points, statuts et définition de terminé commune : [`roadmap/README.md`](../README.md). Points prévus.

## Synthèse

| Tâche | Titre | US | Couche | Priorité | Points | Dépend de | Commits |
| --- | --- | --- | --- | --- | --- | --- | --- |
| T-01 | Parcours métier, barème et hypothèses validés par un spécialiste (note dans le README) | US-01 | doc | MUST | 3 | — | — |
| T-02 | Contrats : profil fiscal, enveloppe, barème versionné, champs nets nullables | US-01, US-02 | contracts | MUST | 3 | T-01 | — |
| T-03 | Prisma : `TaxProfile`, `Backtest.wrapper`, champs nets nullables, migration | US-01, US-02 | core-backend | MUST | 3 | T-02 | — |
| T-04 | Engine pur : impôt du compte-titres et du PEA, dividendes annuels, valeurs de référence | US-02, US-03 | backtest-engine | MUST | 8 | T-02 | — |
| T-05 | Engine : valeur nette, traînée fiscale et comparaison PEA / compte-titres dans le résultat | US-02, US-03 | backtest-engine | MUST | 5 | T-04 | — |
| T-06 | core-backend : profil fiscal (service, routes, `API.md`) | US-01 | core-backend | MUST | 5 | T-03 | — |
| T-07 | core-backend : enveloppe du backtest, défaut du profil, avertissement d'éligibilité PEA | US-02 | core-backend | MUST | 3 | T-03, T-05 | — |
| T-08 | Web : Paramètres > Fiscalité | US-01 | web | MUST | 5 | T-06 | — |
| T-09 | Web : résultat après impôt et comparateur PEA / compte-titres | US-02, US-03 | web | MUST | 8 | T-05, T-07 | — |
| T-10 | Textes FR/EN, glossaire, mentions « pas un conseil fiscal » | US-01, US-02 | web | MUST | 2 | T-08, T-09 | — |
| T-11 | Portefeuille réel : plus-value latente, impôt estimé, compte à rebours PEA | US-04 | core-backend, web | SHOULD | 5 | T-05 | — |
| T-12 | Impact des frais : résultat avec et sans frais | US-05 | backtest-engine, web | SHOULD | 5 | T-05 | — |
| T-13 | Tests des règles et E2E : déclarer, simuler, comparer | US-02, US-03 | backtest-engine, web | MUST | 4 | T-09 | — |
| T-14 | Veille du barème : mise à jour annuelle et recoupement avec une source ouverte | US-01 | doc, backtest-engine | SHOULD | 2 | T-04 | — |

**Total** : 61 points — MUST 49, SHOULD 12.

| Lot | Tâches | Points |
| --- | --- | --- |
| 1. Réglages et calcul | T-01, T-02, T-03, T-04, T-05, T-06, T-07, T-08, T-09, T-10, T-13 | 49 |
| 2. Portefeuille réel, frais et veille | T-11, T-12, T-14 | 12 |

**Chemin critique** (34 points) : T-01 → T-02 → T-04 → T-05 → T-07 → T-09 → T-13. La tâche la plus risquée est T-01 : sans un spécialiste qui valide règles et taux, le calcul n'a aucune base fiable ; c'est aussi elle qui borne l'effort de T-04.

**Parallélisable** : T-03 et T-04 après T-02 ; T-06 après T-03 ; T-11 et T-12 après T-05.

## Graphe des dépendances

```mermaid
flowchart LR
    T04[T-04] --> T14[T-14]
    T01[T-01] --> T02[T-02]
    T02[T-02] --> T03[T-03]
    T02[T-02] --> T04[T-04]
    T04[T-04] --> T05[T-05]
    T03[T-03] --> T06[T-06]
    T03[T-03] --> T07[T-07]
    T05[T-05] --> T07[T-07]
    T06[T-06] --> T08[T-08]
    T05[T-05] --> T09[T-09]
    T07[T-07] --> T09[T-09]
    T08[T-08] --> T10[T-10]
    T09[T-09] --> T10[T-10]
    T05[T-05] --> T11[T-11]
    T05[T-05] --> T12[T-12]
    T09[T-09] --> T13[T-13]
```

---

## Lot 1. Réglages et calcul

### T-01 · Parcours métier, barème et hypothèses validés par un spécialiste (note dans le README)

- **US** : US-01 · **Priorité** : MUST · **Points** : 3 · **Dépend de** : — · **Commits** : —
- **Fichiers** : `roadmap/v3-03-frais-et-fiscalite/README.md` (note de validation)

Critères d'acceptation :
- [ ] Parcours métier relu ; règles retenues (régimes du compte-titres, PEA avant et après cinq ans, plafonds, dividendes) et taux en vigueur notés avec leur source et leur date par un spécialiste.
- [ ] Hypothèses de v1 (D4) confirmées ou corrigées ; cas de référence chiffrés fournis pour les tests.

### T-02 · Contrats : profil fiscal, enveloppe, barème versionné, champs nets nullables

- **US** : US-01, US-02 · **Priorité** : MUST · **Points** : 3 · **Dépend de** : T-01 · **Commits** : —
- **Fichiers** : `packages/contracts/src/tax.ts`

Critères d'acceptation :
- [ ] Profil fiscal, enveloppe, barème versionné (version, date de validité, taux et durées) ; champs de résultat net nullables.
- [ ] Unités commentées : ratios, EUR, dates `YYYY-MM-DD`.

### T-03 · Prisma : `TaxProfile`, `Backtest.wrapper`, champs nets nullables, migration

- **US** : US-01, US-02 · **Priorité** : MUST · **Points** : 3 · **Dépend de** : T-02 · **Commits** : —
- **Fichiers** : `apps/core-backend/prisma/schema.prisma`, `migrations/`

Critères d'acceptation :
- [ ] `TaxProfile` par utilisateur ; `Backtest.wrapper` nullable ; valeur nette, impôt et traînée nullables ; migration sur `trading` et `trading_test`.
- [ ] Suppression en cascade avec l'utilisateur (réinitialisation et suppression de compte).

### T-04 · Engine pur : impôt du compte-titres et du PEA, dividendes annuels, valeurs de référence

- **US** : US-02, US-03 · **Priorité** : MUST · **Points** : 8 · **Dépend de** : T-02 · **Commits** : —
- **Fichiers** : `apps/backtest-engine/engine/tax.ts`, `test/tax.test.ts`

Critères d'acceptation :
- [ ] Fonctions pures : impôt d'un compte-titres (forfaitaire ou barème), impôt d'un PEA selon l'ancienneté ; dividendes imposés chaque année au compte-titres.
- [ ] Barème passé en paramètre, jamais lu ni écrit en dur ; aucun arrondi appliqué à un cumul.
- [ ] Tests : valeurs de référence de T-01, plus-value nulle ou négative, vente avant et après cinq ans.

### T-05 · Engine : valeur nette, traînée fiscale et comparaison PEA / compte-titres dans le résultat

- **US** : US-02, US-03 · **Priorité** : MUST · **Points** : 5 · **Dépend de** : T-04 · **Commits** : —
- **Fichiers** : `apps/backtest-engine/engine/backtest.ts`, `services/`, `test/`

Critères d'acceptation :
- [ ] Le résultat porte valeur nette, impôt, traînée et la même série pour l'autre enveloppe ; la simulation brute est inchangée (test de non-régression).
- [ ] Un backtest sans enveloppe renvoie ces champs à `null`.

### T-06 · core-backend : profil fiscal (service, routes, `API.md`)

- **US** : US-01 · **Priorité** : MUST · **Points** : 5 · **Dépend de** : T-03 · **Commits** : —
- **Fichiers** : `apps/core-backend/services/tax-profile.service.ts`, `routes/`, `controller/`, `API.md`, `test/`

Critères d'acceptation :
- [ ] `GET` et `PUT /api/tax-profile` ; validation `zod` ; un utilisateur ne lit que le sien.
- [ ] Test de route avec `startApp` ; entrée de `API.md`.

### T-07 · core-backend : enveloppe du backtest, défaut du profil, avertissement d'éligibilité PEA

- **US** : US-02 · **Priorité** : MUST · **Points** : 3 · **Dépend de** : T-03, T-05 · **Commits** : —
- **Fichiers** : `apps/core-backend/services/backtest.service.ts`, `test/`

Critères d'acceptation :
- [ ] L'enveloppe et le barème en vigueur sont transmis à l'engine ; défaut du profil ; avertissement quand un actif n'est pas éligible au PEA.
- [ ] Un backtest existant reste lisible sans enveloppe.

### T-08 · Web : Paramètres > Fiscalité

- **US** : US-01 · **Priorité** : MUST · **Points** : 5 · **Dépend de** : T-06 · **Commits** : —
- **Fichiers** : `apps/web/src/features/settings/`, `COMPONENTS.md`

Critères d'acceptation :
- [ ] Onglet conforme à la maquette `54` ; date de validité du barème et mention affichées ; champs avec validation.

### T-09 · Web : résultat après impôt et comparateur PEA / compte-titres

- **US** : US-02, US-03 · **Priorité** : MUST · **Points** : 8 · **Dépend de** : T-05, T-07 · **Commits** : —
- **Fichiers** : `apps/web/src/features/backtest/result/`, formulaire de backtest

Critères d'acceptation :
- [ ] Choix d'enveloppe dans le formulaire ; sections `54.1` et `54.2` ; `<Dash />` pour un résultat sans champ net.
- [ ] Aucun calcul d'impôt dans le web.

### T-10 · Textes FR/EN, glossaire, mentions « pas un conseil fiscal »

- **US** : US-01, US-02 · **Priorité** : MUST · **Points** : 2 · **Dépend de** : T-08, T-09 · **Commits** : —
- **Fichiers** : `apps/web/messages/fr.json`, `en.json`, `constants/glossary.ts`

Critères d'acceptation :
- [ ] Clés FR et EN identiques ; `InfoHint` sur traînée fiscale, prélèvement forfaitaire, enveloppe, ancienneté du PEA.

### T-13 · Tests des règles et E2E : déclarer, simuler, comparer

- **US** : US-02, US-03 · **Priorité** : MUST · **Points** : 4 · **Dépend de** : T-09 · **Commits** : —
- **Fichiers** : `apps/backtest-engine/test/`, `apps/web/e2e/tax.e2e.ts`

Critères d'acceptation :
- [ ] Parcours : déclarer le profil, créer un backtest en PEA, lire le net, comparer au compte-titres.
- [ ] L'E2E vérifie que chaque étape arrive à l'écran, jamais les montants exacts.

## Lot 2. Portefeuille réel, frais et veille

### T-11 · Portefeuille réel : plus-value latente, impôt estimé, compte à rebours PEA

- **US** : US-04 · **Priorité** : SHOULD · **Points** : 5 · **Dépend de** : T-05 · **Commits** : —
- **Fichiers** : `apps/core-backend/services/`, `apps/web/src/features/portfolio/`

Critères d'acceptation :
- [ ] Plus-value latente et impôt estimé calculés côté backend à partir des prix de revient ; compte à rebours du PEA ; `<Dash />` sans prix de revient.

### T-12 · Impact des frais : résultat avec et sans frais

- **US** : US-05 · **Priorité** : SHOULD · **Points** : 5 · **Dépend de** : T-05 · **Commits** : —
- **Fichiers** : `apps/backtest-engine/engine/`, `apps/web/src/features/backtest/result/`

Critères d'acceptation :
- [ ] Valeur avec et sans frais, écart en montant et en pourcentage ; champs nullables pour les anciens résultats.

### T-14 · Veille du barème

- **US** : US-01 · **Priorité** : SHOULD · **Points** : 2 · **Dépend de** : T-04 · **Commits** : —
- **Fichiers** : `packages/contracts/src/tax.ts` (barème), `apps/backtest-engine/test/tax.reference.test.ts`, `roadmap/v3-03-frais-et-fiscalite/README.md`

Critères d'acceptation :
- [ ] Une procédure écrite dit quand et comment mettre le barème à jour (après chaque loi de finances) et qui le valide.
- [ ] Un test de recoupement compare quelques cas de l'engine à des résultats d'une source ouverte (OpenFisca ou tables de l'Institut des politiques publiques) et échoue si l'écart dépasse la tolérance.
