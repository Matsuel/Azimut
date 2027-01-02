# V3-05 · Administration des utilisateurs : actions en lot — Tâches

> Décisions : `README.md`. Échelle de points, statuts et définition de terminé commune : [`roadmap/README.md`](../README.md). Points prévus.

## Synthèse

| Tâche | Titre | US | Couche | Priorité | Points | Dépend de | Commits |
| --- | --- | --- | --- | --- | --- | --- | --- |
| T-01 | Prisma et service : cadeaux, plan effectif, prolongation | US-01, US-02 | core-backend | SHOULD | 5 | — | — |
| T-02 | Offre en lot : validation, idempotence, résultat par utilisateur | US-01 | core-backend | SHOULD | 5 | T-01 | — |
| T-03 | Révocation, historique et écriture dans le journal d'audit (V3-07) | US-03 | core-backend | SHOULD | 5 | T-17, T-18 | — |
| T-04 | Routes administrateur et estimation de valeur côté serveur | US-01, US-03 | core-backend | SHOULD | 3 | T-03 | — |
| T-05 | Notification au bénéficiaire, e-mail en option | US-04 | contracts, core-backend, notification-service, web | SHOULD | 3 | T-02 | — |
| T-06 | Web : page Utilisateurs, tableau et sélection multiple | US-05 | web | SHOULD | 5 | T-12 | — |
| T-07 | Web : colonnes Offre et Crédits, formulaire d'offre et résultat | US-01 | web | SHOULD | 5 | T-04, T-06 | — |
| T-08 | Web : historique, révocation et bandeau côté utilisateur | US-03, US-04 | web | SHOULD | 3 | T-04, T-06 | — |
| T-09 | E2E : offrir, résultat, révoquer | US-01, US-03 | web | SHOULD | 3 | T-07, T-08 | — |
| T-10 | Suppression en lot et fermeture des routes natives de better-auth | US-05 | core-backend | SHOULD | 5 | T-12 | — |
| T-11 | Web : barre d'actions, dialogs de suppression et de réinitialisation | US-05 | web | SHOULD | 5 | T-06, T-10, T-15 | — |
| T-12 | Liste paginée des utilisateurs : route, recherche, filtres | US-05 | core-backend | SHOULD | 5 | — | — |
| T-13 | Web : pagination, recherche et « tout sélectionner » | US-05 | web | SHOULD | 3 | T-06 | — |
| T-14 | Données d'exemple de développement (seed Prisma) | US-05 | core-backend | SHOULD | 3 | T-01 | — |
| T-15 | Réinitialisation du mot de passe et renvoi de la vérification en lot | US-05 | core-backend | SHOULD | 3 | T-12 | — |
| T-16 | E2E : chercher, sélectionner, supprimer | US-05 | web | SHOULD | 3 | T-11, T-13 | — |
| T-17 | Cadeau à un abonné Stripe : mois en attente | US-02 | core-backend | SHOULD | 3 | T-01 | — |
| T-18 | Crédits offerts dans le registre (V2-10) | US-01, US-02 | core-backend | SHOULD | 3 | T-02 | — |

**Total** : 70 points — MUST 0, SHOULD 70.

| Lot | Tâches | Points |
| --- | --- | --- |
| 1. Voir et agir | T-06, T-10, T-11, T-12, T-13, T-15, T-16 | 29 |
| 2. Offrir | T-01, T-02, T-03, T-04, T-05, T-07, T-08, T-09, T-14, T-17, T-18 | 41 |

**Chemin critique** (29 points) : T-01 → T-02 → T-18 → T-03 → T-04 → T-07 → T-09. La tâche la plus risquée est T-10 : une suppression de compte est irréversible.

**Parallélisable** : le lot 1 ne dépend pas du lot 2 et peut se livrer seul ; T-10 et T-15 après T-12 ; T-05 et T-18 après T-02 ; T-07 et T-08 après T-04.

## Graphe des dépendances

