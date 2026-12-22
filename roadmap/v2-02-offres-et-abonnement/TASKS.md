# V2-02 · Offres et abonnement : plans, facturation et cadre légal — Tâches

> Plan révisé le 2026-12-22 (voir « Écarts au plan » du README). Décisions : `README.md` (D1 à D17). Échelle de points, statuts et définition de terminé commune : [`roadmap/README.md`](../README.md). Points prévus.

## Synthèse

| Tâche | Titre | US | Couche | Priorité | Points | Dépend de | Commits |
| --- | --- | --- | --- | --- | --- | --- | --- |
| T-01 | Choix de l'intégration Stripe (plugin better-auth ou SDK) | US-03 | core-backend | MUST | 2 | — | — |
| T-02 | Contrat : plans, limites, vue du plan, code `PLAN_LIMIT` | US-01 | contracts | MUST | 3 | — | — |
| T-03 | Modèle : plan, abonnement, CGU, événements Stripe | US-03, US-06 | core-backend | MUST | 3 | T-01, T-02 | — |
| T-04 | Service de plan : limites appliquées côté serveur | US-02 | core-backend | MUST | 5 | T-02, T-03 | — |
| T-05 | Routes : plan et paiement (Checkout) | US-01, US-03 | core-backend | MUST | 5 | T-03, T-04 | — |
| T-06 | Webhook Stripe signé et idempotent | US-05 | core-backend | MUST | 5 | T-01, T-03 | — |
| T-07 | Web : onglet Abonnement | US-01, US-03 | web | MUST | 5 | T-05 | — |
| T-08 | Web : états verrouillés et limite atteinte | US-02 | web | MUST | 3 | T-05, T-07 | — |
| T-09 | Web : mention « simulation », pages légales, case CGU | US-06 | web | MUST | 3 | T-03 | — |
| T-10 | Suppression de compte | US-07 | core-backend | MUST | 5 | T-03, T-05 | — |
| T-11 | Export des données en JSON | US-08 | core-backend | SHOULD | 3 | T-03 | — |
| T-12 | E2E et faux Stripe : limite, abonnement, CGU, suppression de compte | US-02, US-03, US-06, US-07 | web | MUST | 5 | T-06, T-08, T-09, T-10 | — |
| T-13 | Contrat : état de l'abonnement, cartes, factures | US-09, US-10 | contracts | MUST | 3 | T-01 | — |
| T-14 | Service de résiliation et de reprise, idempotent, synchronisé par webhook | US-09 | core-backend | MUST | 5 | T-06, T-13 | — |
| T-15 | Service des moyens de paiement : ajout, liste, défaut, suppression, règle de la dernière carte | US-10 | core-backend | MUST | 5 | T-05, T-13 | — |
| T-16 | Factures et informations de facturation : service et routes (lecture Stripe) | US-12 | core-backend | SHOULD | 3 | T-05, T-13 | — |
| T-17 | Routes de résiliation et de cartes, `API.md` | US-09, US-10 | core-backend | MUST | 3 | T-14, T-15 | — |
| T-18 | Web : bloc abonnement, résiliation en deux étapes, reprise | US-09 | web | MUST | 5 | T-07, T-17 | — |
| T-19 | Web : moyens de paiement (liste, défaut, suppression) | US-10 | web | MUST | 3 | T-07, T-17 | — |
| T-20 | Web : factures et informations de facturation | US-12 | web | SHOULD | 3 | T-07, T-16 | — |
| T-21 | Paiement refusé : webhook, délai de grâce, bandeau | US-11 | core-backend, web | MUST | 3 | T-14 | — |
| T-22 | E-mails : fin de période, carte qui expire, paiement refusé | US-13 | core-backend, notification-service | SHOULD | 3 | T-15, T-21, T-24 | — |
| T-23 | E2E (faux Stripe) : résilier puis reprendre, cartes, paiement refusé | US-09, US-10, US-11 | web | MUST | 3 | T-12, T-18, T-19, T-21 | — |
| T-24 | Socle d'envoi d'e-mails et confirmation de résiliation | US-09, US-13 | notification-service, core-backend, contracts | MUST | 5 | T-14 | — |
| T-25 | Web : ajouter une carte (Stripe Elements, 3-D Secure) | US-10 | web | MUST | 5 | T-19 | — |

