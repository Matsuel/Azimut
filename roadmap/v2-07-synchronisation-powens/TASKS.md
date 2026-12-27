# V2-07 · Synchronisation des comptes de bourse par Powens — Tâches

> Décisions : `README.md`. Échelle de points, statuts et définition de terminé commune : [`roadmap/README.md`](../README.md). Points prévus.

## Synthèse

| Tâche | Titre | US | Couche | Priorité | Points | Dépend de | Commits |
| --- | --- | --- | --- | --- | --- | --- | --- |
| T-01 | Spike Powens sandbox : jeton, webview, investissements, signature du webhook | US-01 | doc | MUST | 5 | — | — |
| T-02 | Contrats : connexion, topic `bank.sync.requested`, types de notification | US-01 | contracts | MUST | 3 | T-01 | — |
| T-03 | Prisma : jeton par utilisateur, `BankConnection`, source `AGGREGATOR`, migration | US-01 | core-backend | MUST | 3 | T-02 | — |
| T-04 | Client Powens (jeton, délai, seconde tentative, réponses validées) | US-01, US-02 | core-backend | MUST | 5 | T-02, T-15 | — |
| T-05 | Service : démarrer la connexion, retour de redirection, portefeuille créé | US-01 | core-backend | MUST | 5 | T-03, T-04 | — |
| T-06 | Service : synchronisation des positions, instantané daté et idempotent | US-02 | core-backend | MUST | 5 | T-03, T-04 | — |
| T-07 | Routes : synchronisation manuelle, déconnexion | US-02, US-04 | core-backend | MUST | 3 | T-05, T-06 | — |
| T-08 | Consentement : expiration détectée, deux notifications | US-03 | contracts, core-backend, notification-service, web | MUST | 5 | T-17 | — |
| T-09 | Limite Pro : `PLAN_LIMIT` pour l'offre gratuite et au-delà de 5 | US-01 | core-backend | MUST | 2 | T-05 | — |
| T-10 | Web : dialog de connexion et retour de Powens | US-01 | web | MUST | 5 | T-07, T-09 | — |
| T-11 | Web : Paramètres > Connexions et alertes de consentement | US-03, US-04 | web | MUST | 5 | T-08, T-19 | — |
| T-12 | Glossaire et aide sur les données | US-05 | web | SHOULD | 2 | T-19 | — |
| T-13 | Révocation à la suppression de compte et à la réinitialisation, export | US-04 | core-backend | MUST | 3 | T-07 | — |
| T-14 | E2E contre un faux Powens | US-05 | web | SHOULD | 5 | T-11, T-16 | — |
| T-15 | Chiffrement des jetons, variables d'environnement, déploiement, guide | US-05 | core-backend | MUST | 3 | T-01 | — |
| T-16 | Webhook signé, boîte de réception et consommateur de `bank.sync.requested` | US-02 | core-backend | MUST | 5 | T-06 | — |
| T-17 | Rapprochement nocturne : balayage étalé des connexions actives, quota de Powens respecté | US-02 | core-backend | MUST | 3 | T-16 | — |
| T-18 | Résolution des ISIN, positions non valorisées | US-02 | core-backend | MUST | 3 | T-06 | — |
| T-19 | Web : portefeuille synchronisé en lecture seule | US-01 | web | MUST | 3 | T-10, T-18 | — |

**Total** : 73 points — MUST 66, SHOULD 7.

| Lot | Tâches | Points |
| --- | --- | --- |
| 1. Connexion et synchronisation | T-01, T-02, T-03, T-04, T-05, T-06, T-07, T-09, T-15, T-16, T-17, T-18 | 45 |
| 2. Vie de la connexion | T-08, T-10, T-11, T-13, T-19 | 21 |
| 3. Qualité | T-12, T-14 | 7 |

**Chemin critique** (41 points) : T-01 → T-02 → T-04 → T-06 → T-16 → T-17 → T-08 → T-11 → T-14. La tâche la plus risquée est T-01 (le spike) : elle valide la couverture des courtiers, la forme des investissements et les webhooks avant tout le reste, et peut remettre D8 et D9 en cause.

**Parallélisable** : T-02 et T-15 après T-01 ; T-03 et T-04 ensuite ; T-07, T-16 et T-18 après T-06 ; T-13 après T-07 ; T-12 après T-19.

## Graphe des dépendances

