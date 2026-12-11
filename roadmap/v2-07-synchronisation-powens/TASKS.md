# V2-07 · Synchronisation des comptes de bourse par Powens — Tâches

> Décisions : `README.md`. Échelle de points, statuts et définition de terminé commune : [`roadmap/README.md`](../README.md). Points prévus.

## Synthèse

| Tâche | Titre | US | Couche | Priorité | Points | Dépend de | Commits |
| --- | --- | --- | --- | --- | --- | --- | --- |
| T-01 | Spike Powens sandbox : jeton, webview, investissements, signature du webhook | US-01 | doc | MUST | 5 | — | — |
| T-02 | Contrats : connexion et types de notification | US-01 | contracts | MUST | 3 | T-01 | — |
| T-03 | Prisma : `BankConnection`, source `AGGREGATOR`, migration | US-01 | core-backend | MUST | 3 | T-02 | — |
| T-04 | Client Powens (jeton, délai, seconde tentative, réponses validées) | US-01, US-02 | core-backend | MUST | 5 | T-01, T-02 | — |
| T-05 | Service : démarrer la connexion, retour de redirection, portefeuille créé | US-01 | core-backend | MUST | 5 | T-03, T-04 | — |
| T-06 | Service : synchronisation des positions idempotente, ISIN résolu | US-02 | core-backend | MUST | 8 | T-03, T-04 | — |
| T-07 | Routes : webhook signé, synchronisation manuelle, déconnexion | US-02, US-04 | core-backend | MUST | 5 | T-05, T-06 | — |
| T-08 | Consentement : expiration détectée, notifications `bank.*` | US-03 | core-backend, notification-service | MUST | 5 | T-06 | — |
| T-09 | Limite Pro : `PLAN_LIMIT` pour l'offre gratuite et au-delà de 5 | US-01 | core-backend | MUST | 2 | T-05 | — |
| T-10 | Web : dialog de connexion, retour, portefeuille synchronisé | US-01 | web | MUST | 8 | T-07, T-09 | — |
| T-11 | Web : Paramètres > Connexions et alertes de consentement | US-03, US-04 | web | MUST | 5 | T-08, T-10 | — |
| T-12 | Textes FR/EN et glossaire | US-05 | web | SHOULD | 2 | T-10 | — |
| T-13 | Tests : synchronisation, webhook, déconnexion, suppression de compte | US-02, US-04 | core-backend | MUST | 5 | T-06, T-07 | — |
| T-14 | E2E contre un faux Powens | US-05 | web | SHOULD | 5 | T-10, T-11 | — |
| T-15 | Chiffrement des jetons, variables d'environnement, guide | US-05 | core-backend | MUST | 3 | T-04 | — |
| T-16 | Boîte de réception du webhook : événement enregistré, `bank.sync.requested` publié | US-02 | core-backend | MUST | 3 | T-06 | — |
| T-17 | Rapprochement nocturne : balayage étalé des connexions actives, quota de Powens respecté | US-02 | core-backend | MUST | 3 | T-16 | — |

**Total** : 75 points — MUST 68, SHOULD 7.

| Lot | Tâches | Points |
| --- | --- | --- |
| 1. Connexion et synchronisation | T-01, T-02, T-03, T-04, T-05, T-06, T-07, T-09, T-15, T-16, T-17 | 45 |
| 2. Vie de la connexion | T-08, T-10, T-11 | 18 |
| 3. Qualité | T-12, T-13, T-14 | 12 |

**Chemin critique** (39 points) : T-01 → T-02 → T-04 → T-06 → T-07 → T-10 → T-11. La tâche la plus risquée est T-01 (le spike) : elle valide la couverture des courtiers, la forme des investissements et les webhooks avant tout le reste, et peut remettre D8 et D9 en cause.

**Parallélisable** : T-15 dès T-04 ; T-03 et T-04 après T-02 ; T-08 et T-13 après T-06 ; T-12 après T-10.

## Graphe des dépendances

```mermaid
flowchart LR
    T06[T-06] --> T16[T-16]
    T16[T-16] --> T17[T-17]
    T01[T-01] --> T02[T-02]
    T02[T-02] --> T03[T-03]
    T01[T-01] --> T04[T-04]
    T02[T-02] --> T04[T-04]
    T03[T-03] --> T05[T-05]
    T04[T-04] --> T05[T-05]
    T03[T-03] --> T06[T-06]
    T04[T-04] --> T06[T-06]
    T05[T-05] --> T07[T-07]
    T06[T-06] --> T07[T-07]
    T06[T-06] --> T08[T-08]
    T05[T-05] --> T09[T-09]
    T07[T-07] --> T10[T-10]
    T09[T-09] --> T10[T-10]
    T08[T-08] --> T11[T-11]
    T10[T-10] --> T11[T-11]
    T10[T-10] --> T12[T-12]
    T06[T-06] --> T13[T-13]
    T07[T-07] --> T13[T-13]
    T10[T-10] --> T14[T-14]
    T11[T-11] --> T14[T-14]
    T04[T-04] --> T15[T-15]
```

