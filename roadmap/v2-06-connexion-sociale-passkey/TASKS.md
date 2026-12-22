# V2-06 · Connexion Google, Apple et clé d'accès — Tâches

> Décisions : `README.md`. Échelle de points, statuts et définition de terminé commune : [`roadmap/README.md`](../README.md). Points prévus.

## Synthèse

| Tâche | Titre | US | Couche | Priorité | Points | Dépend de | Commits |
| --- | --- | --- | --- | --- | --- | --- | --- |
| T-01 | Variables d'environnement et configuration better-auth | US-01, US-02 | core-backend | MUST | 3 | — | — |
| T-02 | Migration Prisma : table `Passkey` | US-02 | core-backend | MUST | 3 | T-01 | — |
| T-03 | Plugins `passkey`, fournisseurs Google et Apple, liaison par e-mail | US-01, US-02, US-03 | core-backend | MUST | 5 | T-01, T-02 | — |
| T-04 | Règle « dernier moyen de connexion » et tests | US-03 | core-backend | MUST | 3 | T-03 | — |
| T-05 | Boutons Connexion et Inscription | US-01, US-02 | web | MUST | 5 | T-03 | — |
| T-06 | Onglet Paramètres > Sécurité et carte « Clés d'accès » | US-03 | web | MUST | 5 | T-03, T-04 | — |
| T-07 | Dialog « Ajouter une clé d'accès » | US-03 | web | MUST | 3 | T-06 | — |
| T-08 | Textes FR/EN et erreurs | US-01, US-02, US-03 | web | MUST | 2 | T-05, T-06, T-12 | — |
| T-09 | E2E : clé d'accès avec authentificateur virtuel | US-04 | web | SHOULD | 3 | T-05, T-07 | — |
| T-10 | Guide des consoles Google et Apple, `.env.example` | US-04 | doc | SHOULD | 2 | T-01 | — |
| T-11 | Preuve de rendu : 3 maquettes à 3 largeurs | US-03 | web | MUST | 3 | T-07, T-08 | — |
| T-12 | Carte « Comptes liés » : lier, délier | US-03 | web | MUST | 3 | T-06 | — |
| T-13 | Carte « Mot de passe » : changer le mot de passe | US-05 | web | SHOULD | 3 | T-06 | — |
| T-14 | E-mails de vérification, de réinitialisation et de changement d'adresse | US-06 | core-backend | SHOULD | 3 | T-01 | — |
| T-15 | Web : mot de passe oublié, adresse à vérifier, changer d'adresse | US-06 | web | SHOULD | 5 | T-06, T-14 | — |

**Total** : 51 points — MUST 35, SHOULD 16.

| Lot | Tâches | Points |
| --- | --- | --- |
| 1. Connexion | T-01 → T-03, T-05 | 16 |
| 2. Gestion | T-04, T-06, T-07, T-08, T-12, T-13 | 19 |
| 3. Qualité | T-09 → T-11 | 8 |
| 4. Retrouver son compte | T-14, T-15 | 8 |