```mermaid
flowchart LR
    T06[T-06] --> T16[T-16]
    T16[T-16] --> T17[T-17]
    T01[T-01] --> T02[T-02]
    T02[T-02] --> T03[T-03]
    T01[T-01] --> T15[T-15]
    T15[T-15] --> T04[T-04]
    T02[T-02] --> T04[T-04]
    T03[T-03] --> T05[T-05]
    T04[T-04] --> T05[T-05]
    T03[T-03] --> T06[T-06]
    T04[T-04] --> T06[T-06]
    T05[T-05] --> T07[T-07]
    T06[T-06] --> T07[T-07]
    T17[T-17] --> T08[T-08]
    T06[T-06] --> T18[T-18]
    T05[T-05] --> T09[T-09]
    T07[T-07] --> T10[T-10]
    T09[T-09] --> T10[T-10]
    T08[T-08] --> T11[T-11]
    T10[T-10] --> T19[T-19]
    T18[T-18] --> T19[T-19]
    T19[T-19] --> T11[T-11]
    T19[T-19] --> T12[T-12]
    T07[T-07] --> T13[T-13]
    T16[T-16] --> T14[T-14]
    T11[T-11] --> T14[T-14]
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

### T-02 · Contrats : connexion, topic `bank.sync.requested`, types de notification

- **US** : US-01 · **Priorité** : MUST · **Points** : 3 · **Dépend de** : T-01 · **Commits** : —
- **Fichiers** : `packages/contracts/src/bank.ts`, `notification.ts`, `deploy/charts/kafka/values.yaml`, `packages/contracts/test/`

Critères d'acceptation :
- [ ] Schéma de connexion et d'état ; types `BANK_CONSENT_EXPIRING` et `BANK_SYNC_FAILED` avec leur catégorie (`NOTIFICATION_CATEGORY_BY_TYPE`) et des valeurs chiffrées, sans texte rendu.
- [ ] Topic `bank.sync.requested` en constante, déclaré dans le chart Kafka (`deploy-topics.test.ts`) et créé au démarrage de core-backend, qui le produit et le consomme.
- [ ] Unités commentées (date `YYYY-MM-DD`, jours restants).

### T-03 · Prisma : jeton par utilisateur, `BankConnection`, source `AGGREGATOR`, migration

- **US** : US-01 · **Priorité** : MUST · **Points** : 3 · **Dépend de** : T-02 · **Commits** : —
- **Fichiers** : `apps/core-backend/prisma/schema.prisma`, `migrations/`

Critères d'acceptation :
- [ ] Jeton permanent de Powens chiffré, porté par l'utilisateur et non par la connexion (un seul utilisateur Powens pour plusieurs courtiers).
- [ ] `BankConnection` : utilisateur, identifiant Powens, état, fin de consentement, dernier instantané appliqué, dernière synchronisation.
- [ ] Événement de webhook reçu : identifiant unique, type, connexion, date ; la charge bancaire n'est pas conservée.
- [ ] `PortfolioPosition.source` accepte `AGGREGATOR` ; migration sur `trading` et `trading_test`.

### T-04 · Client Powens (jeton, délai, seconde tentative, réponses validées)

- **US** : US-01, US-02 · **Priorité** : MUST · **Points** : 5 · **Dépend de** : T-02, T-15 · **Commits** : —
- **Fichiers** : `apps/core-backend/lib/powens.client.ts`, `test/`

Critères d'acceptation :
- [ ] Client avec délai et seconde tentative, réponses validées par `zod`, interface pour les faux des tests.
- [ ] Aucun jeton dans les logs.

### T-05 · Service : démarrer la connexion, retour de redirection, portefeuille créé

- **US** : US-01 · **Priorité** : MUST · **Points** : 5 · **Dépend de** : T-03, T-04 · **Commits** : —
- **Fichiers** : `apps/core-backend/services/bank-connection.service.ts`, `repositories/`, `test/`

Critères d'acceptation :
- [ ] Démarrer renvoie l'URL de la webview ; le retour crée le portefeuille synchronisé.
- [ ] Transitions gardées par statut (consommateurs idempotents) ; connexion enregistrée au journal d'audit (V3-07).
- [ ] Le retour est lié à l'utilisateur qui a démarré (valeur `state` à usage unique) : un retour forgé ne crée rien.
- [ ] Tests : retour rejoué, abandon, `state` inconnu.

### T-06 · Service : synchronisation des positions, instantané daté et idempotent

- **US** : US-02 · **Priorité** : MUST · **Points** : 5 · **Dépend de** : T-03, T-04 · **Commits** : —
- **Fichiers** : `apps/core-backend/services/bank-sync.service.ts`, `repositories/`, `test/`

Critères d'acceptation :
- [ ] Instantané appliqué en une transaction : positions ajoutées, mises à jour, retirées ; un instantané plus ancien que le dernier appliqué est ignoré (D13).
- [ ] Rejouer la même synchronisation ne change rien ; les positions `MANUAL` ne sont jamais écrasées.
- [ ] Tests : rejeu, désordre, ligne vendue, position manuelle.

### T-07 · Routes : synchronisation manuelle, déconnexion

- **US** : US-02, US-04 · **Priorité** : MUST · **Points** : 3 · **Dépend de** : T-05, T-06 · **Commits** : —
- **Fichiers** : `apps/core-backend/routes/bank/`, `controller/`, `constants/http.constants.ts`, `API.md`, `test/`

Critères d'acceptation :
- [ ] Synchronisation manuelle avec limite de débit ; déconnexion (révocation chez Powens, positions en `MANUAL`, journal d'audit).
- [ ] Routes derrière un flag (V1-27) ; la connexion d'un autre utilisateur répond `404` ; tests de route.

### T-09 · Limite Pro : `PLAN_LIMIT` pour l'offre gratuite et au-delà de 5

- **US** : US-01 · **Priorité** : MUST · **Points** : 2 · **Dépend de** : T-05 · **Commits** : —
- **Fichiers** : `apps/core-backend/services/`

Critères d'acceptation :
- [ ] Offre gratuite : `403` `PLAN_LIMIT` ; plafond de 5 connexions pour Pro, lu du plan et non écrit en dur ; tests des deux refus.

### T-15 · Chiffrement des jetons, variables d'environnement, déploiement, guide

- **US** : US-05 · **Priorité** : MUST · **Points** : 3 · **Dépend de** : T-01 · **Commits** : —
- **Fichiers** : `apps/core-backend/utils/crypto.ts`, `env.ts`, `.env.example`, `test/`, `deploy/envs/dev/core-backend.yaml`, `deploy/scripts/create-secrets.sh`

Critères d'acceptation :
- [ ] Chiffrement authentifié des jetons, clé en env ; chaque valeur porte l'identifiant de sa clé, l'ancienne clé reste lisible pendant une rotation ; étapes dans le guide.
- [ ] Identifiants Powens et clé de chiffrement dans `azimut-secrets` (dev), jamais dans le dépôt ; sans eux la fonction est éteinte et le service démarre.
- [ ] Test : un jeton n'apparaît ni dans une réponse ni dans un log.

### T-16 · Webhook signé, boîte de réception et consommateur de `bank.sync.requested`

- **US** : US-02 · **Priorité** : MUST · **Points** : 5 · **Dépend de** : T-06 · **Commits** : —
- **Fichiers** : `apps/core-backend/routes/bank/`, `controller/`, `services/bank-webhook.service.ts`, `consumers/bank-sync.consumer.ts`, `index.ts`, `API.md`, `test/`

Critères d'acceptation :
- [ ] La route est enregistrée avant `express.json()` (la signature porte sur le corps brut) ; comparaison à temps constant ; un message trop ancien est refusé.
- [ ] Le webhook vérifie la signature, enregistre l'événement avec son identifiant (unique), publie `bank.sync.requested` puis répond vite ; un événement déjà publié n'est pas republié, un événement enregistré mais pas publié l'est au renvoi suivant.
- [ ] Le consommateur valide le message (invalide : `logger.warn` et retour) puis lance la synchronisation de T-06.
- [ ] Les événements traités sont purgés par le balayage de T-17.
- [ ] Tests : rejeu, désordre, signature invalide.

### T-17 · Rapprochement nocturne

- **US** : US-02 · **Priorité** : MUST · **Points** : 3 · **Dépend de** : T-16 · **Commits** : —
- **Fichiers** : `apps/core-backend/services/bank-sync.service.ts`, `constants/`, `index.ts`, `test/`

Critères d'acceptation :
- [ ] Une fois par nuit, chaque connexion active dont la dernière synchronisation est trop ancienne est relancée, avec un délai aléatoire entre connexions et un plafond d'appels par minute.
- [ ] Même modèle que le suivi des produits structurés : un intervalle dans `index.ts` appelle le service, qui attend l'heure prévue et garde en base la date du dernier passage ; deux instances ou un redémarrage ne relancent rien.
- [ ] Une connexion en erreur d'authentification est ignorée et notifiée, jamais relancée en boucle.

### T-18 · Résolution des ISIN, positions non valorisées

- **US** : US-02 · **Priorité** : MUST · **Points** : 3 · **Dépend de** : T-06 · **Commits** : —
- **Fichiers** : `apps/core-backend/services/bank-sync.service.ts`, `test/`

Critères d'acceptation :
- [ ] La fonction de résolution de l'import CSV (V2-01, T-03) est réutilisée ; un ISIN non résolu garde sa quantité et sa valorisation Powens, marqué « non valorisé », sans bloquer les autres (D9).
- [ ] Une position non valorisée n'entre pas dans l'analyse ni le risque ; test.

## Lot 2. Vie de la connexion

### T-08 · Consentement : expiration détectée, deux notifications

- **US** : US-03 · **Priorité** : MUST · **Points** : 5 · **Dépend de** : T-17 · **Commits** : —
- **Fichiers** : `apps/core-backend/services/`, `apps/notification-service/prisma/`, `apps/web/src/features/notifications/`, `messages/`, `test/`

Critères d'acceptation :
- [ ] Le balayage de T-17 lit la fin du consentement (Powens n'envoie pas d'événement) : notification à 14 jours ; une autre à l'échec d'authentification ; `dedupKey` métier (une fois par connexion et par date de fin).
- [ ] Types ajoutés aux deux côtés du contrat dans le même diff : migration de la base `notifications` ; si une catégorie est créée, son onglet et sa préférence aussi.
- [ ] Web : icône, texte FR et EN et lien de chaque type ; tests du service et du rendu.

### T-10 · Web : dialog de connexion et retour de Powens

- **US** : US-01 · **Priorité** : MUST · **Points** : 5 · **Dépend de** : T-07, T-09 · **Commits** : —
- **Fichiers** : `apps/web/src/features/portfolio/`, `messages/`, `COMPONENTS.md`, `test/`

Critères d'acceptation :
- [ ] Dialog `47.4` conforme ; offre gratuite : proposition de passer à Pro.
- [ ] Retour de redirection : succès, abandon, erreur ; attente affichée tant que la première synchronisation n'est pas finie.

### T-19 · Web : portefeuille synchronisé en lecture seule

- **US** : US-01 · **Priorité** : MUST · **Points** : 3 · **Dépend de** : T-10, T-18 · **Commits** : —
- **Fichiers** : `apps/web/src/features/portfolio/`, `messages/`, `COMPONENTS.md`, `test/`

Critères d'acceptation :
- [ ] Écran `47.5` conforme ; positions `AGGREGATOR` sans bouton de modification ; position non valorisée signalée ; date de dernière synchronisation.

### T-13 · Révocation à la suppression de compte et à la réinitialisation, export

- **US** : US-04 · **Priorité** : MUST · **Points** : 3 · **Dépend de** : T-07 · **Commits** : —
- **Fichiers** : `apps/core-backend/services/account.service.ts`, `repositories/account.repository.ts`, `API.md`, `test/`

Critères d'acceptation :
- [ ] Suppression du compte (V2-02) et réinitialisation révoquent les connexions chez Powens puis suppriment connexions, jeton et événements : `AccountRepository.deleteUserData` ne passe pas par `User`, aucune cascade ne le fait.
- [ ] Powens indisponible : la révocation restante est reprise par le balayage de T-17, le jeton n'est effacé qu'après.
- [ ] L'export des données (V2-02) contient les connexions (courtier, dates), jamais le jeton.
- [ ] Tests : réinitialisation, suppression, Powens en échec.

### T-11 · Web : Paramètres > Connexions et alertes de consentement

- **US** : US-03, US-04 · **Priorité** : MUST · **Points** : 5 · **Dépend de** : T-08, T-19 · **Commits** : —
- **Fichiers** : `apps/web/src/features/settings/`, `messages/`, `COMPONENTS.md`, `test/`

Critères d'acceptation :
- [ ] Onglet Connexions conforme à `48.5` ; actions Synchroniser, Reconnecter, Déconnecter ; états chargement, vide et erreur.
- [ ] Alerte de consentement sur le portefeuille.

## Lot 3. Qualité

### T-12 · Glossaire et aide sur les données

- **US** : US-05 · **Priorité** : SHOULD · **Points** : 2 · **Dépend de** : T-19 · **Commits** : —
- **Fichiers** : `apps/web/messages/fr.json`, `en.json`, `constants/glossary.ts`

Critères d'acceptation :
- [ ] `InfoHint` et textes `glossary.*` FR et EN sur « lecture seule », « consentement » et « non valorisée » (les textes des écrans sont livrés avec eux).

### T-14 · E2E contre un faux Powens

- **US** : US-05 · **Priorité** : SHOULD · **Points** : 5 · **Dépend de** : T-11, T-16 · **Commits** : —
- **Fichiers** : `apps/web/e2e/bank-sync.e2e.ts`, `e2e/fake-powens.ts`, `e2e/stack.ts`

Critères d'acceptation :
- [ ] Connexion, positions affichées, webhook signé avec un secret de test, synchronisation manuelle, déconnexion contre un faux Powens.