**Total** : 96 points — MUST 84, SHOULD 12.

| Lot | Tâches | Points |
| --- | --- | --- |
| 1. Intégration et droits | T-01 → T-04 | 13 |
| 2. Facturation | T-05 → T-06 | 10 |
| 3. Écrans | T-07 → T-09 | 11 |
| 4. Données personnelles | T-10 → T-11 | 8 |
| 5. Tests | T-12 | 5 |
| 6. Résiliation et moyens de paiement | T-13 → T-25 | 49 |

**Chemin critique** (32 points) : T-02 → T-03 → T-04 → T-05 → T-15 → T-17 → T-19 → T-25 ; à égalité par les écrans : T-05 → T-07 → T-08 → T-12 → T-23. Les deux tâches les plus risquées sont T-01 (le plugin Stripe de better-auth couvre-t-il le besoin ?) et T-06 (webhooks rejoués et désordonnés) : les commencer tôt.

**Parallélisable** : T-01 avec T-02 ; T-06 avec T-04 et T-05 ; T-09 dès T-03 ; T-11 dès T-03 ; T-24 dès T-14.

## Graphe des dépendances

```mermaid
flowchart LR
    T01[T-01 Choix Stripe] --> T03[T-03 Modèle]
    T02[T-02 Contrat] --> T03
    T02 --> T04[T-04 Limites]
    T03 --> T04
    T03 --> T05[T-05 Routes]
    T04 --> T05
    T01 --> T06[T-06 Webhook]
    T03 --> T06
    T05 --> T07[T-07 Onglet Abonnement]
    T05 --> T08[T-08 États verrouillés]
    T07 --> T08
    T03 --> T09[T-09 Légal]
    T03 --> T10[T-10 Suppression]
    T05 --> T10
    T03 --> T11[T-11 Export]
    T08 --> T12[T-12 E2E]
    T09 --> T12
    T10 --> T12
    T06 --> T12
    T01 --> T13[T-13 Contrat lot 6]
    T13 --> T14[T-14 Résiliation]
    T06 --> T14
    T13 --> T15[T-15 Cartes]
    T05 --> T15
    T13 --> T16[T-16 Factures]
    T05 --> T16
    T14 --> T17[T-17 Routes]
    T15 --> T17
    T17 --> T18[T-18 Web résiliation]
    T07 --> T18
    T17 --> T19[T-19 Web cartes]
    T07 --> T19
    T19 --> T25[T-25 Ajouter une carte]
    T16 --> T20[T-20 Web factures]
    T07 --> T20
    T14 --> T21[T-21 Paiement refusé]
    T14 --> T24[T-24 Socle e-mails]
    T15 --> T22[T-22 E-mails]
    T21 --> T22
    T24 --> T22
    T12 --> T23[T-23 E2E lot 6]
    T18 --> T23
    T19 --> T23
    T21 --> T23
```

---

## Lot 1 — Intégration et droits

### T-01 · Choix de l'intégration Stripe (plugin better-auth ou SDK)

- **US** : US-03 · **Priorité** : MUST · **Points** : 2 · **Dépend de** : — · **Commits** : —
- **Fichiers** : `roadmap/v2-02-offres-et-abonnement/US.md` (D5), `apps/core-backend/package.json`

Critères d'acceptation :
- [ ] Lecture du code et de la documentation du plugin Stripe de better-auth (version compatible avec celle installée) : modèle d'abonnement, webhooks, idempotence.
- [ ] D5 mise à jour avec le choix et la raison (plugin ou SDK `stripe` direct) ; une seule dépendance ajoutée.
- [ ] Mode test de Stripe utilisable en local (clés dans `env.ts`, validées par `zod`, jamais dans le dépôt).
- [ ] Pour le lot 6 : ajout de carte avec Stripe Elements et `SetupIntent` essayé en mode test, résiliation en fin de période (`cancel_at_period_end`), ce que couvre le plugin Stripe de better-auth ; délai de grâce d'un paiement refusé confirmé (7 jours proposés).

