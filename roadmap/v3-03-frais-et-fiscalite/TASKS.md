# V3-03 · Frais et fiscalité (France) — Tâches

> Décisions : `README.md`. Échelle de points, statuts et définition de terminé commune : [`roadmap/README.md`](../README.md). Points prévus.

## Synthèse

| Tâche | Titre | US | Couche | Priorité | Points | Dépend de | Commits |
| --- | --- | --- | --- | --- | --- | --- | --- |
| T-01 | Parcours métier, barème et hypothèses validés par un spécialiste (note dans le README) | US-01 | doc | MUST | 3 | — | — |
| T-02 | Contrats : profil fiscal, enveloppe, barème versionné, champs nets nullables | US-01, US-02 | contracts | MUST | 3 | T-01 | — |
| T-03 | Prisma : `TaxProfile`, `Backtest.wrapper`, champs nets nullables, migration | US-01, US-02 | core-backend | MUST | 3 | T-02 | — |
| T-04 | Engine pur : impôt du compte-titres, dividendes annuels, valeurs de référence | US-02, US-03 | backtest-engine | MUST | 5 | T-02 | — |
| T-05 | Engine : valeur nette, traînée fiscale et comparaison PEA / compte-titres dans le résultat | US-02, US-03 | backtest-engine | MUST | 5 | T-15 | — |
| T-06 | core-backend : profil fiscal (service, routes, `API.md`) | US-01 | core-backend | MUST | 5 | T-03 | — |
| T-07 | core-backend : enveloppe du backtest, défaut du profil, avertissement d'éligibilité PEA | US-02 | core-backend | MUST | 3 | T-03, T-05 | — |
| T-08 | Web : Paramètres > Fiscalité | US-01 | web | MUST | 5 | T-06 | — |
| T-09 | Web : résultat après impôt et comparateur PEA / compte-titres | US-02, US-03 | web | MUST | 5 | T-07 | — |
| T-10 | Textes FR/EN, glossaire, mentions « pas un conseil fiscal » | US-01, US-02 | web | MUST | 2 | T-08, T-09 | — |
| T-11 | Portefeuille réel : plus-value latente, impôt estimé, compte à rebours PEA | US-04 | core-backend, web | SHOULD | 5 | T-05, T-06 | — |
| T-12 | Impact des frais : résultat avec et sans frais | US-05 | backtest-engine, web | SHOULD | 5 | T-05 | — |
| T-13 | E2E : déclarer, simuler, comparer | US-02, US-03 | web | MUST | 3 | T-08, T-09, T-16 | — |
| T-14 | Veille du barème : mise à jour annuelle et recoupement avec une source ouverte | US-01 | doc, backtest-engine | SHOULD | 2 | T-15 | — |
| T-15 | Engine pur : impôt du PEA selon l'ancienneté, plafond de versement | US-02, US-03 | backtest-engine | MUST | 3 | T-04 | — |
| T-16 | Web : choix de l'enveloppe à la création du backtest | US-02 | web | MUST | 3 | T-07 | — |

**Total** : 60 points — MUST 48, SHOULD 12.

| Lot | Tâches | Points |
| --- | --- | --- |
| 1. Réglages et calcul | T-01, T-02, T-03, T-04, T-05, T-06, T-07, T-08, T-09, T-10, T-13, T-15, T-16 | 48 |
| 2. Portefeuille réel, frais et veille | T-11, T-12, T-14 | 12 |

**Chemin critique** (30 points) : T-01 → T-02 → T-04 → T-15 → T-05 → T-07 → T-09 → T-13. La tâche la plus risquée est T-01 : sans un spécialiste qui valide règles et taux, le calcul n'a aucune base fiable ; c'est aussi elle qui borne l'effort de T-04.

**Parallélisable** : T-03 et T-04 après T-02 ; T-06 après T-03 ; T-09 et T-16 après T-07 ; T-11 et T-12 après T-05.

## Graphe des dépendances

```mermaid
flowchart LR
    T04[T-04] --> T15[T-15]
    T15[T-15] --> T14[T-14]
    T01[T-01] --> T02[T-02]
    T02[T-02] --> T03[T-03]
    T02[T-02] --> T04[T-04]
    T15[T-15] --> T05[T-05]
    T03[T-03] --> T06[T-06]
    T03[T-03] --> T07[T-07]
    T05[T-05] --> T07[T-07]
    T06[T-06] --> T08[T-08]
    T07[T-07] --> T16[T-16]
    T07[T-07] --> T09[T-09]
    T08[T-08] --> T10[T-10]
    T09[T-09] --> T10[T-10]
    T05[T-05] --> T11[T-11]
    T06[T-06] --> T11[T-11]
    T05[T-05] --> T12[T-12]
    T08[T-08] --> T13[T-13]
    T16[T-16] --> T13[T-13]
    T09[T-09] --> T13[T-13]
```

---

## Lot 1. Réglages et calcul

### T-01 · Parcours métier, barème et hypothèses validés par un spécialiste (note dans le README)

- **US** : US-01 · **Priorité** : MUST · **Points** : 3 · **Dépend de** : — · **Commits** : —
- **Fichiers** : `roadmap/v3-03-frais-et-fiscalite/README.md` (note de validation)