**Chemin critique** (27 points) : T-01 → T-02 → T-03 → T-04 → T-06 → T-12 → T-08 → T-11. La tâche la plus risquée est T-03 (comportement de la liaison de comptes de better-auth selon l'e-mail vérifié, et secret client Apple) : à commencer par un essai contre Google en local.

**Parallélisable** : T-10 dès T-01 ; T-04 et T-05 après T-03 ; T-07, T-12 et T-13 après T-06.

## Graphe des dépendances

```mermaid
flowchart LR
    T01[T-01 Config] --> T02[T-02 Migration]
    T01 --> T03[T-03 Plugins]
    T02 --> T03
    T01 --> T10[T-10 Guide]
    T03 --> T04[T-04 Règle]
    T03 --> T05[T-05 Boutons]
    T03 --> T06[T-06 Sécurité]
    T04 --> T06
    T06 --> T07[T-07 Dialog]
    T05 --> T08[T-08 Textes]
    T06 --> T08
    T05 --> T09[T-09 E2E]
    T07 --> T09
    T06 --> T12[T-12 Comptes liés]
    T12 --> T08
    T06 --> T13[T-13 Mot de passe]
    T01 --> T14[T-14 E-mails]
    T14 --> T15[T-15 Accès]
    T06 --> T15
    T07 --> T11[T-11 Rendu]
    T08 --> T11
```

---

## Lot 1 — Connexion

### T-01 · Variables d'environnement et configuration better-auth

- **US** : US-01, US-02 · **Priorité** : MUST · **Points** : 3 · **Dépend de** : — · **Commits** : —
- **Fichiers** : `apps/core-backend/env.ts`, `.env.example`, `lib/auth.ts`, `test/setup.ts`, `deploy/envs/dev/core-backend.yaml`, `deploy/scripts/create-secrets.sh`

Critères d'acceptation :
- [ ] `GOOGLE_CLIENT_ID/SECRET`, `APPLE_CLIENT_ID`, `APPLE_TEAM_ID`, `APPLE_KEY_ID`, `APPLE_PRIVATE_KEY`, `PASSKEY_RP_ID`, `PASSKEY_ORIGIN` lues dans `env.ts` seulement, validées par `zod`.
- [ ] Un fournisseur non configuré est désactivé (le bouton n'apparaît pas) sans faire planter le démarrage ; le web l'apprend de l'API, pas d'une variable à lui.
- [ ] `trustedOrigins` contient `https://appleid.apple.com` quand Apple est configuré.
- [ ] Déploiement : valeurs publiques dans `deploy/envs/dev`, secrets dans `azimut-secrets` ; le script sait ajouter une clé absente à un Secret existant sans changer les autres (aujourd'hui il s'arrête si le Secret existe).

### T-02 · Migration Prisma : table `Passkey`

- **US** : US-02 · **Priorité** : MUST · **Points** : 3 · **Dépend de** : T-01 · **Commits** : —
- **Fichiers** : `apps/core-backend/prisma/schema.prisma`, `prisma/migrations/`

Critères d'acceptation :
- [ ] Modèle généré selon le schéma du plugin better-auth, relation à `User` en `onDelete: Cascade` (suppression du compte). La réinitialisation des données (`AccountRepository.deleteUserData`) garde les clés, comme `Account` et `Session`.
- [ ] Date de dernière utilisation nullable, ajoutée au modèle si le plugin ne la fournit pas.
- [ ] Migration appliquée sur `trading` et `trading_test`.

### T-03 · Plugins `passkey`, Google et Apple, liaison par e-mail

- **US** : US-01, US-02, US-03 · **Priorité** : MUST · **Points** : 5 · **Dépend de** : T-01, T-02 · **Commits** : —
- **Fichiers** : `apps/core-backend/lib/auth.ts`, `package.json` (`@better-auth/passkey`), `test/`

Critères d'acceptation :
- [ ] Plugin `passkey` avec `rpID`, `rpName` et origine de l'env ; `socialProviders.google` et `.apple`.
- [ ] `accountLinking` limité à Google et Apple, e-mail vérifié (D3) ; secret Apple généré au démarrage (D4), pour 6 mois au plus.
- [ ] Test : un compte à mot de passe dont l'e-mail n'est pas vérifié n'est pas lié automatiquement (sinon, qui a réservé l'e-mail d'un autre garderait l'accès au compte).
- [ ] Un compte créé par un fournisseur a `termsAcceptedAt` vide jusqu'à l'acceptation des CGU (V2-02) ; l'e-mail Apple, envoyé à la première autorisation seulement, est enregistré à ce moment.
- [ ] La dernière utilisation d'une clé est écrite après une connexion réussie.
- [ ] Les routes `/api/auth/*` existantes ne changent pas ; limites de débit existantes appliquées.

### T-05 · Boutons Connexion et Inscription

- **US** : US-01, US-02 · **Priorité** : MUST · **Points** : 5 · **Dépend de** : T-03 · **Commits** : —
- **Fichiers** : `apps/web/src/features/auth/`, `apps/web/src/lib/auth.ts`, `COMPONENTS.md`

Critères d'acceptation :
- [ ] Connexion : trois boutons shadcn conformes à `01 · Connexion · à modifier (F32)` ; Inscription : Google et Apple seulement.
- [ ] Case CGU demandée à un compte créé par Google ou Apple avant d'entrer dans l'application.
- [ ] Rejet ou annulation attrapés, message traduit (TD-45 évité par construction).
- [ ] Tests de hook : succès, annulation, clé inconnue.

## Lot 2 — Gestion

### T-04 · Règle « dernier moyen de connexion »

- **US** : US-03 · **Priorité** : MUST · **Points** : 3 · **Dépend de** : T-03 · **Commits** : —
- **Fichiers** : `apps/core-backend/services/auth-methods.service.ts`, `lib/auth.ts` (hook `before`), `packages/contracts/src/error.ts`, `test/auth-methods.service.test.ts`, `API.md`

Critères d'acceptation :
- [ ] Compte des moyens (mot de passe, clés, comptes liés) ; retirer le dernier lève une erreur dédiée `LAST_AUTH_METHOD`.
- [ ] Le hook `before` de better-auth appelle ce service sur `/unlink-account` et `/passkey/delete-passkey` : better-auth refuse déjà de délier le dernier compte, mais sans compter les clés d'accès.
- [ ] Tests : dernier moyen, plusieurs moyens, mot de passe absent, appel direct de la route better-auth.

### T-06 · Onglet Paramètres > Sécurité et carte « Clés d'accès »

- **US** : US-03 · **Priorité** : MUST · **Points** : 5 · **Dépend de** : T-03, T-04 · **Commits** : —
- **Fichiers** : `apps/web/src/features/settings/`, `apps/web/COMPONENTS.md`

Critères d'acceptation :
- [ ] Onglet et carte « Clés d'accès » conformes à la maquette `06 · Sécurité` ; alerte « gardez un moyen » ; états chargement, vide et erreur.
- [ ] Renommer, supprimer (avec confirmation) ; erreur `LAST_AUTH_METHOD` expliquée ; tests de hook.

### T-07 · Dialog « Ajouter une clé d'accès »

- **US** : US-03 · **Priorité** : MUST · **Points** : 3 · **Dépend de** : T-06 · **Commits** : —
- **Fichiers** : `apps/web/src/features/settings/`

Critères d'acceptation :
- [ ] Nom de la clé, invite de l'appareil, liste mise à jour ; annulation de l'invite sans erreur.

### T-12 · Carte « Comptes liés » : lier, délier

- **US** : US-03 · **Priorité** : MUST · **Points** : 3 · **Dépend de** : T-06 · **Commits** : —
- **Fichiers** : `apps/web/src/features/settings/`, `COMPONENTS.md`, `test/`

Critères d'acceptation :
- [ ] Carte « Comptes liés » conforme à la maquette `06 · Sécurité` ; lier et délier Google et Apple, un fournisseur non configuré est masqué.
- [ ] Refus `LAST_AUTH_METHOD` et annulation chez le fournisseur expliqués ; tests de hook.

### T-13 · Carte « Mot de passe » : changer le mot de passe

- **US** : US-05 · **Priorité** : SHOULD · **Points** : 3 · **Dépend de** : T-06 · **Commits** : —
- **Fichiers** : `apps/web/src/features/settings/`, `messages/`, `COMPONENTS.md`, `test/`, `TECH-DEBT.md` (TD-67)

Critères d'acceptation :
- [ ] Carte dessinée dans la copie `06 · Sécurité` et validée avant le code.
- [ ] Mot de passe actuel, nouveau, confirmation (mêmes règles que l'inscription) ; route native `POST /api/auth/change-password` avec `revokeOtherSessions` ; carte masquée sans mot de passe.
- [ ] Test : succès, mot de passe actuel faux.

### T-08 · Textes FR/EN et erreurs

- **US** : US-01, US-02, US-03 · **Priorité** : MUST · **Points** : 2 · **Dépend de** : T-05, T-06, T-12 · **Commits** : —
- **Fichiers** : `apps/web/messages/fr.json`, `en.json`, `auth.errors`

Critères d'acceptation :
- [ ] Clés FR et EN identiques ; codes d'erreur better-auth connus traduits (TD-62).

## Lot 3 — Qualité

### T-09 · E2E : clé d'accès

- **US** : US-04 · **Priorité** : SHOULD · **Points** : 3 · **Dépend de** : T-05, T-07 · **Commits** : —
- **Fichiers** : `apps/web/e2e/auth-passkey.e2e.ts`

Critères d'acceptation :
- [ ] Authentificateur virtuel du navigateur : création d'une clé puis connexion avec elle.
- [ ] Le retour Google est testé contre un faux fournisseur ; Apple est testé hors E2E (D7).

### T-10 · Guide des consoles et `.env.example`

- **US** : US-04 · **Priorité** : SHOULD · **Points** : 2 · **Dépend de** : T-01 · **Commits** : —
- **Fichiers** : `roadmap/v2-06-connexion-sociale-passkey/README.md`, `apps/core-backend/.env.example`

Critères d'acceptation :
- [ ] Étapes Google Cloud et Apple Developer (identifiant de service, clé, URL de retour) écrites dans le bilan de la feature.

### T-11 · Preuve de rendu

- **US** : US-03 · **Priorité** : MUST · **Points** : 3 · **Dépend de** : T-07, T-08 · **Commits** : —
- **Fichiers** : aucun (mesure)

Critères d'acceptation :
- [ ] `/verifier-rendu` sur Connexion, Sécurité et le dialog à 393, 768 et 1440 px.

## Lot 4 — Retrouver son compte

### T-14 · E-mails de vérification, de réinitialisation et de changement d'adresse

- **US** : US-06 · **Priorité** : SHOULD · **Points** : 3 · **Dépend de** : T-01 · **Commits** : —
- **Fichiers** : `apps/core-backend/lib/auth.ts`, `API.md`, `test/`

Critères d'acceptation :
- [ ] `sendVerificationEmail`, `sendResetPassword` et `changeEmail` de better-auth branchés sur le socle d'envoi de V2-02 (T-24), en français ou en anglais ; ni lien ni adresse dans les logs.
- [ ] `requireEmailVerification` reste désactivé : les comptes existants, jamais vérifiés, gardent leur accès.
- [ ] La réinitialisation ferme les autres sessions ; limites de débit existantes de `/api/auth` ; tests avec un faux envoi.

### T-15 · Web : mot de passe oublié, adresse à vérifier, changer d'adresse

- **US** : US-06 · **Priorité** : SHOULD · **Points** : 5 · **Dépend de** : T-06, T-14 · **Commits** : —
- **Fichiers** : `apps/web/src/features/auth/`, `apps/web/src/features/settings/`, `lib/routes.ts`, `messages/`, `COMPONENTS.md`, `test/`, `apps/web/e2e/auth.e2e.ts`, `TECH-DEBT.md` (TD-67)

Critères d'acceptation :
- [ ] Écrans dessinés et validés avant le code : demande de lien, nouveau mot de passe, rappel « adresse à vérifier », changement d'adresse dans Profil.
- [ ] Lien expiré ou déjà utilisé : message et nouvelle demande ; tests de hook et E2E de la réinitialisation avec l'envoi journalisé.