```mermaid
flowchart LR
    T12[T-12] --> T06[T-06]
    T12[T-12] --> T10[T-10]
    T12[T-12] --> T15[T-15]
    T06[T-06] --> T13[T-13]
    T06[T-06] --> T11[T-11]
    T10[T-10] --> T11[T-11]
    T15[T-15] --> T11[T-11]
    T11[T-11] --> T16[T-16]
    T13[T-13] --> T16[T-16]
    T01[T-01] --> T14[T-14]
    T01[T-01] --> T02[T-02]
    T01[T-01] --> T17[T-17]
    T02[T-02] --> T18[T-18]
    T17[T-17] --> T03[T-03]
    T18[T-18] --> T03[T-03]
    T03[T-03] --> T04[T-04]
    T02[T-02] --> T05[T-05]
    T04[T-04] --> T07[T-07]
    T06[T-06] --> T07[T-07]
    T04[T-04] --> T08[T-08]
    T06[T-06] --> T08[T-08]
    T07[T-07] --> T09[T-09]
    T08[T-08] --> T09[T-09]
```

---

## Lot 1. Voir et agir

### T-12 · Liste paginée des utilisateurs : route, recherche, filtres

- **US** : US-05 · **Priorité** : SHOULD · **Points** : 5 · **Dépend de** : — · **Commits** : —
- **Fichiers** : `packages/contracts/src/`, `apps/core-backend/services/user.service.ts`, `repositories/`, `routes/`, `controller/`, `API.md`, `test/`

Critères d'acceptation :
- [ ] `GET /api/admin/users` derrière `freshAuthMiddleware` et `requireAdmin` : nom, e-mail, `emailVerified`, rôle, date d'inscription ; pagination du projet (`paginationQuerySchema`, `Paginated<T>`).
- [ ] Recherche par nom ou e-mail, filtres rôle et e-mail vérifié ; le filtre offre arrive avec le lot 2.
- [ ] Une action en lot accepte des identifiants ou « tous les résultats du filtre », 100 utilisateurs par opération au plus (D5), au-delà refusée.
- [ ] Tests : accès refusé sans rôle, recherche, filtres, dernière page.

### T-06 · Web : page Utilisateurs, tableau et sélection multiple

- **US** : US-05 · **Priorité** : SHOULD · **Points** : 5 · **Dépend de** : T-12 · **Commits** : —
- **Fichiers** : `apps/web/src/features/users/` (nouveau), `app/app/(admin)/users/page.tsx`, `messages/`, `COMPONENTS.md`, `test/`

Critères d'acceptation :
- [ ] Maquette `56` : tableau (`DataTable`), cases à cocher, sélection de la page, barre d'actions vide de cadeaux tant que le lot 2 n'est pas livré.
- [ ] États chargement, vide, erreur ; mobile.

### T-13 · Web : pagination, recherche et « tout sélectionner »

- **US** : US-05 · **Priorité** : SHOULD · **Points** : 3 · **Dépend de** : T-06 · **Commits** : —
- **Fichiers** : `apps/web/src/features/users/`, `messages/`, `test/`

Critères d'acceptation :
- [ ] Recherche, filtres, pagination (`TablePagination`) ; case « tout sélectionner » : la page, puis « les N résultats » avec message explicite avant une action destructive.

### T-10 · Suppression en lot et fermeture des routes natives de better-auth

- **US** : US-05 · **Priorité** : SHOULD · **Points** : 5 · **Dépend de** : T-12 · **Commits** : —
- **Fichiers** : `apps/core-backend/services/user.service.ts`, `services/account.service.ts`, `lib/auth.ts`, `routes/`, `controller/`, `API.md`, `test/`

Critères d'acceptation :
- [ ] Suppression par le service de suppression de compte de V2-02 (annulation Stripe, révocation bancaire, `user.data.reset`), jamais par `remove-user` de better-auth.
- [ ] Exclusions (soi-même, dernier administrateur, abonné Stripe actif, cadeau actif) listées dans le résultat ; journal d'audit ; une erreur n'arrête pas les autres (D9).
- [ ] Les routes `/api/auth/admin/*` qui suppriment un compte, changent un rôle ou prennent une identité sont fermées, ou passent par nos règles et le journal ; test d'un appel direct.
- [ ] Tests : chaque exclusion, échec au milieu du lot, deux administrateurs qui se suppriment l'un l'autre.

### T-15 · Réinitialisation du mot de passe et renvoi de la vérification en lot

- **US** : US-05 · **Priorité** : SHOULD · **Points** : 3 · **Dépend de** : T-12 · **Commits** : —
- **Fichiers** : `apps/core-backend/services/user.service.ts`, `lib/auth.ts`, `routes/`, `controller/`, `API.md`, `test/`

