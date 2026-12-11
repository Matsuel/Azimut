# V2-06 · Connexion Google, Apple et clé d'accès — User stories

> Sources : demande du 2026-12-08, `roadmap/v1-02-authentification-et-layout/` (better-auth), maquettes `01 · Connexion · à modifier (F32)` et `06 · Paramètres · Sécurité` (section `764:28137`, proposées).

## Point de départ

| Couche | Existant | Manque |
| --- | --- | --- |
| `apps/core-backend` | better-auth (e-mail et mot de passe), rôles | `socialProviders` Google et Apple, plugin `passkey`, règle « dernier moyen » |
| `apps/core-backend/prisma` | Tables better-auth (`User`, `Session`, `Account`) | Table `Passkey`, migration |
| `apps/core-backend/env.ts` | Secrets et URLs | `GOOGLE_*`, `APPLE_*`, `PASSKEY_RP_ID`, `PASSKEY_ORIGIN` |
| `apps/web/src/features/auth` | `LoginForm`, `RegisterForm`, client better-auth | Boutons sociaux et passkey ; page Sécurité |
| `apps/web/src/features/settings` | Onglets Profil, Notifications, Apparence | Onglet Sécurité |

## Hors périmètre

- Authentification à deux facteurs par code (TOTP) : non demandée.
- Connexion Microsoft, GitHub ou autre : seulement Google et Apple.
- Synchronisation bancaire : feature V2-07 (Powens), sans lien avec la connexion.

## Décisions à valider

Voir le tableau D1 à D7 du `README.md`.

---

## User stories

### Lot 1 — Connexion

#### US-01 · Se connecter avec Google ou Apple — MUST

**En tant qu'** utilisateur, **je veux** me connecter ou m'inscrire avec mon compte Google ou Apple **afin de** ne pas créer de mot de passe.

Critères d'acceptation :
- [ ] Les boutons « Continuer avec Google » et « Continuer avec Apple » figurent sur Connexion et Inscription.
- [ ] Un nouvel e-mail crée un compte ; un e-mail déjà connu et vérifié lie le fournisseur au compte existant (D3).
- [ ] Un refus ou une annulation chez le fournisseur ramène sur la page avec un message clair.
- [ ] La redirection de retour est celle de `safeRedirect`.

Tâches : T-01, T-03, T-05, T-08.

#### US-02 · Se connecter avec une clé d'accès — MUST

**En tant qu'** utilisateur, **je veux** me connecter avec Touch ID, Face ID ou le code de mon appareil **afin de** ne rien saisir.

Critères d'acceptation :
- [ ] Le bouton « Se connecter avec une clé d'accès » ouvre l'invite du navigateur et ouvre la session.
- [ ] Une clé inconnue ou une invite annulée affiche un message sans erreur non gérée.
- [ ] La connexion fonctionne sur `localhost` et sur le domaine déployé (D2).

Tâches : T-01, T-02, T-03, T-05, T-08.

### Lot 2 — Gestion

#### US-03 · Gérer mes clés et mes comptes liés — MUST

**En tant qu'** utilisateur, **je veux** ajouter, renommer et supprimer mes clés d'accès, lier ou délier Google et Apple **afin de** garder la maîtrise de mon accès.

Critères d'acceptation :
- [ ] L'onglet Sécurité liste les clés (nom, création, dernière utilisation) et les comptes liés.
- [ ] Ajouter une clé demande un nom puis l'invite de l'appareil ; supprimer demande confirmation.
- [ ] Retirer le dernier moyen de connexion est refusé par l'API (D6) et le web explique pourquoi.
- [ ] Les règles sont dans un service de core-backend, testées.

Tâches : T-03, T-04, T-06, T-07, T-08.

### Lot 3 — Qualité

#### US-04 · Mise en service documentée et testée — SHOULD

**En tant que** développeur, **je veux** un guide de configuration et un parcours E2E **afin de** mettre les consoles Google et Apple en place sans deviner.

Critères d'acceptation :
- [ ] Le `README.md` liste les consoles à configurer (URL de retour, clé Apple) et le `.env.example` les variables.
- [ ] Un E2E crée puis utilise une clé d'accès avec un authentificateur virtuel ; le retour des fournisseurs sociaux est testé contre un faux fournisseur.

Tâches : T-09, T-10, T-11.

---

## Récapitulatif

| US | Titre | Priorité | Lot | Couches |
| --- | --- | --- | --- | --- |
| US-01 | Se connecter avec Google ou Apple | MUST | 1 | core-backend, web |
| US-02 | Se connecter avec une clé d'accès | MUST | 1 | core-backend, web |
| US-03 | Gérer mes clés et mes comptes liés | MUST | 2 | core-backend, web |
| US-04 | Mise en service documentée et testée | SHOULD | 3 | web, doc |
