# V3-04 · Parrainage — Tâches

> Décisions : `README.md`. Échelle de points, statuts et définition de terminé commune : [`roadmap/README.md`](../README.md). Points prévus.

## Synthèse

| Tâche | Titre | US | Couche | Priorité | Points | Dépend de | Commits |
| --- | --- | --- | --- | --- | --- | --- | --- |
| T-01 | Prisma et service : code personnel, rattachement du filleul, anti-abus | US-01, US-02 | core-backend | SHOULD | 5 | — | — |
| T-02 | Étapes du filleul et échéance de 10 jours | US-03 | core-backend | SHOULD | 5 | T-01 | — |
| T-03 | Récompense unique dans le registre de crédits (V2-10) | US-04 | core-backend | SHOULD | 3 | T-02 | — |
| T-04 | Routes : valider un code, avancement du filleul, liste du parrain | US-01, US-02, US-03 | core-backend | SHOULD | 3 | T-02 | — |
| T-05 | Web : page « Code de parrainage » après l'inscription et lien /r/<code> | US-02 | web | SHOULD | 3 | T-04 | — |
| T-06 | Web : checklist du filleul sur le Dashboard | US-03 | web | SHOULD | 3 | T-04 | — |
| T-07 | Web : Paramètres > Parrainage (lien, code, filleuls) | US-01 | web | SHOULD | 3 | T-04 | — |
| T-08 | Information du filleul et textes FR/EN (V3-01) | US-02 | web | SHOULD | 2 | T-05 | — |
| T-09 | E2E : code, checklist, récompense | US-02, US-03 | web | SHOULD | 3 | T-05, T-06, T-07 | — |
| T-10 | Notification au parrain : étape du filleul et récompense | US-01, US-04 | contracts, core-backend, notification-service, web | SHOULD | 3 | T-03 | — |

**Total** : 33 points — MUST 0, SHOULD 33.

| Lot | Tâches | Points |
| --- | --- | --- |
| 1. Parrainer | T-01, T-02, T-03, T-04, T-05, T-06, T-07, T-08, T-09, T-10 | 33 |

**Chemin critique** (19 points) : T-01 → T-02 → T-04 → T-05 → T-09.

**Parallélisable** : T-03 et T-04 en parallèle après T-02 ; T-05, T-06 et T-07 en parallèle après T-04.

## Graphe des dépendances

```mermaid
flowchart LR
    T03[T-03] --> T10[T-10]
    T01[T-01] --> T02[T-02]
    T02[T-02] --> T03[T-03]
    T02[T-02] --> T04[T-04]
    T04[T-04] --> T05[T-05]
    T04[T-04] --> T06[T-06]
    T04[T-04] --> T07[T-07]
    T05[T-05] --> T08[T-08]
    T05[T-05] --> T09[T-09]
    T06[T-06] --> T09[T-09]
    T07[T-07] --> T09[T-09]
```

---

## Lot 1. Parrainer

### T-01 · Prisma et service : code personnel, rattachement du filleul, anti-abus

- **US** : US-01, US-02 · **Priorité** : SHOULD · **Points** : 5 · **Dépend de** : — · **Commits** : —
- **Fichiers** : `apps/core-backend/prisma/schema.prisma`, `services/referral.service.ts`, `repositories/`, `test/`

