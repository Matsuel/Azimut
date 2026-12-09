# 35 · Serveur MCP : accéder à Azimut depuis un assistant IA (offre Pro)

- **Statut** : Planifiée
- **Roadmap** : hors « Roadmap annuelle » — demande du 2026-12-08 (après la V2)
- **Période** : à fixer au démarrage
- **Branche / PR** : `feat/35-serveur-mcp`
- **Points** : 50 (MUST 47, SHOULD 3) — prévus
- **Maquettes** : section Figma `773:28636` : `50 · Paramètres · Accès API` (`773:30211`), `50.1 · Créer un jeton` (`773:30580`), `50.2 · Jeton créé, à copier` (`773:30713`) — proposées, à valider
- **Écrans modifiés** : `06 · Paramètres` : onglet « Accès API » — dessiné (`50`, `773:30211`)
- **Dépend de** : 28 (offre Pro, limites par plan), 13, 14 et 21 (données lues). Indépendante de la 34. ; 43 (journal d'audit partagé : la feature écrit dans le journal, elle ne crée pas sa propre table)

## Objectif

Un utilisateur Pro branche son assistant IA habituel (Claude Desktop, un éditeur, un autre client compatible) sur son compte Azimut. L'assistant peut alors lister ses backtests, lire un risque ou une projection, consulter ses produits structurés et, s'il y est autorisé, lancer un backtest : « compare mon dernier backtest 60/40 avec le 80/20 ». L'utilisateur garde la main : un jeton personnel, des droits en lecture par défaut, révocable à tout moment.

## Comment

Un **serveur MCP** (Model Context Protocol, transport HTTP) est monté sur core-backend, qui reste l'unique propriétaire des données : chaque outil appelle les services existants, avec la même autorisation et les mêmes règles de propriété que l'API web. Aucun outil ne calcule : il renvoie les valeurs déjà produites. L'authentification passe par un **jeton d'accès personnel** (table `ApiToken`, stocké haché, droits `read` ou `write`, expiration, dernière utilisation). Le SDK officiel du protocole est la seule dépendance ajoutée.

## Décisions

| # | Décision | Raison | Trace |
| --- | --- | --- | --- |
| D1 | Serveur MCP dans core-backend, pas un service séparé | Même base, mêmes services, mêmes règles d'accès ; une extraction reste possible. | `US.md` |
| D2 | SDK TypeScript officiel du protocole MCP | Évite d'écrire et maintenir le protocole ; dépendance justifiée par le cycle de vie. | `US.md` |
| D3 | Jeton personnel haché, montré une seule fois, droits `read` par défaut | Un jeton fuité ne doit ni être relisible en base ni écrire sans l'accord explicite de l'utilisateur. | `US.md` |
| D4 | Les outils appellent les services, pas l'API HTTP | Pas de second chemin d'accès ; l'autorisation vit au même endroit. | `US.md` |
| D5 | Un seul outil d'écriture : `create_backtest` (droit `write`, limite du plan, idempotent) | Le plus petit usage utile ; le reste reste en lecture. | `US.md` |
| D6 | Offre Pro seulement, limite de requêtes par jeton | Coût et abus ; plan lu côté serveur (28). | `US.md` |
| D7 | Journal d'audit de chaque appel d'outil (jeton, outil, date, issue), sans les données | Traçabilité sans stocker de contenu sensible. | `US.md` |
| D8 | Résultats limités et paginés ; aucune donnée d'un autre utilisateur, jamais | Taille des réponses et isolation. | `US.md` |

## Écarts au plan

Aucun (planification).

## Bilan

Clôture seulement.

## Fichiers

- [`US.md`](US.md) — user stories et critères d'acceptation
- [`TASKS.md`](TASKS.md) — tâches, points, dépendances