Critères d'acceptation :
- [ ] Parcours métier relu ; règles retenues (régimes du compte-titres, PEA avant et après cinq ans, plafonds, dividendes) et taux en vigueur notés avec leur source et leur date par un spécialiste.
- [ ] Hypothèses de v1 (D4) confirmées ou corrigées, dont les ventes dues au rebalancement au compte-titres ; cas de référence chiffrés fournis pour les tests.
- [ ] Source de l'éligibilité au PEA choisie (D6).

### T-02 · Contrats : profil fiscal, enveloppe, barème versionné, champs nets nullables

- **US** : US-01, US-02 · **Priorité** : MUST · **Points** : 3 · **Dépend de** : T-01 · **Commits** : —
- **Fichiers** : `packages/contracts/src/tax.ts`, `backtest.ts` (`backtest.requested`, `backtest.completed`)

Critères d'acceptation :
- [ ] Profil fiscal, enveloppe, barème versionné (version, date de validité, taux et durées) ; champs de résultat net nullables.
- [ ] Unités commentées : ratios, EUR, dates `YYYY-MM-DD`.

### T-03 · Prisma : `TaxProfile`, `Backtest.wrapper`, champs nets nullables, migration

- **US** : US-01, US-02 · **Priorité** : MUST · **Points** : 3 · **Dépend de** : T-02 · **Commits** : —
- **Fichiers** : `apps/core-backend/prisma/schema.prisma`, `migrations/`

Critères d'acceptation :
- [ ] `TaxProfile` par utilisateur ; `Backtest.wrapper` nullable ; valeur nette, impôt et traînée nullables ; migration sur `trading` et `trading_test`.
- [ ] `TaxProfile` supprimé en cascade avec l'utilisateur et, explicitement, par la réinitialisation (`AccountRepository.deleteUserData` garde `User`) ; test.

### T-04 · Engine pur : impôt du compte-titres, dividendes annuels, valeurs de référence

- **US** : US-02, US-03 · **Priorité** : MUST · **Points** : 5 · **Dépend de** : T-02 · **Commits** : —
- **Fichiers** : `apps/backtest-engine/engine/tax.ts`, `test/tax.test.ts`

Critères d'acceptation :
- [ ] Fonctions pures : impôt d'un compte-titres (forfaitaire ou barème) ; dividendes imposés chaque année ; ventes dues au rebalancement selon la décision de T-01.
- [ ] Barème passé en paramètre, jamais lu ni écrit en dur ; aucun arrondi appliqué à un cumul.
- [ ] Tests : valeurs de référence de T-01, plus-value nulle ou négative, dividendes sur plusieurs années.

### T-15 · Engine pur : impôt du PEA selon l'ancienneté, plafond de versement

- **US** : US-02, US-03 · **Priorité** : MUST · **Points** : 3 · **Dépend de** : T-04 · **Commits** : —
- **Fichiers** : `apps/backtest-engine/engine/tax.ts`, `test/tax.test.ts`

Critères d'acceptation :
- [ ] Impôt d'un PEA selon l'âge de l'enveloppe à l'horizon ; sans date d'ouverture, l'enveloppe est supposée ouverte au début de la simulation, et le résultat le dit.
- [ ] Versements au-delà du plafond signalés, sans bloquer.
- [ ] Tests : vente avant et après cinq ans, plafond dépassé, valeurs de référence de T-01.

### T-05 · Engine : valeur nette, traînée fiscale et comparaison PEA / compte-titres dans le résultat

- **US** : US-02, US-03 · **Priorité** : MUST · **Points** : 5 · **Dépend de** : T-15 · **Commits** : —
- **Fichiers** : `apps/backtest-engine/engine/backtest.engine.ts`, `services/`, `test/`

Critères d'acceptation :
- [ ] Le résultat porte valeur nette, impôt, traînée et la même série pour l'autre enveloppe ; la simulation brute est inchangée (test de non-régression).
- [ ] Un backtest sans enveloppe renvoie ces champs à `null`.

### T-06 · core-backend : profil fiscal (service, routes, `API.md`)

- **US** : US-01 · **Priorité** : MUST · **Points** : 5 · **Dépend de** : T-03 · **Commits** : —
- **Fichiers** : `apps/core-backend/services/tax-profile.service.ts`, `routes/`, `controller/`, `API.md`, `test/`

Critères d'acceptation :
- [ ] `GET` et `PUT /api/tax-profile` ; validation `zod` ; un utilisateur ne lit que le sien ; profil présent dans l'export des données (V2-02), absent des logs.
- [ ] Test de route avec `startApp` ; entrée de `API.md`.

### T-07 · core-backend : enveloppe du backtest, défaut du profil, avertissement d'éligibilité PEA

- **US** : US-02 · **Priorité** : MUST · **Points** : 3 · **Dépend de** : T-03, T-05 · **Commits** : —
- **Fichiers** : `apps/core-backend/services/backtest.service.ts`, `test/`

