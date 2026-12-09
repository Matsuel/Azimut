# 44 · Abonnement : résilier et gérer ses moyens de paiement — Tâches

> Décisions : `README.md`. Échelle de points, statuts et définition de terminé commune : [`roadmap/README.md`](../README.md). Points prévus.

## Synthèse

| Tâche | Titre | US | Couche | Priorité | Points | Dépend de | Commits |
| --- | --- | --- | --- | --- | --- | --- | --- |
| T-01 | Spike Stripe : Elements, SetupIntent, PaymentMethod, résiliation en fin de période ; délai de grâce | US-02 | doc | MUST | 2 | — | — |
| T-02 | Contrat : état de l'abonnement, cartes, factures | US-01, US-02 | contracts | MUST | 3 | T-01 | — |
| T-03 | Service de résiliation et de reprise, idempotent, synchronisé par webhook | US-01 | core-backend | MUST | 5 | T-02 | — |
| T-04 | Service des moyens de paiement : ajout, liste, défaut, suppression, règle de la dernière carte | US-02 | core-backend | MUST | 5 | T-02 | — |
| T-05 | Factures et informations de facturation (lecture Stripe) | US-04 | core-backend | SHOULD | 3 | T-02 | — |
| T-06 | Routes et `API.md` | US-01, US-02 | core-backend | MUST | 3 | T-03, T-04 | — |
| T-07 | Web : bloc abonnement, résiliation en deux étapes, reprise | US-01 | web | MUST | 5 | T-06 | — |
| T-08 | Web : moyens de paiement (liste, Stripe Elements, défaut, suppression) | US-02 | web | MUST | 8 | T-06 | — |
| T-09 | Web : factures et informations de facturation | US-04 | web | SHOULD | 3 | T-05, T-06 | — |
| T-10 | Paiement refusé : webhook, délai de grâce, bandeau | US-03 | core-backend, web | MUST | 3 | T-03 | — |
| T-11 | E-mails : résiliation, fin de période, carte qui expire, paiement refusé | US-05 | core-backend, notification-service | SHOULD | 3 | T-03, T-04 | — |
| T-12 | E2E (mode test Stripe) : résilier puis reprendre, ajouter et supprimer une carte | US-01, US-02, US-03 | web | MUST | 3 | T-07, T-08, T-10 | — |

**Total** : 46 points — MUST 37, SHOULD 9.

| Lot | Tâches | Points |
| --- | --- | --- |
| 1. Résilier et payer | T-01, T-02, T-03, T-04, T-05, T-06, T-07, T-08, T-09, T-10, T-11, T-12 | 46 |

**Chemin critique** (21 points) : T-01 → T-02 → T-03 → T-06 → T-07 → T-12 (T-01 2, T-02 3, T-03 5, T-06 3, T-07 5, T-12 3, plus T-08 en parallèle).

**Parallélisable** : T-03, T-04 et T-05 en parallèle après T-02 ; T-07, T-08 et T-09 en parallèle après T-06.

## Graphe des dépendances

```mermaid
flowchart LR
    T01[T-01] --> T02[T-02]
    T02[T-02] --> T03[T-03]
    T02[T-02] --> T04[T-04]
    T02[T-02] --> T05[T-05]
    T03[T-03] --> T06[T-06]
    T04[T-04] --> T06[T-06]
    T06[T-06] --> T07[T-07]
    T06[T-06] --> T08[T-08]
    T05[T-05] --> T09[T-09]
    T06[T-06] --> T09[T-09]
    T03[T-03] --> T10[T-10]
    T03[T-03] --> T11[T-11]
    T04[T-04] --> T11[T-11]
    T07[T-07] --> T12[T-12]
    T08[T-08] --> T12[T-12]
    T10[T-10] --> T12[T-12]
```

---

## Lot 1. Résilier et payer

### T-01 · Spike Stripe : Elements, SetupIntent, PaymentMethod, résiliation en fin de période ; délai de grâce

- **US** : US-02 · **Priorité** : MUST · **Points** : 2 · **Dépend de** : — · **Commits** : —
- **Fichiers** : `roadmap/44-abonnement-resiliation-paiement/README.md` (bilan du spike)

Critères d'acceptation :
- [ ] Parcours d'ajout de carte avec Elements et `SetupIntent` essayé en mode test ; ce que couvre le plugin Stripe de better-auth noté ; délai de grâce confirmé.

### T-02 · Contrat : état de l'abonnement, cartes, factures

- **US** : US-01, US-02 · **Priorité** : MUST · **Points** : 3 · **Dépend de** : T-01 · **Commits** : —
- **Fichiers** : `packages/contracts`

Critères d'acceptation :
- [ ] Schémas zod : état (actif, résilié le, fin de période, paiement refusé), carte (marque, quatre derniers chiffres, expiration, défaut), facture ; unités et dates `YYYY-MM-DD` commentées.

### T-03 · Service de résiliation et de reprise, idempotent, synchronisé par webhook