---

## Lot 1. Connexion et synchronisation

### T-01 · Spike Powens sandbox : jeton, webview, investissements, signature du webhook

- **US** : US-01 · **Priorité** : MUST · **Points** : 5 · **Dépend de** : — · **Commits** : —
- **Fichiers** : `roadmap/v2-07-synchronisation-powens/README.md` (bilan du spike)

Critères d'acceptation :
- [ ] Compte sandbox Powens, une connexion de test, lecture des investissements.
- [ ] Réponse notée : champs de position (ISIN, quantité, valorisation), cycle de vie du jeton, signature et rejeu des webhooks, durée du consentement, courtiers couverts.
- [ ] Décision sur D8 et D9 confirmée ou corrigée dans le README.
- [ ] Pour un compte PEA de test : les champs fournis sont notés, en particulier une éventuelle date d'ouverture (la feature V3-03 en a besoin) ; absence confirmée si le champ n'existe pas.

### T-02 · Contrats : connexion et types de notification

- **US** : US-01 · **Priorité** : MUST · **Points** : 3 · **Dépend de** : T-01 · **Commits** : —
- **Fichiers** : `packages/contracts/src/bank.ts`, `notification.ts`

Critères d'acceptation :
- [ ] Schéma de connexion et d'état ; types `bank.consent.expiring` et `bank.sync.failed` avec valeurs chiffrées, sans texte rendu.
- [ ] Unités commentées (date `YYYY-MM-DD`, jours restants).

### T-03 · Prisma : `BankConnection`, source `AGGREGATOR`, migration

- **US** : US-01 · **Priorité** : MUST · **Points** : 3 · **Dépend de** : T-02 · **Commits** : —
- **Fichiers** : `apps/core-backend/prisma/schema.prisma`, `migrations/`

Critères d'acceptation :
- [ ] `BankConnection` : utilisateur, identifiant Powens, état, fin de consentement, dernière synchronisation, jeton chiffré.
- [ ] `PortfolioPosition.source` accepte `AGGREGATOR` ; migration sur `trading` et `trading_test`.

### T-04 · Client Powens (jeton, délai, seconde tentative, réponses validées)

- **US** : US-01, US-02 · **Priorité** : MUST · **Points** : 5 · **Dépend de** : T-01, T-02 · **Commits** : —
- **Fichiers** : `apps/core-backend/utils/powens.client.ts`, `test/`

Critères d'acceptation :
- [ ] Client avec délai et seconde tentative, réponses validées par `zod`, interface pour les faux des tests.
- [ ] Aucun jeton dans les logs.

### T-05 · Service : démarrer la connexion, retour de redirection, portefeuille créé

- **US** : US-01 · **Priorité** : MUST · **Points** : 5 · **Dépend de** : T-03, T-04 · **Commits** : —
- **Fichiers** : `apps/core-backend/services/bank-connection.service.ts`, `repositories/`

Critères d'acceptation :
- [ ] Démarrer renvoie l'URL de la webview ; le retour crée le portefeuille synchronisé.
- [ ] Transitions gardées par statut (consommateurs idempotents).

### T-06 · Service : synchronisation des positions idempotente, ISIN résolu

- **US** : US-02 · **Priorité** : MUST · **Points** : 8 · **Dépend de** : T-03, T-04 · **Commits** : —
- **Fichiers** : `apps/core-backend/services/bank-sync.service.ts`

Critères d'acceptation :
- [ ] Mise à jour par symbole ; ISIN résolu via market-service ; position non valorisée signalée.
- [ ] Rejouer la même synchronisation ne change rien ; les positions `MANUAL` ne sont jamais écrasées.

### T-07 · Routes : webhook signé, synchronisation manuelle, déconnexion

- **US** : US-02, US-04 · **Priorité** : MUST · **Points** : 5 · **Dépend de** : T-05, T-06 · **Commits** : —
- **Fichiers** : `apps/core-backend/routes/bank/`, `controller/`, `API.md`

Critères d'acceptation :
- [ ] Webhook : signature vérifiée, événement dédupliqué.
- [ ] Synchronisation manuelle et déconnexion (révocation chez Powens, positions en `MANUAL`).

### T-09 · Limite Pro : `PLAN_LIMIT` pour l'offre gratuite et au-delà de 5

- **US** : US-01 · **Priorité** : MUST · **Points** : 2 · **Dépend de** : T-05 · **Commits** : —
- **Fichiers** : `apps/core-backend/services/`

Critères d'acceptation :
- [ ] Offre gratuite : `403` `PLAN_LIMIT` ; plafond de 5 connexions pour Pro, lu du plan et non écrit en dur.

### T-15 · Chiffrement des jetons, variables d'environnement, guide