Critères d'acceptation :
- [ ] L'enveloppe et le barème en vigueur sont transmis à l'engine ; défaut du profil ; avertissement quand un actif n'est pas éligible au PEA, d'après la source choisie en T-01 ; « éligibilité inconnue » si elle ne répond pas.
- [ ] La version du barème utilisée est gardée avec le résultat.
- [ ] Un backtest existant reste lisible sans enveloppe.

### T-08 · Web : Paramètres > Fiscalité

- **US** : US-01 · **Priorité** : MUST · **Points** : 5 · **Dépend de** : T-06 · **Commits** : —
- **Fichiers** : `apps/web/src/features/settings/`, `messages/`, `COMPONENTS.md`, `test/`

Critères d'acceptation :
- [ ] Onglet conforme aux maquettes `54` et `54.4` (sans réglages) ; états chargement et erreur ; date de validité du barème et mention affichées ; champs avec validation.

### T-09 · Web : résultat après impôt et comparateur PEA / compte-titres

- **US** : US-02, US-03 · **Priorité** : MUST · **Points** : 5 · **Dépend de** : T-07 · **Commits** : —
- **Fichiers** : `apps/web/src/features/backtest/result/`, `messages/`, `COMPONENTS.md`, `test/`

Critères d'acceptation :
- [ ] Sections `54.1` et `54.2` ; `<Dash />` pour un résultat sans champ net ; hypothèses de calcul visibles.
- [ ] Aucun calcul d'impôt dans le web.

### T-16 · Web : choix de l'enveloppe à la création du backtest

- **US** : US-02 · **Priorité** : MUST · **Points** : 3 · **Dépend de** : T-07 · **Commits** : —
- **Fichiers** : `apps/web/src/features/backtest/` (formulaire, `schema.ts`), `messages/`, `test/`

Critères d'acceptation :
- [ ] Bloc « Enveloppe fiscale » conforme à `54.5`, valeur par défaut du profil ; sans profil, le bloc mène aux réglages ; avertissement d'éligibilité affiché sans bloquer.
- [ ] Test : défaut du profil, changement, profil absent.

### T-10 · Textes FR/EN, glossaire, mentions « pas un conseil fiscal »

- **US** : US-01, US-02 · **Priorité** : MUST · **Points** : 2 · **Dépend de** : T-08, T-09 · **Commits** : —
- **Fichiers** : `apps/web/messages/fr.json`, `en.json`, `constants/glossary.ts`

Critères d'acceptation :
- [ ] Clés FR et EN identiques ; `InfoHint` sur traînée fiscale, prélèvement forfaitaire, enveloppe, ancienneté du PEA.

### T-13 · E2E : déclarer, simuler, comparer

- **US** : US-02, US-03 · **Priorité** : MUST · **Points** : 3 · **Dépend de** : T-08, T-09, T-16 · **Commits** : —
- **Fichiers** : `apps/web/e2e/tax.e2e.ts`

Critères d'acceptation :
- [ ] Parcours : déclarer le profil, créer un backtest en PEA, lire le net, comparer au compte-titres.
- [ ] L'E2E vérifie que chaque étape arrive à l'écran, jamais les montants exacts.

## Lot 2. Portefeuille réel, frais et veille

### T-11 · Portefeuille réel : plus-value latente, impôt estimé, compte à rebours PEA

- **US** : US-04 · **Priorité** : SHOULD · **Points** : 5 · **Dépend de** : T-05, T-06 · **Commits** : —
- **Fichiers** : `packages/`, `apps/core-backend/services/`, `apps/web/src/features/portfolio/`, `test/`

Critères d'acceptation :
- [ ] Plus-value latente et impôt estimé calculés côté backend à partir des prix de revient ; compte à rebours du PEA ; `<Dash />` sans prix de revient.
- [ ] Les fonctions fiscales de T-04 et T-15 passent dans un package partagé : core-backend n'importe jamais `apps/backtest-engine`, et la règle n'est pas écrite deux fois.

### T-12 · Impact des frais : résultat avec et sans frais

- **US** : US-05 · **Priorité** : SHOULD · **Points** : 5 · **Dépend de** : T-05 · **Commits** : —
- **Fichiers** : `apps/backtest-engine/engine/`, `apps/web/src/features/backtest/result/`

Critères d'acceptation :
- [ ] Valeur avec et sans frais de courtage (`feeRate`), écart en montant et en pourcentage ; champs nullables pour les anciens résultats ; `InfoHint` sur les frais de gestion déjà compris dans le cours d'un ETF.

### T-14 · Veille du barème

- **US** : US-01 · **Priorité** : SHOULD · **Points** : 2 · **Dépend de** : T-15 · **Commits** : —
- **Fichiers** : `packages/contracts/src/tax.ts` (barème), `apps/backtest-engine/test/tax.reference.test.ts`, `roadmap/v3-03-frais-et-fiscalite/README.md`

Critères d'acceptation :
- [ ] Une procédure écrite dit quand et comment mettre le barème à jour (après chaque loi de finances) et qui le valide.
- [ ] Un test de recoupement compare quelques cas de l'engine à des résultats d'une source ouverte (OpenFisca ou tables de l'Institut des politiques publiques) et échoue si l'écart dépasse la tolérance.