Critères d'acceptation :
- [ ] Réutilise les e-mails de V2-06 (T-14) ; bloquée tant que cette tâche n'est pas livrée.
- [ ] E-mail avec lien d'une heure, comptes sans mot de passe ignorés, sessions révoquées en option ; renvoi de la vérification aux e-mails non vérifiés seulement (D10).
- [ ] Le lien n'apparaît ni dans la réponse, ni dans les logs, ni dans le journal ; tests avec un faux envoi.

### T-11 · Web : barre d'actions, dialogs de suppression et de réinitialisation

- **US** : US-05 · **Priorité** : SHOULD · **Points** : 5 · **Dépend de** : T-06, T-10, T-15 · **Commits** : —
- **Fichiers** : `apps/web/src/features/users/`, `messages/`, `COMPONENTS.md`, `test/`

Critères d'acceptation :
- [ ] Maquettes `56`, `56.5`, `56.6` : colonne « E-mail vérifié », filtre, barre d'actions, confirmation par saisie, résultat par utilisateur.

### T-16 · E2E : chercher, sélectionner, supprimer

- **US** : US-05 · **Priorité** : SHOULD · **Points** : 3 · **Dépend de** : T-11, T-13 · **Commits** : —
- **Fichiers** : `apps/web/e2e/users.e2e.ts`

Critères d'acceptation :
- [ ] Un administrateur cherche, sélectionne deux comptes, supprime, lit le résultat ; l'administrateur lui-même est exclu ; un non-administrateur est écarté.

## Lot 2. Offrir

### T-01 · Prisma et service : cadeaux, plan effectif, prolongation

- **US** : US-01, US-02 · **Priorité** : SHOULD · **Points** : 5 · **Dépend de** : — · **Commits** : —
- **Fichiers** : `apps/core-backend/prisma/schema.prisma`, `services/grant.service.ts`, `repositories/`, `test/`

Critères d'acceptation :
- [ ] `AdminGrant` (utilisateur, administrateur, mois, crédits, motif, note, début, fin, statut, opération) ; migration. Supprimé avec le compte, conservé par la réinitialisation des données, présent dans l'export sans la note interne.
- [ ] Plan effectif Pro si cadeau actif ou abonnement Stripe actif, lu au seul endroit qui décide du plan (V2-02) ; cadeau sur cadeau : fin repoussée ; horloge en paramètre.
- [ ] Tests : début, fin, prolongation, retour à l'offre gratuite.

### T-17 · Cadeau à un abonné Stripe : mois en attente

- **US** : US-02 · **Priorité** : SHOULD · **Points** : 3 · **Dépend de** : T-01 · **Commits** : —
- **Fichiers** : `apps/core-backend/services/grant.service.ts`, `services/subscription.service.ts`, `test/`

Critères d'acceptation :
- [ ] Sur un abonnement Stripe actif, les mois attendent ; ils démarrent à la fin de l'abonnement, annoncée par le webhook de V2-02 (D3), une seule fois même si l'événement est rejoué.
- [ ] Tests : résiliation, impayé, reprise de l'abonnement avant sa fin.

### T-02 · Offre en lot : validation, idempotence, résultat par utilisateur

- **US** : US-01 · **Priorité** : SHOULD · **Points** : 5 · **Dépend de** : T-01 · **Commits** : —
- **Fichiers** : `apps/core-backend/services/grant.service.ts`, `test/`

Critères d'acceptation :
- [ ] Opération de 1 à 100 utilisateurs, 1 à 12 mois, 1 à 500 crédits, motif obligatoire ; clé d'idempotence ; un échec n'arrête pas les autres.
- [ ] Résultat par utilisateur (appliqué, prolongé, en attente, erreur) ; tests : rejeu, échec au milieu, limites.

### T-18 · Crédits offerts dans le registre (V2-10)

- **US** : US-01, US-02 · **Priorité** : SHOULD · **Points** : 3 · **Dépend de** : T-02 · **Commits** : —
- **Fichiers** : `apps/core-backend/services/credit.service.ts`, `services/grant.service.ts`, `test/`

Critères d'acceptation :
- [ ] Ligne du registre de type cadeau, expiration 12 mois, exclue du remboursement et de la dépense qui déclenche « Pro est plus avantageux » (V2-10) ; rejeu sans effet.

