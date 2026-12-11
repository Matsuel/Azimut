# V3-05 · Administration des utilisateurs : actions en lot — Tâches

> Décisions : `README.md`. Échelle de points, statuts et définition de terminé commune : [`roadmap/README.md`](../README.md). Points prévus.

## Synthèse

| Tâche | Titre | US | Couche | Priorité | Points | Dépend de | Commits |
| --- | --- | --- | --- | --- | --- | --- | --- |
| T-01 | Prisma et service : cadeaux, plan effectif, cumul | US-01, US-02 | core-backend | SHOULD | 8 | — | — |
| T-02 | Offre en lot : validation, idempotence, crédits (V2-10), résultat par utilisateur | US-01, US-02 | core-backend | SHOULD | 8 | T-01 | — |
| T-03 | Révocation, historique et écriture dans le journal d'audit (V3-07) | US-03 | core-backend | SHOULD | 5 | T-01, T-02 | — |
| T-04 | Routes administrateur et estimation de valeur côté serveur | US-01, US-03 | core-backend | SHOULD | 3 | T-02, T-03 | — |
| T-05 | Notification d'e-mail au bénéficiaire | US-04 | core-backend, notification-service | SHOULD | 3 | T-02 | — |
| T-06 | Web : sélection multiple, colonnes Offre et Crédits | US-01 | web | SHOULD | 3 | T-04 | — |
| T-07 | Web : formulaire d'offre et résultat | US-01 | web | SHOULD | 5 | T-04 | — |
| T-08 | Web : historique, révocation et bandeau côté utilisateur | US-03, US-04 | web | SHOULD | 3 | T-04 | — |
| T-09 | E2E : offrir, résultat, révoquer | US-01, US-03 | web | SHOULD | 3 | T-06, T-07, T-08 | — |
| T-10 | Actions en lot : statut de vérification, supprimer, réinitialiser, renvoyer la vérification | US-05 | core-backend | SHOULD | 8 | T-04 | — |
| T-11 | Web : barre d'actions, filtre, dialogs de suppression et de réinitialisation | US-05 | web | SHOULD | 5 | T-06, T-10 | — |
| T-12 | Liste paginée : recherche, filtres, sélection de tous les résultats | US-05 | core-backend | SHOULD | 3 | T-04 | — |
| T-13 | Web : pagination, recherche et « tout sélectionner » | US-05 | web | SHOULD | 3 | T-06, T-12 | — |
| T-14 | Données d'exemple de développement (seed Prisma) | US-05 | core-backend | SHOULD | 3 | T-01 | — |

**Total** : 63 points — MUST 0, SHOULD 63.

| Lot | Tâches | Points |
| --- | --- | --- |
| 1. Agir en lot | T-01, T-02, T-03, T-04, T-05, T-06, T-07, T-08, T-09, T-10, T-11, T-12, T-13, T-14 | 63 |

**Chemin critique** (32 points) : T-01 → T-02 → T-03 → T-04 → T-10 → T-11.

**Parallélisable** : T-05 en parallèle de T-03 ; T-06, T-07 et T-08 en parallèle après T-04.

## Graphe des dépendances

```mermaid
flowchart LR
    T04[T-04] --> T12[T-12]
    T06[T-06] --> T13[T-13]
    T12[T-12] --> T13[T-13]
    T01[T-01] --> T14[T-14]
    T01[T-01] --> T02[T-02]
    T01[T-01] --> T03[T-03]
    T02[T-02] --> T03[T-03]
    T02[T-02] --> T04[T-04]
    T03[T-03] --> T04[T-04]
    T02[T-02] --> T05[T-05]
    T04[T-04] --> T06[T-06]
    T04[T-04] --> T07[T-07]
    T04[T-04] --> T08[T-08]
    T04[T-04] --> T10[T-10]
    T06[T-06] --> T11[T-11]
    T10[T-10] --> T11[T-11]
    T06[T-06] --> T09[T-09]
    T07[T-07] --> T09[T-09]
    T08[T-08] --> T09[T-09]
```

---

## Lot 1. Offrir