### T-02 · Contrat : plans, limites, vue du plan, code `PLAN_LIMIT`

- **US** : US-01 · **Priorité** : MUST · **Points** : 3 · **Dépend de** : — · **Commits** : —
- **Fichiers** : `packages/contracts/src/plan.ts` (nouveau), `packages/contracts/src/index.ts`, `packages/contracts/src/error.ts`

Critères d'acceptation :
- [ ] `PLANS` (`FREE`, `PRO`), `PLAN_LIMITS` par plan (portefeuilles, backtests, horizon de projection en années), chaque champ avec son unité en commentaire.
- [ ] `planViewSchema` : plan, limites, usage, état de l'abonnement ; types dérivés de zod.
- [ ] `PLAN_LIMIT` dans `API_ERROR_CODES` et `API_ERROR_MESSAGES` ; clés `errors.PLAN_LIMIT` en FR et EN dans `messages/`.
- [ ] Valeurs de D1 écrites une seule fois, dans cette constante.

### T-03 · Modèle : plan, abonnement, CGU, événements Stripe

- **US** : US-03, US-06 · **Priorité** : MUST · **Points** : 3 · **Dépend de** : T-01, T-02 · **Commits** : —
- **Fichiers** : `apps/core-backend/prisma/schema.prisma`, `apps/core-backend/prisma/migrations/`

