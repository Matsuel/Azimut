# V2-10 · Crédits : paiement à l'usage — Tâches

> Décisions : `README.md`. Échelle de points, statuts et définition de terminé commune : [`roadmap/README.md`](../README.md). Points prévus.

## Synthèse

| Tâche | Titre | US | Couche | Priorité | Points | Dépend de | Commits |
| --- | --- | --- | --- | --- | --- | --- | --- |
| T-01 | Spike : coûts réels (modèle, Stripe), grille de prix, point de bascule vers Pro | US-01, US-02 | doc | MUST | 3 | — | — |
| T-02 | Contrats : actions payantes, coûts en crédits, erreur `INSUFFICIENT_CREDITS` | US-01, US-02 | contracts, http | MUST | 3 | — | — |
| T-03 | Prisma : `CreditLedger` en ajout seul, migration | US-01 | core-backend | MUST | 3 | T-02 | — |
| T-04 | Service des crédits : solde, débit atomique idempotent, lot le plus ancien d'abord | US-01, US-02 | core-backend | MUST | 5 | T-03 | — |
| T-05 | Stripe : paiement unique des packs, webhook de crédit idempotent | US-01 | core-backend | MUST | 5 | T-03 | — |
| T-06 | Débit des actions : backtest hors limite, conseil IA ; l'abonné ne paie pas | US-02 | core-backend | MUST | 5 | T-16 | — |
| T-07 | Incitation : dépense du mois et seuil « Pro est plus avantageux » | US-03 | core-backend | MUST | 3 | T-04 | — |
| T-08 | Routes des crédits et `API.md` | US-01, US-03 | core-backend | MUST | 3 | T-05, T-06, T-07 | — |
| T-09 | Web : solde et historique | US-01 | web | MUST | 3 | T-08 | — |
| T-10 | Web : bandeau d'incitation et dialog « crédits insuffisants » | US-02, US-03 | web | MUST | 5 | T-17 | — |
| T-11 | Textes FR/EN, mentions légales (expiration, rétractation) | US-01 | web | MUST | 2 | T-17 | — |
| T-12 | Admin : marge des crédits contre coûts, page Monitoring | US-04 | core-backend, web | SHOULD | 3 | T-06 | — |
| T-13 | E2E avec faux Stripe | US-02 | web | MUST | 3 | T-10 | — |
| T-14 | Expiration à 12 mois et rappel avant expiration | US-01 | contracts, core-backend, notification-service, web | MUST | 5 | T-04 | — |
| T-15 | Rétractation de 14 jours : remboursement Stripe si aucun crédit consommé | US-01 | core-backend | MUST | 3 | T-04, T-05 | — |
| T-16 | Remboursement des crédits d'une action échouée | US-02 | core-backend | MUST | 3 | T-04 | — |
| T-17 | Web : dialog d'achat, accord avant paiement, retour de Stripe | US-01 | web | MUST | 5 | T-09 | — |
| T-18 | Web : se rétracter d'un achat | US-01 | web | MUST | 3 | T-09, T-15 | — |

**Total** : 65 points — MUST 62, SHOULD 3.

| Lot | Tâches | Points |
| --- | --- | --- |
| 1. Registre et paiement | T-01 → T-05, T-14, T-15, T-16 | 30 |
| 2. Débit et incitation | T-06, T-07, T-08, T-12 | 14 |
| 3. Parcours web | T-09, T-10, T-11, T-13, T-17, T-18 | 21 |

**Chemin critique** (38 points) : T-02 → T-03 → T-04 → T-16 → T-06 → T-08 → T-09 → T-17 → T-10 → T-13. La tâche la plus risquée est T-04 : un débit qui peut passer sous zéro ou se doubler sous concurrence coûte de l'argent réel ; à écrire en premier avec ses tests de concurrence.

**Parallélisable** : T-01 et T-02 sans dépendance ; T-04 et T-05 après T-03 ; T-07, T-14 et T-16 après T-04 ; T-15 après T-05 ; T-11, T-12 et T-18 en fin de parcours.

## Graphe des dépendances

