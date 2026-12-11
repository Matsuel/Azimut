# V2-10 · Crédits : paiement à l'usage — Tâches

> Décisions : `README.md`. Échelle de points, statuts et définition de terminé commune : [`roadmap/README.md`](../README.md). Points prévus.

## Synthèse

| Tâche | Titre | US | Couche | Priorité | Points | Dépend de | Commits |
| --- | --- | --- | --- | --- | --- | --- | --- |
| T-01 | Spike : coûts réels (modèle, Stripe), grille de prix, point de bascule vers Pro | US-01, US-02 | doc | MUST | 3 | — | — |
| T-02 | Contrats : actions payantes, coûts en crédits, erreur `INSUFFICIENT_CREDITS` | US-01, US-02 | contracts | MUST | 3 | — | — |
| T-03 | Prisma : `CreditLedger` en ajout seul, migration | US-01 | core-backend | MUST | 3 | T-02 | — |
| T-04 | Service des crédits : solde, débit atomique idempotent, remboursement | US-01, US-02 | core-backend | MUST | 8 | T-03 | — |
| T-05 | Stripe : paiement unique des packs, webhook de crédit idempotent | US-01 | core-backend | MUST | 5 | T-03 | — |
| T-06 | Débit des actions : backtest hors limite, conseil IA ; l'abonné ne paie pas | US-02 | core-backend | MUST | 5 | T-04 | — |
| T-07 | Incitation : dépense du mois et seuil « Pro est plus avantageux » | US-03 | core-backend | MUST | 3 | T-04 | — |
| T-08 | Routes des crédits et `API.md` | US-01, US-03 | core-backend | MUST | 3 | T-05, T-06, T-07 | — |
| T-09 | Web : solde, achat de packs, historique | US-01 | web | MUST | 8 | T-08 | — |
| T-10 | Web : bandeau d'incitation et dialog « crédits insuffisants » | US-02, US-03 | web | MUST | 5 | T-09 | — |
| T-11 | Textes FR/EN, mentions légales (expiration, rétractation) | US-01 | web | MUST | 2 | T-09 | — |
| T-12 | Admin : marge des crédits contre coûts, page Monitoring | US-04 | core-backend, web | SHOULD | 3 | T-06 | — |
| T-13 | Tests du service et E2E avec faux Stripe | US-02 | core-backend, web | MUST | 5 | T-06, T-10 | — |
| T-14 | Expiration à 12 mois : plus ancien d'abord, rappel avant expiration | US-01 | core-backend | MUST | 5 | T-04 | — |
| T-15 | Rétractation de 14 jours : remboursement Stripe si aucun crédit consommé | US-01 | core-backend | MUST | 3 | T-05 | — |

**Total** : 64 points — MUST 61, SHOULD 3.

| Lot | Tâches | Points |
| --- | --- | --- |
| 1. Registre et paiement | T-01 → T-05, T-14, T-15 | 30 |
| 2. Débit et incitation | T-06, T-07, T-08, T-12 | 14 |
| 3. Parcours web | T-09, T-10, T-11, T-13 | 20 |

**Chemin critique** (35 points) : T-02 → T-03 → T-04 → T-06 → T-08 → T-09 → T-10. La tâche la plus risquée est T-04 : un débit qui peut passer sous zéro ou se doubler sous concurrence coûte de l'argent réel ; à écrire en premier avec ses tests de concurrence.

**Parallélisable** : T-01 et T-02 sans dépendance ; T-04 et T-05 après T-03 ; T-07 en parallèle de T-06 ; T-11 et T-12 en fin de parcours.

## Graphe des dépendances

```mermaid
flowchart LR
    T02[T-02] --> T03[T-03]
    T03[T-03] --> T04[T-04]
    T03[T-03] --> T05[T-05]
    T04[T-04] --> T06[T-06]
    T04[T-04] --> T07[T-07]
    T05[T-05] --> T08[T-08]
    T04[T-04] --> T14[T-14]
    T05[T-05] --> T15[T-15]
    T06[T-06] --> T08[T-08]
    T07[T-07] --> T08[T-08]
    T08[T-08] --> T09[T-09]
    T09[T-09] --> T10[T-10]
    T09[T-09] --> T11[T-11]
    T06[T-06] --> T12[T-12]
    T06[T-06] --> T13[T-13]
    T10[T-10] --> T13[T-13]
```