### T-03 · Révocation, historique et écriture dans le journal d'audit (V3-07)

- **US** : US-03 · **Priorité** : SHOULD · **Points** : 5 · **Dépend de** : T-17, T-18 · **Commits** : —
- **Fichiers** : `apps/core-backend/services/grant.service.ts`, `repositories/`, `test/`

Critères d'acceptation :
- [ ] Révocation : retire les mois restants et les crédits non dépensés ; historique par utilisateur ; journal d'audit de chaque opération et de chaque révocation.
- [ ] Tests : crédits en partie dépensés, mois en attente, révocation rejouée.

### T-04 · Routes administrateur et estimation de valeur côté serveur

- **US** : US-01, US-03 · **Priorité** : SHOULD · **Points** : 3 · **Dépend de** : T-03 · **Commits** : —
- **Fichiers** : `apps/core-backend/routes/`, `controller/`, `API.md`, `test/`

Critères d'acceptation :
- [ ] Création d'une opération, historique d'un utilisateur, révocation ; accès réservé au rôle administrateur ; la valeur offerte (mois × prix Pro + crédits × prix unitaire) est calculée ici.
- [ ] La liste des utilisateurs (T-12) renvoie l'offre et le solde de crédits, avec un filtre sur l'offre.

### T-05 · Notification au bénéficiaire, e-mail en option

- **US** : US-04 · **Priorité** : SHOULD · **Points** : 3 · **Dépend de** : T-02 · **Commits** : —
- **Fichiers** : `packages/contracts`, `apps/notification-service/prisma/`, `apps/core-backend`, `apps/web/src/features/notifications/`, `messages/`, `test/`

Critères d'acceptation :
- [ ] Événement `notification.requested` de type cadeau reçu (valeurs chiffrées, jamais de texte rendu), catégorie, icône et textes FR et EN ; contrat mis à jour des deux côtés.
- [ ] E-mail envoyé seulement si l'administrateur l'a laissé activé et si le projet envoie des e-mails ; sinon l'option est masquée.

### T-07 · Web : colonnes Offre et Crédits, formulaire d'offre et résultat

- **US** : US-01 · **Priorité** : SHOULD · **Points** : 5 · **Dépend de** : T-04, T-06 · **Commits** : —
- **Fichiers** : `apps/web/src/features/users/`, `messages/`, `test/`

Critères d'acceptation :
- [ ] Maquette `56` : colonnes Offre et Crédits reçues de l'API ; maquettes `56.1` et `56.2` : formulaire, valeur estimée affichée telle que reçue, résultat par utilisateur.

### T-08 · Web : historique, révocation et bandeau côté utilisateur

- **US** : US-03, US-04 · **Priorité** : SHOULD · **Points** : 3 · **Dépend de** : T-04, T-06 · **Commits** : —
- **Fichiers** : `apps/web/src/features/users/`, `features/subscription/`, `messages/`, `test/`

Critères d'acceptation :
- [ ] Maquette `56.3` : historique et révocation avec confirmation ; maquette `56.4` : bandeau « Pro offert jusqu'au … ».

### T-09 · E2E : offrir, résultat, révoquer

- **US** : US-01, US-03 · **Priorité** : SHOULD · **Points** : 3 · **Dépend de** : T-07, T-08 · **Commits** : —
- **Fichiers** : `apps/web/e2e/grants.e2e.ts`

Critères d'acceptation :
- [ ] Sélection de deux utilisateurs, offre, résultat, historique, révocation.

### T-14 · Données d'exemple de développement (seed Prisma)

- **US** : US-05 · **Priorité** : SHOULD · **Points** : 3 · **Dépend de** : T-01 · **Commits** : —
- **Fichiers** : `apps/core-backend/prisma/seed.ts`, `package.json`, `README.md`

Critères d'acceptation :
- [ ] Étend `bun run seed` (`prisma/seed.ts`, `demo.ts`) livré en V1-26 pour la démo, sans second seed ni changement du jeu de démo.
- [ ] `bun run seed` crée des utilisateurs d'exemple (e-mail vérifié ou non, offre gratuite, Pro, cadeau actif, filleuls à différentes étapes) pour tester les écrans 55 et 56 à la main ; refuse de tourner hors développement ; Prisma Client uniquement.
