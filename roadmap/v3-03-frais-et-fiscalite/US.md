# V3-03 · Frais et fiscalité (France) — User stories

> Sources : demande du 2026-12-09, `roadmap/IDEES.md` (n° 7), `roadmap/v1-08-portfolio-v1/` (frais), `roadmap/v1-11-dividendes-splits-devise/`, `roadmap/v1-fix-10-parametres-profil/` (page Paramètres). Maquettes dessinées le 2026-12-09, proposées : `54` (`782:29243`), `54.4` (`782:29613`), `54.5` (`782:29977`), `54.1` (`782:30405`), `54.2` (`782:31034`), `54.3` (`782:31673`), section Figma `782:29242`. Les règles et taux sont à confirmer par un spécialiste (T-01).

## Point de départ

| Couche | Existant | Manque |
| --- | --- | --- |
| `apps/backtest-engine/engine/` | Valeur, rendement, frais de courtage (`feeRate`), dividendes réinvestis, ventes dues au rebalancement | Moteur fiscal pur, valeur nette, traînée fiscale |
| `packages/contracts` | Schémas de résultat de backtest | `tax.ts` : profil, enveloppe, barème versionné, champs de résultat nullables |
| `apps/core-backend` | Backtest, Paramètres (profil) | Profil fiscal, enveloppe du backtest |
| `apps/core-backend/prisma` | `Backtest`, `BacktestResult` | `TaxProfile`, `Backtest.wrapper` nullable, champs nets nullables |
| `apps/web/src/features/settings` | Onglets Profil, Portefeuille (grisé), Notifications, Apparence ; Abonnement, Sécurité et Connexions à livrer avant | Onglet Fiscalité |
| Éligibilité au PEA | Aucune donnée (TD-59) | Source à choisir en T-01 |

## Hors périmètre

- Déclaration d'impôt, optimisation fiscale, conseil fiscal (D7).
- Assurance-vie, crypto, immobilier, autres pays que la France.
- Situation familiale détaillée, autres revenus, impôt sur la fortune.
- Fiscalité des dividendes étrangers (retenue à la source) : à traiter si le spike la juge nécessaire.

## Décisions à valider

Voir le tableau D1 à D10 du `README.md`, et le parcours métier.

---

## User stories

### Lot 1 — Réglages et calcul

#### US-01 · Déclarer mes réglages fiscaux — MUST

**En tant qu'** investisseur français, **je veux** enregistrer mes enveloppes et mon régime dans Paramètres **afin que** mes simulations en tiennent compte sans les ressaisir.

Critères d'acceptation :
- [ ] L'onglet Fiscalité demande : date d'ouverture du PEA (facultative), régime du compte-titres (prélèvement forfaitaire ou barème progressif avec tranche).
- [ ] Les valeurs sont validées côté API (`zod`) et côté formulaire ; une date future est refusée.
- [ ] Si un portefeuille synchronisé (V2-07) fournit la date d'ouverture du PEA, elle préremplit le champ avec la mention « synchronisé » ; l'utilisateur peut la modifier.
- [ ] Sans profil, aucune fiscalité n'est appliquée et les écrans l'indiquent (`<Dash />`), sans erreur.
- [ ] L'écran affiche la date de validité du barème utilisé (D3), tenu à jour après chaque loi de finances (D10) et la mention « simulation, pas un conseil fiscal ».

Tâches : T-01, T-02, T-03, T-06, T-08, T-10, T-14.

#### US-02 · Voir un résultat après impôt — MUST

**En tant qu'** utilisateur, **je veux** voir la valeur finale nette d'impôt de mon backtest **afin de** savoir ce qui me reste.

Critères d'acceptation :
- [ ] Le choix de l'enveloppe (aucune, compte-titres, PEA) se fait à la création du backtest, par défaut celle du profil.
- [ ] Le résultat affiche valeur brute, impôt estimé, valeur nette et traînée fiscale ; tous les montants viennent du résultat de l'API.
- [ ] Un résultat antérieur (sans champ net) affiche `—` sans recalcul.
- [ ] Un actif non éligible au PEA déclenche un avertissement sans bloquer (D6).
- [ ] Les valeurs de référence de l'engine sont couvertes par des tests (plusieurs durées, plus-value, moins-value, dividendes).

Tâches : T-02, T-03, T-04, T-05, T-07, T-09, T-10, T-13, T-15, T-16.

#### US-03 · Comparer PEA et compte-titres — MUST

**En tant qu'** utilisateur, **je veux** comparer la même stratégie dans un PEA et dans un compte-titres **afin de** voir l'écart.

Critères d'acceptation :
- [ ] Une section du résultat montre côte à côte valeur nette, impôt et traînée pour les deux enveloppes, calculées par l'API.
- [ ] Le PEA tient compte de l'ancienneté de l'enveloppe et de la durée de la simulation ; une vente avant cinq ans est signalée comme telle.
- [ ] La mention « estimation, pas un conseil fiscal » est visible.

Tâches : T-04, T-05, T-09, T-13, T-15.

### Lot 2 — Portefeuille réel et frais

#### US-04 · Plus-value latente de mon portefeuille — SHOULD

**En tant qu'** utilisateur d'un portefeuille réel, **je veux** voir la plus-value latente et l'impôt estimé si je vendais **afin de** connaître mon net.

Critères d'acceptation :
- [ ] La page Portefeuille affiche plus-value latente, impôt estimé et, pour un PEA, le temps restant avant cinq ans, tous calculés par l'API.
- [ ] Une position sans prix de revient affiche `<Dash />` et n'entre pas dans l'impôt estimé.

Tâches : T-11.

#### US-05 · Mesurer l'effet des frais — SHOULD

**En tant qu'** utilisateur, **je veux** voir ce que les frais coûtent sur la durée **afin de** comparer des supports.

Critères d'acceptation :
- [ ] Le résultat montre la valeur avec et sans les frais de courtage saisis dans le backtest, et l'écart en montant et en pourcentage.
- [ ] Une aide rappelle que les frais de gestion d'un ETF sont déjà dans son cours.

Tâches : T-12.

---

## Récapitulatif

| US | Titre | Priorité | Lot | Couches |
| --- | --- | --- | --- | --- |
| US-01 | Déclarer mes réglages fiscaux | MUST | 1 | contracts, core-backend, web |
| US-02 | Voir un résultat après impôt | MUST | 1 | engine, core-backend, web |
| US-03 | Comparer PEA et compte-titres | MUST | 1 | backtest-engine, web |
| US-04 | Plus-value latente de mon portefeuille | SHOULD | 2 | core-backend, web |
| US-05 | Mesurer l'effet des frais | SHOULD | 2 | engine, web |