### T-01 · Prisma et service : cadeaux, plan effectif, cumul

- **US** : US-01, US-02 · **Priorité** : SHOULD · **Points** : 8 · **Dépend de** : — · **Commits** : —
- **Fichiers** : `apps/core-backend/prisma/schema.prisma`, `services/grant.service.ts`, `repositories/`, `test/`

Critères d'acceptation :
- [ ] `AdminGrant` (utilisateur, administrateur, mois, crédits, motif, note, début, fin, statut, opération) ; migration.
- [ ] Plan effectif Pro si cadeau actif ou abonnement Stripe actif ; cadeau sur cadeau : fin repoussée ; sur Stripe actif : mois en attente démarrés à la fin de l'abonnement ; horloge en paramètre.

### T-02 · Offre en lot : validation, idempotence, crédits (V2-10), résultat par utilisateur

- **US** : US-01, US-02 · **Priorité** : SHOULD · **Points** : 8 · **Dépend de** : T-01 · **Commits** : —
- **Fichiers** : `apps/core-backend/services/grant.service.ts`, `services/credit.service.ts`, `test/`

Critères d'acceptation :
- [ ] Opération de 1 à 100 utilisateurs, 1 à 12 mois, 1 à 500 crédits, motif obligatoire ; clé d'idempotence ; un échec n'arrête pas les autres.
- [ ] Crédits : ligne du registre (V2-10) de type cadeau, expiration 12 mois ; résultat par utilisateur (appliqué, prolongé, en attente, erreur).

### T-03 · Révocation, historique et écriture dans le journal d'audit (V3-07)

- **US** : US-03 · **Priorité** : SHOULD · **Points** : 5 · **Dépend de** : T-01, T-02 · **Commits** : —
- **Fichiers** : `apps/core-backend/services/grant.service.ts`, `repositories/`, `test/`

Critères d'acceptation :
- [ ] Révocation : retire les mois restants et les crédits non dépensés ; historique par utilisateur ; journal d'audit de chaque opération et de chaque révocation.

### T-04 · Routes administrateur et estimation de valeur côté serveur

- **US** : US-01, US-03 · **Priorité** : SHOULD · **Points** : 3 · **Dépend de** : T-02, T-03 · **Commits** : —
- **Fichiers** : `apps/core-backend/routes/`, `controllers/`, `API.md`, `test/`

Critères d'acceptation :
- [ ] Création d'une opération, historique d'un utilisateur, révocation ; accès réservé au rôle administrateur ; la valeur offerte (mois × prix Pro + crédits × prix unitaire) est calculée ici.

### T-05 · Notification d'e-mail au bénéficiaire

- **US** : US-04 · **Priorité** : SHOULD · **Points** : 3 · **Dépend de** : T-02 · **Commits** : —
- **Fichiers** : `packages/contracts`, `apps/notification-service`, `apps/core-backend`

Critères d'acceptation :
- [ ] Événement `notification.requested` de type cadeau reçu (valeurs chiffrées, jamais de texte rendu) ; e-mail envoyé seulement si l'administrateur l'a laissé activé ; contrat mis à jour des deux côtés.

### T-06 · Web : sélection multiple, colonnes Offre et Crédits

- **US** : US-01 · **Priorité** : SHOULD · **Points** : 3 · **Dépend de** : T-04 · **Commits** : —
- **Fichiers** : `apps/web/src/features/users/`, `messages/`, `COMPONENTS.md`, `test/`

Critères d'acceptation :
- [ ] Maquette `56` : cases à cocher, sélection de la page, barre d'actions, colonnes Offre et Crédits reçues de l'API.

### T-07 · Web : formulaire d'offre et résultat

- **US** : US-01 · **Priorité** : SHOULD · **Points** : 5 · **Dépend de** : T-04 · **Commits** : —
- **Fichiers** : `apps/web/src/features/users/`, `messages/`, `test/`

Critères d'acceptation :
- [ ] Maquettes `56.1` et `56.2` : formulaire, valeur estimée affichée telle que reçue, résultat par utilisateur.

