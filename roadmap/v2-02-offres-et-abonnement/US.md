# V2-02 · Offres et abonnement : plans, facturation et cadre légal — User stories

> Sources : idée du 2026-11-25 (rendre une partie de l'app payante), `roadmap/v1-fix-10-parametres-profil/` (page Paramètres, réinitialisation), `roadmap/v2-01-portefeuille-reel/` (limite de portefeuilles), `roadmap/v1-14-projection-monte-carlo/` (horizon de projection). Maquettes dessinées le 2026-12-08, validées le 2026-12-09 : `48` (`763:27779`), `48.4` (`763:28151`), `48.1` (`763:28523`), `48.2` (`763:28666`), `48.3` (`763:28802`) et `02 · Inscription · à modifier (F28)` (`763:28837`), section Figma `763:27778`. Les limites chiffrées (3 portefeuilles, 25 backtests, 5 ans) sont des valeurs d'exemple de la maquette : les vraies viennent de l'API et restent à trancher (D1 : la proposition écrite donne 1 portefeuille et 10 backtests).

## Point de départ

| Couche | Existant | Manque |
| --- | --- | --- |
| `prisma/schema.prisma` | `User` (`role`, `banned`), tables better-auth | `User.plan`, identifiants et état d'abonnement, `termsAcceptedAt`, table des événements Stripe traités |
| `core-backend` | better-auth (`auth.controller.ts`), `AccountService` (`POST /api/account/reset`, publie `user.data.reset`), `ProjectionService` (mappe l'entrée en DTO), `RiskService` | Service de plan et de limites, routes plan / paiement / résiliation / cartes / suppression / export, webhook Stripe |
| `packages/contracts` | `API_ERROR_CODES`, `ProjectionView`, `notification.requested` | `PLANS`, `PLAN_LIMITS`, `PlanView`, code `PLAN_LIMIT` |
| `packages/http` | `AppError`, `ForbiddenError`, `BadRequestError` | Rien : le dépassement de limite est une `ForbiddenError` avec un code dédié |
| `packages/utils` | `hasAdminRole` (`@azimut/utils/roles`) | Rien : réutilisé pour lever les limites (D8) |
| `apps/web` | Page Paramètres (`features/settings` : Profil, Notifications, Apparence, Portefeuille grisé), formulaire d'inscription (`features/auth`), pages Risque et Projection | Onglet Abonnement, états verrouillés, mention « simulation », pages légales, case CGU, dialog de suppression de compte |
| `apps/notification-service` | Notifications à l'écran seulement ; aucun envoi d'e-mail dans le projet (TD-67) | Envoi d'e-mails (T-24) |
| Facturation, légal | Aucun | Stripe (clés dans `env.ts`), webhook, pages légales |

## Hors périmètre

- **Déploiement public** (CI/CD, Kubernetes, observabilité, résilience) : features V1-23 à V1-26.
- **Connexion bancaire** payante : feature ultérieure (agrégateur), elle s'insérera dans les limites de l'offre.
- **Plusieurs offres payantes, coupons, essai gratuit, facturation annuelle** : une seule offre payante mensuelle au départ.
- **Facturation d'entreprise, TVA détaillée, factures personnalisées** : les factures de Stripe, sans personnalisation (US-12).
- **Mot de passe oublié et vérification de l'adresse e-mail** : absents du projet et de cette feature ; ils deviennent possibles avec T-24 (question ouverte, voir `README.md`).
- **Gestion des plans par un administrateur** (page Utilisateurs) : extension COULD.
- **Texte juridique définitif** : modèles à faire relire.

## Décisions à valider

| # | Sujet | Proposition | Raison |
| --- | --- | --- | --- |
| D1 | Contenu des offres | Gratuit : 1 portefeuille, projection affichée jusqu'à 5 ans, 10 backtests. Payant : 10 portefeuilles, projection jusqu'à 30 ans, backtests illimités. **À trancher** : quelles métriques de la page Risque sont « avancées » (non couvert par ces trois limites) ; prix de l'offre. | L'utilisateur a désigné « projections et risque avancés » comme payants sans en dire plus ; ces trois limites sont mesurables dès aujourd'hui. Les valeurs sont des constantes de `PLAN_LIMITS`. |
| D2 | Stockage du plan | `User.plan` (`FREE` ou `PRO`, défaut `FREE`) plus identifiants Stripe ; écrit seulement par `core-backend`. | Propriétaire unique de la valeur. |
| D3 | Contrôle | Un service de `core-backend` applique les limites ; dépassement : `ForbiddenError` avec le code `PLAN_LIMIT` et la limite en paramètre. Le web affiche l'erreur traduite. | Un droit ne se décide pas dans le client. |
| D4 | Verrou à la lecture | Le risque et la projection restent calculés pour tous ; `ProjectionService` retire les points au-delà de l'horizon du plan. Le web gère déjà un nombre d'horizons variable (feature V1-14, D14). | Pas de nouvel événement, pas de recalcul à l'upgrade. |
| D5 | Facturation | Stripe Checkout (abonnement mensuel) ; gestion dans l'application (D11), sans portail client ; plugin Stripe de better-auth si son modèle d'abonnement et ses webhooks conviennent, sinon SDK `stripe` dans `core-backend`. | « Utiliser la dépendance installée d'abord » ; à trancher en T-01 sur le code du plugin, pas sur un souvenir. |
| D6 | Webhook | Route recevant le corps brut, signature vérifiée, événements traités une seule fois (table indexée par l'identifiant d'événement), transitions de plan gardées par état. | Les webhooks sont rejoués dans le désordre ; même principe que les consommateurs Kafka. |
| D7 | Existant | Les comptes actuels passent `FREE`. Un compte au-dessus d'une limite garde ses données ; seule la création est bloquée. | Aucune suppression silencieuse. |
| D8 | Administrateurs | `hasAdminRole` donne les limites de l'offre payante sans abonnement. | Rôle déjà en place. |
| D9 | Suppression de compte | Annule l'abonnement Stripe, publie `user.data.reset`, puis supprime l'utilisateur (cascade). Une annulation Stripe en échec **bloque** la suppression et l'indique. | Ne pas laisser un client facturé sans compte. |
| D10 | Légal | Case CGU et confidentialité à l'inscription, `termsAcceptedAt` stocké ; composant unique `SimulationDisclaimer` sur Risque, Projection, Portefeuille et résultat de backtest ; pages `/legal/terms` et `/legal/privacy` statiques. | Un composant, une source de texte (`messages/`). |
| D11 | Gestion de l'abonnement | Dans l'application (Elements et API Stripe), pas le portail Stripe hébergé. | Parcours court ; maquettes `59` validées le 2026-12-09. |
| D12 | Résiliation | Deux étapes au plus : bouton visible, puis confirmation. | Résiliation facile exigée par le droit de la consommation, à confirmer par le juriste (V3-01, T-01). |
| D13 | Effet de la résiliation | Fin de la période payée, sans remboursement ; reprise possible jusque-là. | Le client garde ce qu'il a payé. |
| D14 | Motif | Facultatif, jamais bloquant. | Donnée utile sans friction. |
| D15 | Dernière carte | Ne se supprime pas tant que l'abonnement est actif et non résilié. | Pas d'abonnement sans moyen de paiement. |
| D16 | Paiement refusé | Bandeau, relance automatique de Stripe, e-mail ; accès Pro gardé pendant le délai de grâce (7 jours, à confirmer en T-01). | Ne pas couper un client pour une carte expirée. |
| D17 | Crédits | Acquis après résiliation (V2-10). | Expiration propre à 12 mois. |

---

## User stories

### Lot 1 — Intégration et droits

#### US-01 · Voir mon offre, mes limites et mon usage — MUST

**En tant qu'** utilisateur, **je veux** voir mon offre, ses limites et ce que j'en ai consommé **afin de** savoir ce que je peux encore faire.

Critères d'acceptation :
- [ ] L'onglet Abonnement des Paramètres affiche l'offre, les limites et l'usage (portefeuilles, backtests, horizon de projection), tous reçus de l'API.
- [ ] Aucune limite n'est écrite en dur dans le web ; les textes sont dans `messages/` en FR et EN.
- [ ] Un administrateur voit les limites de l'offre payante.

Tâches : T-02, T-05, T-07.

#### US-02 · Limites de l'offre gratuite appliquées — MUST

**En tant qu'** utilisateur de l'offre gratuite, **je veux** savoir clairement quand je touche une limite **afin de** décider de passer à l'offre payante.

Critères d'acceptation :
- [ ] Créer un portefeuille ou un backtest au-delà de la limite répond `403` avec le code `PLAN_LIMIT` et la limite ; rien n'est créé.
- [ ] La projection renvoie seulement les horizons permis par le plan ; les onglets d'horizon du web suivent sans calcul ajouté.
- [ ] Un compte déjà au-dessus d'une limite garde ses données et peut les lire.
- [ ] L'écran de la limite propose de passer à l'offre payante.

Tâches : T-04, T-08, T-12.

### Lot 2 — Facturation

#### US-03 · Passer à l'offre payante — MUST

**En tant qu'** utilisateur, **je veux** payer l'abonnement en ligne **afin de** lever les limites.

Critères d'acceptation :
- [ ] Le bouton crée une session Stripe Checkout et redirige vers elle ; l'utilisateur ne quitte jamais son compte sans retour possible.
- [ ] Après le paiement, le plan passe à `PRO` (par le webhook, US-05) et l'écran le montre sans recharger à la main.
- [ ] Un paiement annulé laisse le plan inchangé.

Tâches : T-01, T-03, T-05, T-07, T-12.

> **US-04 « Gérer ou résilier mon abonnement » retirée le 2026-12-22** : elle décrivait le portail client de Stripe, écarté par D5 et D11. Son contenu est dans US-09 (résilier), US-10 (cartes) et US-12 (factures). Le numéro n'est pas réutilisé.

#### US-05 · Plan fidèle au paiement — MUST

**En tant que** propriétaire du produit, **je veux** que le plan suive exactement l'état de l'abonnement Stripe **afin de** ne jamais donner ni retirer un droit par erreur.

Critères d'acceptation :
- [ ] Le webhook refuse une signature invalide (`400`, rien n'est écrit).
- [ ] Un même événement rejoué n'a d'effet qu'une fois.
- [ ] Les événements arrivant dans le désordre ne ramènent pas un plan à un état ancien.
- [ ] Un abonnement impayé retire le plan payant selon l'état renvoyé par Stripe, une fois le délai de grâce passé (D16).
- [ ] Tests : événements d'activation, de renouvellement, d'échec, d'annulation, rejoués et inversés.

Tâches : T-06.

### Lot 3 — Cadre légal et données personnelles

#### US-06 · Mentions légales et CGU — MUST

**En tant qu'** utilisateur, **je veux** lire les conditions et savoir que les résultats sont des simulations **afin de** ne pas prendre un calcul pour un conseil.

Critères d'acceptation :
- [ ] L'inscription exige la case CGU et confidentialité ; la date d'acceptation est enregistrée.
- [ ] La mention « simulation, pas un conseil en investissement » s'affiche sur Risque, Projection, Portefeuille et résultat de backtest, par un composant unique.
- [ ] Les pages `/legal/terms` et `/legal/privacy` sont accessibles sans compte.
- [ ] Les textes existent en FR et EN dans `messages/`.

Tâches : T-03, T-09, T-12.

#### US-07 · Supprimer mon compte — MUST

**En tant qu'** utilisateur, **je veux** supprimer mon compte et mes données **afin d'**exercer mon droit à l'effacement.

Critères d'acceptation :
- [ ] Un dialog demande une confirmation explicite (saisie de l'e-mail).
- [ ] L'abonnement Stripe est annulé d'abord ; s'il échoue, le compte n'est pas supprimé et l'erreur est affichée.
- [ ] Backtests, portefeuilles, notifications et préférences sont supprimés (`user.data.reset`), puis le compte et la session.
- [ ] Un test vérifie qu'aucune ligne de l'utilisateur ne subsiste dans la base `trading`.

Tâches : T-10, T-12.

#### US-08 · Exporter mes données — SHOULD

**En tant qu'** utilisateur, **je veux** télécharger mes données **afin d'**exercer mon droit à la portabilité.

Critères d'acceptation :
- [ ] Un bouton télécharge un fichier JSON (profil, portefeuilles et positions, backtests avec leurs paramètres, produits structurés).
- [ ] L'export ne contient que les données de l'utilisateur connecté.

Tâches : T-11.

### Lot 6 — Résiliation et moyens de paiement

#### US-09 · Résilier en deux clics — MUST

**En tant qu'**abonné, **je veux** résilier depuis la page Abonnement **afin de** ne plus être facturé, sans démarche.

Critères d'acceptation :
- [ ] Bouton « Résilier l'abonnement » visible sans défiler ni chercher (`59`) ; une confirmation (`59.1`) explique la date de fin et les conséquences ; motif facultatif.
- [ ] La résiliation prend effet en fin de période payée : le plan repasse à `FREE` à cette date, par le webhook ; l'écran affiche « Résilié, actif jusqu'au … » et propose « Reprendre mon abonnement » (`59.2`) ; un e-mail confirme.
- [ ] Aucune donnée supprimée ; l'offre gratuite s'applique à la fin ; les crédits, quand V2-10 sera livrée, restent acquis (D17).
- [ ] Un compte sans abonnement Stripe (gratuit, administrateur ou, plus tard, Pro offert de V3-05) n'affiche pas ce bouton.

Tâches : T-14, T-17, T-18, T-23, T-24.

#### US-10 · Gérer mes moyens de paiement — MUST

**En tant qu'**abonné, **je veux** ajouter, changer et supprimer ma carte **afin de** garder mon abonnement sans accroc.

Critères d'acceptation :
- [ ] Liste des cartes : marque, quatre derniers chiffres, expiration, « Par défaut » (`59`).
- [ ] Ajout dans l'application avec confirmation 3-D Secure (`59.3`) ; aucun numéro de carte ne passe par core-backend.
- [ ] Définir une carte par défaut ; suppression avec confirmation (`59.4`) ; la dernière carte d'un abonnement actif non résilié est refusée (D15).

Tâches : T-01, T-15, T-17, T-19, T-23, T-25.

#### US-11 · Réagir à un paiement refusé — MUST

**En tant qu'**abonné, **je veux** être prévenu et pouvoir corriger **afin de** ne pas perdre Pro par accident.

Critères d'acceptation :
- [ ] Bandeau « Votre dernier paiement a échoué » avec action « Mettre à jour » (`59.5`) ; carte refusée signalée dans la liste.
- [ ] Délai de grâce avant retour à l'offre gratuite (D16) ; un paiement réussi efface le bandeau.

Tâches : T-21, T-23.

#### US-12 · Factures et informations de facturation — SHOULD

**En tant qu'**abonné, **je veux** retrouver mes factures et mes informations de facturation **afin de** les comptabiliser.

Critères d'acceptation :
- [ ] Liste des paiements de l'abonnement avec lien PDF (ceux des crédits arrivent avec V2-10) ; nom, adresse et numéro de TVA modifiables.

Tâches : T-16, T-20.

#### US-13 · Rester informé — SHOULD

**En tant qu'**abonné, **je veux** recevoir des e-mails clairs **afin de** garder la maîtrise.

Critères d'acceptation :
- [ ] E-mails : résiliation confirmée, fin proche de la période, carte qui expire dans 30 jours, paiement refusé ; types dans `notification.requested`, jamais de texte rendu dans l'événement.

Tâches : T-22, T-24.

---

## Récapitulatif

| US | Titre | Priorité | Lot | Couches |
| --- | --- | --- | --- | --- |
| US-01 | Voir mon offre et mon usage | MUST | 1 | contracts, core-backend, web |
| US-02 | Limites de l'offre gratuite | MUST | 1 | core-backend, web |
| US-03 | Passer à l'offre payante | MUST | 2 | core-backend, web |
| US-05 | Plan fidèle au paiement | MUST | 2 | core-backend |
| US-06 | Mentions légales et CGU | MUST | 3 | core-backend, web |
| US-07 | Supprimer mon compte | MUST | 3 | core-backend, web |
| US-08 | Exporter mes données | SHOULD | 3 | core-backend, web |
| US-09 | Résilier en deux clics | MUST | 6 | core-backend, web |
| US-10 | Gérer mes moyens de paiement | MUST | 6 | core-backend, web |
| US-11 | Réagir à un paiement refusé | MUST | 6 | core-backend, web |
| US-12 | Factures et informations de facturation | SHOULD | 6 | core-backend, web |
| US-13 | Rester informé | SHOULD | 6 | core-backend, notification-service |
