# V2-09 · Serveur MCP — Tâches

> Décisions : `README.md`. Échelle de points, statuts et définition de terminé commune : [`roadmap/README.md`](../README.md). Points prévus.

## Synthèse

| Tâche | Titre | US | Couche | Priorité | Points | Dépend de | Commits |
| --- | --- | --- | --- | --- | --- | --- | --- |
| T-01 | Spike : SDK MCP, transport HTTP, essai avec un client standard | US-02 | doc | MUST | 3 | — | — |
| T-02 | Prisma : `McpGrant` (autorisation d'un assistant), migration | US-01 | core-backend | MUST | 3 | — | — |
| T-03 | Service d'autorisation : consentement, jetons d'accès et de rafraîchissement hachés, droits, expiration, révocation | US-01 | core-backend | MUST | 8 | T-02 | — |
| T-04 | Routes d'autorisation (OAuth du protocole MCP), liste et révocation, `API.md` | US-01 | core-backend | MUST | 5 | T-03 | — |
| T-05 | Serveur MCP monté sur core-backend, registre d'outils, autorisation OAuth | US-02 | core-backend | MUST | 5 | T-01, T-03 | — |
| T-06 | Outils de lecture : backtests, risque, projection, produits | US-02 | core-backend | MUST | 5 | T-05 | — |
| T-07 | Outil `create_backtest` : droit `write`, limite du plan, idempotence | US-03 | core-backend | MUST | 5 | T-05 | — |
| T-08 | Web : Paramètres > Assistants IA, page de consentement, révocation | US-01 | web | MUST | 8 | T-04 | — |
| T-09 | Limite de requêtes par assistant connecté et écriture dans le journal d'audit (V3-07) | US-04 | core-backend | MUST | 3 | T-05 | — |
| T-10 | Textes FR/EN et guide de connexion d'un client | US-01, US-04 | web | MUST | 2 | T-08 | — |
| T-11 | Tests : authentification, droits, propriété, outils, idempotence | US-02, US-03 | core-backend | MUST | 5 | T-06, T-07 | — |
| T-12 | E2E : connecter un assistant, appeler un outil, révoquer | US-04 | web | SHOULD | 3 | T-08, T-06 | — |

**Total** : 55 points — MUST 52, SHOULD 3.

| Lot | Tâches | Points |
| --- | --- | --- |
| 1. Accès sécurisé | T-01, T-02, T-03, T-04, T-08, T-10 | 29 |
| 2. Outils | T-05, T-06, T-07, T-11 | 20 |
| 3. Maîtrise | T-09, T-12 | 6 |

**Chemin critique** (28 points) : T-02 → T-03 → T-05 → T-06 → T-11. La tâche la plus risquée est T-01 : le comportement du SDK avec le flux d'autorisation OAuth et la forme des réponses conditionnent T-05.

**Parallélisable** : T-02 et T-01 sans dépendance ; T-04 et T-08 après T-03 ; T-06 et T-07 en parallèle après T-05.

## Graphe des dépendances

```mermaid
flowchart LR
    T02[T-02] --> T03[T-03]
    T03[T-03] --> T04[T-04]
    T01[T-01] --> T05[T-05]
    T03[T-03] --> T05[T-05]
    T05[T-05] --> T06[T-06]
    T05[T-05] --> T07[T-07]
    T04[T-04] --> T08[T-08]
    T05[T-05] --> T09[T-09]
    T08[T-08] --> T10[T-10]
    T06[T-06] --> T11[T-11]
    T07[T-07] --> T11[T-11]
    T08[T-08] --> T12[T-12]
    T06[T-06] --> T12[T-12]
```

---

## Lot 1. Accès sécurisé

### T-01 · Spike : SDK MCP, transport HTTP, essai avec un client standard

- **US** : US-02 · **Priorité** : MUST · **Points** : 3 · **Dépend de** : — · **Commits** : —
- **Fichiers** : `roadmap/v2-09-serveur-mcp/README.md` (bilan du spike)

Critères d'acceptation :
- [ ] Un serveur d'essai répond à un client MCP standard ; transport, flux d'autorisation (découverte, enregistrement du client, consentement) et forme des outils notés.
- [ ] Choix noté : plugin MCP de better-auth ou implémentation minimale du flux OAuth.
- [ ] Taille de la dépendance et version du SDK notées.

### T-02 · Prisma : `McpGrant` (autorisation d'un assistant), migration

- **US** : US-01 · **Priorité** : MUST · **Points** : 3 · **Dépend de** : — · **Commits** : —
- **Fichiers** : `apps/core-backend/prisma/schema.prisma`, `migrations/`

Critères d'acceptation :
- [ ] `McpGrant` : utilisateur, assistant (nom), empreintes des jetons, droits, expiration, dernière utilisation, révocation ; écriture dans le journal d'audit de la V3-07, sans contenu.
- [ ] Suppression en cascade avec l'utilisateur (réinitialisation et suppression de compte).

### T-03 · Service d'autorisation : consentement, jetons d'accès et de rafraîchissement hachés, droits, expiration, révocation

- **US** : US-01 · **Priorité** : MUST · **Points** : 8 · **Dépend de** : T-02 · **Commits** : —
- **Fichiers** : `apps/core-backend/services/mcp-grant.service.ts`, `middleware/`, `test/`

Critères d'acceptation :
- [ ] Jetons aléatoires forts, jamais stockés en clair, comparaison à temps constant ; jeton d'accès court, jeton de rafraîchissement rotatif ; aucun secret n'est jamais renvoyé à l'interface.
- [ ] Consentement : l'utilisateur doit avoir une session ; les droits accordés ne dépassent pas ceux demandés.
- [ ] Plan Pro vérifié à la création ; expiré ou révoqué = `401`.

### T-04 · Routes d'autorisation (OAuth du protocole MCP), liste et révocation, `API.md`

- **US** : US-01 · **Priorité** : MUST · **Points** : 5 · **Dépend de** : T-03 · **Commits** : —
- **Fichiers** : `apps/core-backend/routes/mcp-auth/`, `controller/`, `API.md`

Critères d'acceptation :
- [ ] Points d'entrée de découverte, d'autorisation et d'échange de jetons du protocole ; `GET` et `DELETE` des autorisations de l'utilisateur ; aucun secret en réponse ; test de route.

### T-08 · Web : Paramètres > Assistants IA, page de consentement, révocation

- **US** : US-01 · **Priorité** : MUST · **Points** : 8 · **Dépend de** : T-04 · **Commits** : —
- **Fichiers** : `apps/web/src/features/settings/`, `COMPONENTS.md`

Critères d'acceptation :
- [ ] Écrans conformes aux maquettes `50` et `50.1` ; l'adresse du serveur est copiable, aucun secret n'est affiché.

### T-10 · Textes FR/EN et guide de connexion d'un client

- **US** : US-01, US-04 · **Priorité** : MUST · **Points** : 2 · **Dépend de** : T-08 · **Commits** : —
- **Fichiers** : `apps/web/messages/fr.json`, `en.json`

Critères d'acceptation :
- [ ] Clés FR et EN identiques ; exemple de connexion d'un client avec l'adresse du serveur et description du consentement.

## Lot 2. Outils

### T-05 · Serveur MCP monté sur core-backend, registre d'outils, autorisation OAuth

- **US** : US-02 · **Priorité** : MUST · **Points** : 5 · **Dépend de** : T-01, T-03 · **Commits** : —
- **Fichiers** : `apps/core-backend/mcp/`, `package.json`

Critères d'acceptation :
- [ ] SDK officiel ajouté (D2) ; point d'entrée HTTP authentifié par l'autorisation de l'assistant ; registre d'outils avec descriptions.
- [ ] Aucun import de `prisma` dans un outil : les outils appellent des services.

### T-06 · Outils de lecture : backtests, risque, projection, produits

- **US** : US-02 · **Priorité** : MUST · **Points** : 5 · **Dépend de** : T-05 · **Commits** : —
- **Fichiers** : `apps/core-backend/mcp/tools/`

Critères d'acceptation :
- [ ] Outils validés par `zod`, réponses paginées et bornées ; objets d'un autre utilisateur inexistants.

### T-07 · Outil `create_backtest` : droit `write`, limite du plan, idempotence

- **US** : US-03 · **Priorité** : MUST · **Points** : 5 · **Dépend de** : T-05 · **Commits** : —
- **Fichiers** : `apps/core-backend/mcp/tools/create-backtest.ts`, `services/`

Critères d'acceptation :
- [ ] Droit `write` exigé ; limite du plan et idempotence par clé ; flux asynchrone habituel.

### T-11 · Tests : authentification, droits, propriété, outils, idempotence

- **US** : US-02, US-03 · **Priorité** : MUST · **Points** : 5 · **Dépend de** : T-06, T-07 · **Commits** : —
- **Fichiers** : `apps/core-backend/test/`

Critères d'acceptation :
- [ ] Autorisation invalide, expirée, révoquée ; droit insuffisant ; propriété ; rejeu idempotent.

## Lot 3. Maîtrise

### T-09 · Limite de requêtes par assistant connecté et écriture dans le journal d'audit (V3-07)

- **US** : US-04 · **Priorité** : MUST · **Points** : 3 · **Dépend de** : T-05 · **Commits** : —
- **Fichiers** : `apps/core-backend/middleware/`, `services/`

Critères d'acceptation :
- [ ] `express-rate-limit` par assistant connecté ; chaque appel d'outil journalisé (assistant, outil, issue).

### T-12 · E2E : connecter un assistant, appeler un outil, révoquer

- **US** : US-04 · **Priorité** : SHOULD · **Points** : 3 · **Dépend de** : T-08, T-06 · **Commits** : —
- **Fichiers** : `apps/web/e2e/mcp.e2e.ts`

Critères d'acceptation :
- [ ] Consentement d'un assistant factice, appel d'un outil de lecture, révocation puis `401`.