---

## Lot 1. Registre et paiement

### T-01 · Spike : coûts réels (modèle, Stripe), grille de prix, point de bascule vers Pro

- **US** : US-01, US-02 · **Priorité** : MUST · **Points** : 3 · **Dépend de** : — · **Commits** : —
- **Fichiers** : `roadmap/v2-10-credits-paiement-usage/README.md` (bilan du spike)

Critères d'acceptation :
- [ ] Coût mesuré d'un conseil IA (jetons) et frais fixes d'un paiement Stripe ; marge visée par action calculée et notée.
- [ ] Grille de prix et point de bascule vers Pro confirmés ou corrigés (D2, D3) ; point juridique sur l'expiration des crédits et la rétractation noté.

### T-02 · Contrats : actions payantes, coûts en crédits, erreur `INSUFFICIENT_CREDITS`

- **US** : US-01, US-02 · **Priorité** : MUST · **Points** : 3 · **Dépend de** : — · **Commits** : —
- **Fichiers** : `packages/contracts/src/credits.ts`

Critères d'acceptation :
- [ ] Catalogue des actions payantes (identifiant, coût en crédits) et des packs ; code d'erreur `INSUFFICIENT_CREDITS`.
- [ ] Unités commentées : 1 crédit = 1 unité entière, prix en centimes d'euro TTC.

### T-03 · Prisma : `CreditLedger` en ajout seul, migration

- **US** : US-01 · **Priorité** : MUST · **Points** : 3 · **Dépend de** : T-02 · **Commits** : —
- **Fichiers** : `apps/core-backend/prisma/schema.prisma`, `migrations/`

Critères d'acceptation :
- [ ] `CreditLedger` : utilisateur, delta signé, motif, clé d'idempotence unique, date ; jamais de mise à jour ni de suppression de ligne.
- [ ] Solde = somme du registre ; suppression en cascade avec l'utilisateur.

### T-04 · Service des crédits : solde, débit atomique idempotent, remboursement

- **US** : US-01, US-02 · **Priorité** : MUST · **Points** : 8 · **Dépend de** : T-03 · **Commits** : —
- **Fichiers** : `apps/core-backend/services/credit.service.ts`, `repositories/`, `test/credit.service.test.ts`

Critères d'acceptation :
- [ ] Débit atomique en `$transaction` : jamais de solde négatif, même sous concurrence.
- [ ] Même clé d'idempotence = un seul débit ; échec de l'action = remboursement par une ligne inverse.
- [ ] Tests : solde insuffisant, rejeu, deux débits simultanés, remboursement.

### T-05 · Stripe : paiement unique des packs, webhook de crédit idempotent

- **US** : US-01 · **Priorité** : MUST · **Points** : 5 · **Dépend de** : T-03 · **Commits** : —
- **Fichiers** : `apps/core-backend/services/credit-payment.service.ts`, `routes/`, `test/`

Critères d'acceptation :
- [ ] Checkout Stripe en paiement unique (feature V2-02 réutilisée) ; webhook signé, crédit ajouté une seule fois par événement.
- [ ] Événements rejoués ou dans le désordre sans effet ; prix lu du catalogue serveur, jamais du client.

### T-14 · Expiration à 12 mois

- **US** : US-01 · **Priorité** : MUST · **Points** : 5 · **Dépend de** : T-04 · **Commits** : —
- **Fichiers** : `apps/core-backend/services/credit.service.ts`, `credit-expiry.job.ts`, `test/`

Critères d'acceptation :
- [ ] Chaque achat porte sa date d'expiration (achat + 12 mois) ; le solde exclut les crédits expirés ; le débit consomme le lot le plus ancien d'abord.
- [ ] Une ligne d'expiration est écrite dans le registre (jamais de suppression) ; un rappel `notification.requested` part 30 jours avant, une seule fois (`dedupKey`).
- [ ] Tests : consommation sur deux lots, expiration au jour J, rappel unique.

### T-15 · Rétractation de 14 jours

- **US** : US-01 · **Priorité** : MUST · **Points** : 3 · **Dépend de** : T-05 · **Commits** : —
- **Fichiers** : `apps/core-backend/services/credit-payment.service.ts`, `routes/`, `API.md`, `test/`