```mermaid
flowchart LR
    T02[T-02] --> T03[T-03]
    T03[T-03] --> T04[T-04]
    T03[T-03] --> T05[T-05]
    T04[T-04] --> T16[T-16]
    T16[T-16] --> T06[T-06]
    T04[T-04] --> T07[T-07]
    T05[T-05] --> T08[T-08]
    T04[T-04] --> T14[T-14]
    T04[T-04] --> T15[T-15]
    T05[T-05] --> T15[T-15]
    T06[T-06] --> T08[T-08]
    T07[T-07] --> T08[T-08]
    T08[T-08] --> T09[T-09]
    T09[T-09] --> T17[T-17]
    T17[T-17] --> T10[T-10]
    T17[T-17] --> T11[T-11]
    T09[T-09] --> T18[T-18]
    T15[T-15] --> T18[T-18]
    T06[T-06] --> T12[T-12]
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
- **Fichiers** : `packages/contracts/src/credits.ts`, `packages/contracts/src/error.ts`, `packages/http/src/errors.ts`

Critères d'acceptation :
- [ ] Catalogue des actions payantes (identifiant, coût en crédits) et des packs ; code d'erreur `INSUFFICIENT_CREDITS` et classe d'erreur `402` dans `packages/http` (elle n'existe pas).
- [ ] Unités commentées : 1 crédit = 1 unité entière, prix en centimes d'euro TTC.

### T-03 · Prisma : `CreditLedger` en ajout seul, migration

- **US** : US-01 · **Priorité** : MUST · **Points** : 3 · **Dépend de** : T-02 · **Commits** : —
- **Fichiers** : `apps/core-backend/prisma/schema.prisma`, `migrations/`

Critères d'acceptation :
- [ ] `CreditLedger` : utilisateur, delta signé, motif, clé d'idempotence unique, date, lot d'achat et date d'expiration du lot ; jamais de mise à jour ni de suppression de ligne.
- [ ] Achat : identifiant du paiement Stripe et date de l'accord donné avant paiement (D8).
- [ ] Solde = somme du registre ; suppression en cascade avec l'utilisateur ; `AccountRepository.deleteUserData` (réinitialisation) ne touche pas au registre ; test.

### T-04 · Service des crédits : solde, débit atomique idempotent, lot le plus ancien d'abord

- **US** : US-01, US-02 · **Priorité** : MUST · **Points** : 5 · **Dépend de** : T-03 · **Commits** : —
- **Fichiers** : `apps/core-backend/services/credit.service.ts`, `repositories/`, `test/credit.service.test.ts`

Critères d'acceptation :
- [ ] Débit atomique en `$transaction` : jamais de solde négatif, même sous concurrence. Lire la somme puis écrire dans une transaction ordinaire laisse passer deux débits : isolation `Serializable` avec nouvelle tentative (le verrou `FOR UPDATE` serait du SQL brut, interdit).
- [ ] Même clé d'idempotence = un seul débit ; le lot le plus ancien est consommé d'abord, un débit peut porter sur deux lots.
- [ ] Tests : solde insuffisant, rejeu, débit sur deux lots ; deux débits simultanés sur `trading_test`.

### T-05 · Stripe : paiement unique des packs, webhook de crédit idempotent

- **US** : US-01 · **Priorité** : MUST · **Points** : 5 · **Dépend de** : T-03 · **Commits** : —
- **Fichiers** : `apps/core-backend/services/credit-payment.service.ts`, `routes/`, `test/`

Critères d'acceptation :
- [ ] Checkout Stripe en paiement unique (feature V2-02 réutilisée) ; webhook signé, crédit ajouté une seule fois par événement.
- [ ] Événements rejoués ou dans le désordre sans effet ; prix lu du catalogue serveur, jamais du client ; tests avec événements signés d'un secret de test.

### T-14 · Expiration à 12 mois et rappel avant expiration

- **US** : US-01 · **Priorité** : MUST · **Points** : 5 · **Dépend de** : T-04 · **Commits** : —
- **Fichiers** : `apps/core-backend/services/credit.service.ts`, `index.ts`, `packages/contracts/src/notification.ts`, `apps/notification-service/prisma/`, `apps/web/src/features/notifications/`, `messages/`, `test/`

Critères d'acceptation :
- [ ] Chaque achat porte sa date d'expiration (achat + 12 mois) ; le solde exclut les crédits expirés même avant le passage de la tâche.
- [ ] Tâche quotidienne sur le modèle existant : un intervalle dans `index.ts` appelle le service, la garde est en base ; un redémarrage n'écrit rien deux fois.
- [ ] Une ligne d'expiration est écrite dans le registre (jamais de suppression) ; un rappel `notification.requested` part 30 jours avant, une seule fois (`dedupKey`).
- [ ] Nouveau type de notification des deux côtés du contrat, avec sa catégorie, son icône et ses textes FR et EN.
- [ ] Tests : expiration au jour J, lot entamé, rappel unique.

### T-16 · Remboursement des crédits d'une action échouée

- **US** : US-02 · **Priorité** : MUST · **Points** : 3 · **Dépend de** : T-04 · **Commits** : —
- **Fichiers** : `apps/core-backend/services/credit.service.ts`, `test/`

Critères d'acceptation :
- [ ] Une ligne inverse rend les crédits au lot d'origine, avec la date d'expiration de ce lot ; une seule fois par action.
- [ ] Une exécution passée en échec par le balayage des exécutions bloquées rembourse aussi.
- [ ] Tests : échec rejoué, lot expiré entre-temps, débit sur deux lots.

### T-15 · Rétractation de 14 jours

- **US** : US-01 · **Priorité** : MUST · **Points** : 3 · **Dépend de** : T-04, T-05 · **Commits** : —
- **Fichiers** : `apps/core-backend/services/credit-payment.service.ts`, `routes/`, `API.md`, `test/`

Critères d'acceptation :
- [ ] Un pack sans aucun crédit consommé, dans les 14 jours, est remboursé par Stripe et ses crédits retirés par une ligne inverse.
- [ ] Un pack déjà entamé ou plus ancien est refusé avec le motif.
- [ ] Un remboursement rejoué ne rembourse qu'une fois.

## Lot 2. Débit et incitation

### T-06 · Débit des actions : backtest hors limite, conseil IA ; l'abonné ne paie pas

- **US** : US-02 · **Priorité** : MUST · **Points** : 5 · **Dépend de** : T-16 · **Commits** : —
- **Fichiers** : `apps/core-backend/services/` (backtest, advice), `API.md`, `test/`

Critères d'acceptation :
- [ ] Un utilisateur sous sa limite de plan ou abonné Pro ne débite rien ; hors limite, le backtest débite 1 crédit avant création.
- [ ] Le conseil IA débite avant la demande, rembourse en cas d'échec ; sans crédits : `402` `INSUFFICIENT_CREDITS`.
- [ ] Une création de backtests en lot débite autant de crédits que de backtests hors limite, tout ou rien.
- [ ] Tests : sous la limite, hors limite, Pro, échec, lot.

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
- [ ] `GET /api/credits` (solde, incitation), historique paginé (`paginationQuerySchema`), `POST /api/credits/checkout` (pack), avec limite de débit ; routes derrière un flag (V1-27) ; test de route avec `startApp`.

### T-12 · Admin : marge des crédits contre coûts, page Monitoring

- **US** : US-04 · **Priorité** : SHOULD · **Points** : 3 · **Dépend de** : T-06 · **Commits** : —
- **Fichiers** : `apps/core-backend/services/`, `apps/web/src/features/monitoring/`

Critères d'acceptation :
- [ ] Revenus des crédits et coûts mesurés par action, marge par action ; visible des administrateurs seulement.

## Lot 3. Parcours web

### T-09 · Web : solde et historique

- **US** : US-01 · **Priorité** : MUST · **Points** : 3 · **Dépend de** : T-08 · **Commits** : —
- **Fichiers** : `apps/web/src/features/credits/`, `settings`, `messages/`, `constants/glossary.ts`, `COMPONENTS.md`, `test/`

Critères d'acceptation :
- [ ] Maquette `51` : solde visible dans Paramètres > Abonnement, avec `InfoHint` (expiration, lot le plus ancien d'abord) ; historique paginé ; états chargement, vide et erreur.
- [ ] Le dialog de suppression du compte (V2-02) annonce le solde perdu.

### T-17 · Web : dialog d'achat, accord avant paiement, retour de Stripe

- **US** : US-01 · **Priorité** : MUST · **Points** : 5 · **Dépend de** : T-09 · **Commits** : —
- **Fichiers** : `apps/web/src/features/credits/`, `messages/`, `COMPONENTS.md`, `test/`

Critères d'acceptation :
- [ ] Maquette `51.1` : packs et prix TTC de l'API ; durée de validité et rétractation affichées avant le paiement (D8).
- [ ] Case d'accord à l'exécution immédiate, jamais précochée, obligatoire pour payer ; sa date part avec la demande.
- [ ] Retour de paiement : succès (solde relu jusqu'à l'arrivée du webhook), annulation, erreur ; tests de hook.

### T-18 · Web : se rétracter d'un achat

- **US** : US-01 · **Priorité** : MUST · **Points** : 3 · **Dépend de** : T-09, T-15 · **Commits** : —
- **Fichiers** : `apps/web/src/features/credits/`, `messages/`, `test/`

Critères d'acceptation :
- [ ] Écran dessiné et validé avant le code.
- [ ] Bouton visible sur un achat tant que l'API l'indique remboursable (14 jours, aucun crédit consommé) ; confirmation, puis état « Remboursé » ; refus expliqué.

### T-10 · Web : bandeau d'incitation et dialog « crédits insuffisants »

- **US** : US-02, US-03 · **Priorité** : MUST · **Points** : 5 · **Dépend de** : T-17 · **Commits** : —
- **Fichiers** : `apps/web/src/features/credits/`

Critères d'acceptation :
- [ ] Bandeau « Pro est plus avantageux » affiché seulement quand l'API l'indique ; dialog proposant packs ou Pro quand les crédits manquent.

### T-11 · Textes FR/EN, mentions légales (expiration, rétractation)

- **US** : US-01 · **Priorité** : MUST · **Points** : 2 · **Dépend de** : T-17 · **Commits** : —
- **Fichiers** : `apps/web/messages/fr.json`, `en.json`, pages légales

Critères d'acceptation :
- [ ] Clés FR et EN identiques ; conditions d'expiration et droit de rétractation écrits après le point juridique de T-01.

### T-13 · E2E avec faux Stripe

- **US** : US-02 · **Priorité** : MUST · **Points** : 3 · **Dépend de** : T-10 · **Commits** : —
- **Fichiers** : `apps/web/e2e/credits.e2e.ts`, `e2e/stack.ts`

Critères d'acceptation :
- [ ] Parcours : crédits insuffisants, achat contre un faux Stripe, action débitée, remboursement sur échec.