- **US** : US-01 · **Priorité** : MUST · **Points** : 5 · **Dépend de** : T-02 · **Commits** : —
- **Fichiers** : `apps/core-backend/services/subscription.service.ts`, `test/`

Critères d'acceptation :
- [ ] Résiliation = `cancel_at_period_end` ; reprise = annulation de la demande ; transitions gardées par statut ; un rejeu ne change rien ; webhook (28) aligne l'état ; écriture dans le journal d'audit (43).

### T-04 · Service des moyens de paiement : ajout, liste, défaut, suppression, règle de la dernière carte

- **US** : US-02 · **Priorité** : MUST · **Points** : 5 · **Dépend de** : T-02 · **Commits** : —
- **Fichiers** : `apps/core-backend/services/payment-method.service.ts`, `test/`

Critères d'acceptation :
- [ ] `SetupIntent` créé côté serveur, secret client renvoyé seulement à l'utilisateur ; liste, défaut, détachement ; la dernière carte d'un abonnement actif non résilié est refusée (D5) ; aucune donnée de carte reçue ni loguée.

### T-05 · Factures et informations de facturation (lecture Stripe)

- **US** : US-04 · **Priorité** : SHOULD · **Points** : 3 · **Dépend de** : T-02 · **Commits** : —
- **Fichiers** : `apps/core-backend/services/billing.service.ts`, `test/`

Critères d'acceptation :
- [ ] Liste des factures Stripe avec lien PDF ; nom, adresse et numéro de TVA lus et modifiés sur le client Stripe.

### T-06 · Routes et `API.md`

- **US** : US-01, US-02 · **Priorité** : MUST · **Points** : 3 · **Dépend de** : T-03, T-04 · **Commits** : —
- **Fichiers** : `apps/core-backend/routes/`, `controller/`, `API.md`

Critères d'acceptation :
- [ ] Résilier, reprendre, `SetupIntent`, cartes (liste, défaut, suppression), factures, informations de facturation ; accès limité à l'utilisateur ; test de route par route.

### T-07 · Web : bloc abonnement, résiliation en deux étapes, reprise

- **US** : US-01 · **Priorité** : MUST · **Points** : 5 · **Dépend de** : T-06 · **Commits** : —
- **Fichiers** : `apps/web/src/features/subscription/`, `messages/`, `COMPONENTS.md`, `test/`

Critères d'acceptation :
- [ ] Maquettes `59`, `59.1`, `59.2` : bouton visible, confirmation avec date de fin et motif facultatif, état « Résilié », reprise ; le web affiche les dates reçues.

### T-08 · Web : moyens de paiement (liste, Stripe Elements, défaut, suppression)

- **US** : US-02 · **Priorité** : MUST · **Points** : 8 · **Dépend de** : T-06 · **Commits** : —
- **Fichiers** : `apps/web/src/features/subscription/`, `messages/`, `test/`

Critères d'acceptation :
- [ ] Maquettes `59`, `59.3`, `59.4` : liste, ajout par Stripe Elements avec 3-D Secure, défaut, suppression avec confirmation et refus de la dernière carte.

### T-09 · Web : factures et informations de facturation

- **US** : US-04 · **Priorité** : SHOULD · **Points** : 3 · **Dépend de** : T-05, T-06 · **Commits** : —
- **Fichiers** : `apps/web/src/features/subscription/`, `messages/`, `test/`

Critères d'acceptation :
- [ ] Maquette `59` : factures avec lien PDF, informations de facturation modifiables.

### T-10 · Paiement refusé : webhook, délai de grâce, bandeau

- **US** : US-03 · **Priorité** : MUST · **Points** : 3 · **Dépend de** : T-03 · **Commits** : —
- **Fichiers** : `apps/core-backend/services/`, `apps/web/src/features/subscription/`

Critères d'acceptation :
- [ ] Événement de paiement refusé : état, délai de grâce, retour à l'offre gratuite à son terme ; bandeau `59.5` avec action « Mettre à jour » ; un paiement réussi l'efface.

### T-11 · E-mails : résiliation, fin de période, carte qui expire, paiement refusé

- **US** : US-05 · **Priorité** : SHOULD · **Points** : 3 · **Dépend de** : T-03, T-04 · **Commits** : —
- **Fichiers** : `packages/contracts`, `apps/core-backend`, `apps/notification-service`

Critères d'acceptation :
- [ ] Types de notification : résiliation confirmée, fin de période proche, carte qui expire dans 30 jours, paiement refusé ; valeurs chiffrées, `dedupKey` par abonnement et événement ; contrat mis à jour des deux côtés.

### T-12 · E2E (mode test Stripe) : résilier puis reprendre, ajouter et supprimer une carte

- **US** : US-01, US-02, US-03 · **Priorité** : MUST · **Points** : 3 · **Dépend de** : T-07, T-08, T-10 · **Commits** : —
- **Fichiers** : `apps/web/e2e/subscription.e2e.ts`

Critères d'acceptation :
- [ ] Stripe en mode test : résilier puis voir « Résilié », reprendre ; ajouter une carte, la définir par défaut, supprimer l'autre ; refus de supprimer la dernière carte.