Critères d'acceptation :
- [ ] Un pack sans aucun crédit consommé, dans les 14 jours, est remboursé par Stripe et ses crédits retirés par une ligne inverse.
- [ ] Un pack déjà entamé ou plus ancien est refusé avec le motif.
- [ ] Un remboursement rejoué ne rembourse qu'une fois.

## Lot 2. Débit et incitation

### T-06 · Débit des actions : backtest hors limite, conseil IA ; l'abonné ne paie pas

- **US** : US-02 · **Priorité** : MUST · **Points** : 5 · **Dépend de** : T-04 · **Commits** : —
- **Fichiers** : `apps/core-backend/services/` (backtest, advice)

Critères d'acceptation :
- [ ] Un utilisateur sous sa limite de plan ou abonné Pro ne débite rien ; hors limite, le backtest débite 1 crédit avant création.
- [ ] Le conseil IA débite avant la demande, rembourse en cas d'échec ; sans crédits : `402` `INSUFFICIENT_CREDITS`.

### T-07 · Incitation : dépense du mois et seuil « Pro est plus avantageux »

- **US** : US-03 · **Priorité** : MUST · **Points** : 3 · **Dépend de** : T-04 · **Commits** : —
- **Fichiers** : `apps/core-backend/services/credit-nudge.service.ts`, `test/`

Critères d'acceptation :
- [ ] Renvoie la dépense du mois, le prix de Pro et si Pro est plus avantageux ; seuil en constante nommée.
- [ ] Aucun calcul de prix côté web.

### T-08 · Routes des crédits et `API.md`

- **US** : US-01, US-03 · **Priorité** : MUST · **Points** : 3 · **Dépend de** : T-05, T-06, T-07 · **Commits** : —
- **Fichiers** : `apps/core-backend/routes/credits/`, `controller/`, `API.md`

Critères d'acceptation :
- [ ] `GET /api/credits` (solde, historique, incitation), `POST /api/credits/checkout` (pack) ; test de route avec `startApp`.

### T-12 · Admin : marge des crédits contre coûts, page Monitoring

- **US** : US-04 · **Priorité** : SHOULD · **Points** : 3 · **Dépend de** : T-06 · **Commits** : —
- **Fichiers** : `apps/core-backend/services/`, `apps/web/src/features/monitoring/`

Critères d'acceptation :
- [ ] Revenus des crédits et coûts mesurés par action, marge par action ; visible des administrateurs seulement.

## Lot 3. Parcours web

### T-09 · Web : solde, achat de packs, historique

- **US** : US-01 · **Priorité** : MUST · **Points** : 8 · **Dépend de** : T-08 · **Commits** : —
- **Fichiers** : `apps/web/src/features/credits/`, `settings`, `COMPONENTS.md`

Critères d'acceptation :
- [ ] Solde visible dans Paramètres > Abonnement ; dialog d'achat des packs ; historique paginé ; retour de paiement (succès, annulation).

### T-10 · Web : bandeau d'incitation et dialog « crédits insuffisants »

- **US** : US-02, US-03 · **Priorité** : MUST · **Points** : 5 · **Dépend de** : T-09 · **Commits** : —
- **Fichiers** : `apps/web/src/features/credits/`

Critères d'acceptation :
- [ ] Bandeau « Pro est plus avantageux » affiché seulement quand l'API l'indique ; dialog proposant packs ou Pro quand les crédits manquent.

### T-11 · Textes FR/EN, mentions légales (expiration, rétractation)

- **US** : US-01 · **Priorité** : MUST · **Points** : 2 · **Dépend de** : T-09 · **Commits** : —
- **Fichiers** : `apps/web/messages/fr.json`, `en.json`, pages légales

Critères d'acceptation :
- [ ] Clés FR et EN identiques ; conditions d'expiration et droit de rétractation écrits après le point juridique de T-01.

### T-13 · Tests du service et E2E avec faux Stripe

- **US** : US-02 · **Priorité** : MUST · **Points** : 5 · **Dépend de** : T-06, T-10 · **Commits** : —
- **Fichiers** : `apps/core-backend/test/`, `apps/web/e2e/credits.e2e.ts`

Critères d'acceptation :
- [ ] Parcours : crédits insuffisants, achat contre un faux Stripe, action débitée, remboursement sur échec.
