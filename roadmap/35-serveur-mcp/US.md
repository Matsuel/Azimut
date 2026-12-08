# 35 · Serveur MCP — User stories

> Sources : demande du 2026-12-08, `roadmap/28-offres-et-abonnement/` (plan Pro), `apps/core-backend/API.md` (routes lues par les outils). Maquettes dessinées le 2026-12-08, proposées : `50` (`773:30211`), `50.1` (`773:30580`), `50.2` (`773:30713`), section Figma `773:28636`.

## Point de départ

| Couche | Existant | Manque |
| --- | --- | --- |
| `apps/core-backend` | Services backtest, risque, projection, produits ; better-auth (sessions) ; `express-rate-limit` | Authentification par jeton personnel, serveur MCP, audit |
| `apps/core-backend/prisma` | Tables du domaine | `ApiToken`, journal d'audit |
| `packages/contracts` | Schémas de réponse des routes | Schémas d'entrée des outils |
| `apps/web/src/features/settings` | Onglets Profil, Notifications, Apparence, Abonnement (28) | Onglet « Accès API » |

## Hors périmètre

- Écriture autre que `create_backtest` (D5) ; suppression de données par MCP.
- Autres transports que HTTP ; authentification OAuth du protocole (les jetons suffisent).
- Appels du modèle de langage par Azimut : feature 34.

## Décisions à valider

Voir le tableau D1 à D8 du `README.md`.

---

## User stories

### Lot 1 — Accès sécurisé

#### US-01 · Créer et révoquer un jeton — MUST

**En tant qu'** abonné Pro, **je veux** créer un jeton d'accès personnel et le révoquer **afin de** connecter un assistant sans partager mon mot de passe.

Critères d'acceptation :
- [ ] Le dialog demande un nom, des droits (lecture par défaut) et une expiration ; le jeton n'est montré qu'une fois.
- [ ] Le jeton est stocké haché ; la liste montre nom, droits, dernière utilisation, expiration.
- [ ] Révoquer rend le jeton inutilisable immédiatement ; un jeton expiré ou révoqué reçoit `401`.
- [ ] L'offre gratuite reçoit `403` `PLAN_LIMIT` et la proposition de passer à Pro.

Tâches : T-02, T-03, T-04, T-08, T-10.

### Lot 2 — Outils

#### US-02 · Lire mes données depuis mon assistant — MUST

**En tant qu'** utilisateur, **je veux** que mon assistant liste mes backtests et lise un résultat, un risque, une projection et mes produits **afin de** raisonner sur mes données sans copier-coller.

Critères d'acceptation :
- [ ] Outils de lecture : liste et détail de backtests, risque, projection, liste et détail de produits structurés ; entrées validées par `zod`.
- [ ] Les réponses sont celles des services existants, limitées et paginées ; aucune valeur n'est calculée par l'outil.
- [ ] Un identifiant d'un autre utilisateur répond comme inexistant.
- [ ] Un client MCP standard découvre les outils et leurs descriptions.

Tâches : T-01, T-05, T-06, T-11.

#### US-03 · Lancer un backtest par l'assistant — MUST

**En tant qu'** utilisateur, **je veux** autoriser mon assistant à lancer un backtest **afin de** tester une idée en conversation.

Critères d'acceptation :
- [ ] `create_backtest` exige un jeton `write` ; un jeton `read` reçoit une erreur d'outil explicite.
- [ ] Les limites du plan (28) s'appliquent ; un même appel rejoué (clé d'idempotence) ne crée qu'un backtest.
- [ ] Le backtest suit le flux asynchrone habituel et apparaît dans l'application.

Tâches : T-07, T-11.

### Lot 3 — Maîtrise

#### US-04 · Garder la main — MUST

**En tant qu'** utilisateur, **je veux** limiter et auditer l'usage de mes jetons **afin de** détecter un abus.

Critères d'acceptation :
- [ ] Limite de requêtes par jeton ; dépassement = `429`.
- [ ] Chaque appel d'outil est journalisé (jeton, outil, date, issue) sans contenu de réponse ; la dernière utilisation s'affiche dans la liste.
- [ ] Un guide dans l'écran indique comment connecter un client (URL du serveur, en-tête d'autorisation).

Tâches : T-09, T-10, T-12.

---

## Récapitulatif

| US | Titre | Priorité | Lot | Couches |
| --- | --- | --- | --- | --- |
| US-01 | Créer et révoquer un jeton | MUST | 1 | core-backend, web |
| US-02 | Lire mes données depuis mon assistant | MUST | 2 | core-backend |
| US-03 | Lancer un backtest par l'assistant | MUST | 2 | core-backend |
| US-04 | Garder la main | MUST | 3 | core-backend, web |
