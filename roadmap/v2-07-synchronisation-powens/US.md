# V2-07 · Synchronisation des comptes de bourse par Powens — User stories

> Sources : demande du 2026-12-08, `roadmap/v2-01-portefeuille-reel/` (`PortfolioPosition.source`), `roadmap/v2-02-offres-et-abonnement/` (offre Pro), `roadmap/v1-15-notification-service/`, maquettes `47.4`, `47.5`, `48.5` (section `764:28137`, proposées).

## Point de départ

| Couche | Existant | Manque |
| --- | --- | --- |
| `apps/core-backend` | Portefeuilles (feature V2-01 à livrer), `notification.requested` publié après transition gardée | Module Powens : client, `BankConnection`, webhook, synchronisation |
| `packages/contracts` | Contrat de notification : types en majuscules, une catégorie par type (`BACKTESTS`, `RISK`) | Types `BANK_CONSENT_EXPIRING`, `BANK_SYNC_FAILED` et leur catégorie ; schéma de connexion ; topic `bank.sync.requested` |
| `apps/notification-service` | Enregistrement idempotent par `dedupKey`, préférences par catégorie | Deux types de notification, migration des énumérations |
| `apps/core-backend/repositories/account.repository.ts` | La réinitialisation supprime backtests, portefeuilles et demandes de pricing, `User` reste | Révocation et suppression des connexions (aucune cascade depuis `User` à la réinitialisation) |
| `apps/core-backend/prisma` | `Portfolio`, `PortfolioPosition` (V2-01) | `BankConnection`, valeur `AGGREGATOR` de `source` |
| `apps/web/src/features/settings` | Onglets Profil, Portefeuille (grisé), Notifications, Apparence ; Abonnement (V2-02) et Sécurité (V2-06) à livrer | Onglet Connexions ; dialog de connexion ; portefeuille synchronisé |

## Hors périmètre

- Passer des ordres, virements, cartes, comptes courants : lecture des investissements seulement.
- Courtiers hors couverture Powens ; crypto ; assurance-vie en unités de compte (à confirmer par le spike).
- Rapprochement automatique d'un portefeuille saisi à la main avec un compte synchronisé.

## Décisions à valider

Voir le tableau D1 à D14 du `README.md`.

---

## User stories

### Lot 1 — Connexion

#### US-01 · Connecter un compte de bourse — MUST

**En tant qu'** abonné Pro, **je veux** connecter mon PEA ou mon compte-titres via Powens **afin de** ne pas saisir mes positions.

Critères d'acceptation :
- [ ] « Connecter un compte de bourse » liste les courtiers, explique la lecture seule et redirige vers Powens.
- [ ] Au retour, un portefeuille synchronisé est créé avec les positions du compte et l'écran `47.5` s'affiche.
- [ ] Un utilisateur gratuit reçoit `403` `PLAN_LIMIT` et la proposition de passer à Pro ; au-delà de 5 connexions, idem.
- [ ] Un refus ou un abandon chez Powens ramène sur la liste sans rien créer.

Tâches : T-01 → T-05, T-09, T-10, T-19.

#### US-02 · Positions toujours à jour — MUST

**En tant qu'** utilisateur, **je veux** que mes positions se mettent à jour seules et à la demande **afin d'**analyser ce que je détiens vraiment.

Critères d'acceptation :
- [ ] Un webhook Powens déclenche la synchronisation (voie principale) ; un rapprochement nocturne rattrape les webhooks perdus ; « Synchroniser maintenant » la lance à la demande.
- [ ] La synchronisation est idempotente : rejouer un webhook ou un fichier identique ne duplique rien.
- [ ] Les positions importées portent la source `AGGREGATOR` et ne sont pas modifiables à la main.
- [ ] Un ISIN non résolu devient une position « non valorisée » signalée, sans bloquer les autres.
- [ ] Une signature de webhook invalide est refusée (`400`, rien n'est écrit).
- [ ] « Synchroniser maintenant » a une limite de débit : un clic répété ne lance pas plusieurs lectures payantes.

Tâches : T-04, T-06, T-07, T-16, T-17, T-18.

### Lot 2 — Vie de la connexion

#### US-03 · Être prévenu avant l'expiration — MUST

**En tant qu'** utilisateur, **je veux** être prévenu quand mon consentement bancaire expire ou qu'une synchronisation échoue **afin de** le renouveler.

Critères d'acceptation :
- [ ] Une notification `BANK_CONSENT_EXPIRING` part 14 jours avant l'expiration, une `BANK_SYNC_FAILED` à chaque échec d'authentification, chacune une seule fois (`dedupKey`).
- [ ] Le portefeuille et l'onglet Connexions montrent l'alerte et un bouton « Renouveler » ou « Reconnecter ».

Tâches : T-08, T-11.

#### US-04 · Gérer et révoquer mes connexions — MUST

**En tant qu'** utilisateur, **je veux** voir, resynchroniser et supprimer mes connexions **afin de** garder la maîtrise de mes données bancaires.

Critères d'acceptation :
- [ ] L'onglet Paramètres > Connexions liste chaque connexion (courtier, état, dernière synchronisation, fin du consentement).
- [ ] « Déconnecter » révoque chez Powens, détache le portefeuille et conserve ses positions en `MANUAL` (D8).
- [ ] La suppression du compte et la réinitialisation des données révoquent toutes les connexions (D10) ; si Powens ne répond pas, l'utilisateur en est informé et la révocation est reprise.
- [ ] Connexion et révocation figurent au journal d'audit (V3-07), sans donnée bancaire.

Tâches : T-07, T-11, T-13.

### Lot 3 — Sécurité et qualité

#### US-05 · Jetons protégés et parcours testé — MUST

**En tant que** propriétaire du produit, **je veux** que les jetons soient chiffrés et le parcours testé **afin de** ne jamais exposer l'accès à un compte bancaire.

Critères d'acceptation :
- [ ] Jetons chiffrés en base, jamais dans les logs ni les réponses d'API ; la clé de chiffrement peut changer sans reconnecter les utilisateurs.
- [ ] Tests unitaires du service et du webhook ; E2E contre un faux Powens.

Tâches : T-12, T-14, T-15.

---

## Récapitulatif

| US | Titre | Priorité | Lot | Couches |
| --- | --- | --- | --- | --- |
| US-01 | Connecter un compte de bourse | MUST | 1 | core-backend, web |
| US-02 | Positions toujours à jour | MUST | 1 | core-backend |
| US-03 | Être prévenu avant l'expiration | MUST | 2 | core-backend, notification-service, web |
| US-04 | Gérer et révoquer mes connexions | MUST | 2 | core-backend, web |
| US-05 | Jetons protégés et parcours testé | MUST | 3 | core-backend, web |
