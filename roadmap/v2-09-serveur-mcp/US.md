# V2-09 · Serveur MCP — User stories

> Sources : demande du 2026-12-08, `roadmap/v2-02-offres-et-abonnement/` (plan Pro), `apps/core-backend/API.md` (routes lues par les outils). Maquettes refaites le 2026-12-09 sans clé API, proposées : `50` (`773:30211`), `50.1` (`773:30580`), section Figma `773:28636`.

## Point de départ

| Couche | Existant | Manque |
| --- | --- | --- |
| `apps/core-backend` | Services backtest, risque, projection, produits ; better-auth (sessions) ; `express-rate-limit` | Autorisation OAuth du protocole MCP, serveur MCP, audit (V3-07) |
| `apps/core-backend/prisma` | Tables du domaine | `McpGrant` (autorisation d'un assistant) ; journal d'audit : feature V3-07 |
| `packages/contracts` | Schémas de réponse des routes | Schémas d'entrée des outils |
| `apps/web/src/features/settings` | Onglets Profil, Portefeuille (grisé), Notifications, Apparence ; Abonnement (V2-02) à livrer | Onglet « Assistants IA » et page de consentement |
| `apps/web/src/lib/routes.ts` | `safeRedirect` n'accepte qu'un retour vers `/app` | Retour vers la page de consentement après connexion |
| `deploy/charts/web` (ingress) | `/api` vers core-backend, le reste vers le web | Adresses `/.well-known/*` du protocole vers core-backend |

## Hors périmètre

- Écriture autre que `create_backtest` (D5) ; suppression de données par MCP.
- Autres transports que HTTP ; clés API et jetons personnels copiables (volontairement absents, D3, D9) ; API publique.
- Appels du modèle de langage par Azimut : feature V2-08.

## Décisions à valider

Voir le tableau D1 à D9 du `README.md`.

---

## User stories

### Lot 1 — Accès sécurisé

#### US-01 · Connecter et révoquer un assistant — MUST

**En tant qu'** abonné Pro, **je veux** connecter mon assistant en collant l'adresse du serveur et en l'autorisant, puis pouvoir le révoquer **afin d'**utiliser Azimut depuis mon assistant sans manipuler de clé.

Critères d'acceptation :
- [ ] Paramètres > Assistants IA (`50`) affiche l'adresse du serveur à copier et un guide de connexion ; aucun secret n'est affiché ni copiable.
- [ ] L'assistant ouvre la page de consentement (`50.1`) : nom de l'assistant, droits demandés (lecture par défaut, écriture seulement si cochée), « Autoriser » ou « Refuser » ; l'utilisateur doit être connecté ; s'il ne l'est pas, il se connecte puis revient sur la même demande.
- [ ] Les autorisations sont stockées hachées ; la liste montre l'assistant, ses droits, sa dernière utilisation et un bouton « Révoquer ».
- [ ] Révoquer rend l'accès inutilisable immédiatement ; une autorisation révoquée ou expirée reçoit `401`.
- [ ] L'offre gratuite reçoit `403` `PLAN_LIMIT` et la proposition de passer à Pro ; un abonnement terminé coupe l'accès des assistants déjà autorisés.

Tâches : T-02, T-03, T-04, T-08, T-10, T-13, T-14.

### Lot 2 — Outils

#### US-02 · Lire mes données depuis mon assistant — MUST

**En tant qu'** utilisateur, **je veux** que mon assistant liste mes backtests et lise un résultat, un risque, une projection et mes produits **afin de** raisonner sur mes données sans copier-coller.

Critères d'acceptation :
- [ ] Outils de lecture : liste et détail de backtests, risque, projection, liste et détail de produits structurés ; entrées validées par `zod`.
- [ ] Les réponses sont celles des services existants, limitées et paginées ; aucune valeur n'est calculée par l'outil.
- [ ] Un identifiant d'un autre utilisateur répond comme inexistant.
- [ ] Un client MCP standard découvre les outils et leurs descriptions.

Tâches : T-01, T-05, T-06.

#### US-03 · Lancer un backtest par l'assistant — MUST

**En tant qu'** utilisateur, **je veux** autoriser mon assistant à lancer un backtest **afin de** tester une idée en conversation.

Critères d'acceptation :
- [ ] `create_backtest` exige le droit `write` ; une autorisation `read` reçoit une erreur d'outil explicite.
- [ ] Les limites du plan (V2-02) s'appliquent ; un même appel rejoué (clé d'idempotence) ne crée qu'un backtest.
- [ ] Le backtest suit le flux asynchrone habituel et apparaît dans l'application.

Tâches : T-07.

### Lot 3 — Maîtrise

#### US-04 · Garder la main — MUST

**En tant qu'** utilisateur, **je veux** limiter et auditer l'usage de mes assistants connectés **afin de** détecter un abus.

Critères d'acceptation :
- [ ] Limite de requêtes par assistant connecté ; dépassement = `429`.
- [ ] Chaque appel d'outil est journalisé (assistant, outil, date, issue) sans contenu de réponse ; la dernière utilisation s'affiche dans la liste.
- [ ] Un guide dans l'écran indique comment connecter un client (adresse du serveur, autorisation dans le navigateur).

Tâches : T-09, T-10, T-12.

---

## Récapitulatif

| US | Titre | Priorité | Lot | Couches |
| --- | --- | --- | --- | --- |
| US-01 | Connecter et révoquer un assistant | MUST | 1 | core-backend, web |
| US-02 | Lire mes données depuis mon assistant | MUST | 2 | core-backend |
| US-03 | Lancer un backtest par l'assistant | MUST | 2 | core-backend |
| US-04 | Garder la main | MUST | 3 | core-backend, web |