Critères d'acceptation :
- [ ] `User.plan` (défaut `FREE`), identifiants et état d'abonnement Stripe nullables, `termsAcceptedAt` nullable.
- [ ] Table des événements Stripe traités (identifiant d'événement unique).
- [ ] La migration laisse tous les comptes existants en `FREE` (D7).
- [ ] Test de repository sur `trading_test`.

### T-04 · Service de plan : limites appliquées côté serveur

- **US** : US-02 · **Priorité** : MUST · **Points** : 5 · **Dépend de** : T-02, T-03 · **Commits** : —
- **Fichiers** : `apps/core-backend/services/plan.service.ts` (nouveau), `services/portfolio.service.ts`, `services/backtest.service.ts`, `services/projection.service.ts`, `test/`

Critères d'acceptation :
- [ ] Plan effectif : `PRO` pour un administrateur (`hasAdminRole`), sinon `User.plan`.
- [ ] Création d'un portefeuille ou d'un backtest au-delà de la limite : `ForbiddenError` avec le code `PLAN_LIMIT` ; un compte au-dessus d'une limite garde et lit ses données (D7).
- [ ] `ProjectionService` retire les points au-delà de l'horizon du plan (D4) ; le calcul et l'événement ne changent pas.
- [ ] Ce qui compte comme un backtest est écrit et testé : une analyse de portefeuille (V2-01) et un lot de dates de départ (V1-12) en créent aussi.
- [ ] Tests : service avec faux repository, cas limite exact (n et n + 1), administrateur, compte déjà au-dessus.

## Lot 2 — Facturation

### T-05 · Routes : plan et paiement (Checkout)

- **US** : US-01, US-03 · **Priorité** : MUST · **Points** : 5 · **Dépend de** : T-03, T-04 · **Commits** : —
- **Fichiers** : `apps/core-backend/controller/billing.controller.ts` (nouveau), `services/billing.service.ts` (nouveau), `routes/`, `env.ts`, `API.md`, `test/`

Critères d'acceptation :
- [ ] `GET` du plan (plan, limites, usage), création d'une session Checkout, qui renvoie l'URL Stripe ; aucune route de portail (D11).
- [ ] Un utilisateur déjà abonné ne crée pas un second abonnement.
- [ ] Clés, secret de webhook et identifiant de prix lus dans `env.ts`, validés par `zod`, ajoutés à `.env.example`, au chart `core-backend` et à `deploy/scripts/create-secrets.sh` ; jamais dans le dépôt.
- [ ] L'adresse de l'API Stripe est réglable : les E2E visent un faux Stripe (T-12).
- [ ] Entrées `API.md` ; tests de routes avec `startApp` et un Stripe espionné.

### T-06 · Webhook Stripe signé et idempotent

- **US** : US-05 · **Priorité** : MUST · **Points** : 5 · **Dépend de** : T-01, T-03 · **Commits** : —
- **Fichiers** : `apps/core-backend/controller/billing.webhook.controller.ts` (nouveau), `services/billing.service.ts`, `index.ts`, `routes/`, `API.md`, `test/billing.webhook.test.ts`

Critères d'acceptation :
- [ ] La route reçoit le corps brut (avant le parseur JSON) et vérifie la signature ; signature invalide : `400`, aucune écriture.
- [ ] Chaque événement n'est traité qu'une fois (table de T-03) ; un rejeu répond `200` sans effet.
- [ ] Les transitions de plan sont gardées par l'état de l'abonnement renvoyé par Stripe, pas par l'ordre d'arrivée ; un événement ancien ne ramène pas un plan en arrière.
- [ ] Un événement inconnu ou invalide est logué (`logger.warn`) et acquitté, jamais une cause de plantage.
- [ ] Tests : activation, renouvellement, échec de paiement, annulation, rejeu, désordre.
- [ ] La façon de recevoir les webhooks sur le poste (outil en ligne de commande de Stripe) est écrite dans la documentation ; en production, la route demande une adresse publique en HTTPS.

## Lot 3 — Écrans

### T-07 · Web : onglet Abonnement

- **US** : US-01, US-03 · **Priorité** : MUST · **Points** : 5 · **Dépend de** : T-05 · **Commits** : —
- **Fichiers** : `apps/web/src/features/settings/` (onglet, `api.ts`, `hook.ts`), `constants/`, `messages/fr.json`, `messages/en.json`, `COMPONENTS.md`

Critères d'acceptation :
- [ ] Maquette `48` et copie `06 · Paramètres · à modifier (F28)` validées avant le code.
- [ ] Offre, limites et usage reçus de l'API ; bouton « Passer à l'offre payante » (Checkout) pour un compte gratuit ; le bloc d'un compte Pro est celui de la maquette `59` (T-18), qui remplace « Gérer mon abonnement ».
- [ ] États chargement et erreur ; `InfoHint` et entrées de glossaire en FR et EN pour les limites et l'usage affichés.
- [ ] Retour de Checkout : l'onglet se met à jour sans rechargement manuel.
- [ ] Primitives shadcn, textes dans `messages/`, aucune limite en dur ; tests du hook et du composant.

### T-08 · Web : états verrouillés et limite atteinte

- **US** : US-02 · **Priorité** : MUST · **Points** : 3 · **Dépend de** : T-05, T-07 · **Commits** : —
- **Fichiers** : `apps/web/src/features/` (portefeuille, backtest, projection), `messages/`, `COMPONENTS.md`

Critères d'acceptation :
- [ ] Maquette `48.1` validée avant le code.
- [ ] Une erreur `PLAN_LIMIT` ouvre un dialog traduit avec la limite et un lien vers l'onglet Abonnement.
- [ ] Les onglets d'horizon de la projection suivent ce que l'API renvoie ; un message indique que les horizons plus longs sont de l'offre payante.
- [ ] Aucune limite ni règle de plan dans le web ; test du dialog.

### T-09 · Web : mention « simulation », pages légales, case CGU

- **US** : US-06 · **Priorité** : MUST · **Points** : 3 · **Dépend de** : T-03 · **Commits** : —
- **Fichiers** : `apps/web/src/components/` (`SimulationDisclaimer`), `apps/web/src/features/auth/` (inscription), `app/legal/`, `messages/`, `COMPONENTS.md`

Critères d'acceptation :
- [ ] Maquettes `48.3` et la copie `02 · Inscription · à modifier (F28)` validées avant le code.
- [ ] Un seul composant `SimulationDisclaimer`, utilisé sur Risque, Projection, Portefeuille et résultat de backtest.
- [ ] La case CGU est obligatoire à l'inscription ; `termsAcceptedAt` est enregistré côté serveur (hook better-auth ou route).
- [ ] `/legal/terms` et `/legal/privacy` accessibles sans compte, textes en FR et EN dans `messages/`.

## Lot 4 — Données personnelles

### T-10 · Suppression de compte

- **US** : US-07 · **Priorité** : MUST · **Points** : 5 · **Dépend de** : T-03, T-05 · **Commits** : —
- **Fichiers** : `apps/core-backend/services/account.service.ts`, `controller/account.controller.ts`, `routes/`, `API.md`, `apps/web/src/features/settings/` (dialog), `test/`

Critères d'acceptation :
- [ ] Maquette `48.2` validée avant le code.
- [ ] Service : annulation Stripe d'abord ; en cas d'échec, rien n'est supprimé (D9). Puis `user.data.reset`, puis suppression de l'utilisateur.
- [ ] Le dialog exige la saisie de l'e-mail ; la session est fermée à la fin.
- [ ] Test sur `trading_test` : aucune ligne de l'utilisateur ne subsiste ; test du service avec Stripe en échec.

### T-11 · Export des données en JSON

- **US** : US-08 · **Priorité** : SHOULD · **Points** : 3 · **Dépend de** : T-03 · **Commits** : —
- **Fichiers** : `apps/core-backend/services/account.service.ts`, `controller/account.controller.ts`, `routes/`, `API.md`, `apps/web/src/features/settings/`, `test/`

Critères d'acceptation :
- [ ] Une route renvoie profil, portefeuilles et positions, backtests et paramètres, produits structurés (V1-21), uniquement pour l'utilisateur connecté.
- [ ] Un bouton de la carte « Données » télécharge le fichier.
- [ ] Test : l'export d'un utilisateur ne contient aucune donnée d'un autre.

## Lot 5 — Tests

### T-12 · E2E et faux Stripe : limite, abonnement, CGU, suppression de compte

- **US** : US-02, US-03, US-06, US-07 · **Priorité** : MUST · **Points** : 5 · **Dépend de** : T-06, T-08, T-09, T-10 · **Commits** : —
- **Fichiers** : `apps/web/e2e/abonnement.e2e.ts` (nouveau), `apps/web/e2e/fake-stripe.ts` (nouveau, sur le modèle de `fake-market.ts`), `apps/web/e2e/stack.ts`

Critères d'acceptation :
- [ ] Parcours : inscription avec la case CGU, limite de portefeuilles atteinte (dialog), clic sur « Passer à l'offre payante » (la redirection vers Stripe est vérifiée, pas le paiement), suppression du compte.
- [ ] Un faux Stripe répond aux appels de core-backend (session, abonnement, cartes, annulation) : la CI n'a ni clé ni accès à Stripe.
- [ ] Le webhook est déclenché par un événement signé avec un secret de test, sans appeler Stripe.
- [ ] Le parcours d'inscription des autres specs (`auth.setup.ts`) coche la case CGU.
- [ ] Les E2E vérifient que chaque étape apparaît à l'écran, pas de chiffres exacts ; `bun run e2e` passe.

## Lot 6 — Résiliation et moyens de paiement

### T-13 · Contrat : état de l'abonnement, cartes, factures

- **US** : US-09, US-10 · **Priorité** : MUST · **Points** : 3 · **Dépend de** : T-01 · **Commits** : —
- **Fichiers** : `packages/contracts`

Critères d'acceptation :
- [ ] Schémas zod : état (actif, résilié le, fin de période, paiement refusé), carte (marque, quatre derniers chiffres, expiration, défaut), facture ; unités et dates `YYYY-MM-DD` commentées.

### T-14 · Service de résiliation et de reprise, idempotent, synchronisé par webhook

- **US** : US-09 · **Priorité** : MUST · **Points** : 5 · **Dépend de** : T-06, T-13 · **Commits** : —
- **Fichiers** : `apps/core-backend/services/subscription.service.ts`, `test/`

Critères d'acceptation :
- [ ] Résiliation = `cancel_at_period_end` ; reprise = annulation de la demande ; transitions gardées par statut ; un rejeu ne change rien ; le webhook de T-06 aligne l'état.
- [ ] Le journal d'audit (V3-07) n'existe pas encore : V3-07 y branchera la résiliation ; ici, un log suffit.

### T-15 · Service des moyens de paiement : ajout, liste, défaut, suppression, règle de la dernière carte

- **US** : US-10 · **Priorité** : MUST · **Points** : 5 · **Dépend de** : T-05, T-13 · **Commits** : —
- **Fichiers** : `apps/core-backend/services/payment-method.service.ts`, `test/`

Critères d'acceptation :
- [ ] `SetupIntent` créé côté serveur, secret client renvoyé seulement à l'utilisateur ; liste, défaut, détachement ; la dernière carte d'un abonnement actif non résilié est refusée (D15) ; aucune donnée de carte reçue ni loguée.

### T-16 · Factures et informations de facturation : service et routes (lecture Stripe)

- **US** : US-12 · **Priorité** : SHOULD · **Points** : 3 · **Dépend de** : T-05, T-13 · **Commits** : —
- **Fichiers** : `apps/core-backend/services/billing.service.ts`, `routes/`, `API.md`, `test/`

Critères d'acceptation :
- [ ] Liste des factures Stripe avec lien PDF ; nom, adresse et numéro de TVA lus et modifiés sur le client Stripe.

### T-17 · Routes de résiliation et de cartes, `API.md`

- **US** : US-09, US-10 · **Priorité** : MUST · **Points** : 3 · **Dépend de** : T-14, T-15 · **Commits** : —
- **Fichiers** : `apps/core-backend/routes/`, `controller/`, `API.md`

Critères d'acceptation :
- [ ] Résilier, reprendre, `SetupIntent`, cartes (liste, défaut, suppression) ; les routes de factures sont dans T-16 (SHOULD), pour qu'une tâche MUST n'en dépende pas ; accès limité à l'utilisateur ; test de route par route.

### T-18 · Web : bloc abonnement, résiliation en deux étapes, reprise

- **US** : US-09 · **Priorité** : MUST · **Points** : 5 · **Dépend de** : T-07, T-17 · **Commits** : —
- **Fichiers** : `apps/web/src/features/subscription/`, `messages/`, `COMPONENTS.md`, `test/`

Critères d'acceptation :
- [ ] Maquettes `59`, `59.1`, `59.2` : bouton visible, confirmation avec date de fin et motif facultatif, état « Résilié », reprise ; le web affiche les dates reçues.

### T-19 · Web : moyens de paiement (liste, défaut, suppression)

- **US** : US-10 · **Priorité** : MUST · **Points** : 3 · **Dépend de** : T-07, T-17 · **Commits** : —
- **Fichiers** : `apps/web/src/features/subscription/`, `messages/`, `test/`

Critères d'acceptation :
- [ ] Maquettes `59`, `59.4` : liste, carte par défaut, suppression avec confirmation et refus de la dernière carte ; états chargement, erreur et vide.

### T-20 · Web : factures et informations de facturation

- **US** : US-12 · **Priorité** : SHOULD · **Points** : 3 · **Dépend de** : T-07, T-16 · **Commits** : —
- **Fichiers** : `apps/web/src/features/subscription/`, `messages/`, `test/`

Critères d'acceptation :
- [ ] Maquette `59` : factures avec lien PDF, informations de facturation modifiables.

### T-21 · Paiement refusé : webhook, délai de grâce, bandeau

- **US** : US-11 · **Priorité** : MUST · **Points** : 3 · **Dépend de** : T-14 · **Commits** : —
- **Fichiers** : `apps/core-backend/services/`, `apps/web/src/features/subscription/`

Critères d'acceptation :
- [ ] Événement de paiement refusé : état, délai de grâce, retour à l'offre gratuite à son terme ; bandeau `59.5` avec action « Mettre à jour » ; un paiement réussi l'efface.

### T-22 · E-mails : fin de période, carte qui expire, paiement refusé

- **US** : US-13 · **Priorité** : SHOULD · **Points** : 3 · **Dépend de** : T-15, T-21, T-24 · **Commits** : —
- **Fichiers** : `packages/contracts`, `apps/core-backend`, `apps/notification-service`

Critères d'acceptation :
- [ ] Types de notification : fin de période proche, carte qui expire dans 30 jours, paiement refusé ; valeurs chiffrées, `dedupKey` par abonnement et événement ; contrat mis à jour des deux côtés.

### T-23 · E2E (faux Stripe) : résilier puis reprendre, cartes, paiement refusé

- **US** : US-09, US-10, US-11 · **Priorité** : MUST · **Points** : 3 · **Dépend de** : T-12, T-18, T-19, T-21 · **Commits** : —
- **Fichiers** : `apps/web/e2e/subscription.e2e.ts`, `apps/web/e2e/fake-stripe.ts`

Critères d'acceptation :
- [ ] Avec le faux Stripe de T-12 : résilier puis voir « Résilié », reprendre ; définir une carte par défaut, supprimer l'autre ; refus de supprimer la dernière carte ; bandeau de paiement refusé affiché puis effacé.
- [ ] L'ajout d'une carte n'est pas joué ici : le formulaire vient de Stripe (T-25).

### T-24 · Socle d'envoi d'e-mails et confirmation de résiliation

- **US** : US-09, US-13 · **Priorité** : MUST · **Points** : 5 · **Dépend de** : T-14 · **Commits** : —
- **Fichiers** : `packages/contracts/src/notification.ts`, `apps/notification-service/`, `apps/core-backend/`, `deploy/charts/`, `deploy/scripts/create-secrets.sh`

Pourquoi : aucun e-mail ne part de l'application aujourd'hui (V1-15 ne fait que des notifications à l'écran, TD-67), alors que US-09 (MUST) exige un e-mail de confirmation.

Critères d'acceptation :
- [ ] Fournisseur d'envoi choisi avec l'utilisateur avant de commencer, écrit en décision ; clé dans `env.ts` et dans le Secret du cluster ; absente en développement et en E2E, l'e-mail est seulement journalisé.
- [ ] `notification.requested` ne porte que `userId` et notification-service ne lit pas la base `trading` : la façon d'obtenir l'adresse est écrite en décision avant le code, sans adresse dans les logs.
- [ ] Un événement rejoué n'envoie pas deux e-mails (`dedupKey`) ; un échec d'envoi ne perd ni ne bloque la notification à l'écran.
- [ ] Premier e-mail : résiliation confirmée, avec la date de fin et ses effets, en français ou en anglais selon la langue du compte.

### T-25 · Web : ajouter une carte (Stripe Elements, 3-D Secure)

- **US** : US-10 · **Priorité** : MUST · **Points** : 5 · **Dépend de** : T-19 · **Commits** : —
- **Fichiers** : `apps/web/src/features/subscription/`, `messages/`, `COMPONENTS.md`, `test/`

Critères d'acceptation :
- [ ] Maquette `59.3` : ajout par Stripe Elements ; aucun numéro de carte ne passe par nos services.
- [ ] Carte acceptée, carte refusée et confirmation 3-D Secure vérifiées à la main en mode test ; le relevé est joint à la PR.
- [ ] Le script de Stripe n'est chargé que sur cet écran (ADR 0013 proposé : aucun traceur non essentiel).
