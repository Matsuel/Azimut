# V1-fix-12 · Dettes hautes de l'audit du 2026-12-22 — User stories

> Source : audit du 2026-12-22 ([`TECH-DEBT.md`](../../TECH-DEBT.md), TD-89 à TD-113).

## Point de départ

| Couche | Existant | Manque |
| --- | --- | --- |
| `backtest-engine/engine/structured-life.ts` | Rejeu et revalorisation d'un autocallable | Prix qui suit le cours avant la première observation, durée restante réelle, splits |
| `backtest-engine/engine/backtest.engine.ts` | Indice TWR | Frais |
| `packages/utils/src/fx.ts` | `rateOn` | Refus d'une date sans taux connu |
| `core-backend/interfaces/backtest.interface.ts` | Validation des saisies | Bornes de dates et de montants |
| `core-backend/repositories/` | Réinitialisation, écriture du risque et de la projection | Produits structurés, événement arrivé avant le résultat |
| `web` | `DataTable`, cache TanStack Query | Lien au clavier, cache vidé au changement de compte |
| `.github/workflows/ci.yml` | Contrôles des applications | Tests des packages, check unique |

## Hors périmètre

- Recalcul des anciens résultats et des suivis déjà enregistrés : TD-115, TD-116.
- Dettes moyennes et basses de l'audit.

## Décisions à valider

Aucune : D1 à D5 du `README.md` sont prises.

---

## User stories

### Lot 1 — Chiffres justes

#### US-01 · Un autocallable qui suit le marché — MUST

**En tant qu'** utilisateur qui suit un produit émis, **je veux** une juste valeur aux cours et aux dates réels **afin de** ne pas lire un prix d'émission figé ni une fausse barrière.

Critères d'acceptation :
- [x] Avant la première observation, une baisse du sous-jacent baisse la valeur (test).
- [x] Près de l'échéance, la valeur rejoint le remboursement attendu (test).
- [x] Un split ne déclenche ni barrière ni perte (test).

Tâches : T-01.

#### US-02 · Des métriques nettes de frais — MUST

**En tant qu'** utilisateur, **je veux** que CAGR, Sharpe et drawdown comptent les frais **afin de** comparer des stratégies honnêtement.

Critères d'acceptation :
- [x] Frais de 1 % et cours plats : drawdown de −1 % et CAGR négatif (test).
- [x] Sans frais, les métriques sont inchangées (test).
- [x] Les textes d'aide disent ce qui est compté, en français et en anglais.

Tâches : T-02.

#### US-03 · Aucun taux de change inventé — MUST

**En tant qu'** utilisateur, **je veux** que le backtest commence quand le change est connu **afin de** ne pas lire un effet devise faux.

Critères d'acceptation :
- [x] Plus de 7 jours avant le premier taux, le cours est écarté, dans les deux moteurs (test).

Tâches : T-03.

### Lot 2 — Données sûres

#### US-04 · Rien du compte précédent à l'écran — MUST

**En tant qu'** utilisateur d'un poste partagé, **je veux** que mes données disparaissent à la déconnexion **afin que** la personne suivante ne les voie pas.

Critères d'acceptation :
- [x] Un second compte dans le même onglet ne voit aucun backtest du premier (E2E).

Tâches : T-04.

#### US-05 · Des saisies bornées — MUST

**En tant qu'** exploitant, **je veux** refuser une date ou un montant absurde **afin de** ne pas lancer un calcul sans fin ni dépasser la base.

Critères d'acceptation :
- [x] Création, lot et aperçu refusent une date hors bornes et un montant trop grand avec un code d'erreur (test).
- [x] Le formulaire l'annonce avant l'envoi.

Tâches : T-05.

#### US-06 · Une réinitialisation complète — MUST

**En tant qu'** utilisateur, **je veux** que « Réinitialiser mes données » efface aussi mes produits structurés **afin de** repartir de zéro.

Critères d'acceptation :
- [x] Produits et suivi supprimés, ceux d'un autre compte gardés (test sur base).
- [x] Le texte d'avertissement et le dialog les citent.

Tâches : T-06.

#### US-07 · Risque et projection jamais perdus — MUST

**En tant qu'** utilisateur, **je veux** voir le risque et la projection de chaque backtest terminé **afin de** ne pas relancer un calcul déjà fait.

Critères d'acceptation :
- [x] Un risque ou une projection reçu avant le résultat s'y rattache (test sur base).
- [x] La notification de projection part quand elle devient visible (test).

Tâches : T-07.

### Lot 3 — Accès et livraison

#### US-08 · Des tableaux utilisables au clavier — MUST

**En tant qu'** utilisateur au clavier, **je veux** ouvrir une ligne avec Tab puis Entrée **afin de** ne pas dépendre de la souris.

Critères d'acceptation :
- [x] Tab atteint le lien de la ligne, Entrée l'ouvre (E2E).

Tâches : T-08.

#### US-09 · Une PR rouge ne se fusionne pas — MUST

**En tant que** responsable du dépôt, **je veux** un contrôle unique exigé avant la fusion **afin de** ne pas déployer un code en échec.

Critères d'acceptation :
- [x] Les packages sont testés et le check `ci-ok` échoue si un contrôle échoue.
- [ ] `develop` et `main` exigent `ci-ok` : réglages GitHub, après la fusion.

Tâches : T-09, T-10.