Critères d'acceptation :
- [ ] `ReferralCode` (unique par utilisateur) et `Referral` (filleul unique, parrain, date d'inscription) ; migration.
- [ ] Rattachement par code ; auto-parrainage, second parrain et e-mail normalisé identique refusés ; plafond par parrain (valeur fixée ici, proposition : 10 par an).
- [ ] Rattachement supprimé avec le compte, conservé par la réinitialisation des données ; présent dans l'export (V2-02), sans l'e-mail de l'autre personne.
- [ ] Tests : chaque refus, plafond atteint, réinitialisation.

### T-02 · Étapes du filleul et échéance de 10 jours

- **US** : US-03 · **Priorité** : SHOULD · **Points** : 5 · **Dépend de** : T-01 · **Commits** : —
- **Fichiers** : `apps/core-backend/services/referral.service.ts`, consommateurs d'événements, `test/`

Critères d'acceptation :
- [ ] Trois étapes enregistrées une fois, avec date, depuis l'e-mail vérifié (déjà acquis pour un compte Google ou Apple), `backtest.completed` et la création d'un portefeuille (transition gardée par statut, rejeu sans effet).
- [ ] Une étape acquise le reste si le backtest ou le portefeuille est supprimé ensuite.
- [ ] Échéance : 10 jours après l'inscription ; une étape postérieure ne compte pas ; horloge en paramètre pour le test.

### T-03 · Récompense unique dans le registre de crédits (V2-10)

- **US** : US-04 · **Priorité** : SHOULD · **Points** : 3 · **Dépend de** : T-02 · **Commits** : —
- **Fichiers** : `apps/core-backend/services/referral.service.ts`, `services/credit.service.ts`, `test/`

Critères d'acceptation :
- [ ] À la troisième étape avant l'échéance : +1 crédit au filleul et au parrain, `dedupKey` par filleul ; un rejeu n'écrit rien.
- [ ] Un crédit offert a la même durée de validité qu'un crédit acheté et n'ouvre aucun remboursement ; tests : rejeu, plafond, échéance dépassée.

### T-04 · Routes : valider un code, avancement du filleul, liste du parrain

- **US** : US-01, US-02, US-03 · **Priorité** : SHOULD · **Points** : 3 · **Dépend de** : T-02 · **Commits** : —
- **Fichiers** : `apps/core-backend/routes/`, `controller/`, `API.md`, `test/`

Critères d'acceptation :
- [ ] Valider un code (inconnu = erreur douce) ; avancement du filleul (étapes, dates, jours restants, état) ; liste du parrain (e-mail, étapes, état).
- [ ] Entrées validées par zod, accès limité à l'utilisateur concerné ; limite de débit sur la validation d'un code ; routes derrière un flag (V1-27).

### T-05 · Web : page « Code de parrainage » après l'inscription et lien /r/<code>

- **US** : US-02 · **Priorité** : SHOULD · **Points** : 3 · **Dépend de** : T-04 · **Commits** : —
- **Fichiers** : `apps/web/src/features/referral/`, `app/`, `messages/`, `COMPONENTS.md`, `test/`

Critères d'acceptation :
- [ ] Maquette `55` : page après la création du compte, ignorable ; le lien `/r/<code>` mémorise le code et le pré-remplit ; code inconnu = message sans blocage.
- [ ] La page suit aussi une inscription par Google ou Apple (V2-06) ; le code est mémorisé sans cookie de suivi (V3-01, D4).

### T-06 · Web : checklist du filleul sur le Dashboard

- **US** : US-03 · **Priorité** : SHOULD · **Points** : 3 · **Dépend de** : T-04 · **Commits** : —
- **Fichiers** : `apps/web/src/features/referral/`, `features/dashboard/`, `messages/`, `test/`

Critères d'acceptation :
- [ ] Maquettes `55.2` et `55.3` : barre, trois étapes, jours restants, états « 3/3 » et « Délai dépassé », mobile ; le web affiche l'avancement reçu sans le calculer.
- [ ] La carte disparaît une fois le crédit versé et n'existe pas sans parrain.

### T-07 · Web : Paramètres > Parrainage (lien, code, filleuls)

- **US** : US-01 · **Priorité** : SHOULD · **Points** : 3 · **Dépend de** : T-04 · **Commits** : —
- **Fichiers** : `apps/web/src/features/referral/`, `messages/`, `COMPONENTS.md`, `test/`

Critères d'acceptation :
- [ ] Maquette `55.1` : lien, code, trois chiffres, liste des filleuls avec e-mail, étapes, « n / 3 » et jours restants ou « Expiré ».

### T-08 · Information du filleul et textes FR/EN (V3-01)

- **US** : US-02 · **Priorité** : SHOULD · **Points** : 2 · **Dépend de** : T-05 · **Commits** : —
- **Fichiers** : `apps/web/messages/`, pages légales (V3-01)

Critères d'acceptation :
- [ ] Texte d'information visible à la saisie du code : le parrain voit l'e-mail et l'avancement ; mention dans la politique de confidentialité (V3-01), FR et EN, en nouvelle version du document (ré-acceptation).

### T-09 · E2E : code, checklist, récompense

- **US** : US-02, US-03 · **Priorité** : SHOULD · **Points** : 3 · **Dépend de** : T-05, T-06, T-07 · **Commits** : —
- **Fichiers** : `apps/web/e2e/referral.e2e.ts`

Critères d'acceptation :
- [ ] Inscription, page du code, première étape visible dans la checklist, récompense affichée.

### T-10 · Notification au parrain : étape du filleul et récompense

- **US** : US-01, US-04 · **Priorité** : SHOULD · **Points** : 3 · **Dépend de** : T-03 · **Commits** : —
- **Fichiers** : `packages/contracts`, `apps/core-backend`, `apps/notification-service/prisma/`, `apps/web/src/features/notifications/`, `messages/`, `test/`

Critères d'acceptation :
- [ ] Événement `notification.requested` de type parrainage (étape atteinte, récompense reçue, délai dépassé) avec valeurs chiffrées, jamais de texte rendu ; `dedupKey` par filleul et étape ; contrat mis à jour des deux côtés.
- [ ] Catégorie, icône, textes FR et EN et lien vers Paramètres > Parrainage.
