# V2-09 · Serveur MCP : connecter un assistant IA à Azimut (offre Pro)

- **Statut** : Planifiée
- **Roadmap** : hors « Roadmap annuelle » — demande du 2026-12-08 (après la V2)
- **Période** : à fixer au démarrage
- **Branche / PR** : `feat/v2-09-serveur-mcp`
- **Points** : 50 (MUST 47, SHOULD 3) — prévus
- **Maquettes** : section Figma `773:28636` (proposées, à valider ; refaites le 2026-12-09 sans clé API) : `50 · Paramètres · Assistants IA` (`773:30211`), `50.1 · Autoriser un assistant` (écran de consentement, `773:30580`) ; l'ancien `50.2 · Jeton créé, à copier` est retiré
- **Écrans modifiés** : `06 · Paramètres` : onglet « Assistants IA » (remplace « Accès API », qui n'existe plus) ; page publique de consentement `/mcp/autoriser` — dessinés (`50`, `50.1`)
- **Dépend de** : V2-02 (offre Pro, limites par plan), V1-13, V1-14 et V1-21 (données lues). Indépendante de V2-08. V3-07 (journal d'audit partagé : la feature écrit dans le journal, elle ne crée pas sa propre table). Un assistant hébergé (hors de la machine de l'utilisateur) ne peut joindre qu'une adresse publique en HTTPS : l'environnement `dev` de V1-24 est un cluster local en HTTP, il ne suffit que pour un client local.

## Objectif

Un utilisateur Pro branche son assistant IA habituel (Claude Desktop, un éditeur, un autre client compatible) sur son compte Azimut. L'assistant peut alors lister ses backtests, lire un risque ou une projection, consulter ses produits structurés et, s'il y est autorisé, lancer un backtest : « compare mon dernier backtest 60/40 avec le 80/20 ». **Il n'y a ni clé API ni jeton à copier** : l'utilisateur colle l'adresse du serveur dans son assistant, une page d'Azimut lui demande d'autoriser l'assistant (lecture par défaut), et il peut le révoquer à tout moment.

## Comment

Un **serveur MCP** (Model Context Protocol, transport HTTP) est monté sur core-backend, qui reste l'unique propriétaire des données : chaque outil appelle les services existants, avec la même autorisation et les mêmes règles de propriété que l'API web. Aucun outil ne calcule : il renvoie les valeurs déjà produites. La connexion suit le **flux d'autorisation du protocole MCP (OAuth 2.1)** : l'assistant découvre le serveur, ouvre une page de consentement d'Azimut où l'utilisateur est déjà connecté (session better-auth), choisit les droits, puis l'assistant reçoit lui-même un jeton d'accès court et un jeton de rafraîchissement, que l'utilisateur ne voit jamais. Les autorisations sont stockées hachées, listées dans Paramètres > Assistants IA et révocables. Le spike (T-01) tranche entre le plugin MCP de better-auth et une implémentation minimale.

## Décisions

| # | Décision | Raison | Trace |
| --- | --- | --- | --- |
| D1 | Serveur MCP dans core-backend, pas un service séparé | Même base, mêmes services, mêmes règles d'accès ; une extraction reste possible. | `US.md` |
| D2 | SDK TypeScript officiel du protocole MCP | Évite d'écrire et maintenir le protocole ; dépendance justifiée par le cycle de vie. | `US.md` |
| D3 | Pas de clé API ni de jeton copiable : autorisation par consentement (OAuth du protocole MCP), jetons gérés par l'assistant, stockés hachés, droits `read` par défaut | Aucun secret à copier, coller ou laisser traîner ; une autorisation se révoque d'un clic ; l'écriture exige l'accord explicite de l'utilisateur. | `US.md` |
| D4 | Les outils appellent les services, pas l'API HTTP | Pas de second chemin d'accès ; l'autorisation vit au même endroit. | `US.md` |
| D5 | Un seul outil d'écriture : `create_backtest` (droit `write`, limite du plan, idempotent) | Le plus petit usage utile ; le reste reste en lecture. | `US.md` |
| D6 | Offre Pro seulement, limite de requêtes par assistant connecté | Coût et abus ; plan lu côté serveur (V2-02). | `US.md` |
| D7 | Journal d'audit de chaque appel d'outil (assistant, outil, date, issue), sans les données | Traçabilité sans stocker de contenu sensible. | `US.md` |
| D8 | Résultats limités et paginés ; aucune donnée d'un autre utilisateur, jamais | Taille des réponses et isolation. | `US.md` |
| D9 | Aucune API publique ni clé API : seul le serveur MCP expose Azimut à l'extérieur | Surface d'attaque minimale ; l'usage ciblé est un assistant IA. | `README.md` |

## Écarts au plan

Révision du 2026-12-22 : plan comparé au code et à la documentation. Le spike (T-01) précède maintenant la table (T-02) : les tables dépendent de son choix. T-03 et T-08 (8 points) découpées : T-13 (cycle de vie des jetons) et T-14 (page de consentement). T-11 (tests seuls, 5 points) retirée : chaque tâche porte ses tests (règle `AGENTS.md`). Ajouté : adresses `/.well-known` et ingress, retour vers le consentement après connexion, plan Pro vérifié à chaque appel, clé d'idempotence enregistrée. Total de 55 à 50 points.

Vérifié le 2026-12-22 : la [spécification MCP du 2026-07-28](https://modelcontextprotocol.io/specification/latest/basic/authorization) exige les métadonnées de ressource protégée (RFC 9728), OAuth 2.1 et des jetons émis pour ce serveur seulement ; elle préfère les documents de métadonnées de client et déclare l'enregistrement dynamique obsolète. Le [plugin MCP de better-auth](https://www.better-auth.com/docs/plugins/mcp) fournit découverte, consentement et tables OAuth (`oauthClient`, `oauthAccessToken`, `oauthRefreshToken`, `oauthConsent`…) ; sa documentation ne dit pas si les jetons sont hachés (D3).

À trancher : l'ADR 0010 (`proposed`) décrit encore un « jeton personnel haché, montré une seule fois », contraire à D3 et D9.

## Bilan

Clôture seulement.

## Fichiers

- [`US.md`](US.md) — user stories et critères d'acceptation
- [`TASKS.md`](TASKS.md) — tâches, points, dépendances