### T-08 · Web : historique, révocation et bandeau côté utilisateur

- **US** : US-03, US-04 · **Priorité** : SHOULD · **Points** : 3 · **Dépend de** : T-04 · **Commits** : —
- **Fichiers** : `apps/web/src/features/users/`, `features/subscription/`, `messages/`, `test/`

Critères d'acceptation :
- [ ] Maquette `56.3` : historique et révocation avec confirmation ; maquette `56.4` : bandeau « Pro offert jusqu'au … ».

### T-09 · E2E : offrir, résultat, révoquer

- **US** : US-01, US-03 · **Priorité** : SHOULD · **Points** : 3 · **Dépend de** : T-06, T-07, T-08 · **Commits** : —
- **Fichiers** : `apps/web/e2e/grants.e2e.ts`

Critères d'acceptation :
- [ ] Sélection de deux utilisateurs, offre, résultat, historique, révocation.

### T-10 · Actions en lot : statut de vérification, supprimer, réinitialiser, renvoyer la vérification

- **US** : US-05 · **Priorité** : SHOULD · **Points** : 8 · **Dépend de** : T-04 · **Commits** : —
- **Fichiers** : `apps/core-backend/services/user.service.ts`, `routes/`, `controllers/`, `API.md`, `test/`

Critères d'acceptation :
- [ ] La liste des utilisateurs renvoie `emailVerified` ; filtre sur les e-mails non vérifiés.
- [ ] Suppression en lot : exclusions (soi-même, dernier administrateur, abonné Stripe actif, cadeau actif) listées dans le résultat ; journal d'audit ; une erreur n'arrête pas les autres (D9).
- [ ] Réinitialisation en lot : e-mail avec lien d'une heure (better-auth), comptes sans mot de passe ignorés, sessions révoquées en option ; renvoi de la vérification (D10).

### T-11 · Web : barre d'actions, filtre, dialogs de suppression et de réinitialisation

- **US** : US-05 · **Priorité** : SHOULD · **Points** : 5 · **Dépend de** : T-06, T-10 · **Commits** : —
- **Fichiers** : `apps/web/src/features/users/`, `messages/`, `COMPONENTS.md`, `test/`

Critères d'acceptation :
- [ ] Maquettes `56`, `56.5`, `56.6` : colonne « E-mail vérifié », filtre, barre d'actions, confirmation par saisie, résultat par utilisateur.

### T-12 · Liste paginée : recherche, filtres, sélection de tous les résultats

- **US** : US-05 · **Priorité** : SHOULD · **Points** : 3 · **Dépend de** : T-04 · **Commits** : —
- **Fichiers** : `apps/core-backend/services/user.service.ts`, `repositories/`, `API.md`, `test/`

Critères d'acceptation :
- [ ] Liste paginée (curseur), recherche par nom ou e-mail, filtres rôle, offre, e-mail vérifié ; une action en lot accepte des identifiants ou « tous les résultats du filtre » (500 par opération au plus, au-delà refusée).

### T-13 · Web : pagination, recherche et « tout sélectionner »

- **US** : US-05 · **Priorité** : SHOULD · **Points** : 3 · **Dépend de** : T-06, T-12 · **Commits** : —
- **Fichiers** : `apps/web/src/features/users/`, `messages/`, `test/`

Critères d'acceptation :
- [ ] Recherche, filtres, pagination ; case « tout sélectionner » : la page, puis « les N résultats » avec message explicite avant une action destructive.

### T-14 · Données d'exemple de développement (seed Prisma)

- **US** : US-05 · **Priorité** : SHOULD · **Points** : 3 · **Dépend de** : T-01 · **Commits** : —
- **Fichiers** : `apps/core-backend/prisma/seed.ts`, `package.json`, `README.md`

Critères d'acceptation :
- [ ] `bun run seed` crée des utilisateurs d'exemple (e-mail vérifié ou non, offre gratuite, Pro, cadeau actif, filleuls à différentes étapes) pour tester les écrans 55 et 56 à la main ; refuse de tourner hors développement ; Prisma Client uniquement.