- **US** : US-05 · **Priorité** : MUST · **Points** : 3 · **Dépend de** : T-04 · **Commits** : —
- **Fichiers** : `apps/core-backend/utils/crypto.ts`, `env.ts`, `.env.example`

Critères d'acceptation :
- [ ] Chiffrement authentifié des jetons, clé en env, rotation décrite dans le guide.
- [ ] Test : un jeton n'apparaît ni dans une réponse ni dans un log.

### T-16 · Boîte de réception du webhook

- **US** : US-02 · **Priorité** : MUST · **Points** : 3 · **Dépend de** : T-06 · **Commits** : —
- **Fichiers** : `apps/core-backend/prisma/schema.prisma`, `services/bank-webhook.service.ts`, `consumers/bank-sync.consumer.ts`, `test/`

Critères d'acceptation :
- [ ] Le webhook vérifie la signature, enregistre l'événement avec son identifiant (unique), publie `bank.sync.requested` puis répond vite ; un événement déjà vu n'est pas republié.
- [ ] Le consommateur applique la synchronisation en instantané daté et ignore un instantané plus ancien que le dernier appliqué (D13).
- [ ] Tests : rejeu, désordre, signature invalide.

### T-17 · Rapprochement nocturne

- **US** : US-02 · **Priorité** : MUST · **Points** : 3 · **Dépend de** : T-16 · **Commits** : —
- **Fichiers** : `apps/core-backend/jobs/bank-reconcile.job.ts`, `env.ts`, `test/`

Critères d'acceptation :
- [ ] Une fois par nuit, chaque connexion active dont la dernière synchronisation est trop ancienne est relancée, avec un délai aléatoire entre connexions et un plafond d'appels par minute.
- [ ] La tâche est idempotente et ne tourne qu'une fois à la fois (verrou) ; une connexion en erreur d'authentification est ignorée et notifiée, jamais relancée en boucle.
- [ ] La planification est un `CronJob` en déploiement (V1-24) et un minuteur en local.

## Lot 2. Vie de la connexion

### T-08 · Consentement : expiration détectée, notifications `bank.*`

- **US** : US-03 · **Priorité** : MUST · **Points** : 5 · **Dépend de** : T-06 · **Commits** : —
- **Fichiers** : `apps/core-backend/services/`, `apps/notification-service/`

Critères d'acceptation :
- [ ] Détection à 14 jours de l'expiration et à l'échec d'authentification ; `notification.requested` avec `dedupKey` métier.
- [ ] Types ajoutés aux deux côtés du contrat dans le même diff.

### T-10 · Web : dialog de connexion, retour, portefeuille synchronisé

- **US** : US-01 · **Priorité** : MUST · **Points** : 8 · **Dépend de** : T-07, T-09 · **Commits** : —
- **Fichiers** : `apps/web/src/features/portfolio/`, `COMPONENTS.md`

Critères d'acceptation :
- [ ] Dialog `47.4`, écran `47.5` conforme ; positions `AGGREGATOR` sans bouton de modification.
- [ ] Retour de redirection : succès, abandon, erreur.

### T-11 · Web : Paramètres > Connexions et alertes de consentement

- **US** : US-03, US-04 · **Priorité** : MUST · **Points** : 5 · **Dépend de** : T-08, T-10 · **Commits** : —
- **Fichiers** : `apps/web/src/features/settings/`

Critères d'acceptation :
- [ ] Onglet Connexions conforme à `48.5` ; actions Synchroniser, Reconnecter, Déconnecter.
- [ ] Alerte de consentement sur le portefeuille.

## Lot 3. Qualité

### T-12 · Textes FR/EN et glossaire

- **US** : US-05 · **Priorité** : SHOULD · **Points** : 2 · **Dépend de** : T-10 · **Commits** : —
- **Fichiers** : `apps/web/messages/fr.json`, `en.json`, `constants/glossary.ts`

Critères d'acceptation :
- [ ] Clés FR et EN identiques ; `InfoHint` sur « lecture seule » et « consentement ».

### T-13 · Tests : synchronisation, webhook, déconnexion, suppression de compte

- **US** : US-02, US-04 · **Priorité** : MUST · **Points** : 5 · **Dépend de** : T-06, T-07 · **Commits** : —
- **Fichiers** : `apps/core-backend/test/`

Critères d'acceptation :
- [ ] Idempotence, ISIN non résolu, webhook invalide, déconnexion, suppression de compte avec connexions.

### T-14 · E2E contre un faux Powens

- **US** : US-05 · **Priorité** : SHOULD · **Points** : 5 · **Dépend de** : T-10, T-11 · **Commits** : —
- **Fichiers** : `apps/web/e2e/bank-sync.e2e.ts`, `e2e/fake-powens.ts`

Critères d'acceptation :
- [ ] Connexion, positions affichées, synchronisation manuelle, déconnexion contre un faux Powens.
