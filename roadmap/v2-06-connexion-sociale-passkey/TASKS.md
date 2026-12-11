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
| T-06 | Onglet Paramètres > Sécurité | US-03 | web | MUST | 8 | T-03, T-04 | — |
| T-07 | Dialog « Ajouter une clé d'accès » | US-03 | web | MUST | 3 | T-06 | — |
| T-08 | Textes FR/EN et erreurs | US-01, US-02, US-03 | web | MUST | 2 | T-05, T-06 | — |
| T-09 | E2E : clé d'accès avec authentificateur virtuel | US-04 | web | SHOULD | 3 | T-05, T-07 | — |
| T-10 | Guide des consoles Google et Apple, `.env.example` | US-04 | doc | SHOULD | 2 | T-01 | — |
| T-11 | Preuve de rendu : 3 maquettes à 3 largeurs | US-03 | web | MUST | 4 | T-07, T-08 | — |

**Total** : 41 points — MUST 36, SHOULD 5.

| Lot | Tâches | Points |
| --- | --- | --- |
| 1. Connexion | T-01 → T-03, T-05 | 16 |
| 2. Gestion | T-04, T-06, T-07, T-08 | 16 |
| 3. Qualité | T-09 → T-11 | 9 |

**Chemin critique** (27 points) : T-01 → T-02 → T-03 → T-06 → T-07 → T-11. La tâche la plus risquée est T-03 (comportement de la liaison de comptes de better-auth selon l'e-mail vérifié, et secret client Apple) : à commencer par un essai contre Google en local.

**Parallélisable** : T-10 dès T-01 ; T-04 et T-05 après T-03.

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
    T07 --> T11[T-11 Rendu]
    T08 --> T11
```

---

## Lot 1 — Connexion

### T-01 · Variables d'environnement et configuration better-auth

- **US** : US-01, US-02 · **Priorité** : MUST · **Points** : 3 · **Dépend de** : — · **Commits** : —
- **Fichiers** : `apps/core-backend/env.ts`, `.env.example`, `src/auth.ts` (ou équivalent)

Critères d'acceptation :
- [ ] `GOOGLE_CLIENT_ID/SECRET`, `APPLE_CLIENT_ID`, `APPLE_TEAM_ID`, `APPLE_KEY_ID`, `APPLE_PRIVATE_KEY`, `PASSKEY_RP_ID`, `PASSKEY_ORIGIN` lues dans `env.ts` seulement, validées par `zod`.
- [ ] Un fournisseur non configuré est désactivé (le bouton n'apparaît pas) sans faire planter le démarrage.

### T-02 · Migration Prisma : table `Passkey`

- **US** : US-02 · **Priorité** : MUST · **Points** : 3 · **Dépend de** : T-01 · **Commits** : —
- **Fichiers** : `apps/core-backend/prisma/schema.prisma`, `prisma/migrations/`

Critères d'acceptation :
- [ ] Modèle généré selon le schéma du plugin better-auth, relation à `User`, suppression en cascade (réinitialisation et suppression de compte).
- [ ] Migration appliquée sur `trading` et `trading_test`.

### T-03 · Plugins `passkey`, Google et Apple, liaison par e-mail

- **US** : US-01, US-02, US-03 · **Priorité** : MUST · **Points** : 5 · **Dépend de** : T-01, T-02 · **Commits** : —
- **Fichiers** : `apps/core-backend/src/auth.ts`, `test/`

Critères d'acceptation :
- [ ] Plugin `passkey` avec `rpID`, `rpName` et origine de l'env ; `socialProviders.google` et `.apple`.
- [ ] `accountLinking` limité à Google et Apple, e-mail vérifié (D3) ; secret Apple généré au démarrage (D4).
- [ ] Les routes `/api/auth/*` existantes ne changent pas ; limites de débit existantes appliquées.

### T-05 · Boutons Connexion et Inscription

- **US** : US-01, US-02 · **Priorité** : MUST · **Points** : 5 · **Dépend de** : T-03 · **Commits** : —
- **Fichiers** : `apps/web/src/features/auth/`, `apps/web/src/lib/auth-client.ts`, `COMPONENTS.md`

Critères d'acceptation :
- [ ] Trois boutons shadcn conformes à `01 · Connexion · à modifier (F32)`, sur Connexion et Inscription.
- [ ] Rejet ou annulation attrapés, message traduit (TD-45 évité par construction).
- [ ] Tests de hook : succès, annulation, clé inconnue.

## Lot 2 — Gestion

### T-04 · Règle « dernier moyen de connexion »

- **US** : US-03 · **Priorité** : MUST · **Points** : 3 · **Dépend de** : T-03 · **Commits** : —
- **Fichiers** : `apps/core-backend/services/auth-methods.service.ts`, `test/auth-methods.service.test.ts`, `API.md`

Critères d'acceptation :
- [ ] Compte des moyens (mot de passe, clés, comptes liés) ; retirer le dernier lève une erreur dédiée `LAST_AUTH_METHOD`.
- [ ] Tests : dernier moyen, plusieurs moyens, mot de passe absent.

### T-06 · Onglet Paramètres > Sécurité

- **US** : US-03 · **Priorité** : MUST · **Points** : 8 · **Dépend de** : T-03, T-04 · **Commits** : —
- **Fichiers** : `apps/web/src/features/settings/`, `apps/web/COMPONENTS.md`

Critères d'acceptation :
- [ ] Cartes « Clés d'accès » et « Comptes liés » conformes à la maquette `06 · Sécurité` ; alerte « gardez un moyen ».
- [ ] Renommer, supprimer (avec confirmation), lier, délier ; erreur `LAST_AUTH_METHOD` expliquée.

### T-07 · Dialog « Ajouter une clé d'accès »

- **US** : US-03 · **Priorité** : MUST · **Points** : 3 · **Dépend de** : T-06 · **Commits** : —
- **Fichiers** : `apps/web/src/features/settings/`

Critères d'acceptation :
- [ ] Nom de la clé, invite de l'appareil, liste mise à jour ; annulation de l'invite sans erreur.

### T-08 · Textes FR/EN et erreurs

- **US** : US-01, US-02, US-03 · **Priorité** : MUST · **Points** : 2 · **Dépend de** : T-05, T-06 · **Commits** : —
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

- **US** : US-03 · **Priorité** : MUST · **Points** : 4 · **Dépend de** : T-07, T-08 · **Commits** : —
- **Fichiers** : aucun (mesure)

Critères d'acceptation :
- [ ] `/verifier-rendu` sur Connexion, Sécurité et le dialog à 393, 768 et 1440 px.
