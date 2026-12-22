# V2-09 · Serveur MCP — Tâches

> Décisions : `README.md`. Échelle de points, statuts et définition de terminé commune : [`roadmap/README.md`](../README.md). Points prévus.

## Synthèse

| Tâche | Titre | US | Couche | Priorité | Points | Dépend de | Commits |
| --- | --- | --- | --- | --- | --- | --- | --- |
| T-01 | Spike : SDK MCP, transport HTTP, essai avec un client standard | US-02 | doc | MUST | 3 | — | — |
| T-02 | Prisma : `McpGrant` (autorisation d'un assistant), migration | US-01 | core-backend | MUST | 3 | T-01 | — |
| T-03 | Service d'autorisation : consentement, droits, offre Pro | US-01 | core-backend | MUST | 5 | T-02 | — |
| T-04 | Routes d'autorisation (OAuth du protocole MCP), liste et révocation, `API.md` | US-01 | core-backend, deploy | MUST | 5 | T-13 | — |
| T-05 | Serveur MCP monté sur core-backend, registre d'outils, autorisation OAuth | US-02 | core-backend | MUST | 5 | T-13 | — |
| T-06 | Outils de lecture : backtests, risque, projection, produits | US-02 | core-backend | MUST | 5 | T-05 | — |
| T-07 | Outil `create_backtest` : droit `write`, limite du plan, idempotence | US-03 | core-backend | MUST | 5 | T-05 | — |
| T-08 | Web : Paramètres > Assistants IA, révocation | US-01 | web | MUST | 3 | T-04 | — |
| T-09 | Limite de requêtes par assistant connecté et écriture dans le journal d'audit (V3-07) | US-04 | core-backend | MUST | 3 | T-05 | — |
| T-10 | Textes FR/EN et guide de connexion d'un client | US-01, US-04 | web | MUST | 2 | T-08, T-14 | — |
| T-12 | E2E : connecter un assistant, appeler un outil, révoquer | US-04 | web | SHOULD | 3 | T-06, T-08, T-14 | — |
| T-13 | Jetons d'accès et de rafraîchissement : hachage, rotation, expiration, révocation | US-01 | core-backend | MUST | 3 | T-03 | — |
| T-14 | Web : page de consentement | US-01 | web | MUST | 5 | T-04 | — |

**Total** : 50 points — MUST 47, SHOULD 3.

| Lot | Tâches | Points |
| --- | --- | --- |
| 1. Accès sécurisé | T-01, T-02, T-03, T-04, T-08, T-10, T-13, T-14 | 29 |
| 2. Outils | T-05, T-06, T-07 | 15 |
| 3. Maîtrise | T-09, T-12 | 6 |

**Chemin critique** (27 points) : T-01 → T-02 → T-03 → T-13 → T-04 → T-14 → T-12. La tâche la plus risquée est T-01 : le comportement du SDK avec le flux d'autorisation OAuth et le choix du plugin better-auth conditionnent T-02 à T-05.

**Parallélisable** : T-04 et T-05 après T-13 ; T-08 et T-14 après T-04 ; T-06, T-07 et T-09 après T-05.

## Graphe des dépendances

```mermaid
flowchart LR
    T01[T-01] --> T02[T-02]
    T02[T-02] --> T03[T-03]
    T03[T-03] --> T13[T-13]
    T13[T-13] --> T04[T-04]
    T13[T-13] --> T05[T-05]
    T05[T-05] --> T06[T-06]
    T05[T-05] --> T07[T-07]
    T04[T-04] --> T08[T-08]
    T05[T-05] --> T09[T-09]
    T08[T-08] --> T10[T-10]
    T04[T-04] --> T14[T-14]
    T14[T-14] --> T10[T-10]
    T14[T-14] --> T12[T-12]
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
- [ ] Choix noté : plugin MCP de better-auth ou implémentation minimale du flux OAuth ; avec le plugin, vérifier le stockage haché des jetons (D3), la révocation immédiate et les tables créées.
- [ ] Après validation, ADR 0010 mis en accord avec D3 (il décrit un jeton personnel montré une seule fois).
- [ ] Taille de la dépendance et version du SDK notées.

### T-02 · Prisma : `McpGrant` (autorisation d'un assistant), migration

- **US** : US-01 · **Priorité** : MUST · **Points** : 3 · **Dépend de** : T-01 · **Commits** : —
- **Fichiers** : `apps/core-backend/prisma/schema.prisma`, `migrations/`, `repositories/account.repository.ts`, `test/`

Critères d'acceptation :
- [ ] `McpGrant` : utilisateur, assistant (nom), empreintes des jetons, droits, expiration, dernière utilisation, révocation. Si le plugin est retenu, ses tables remplacent les empreintes.
- [ ] Suppression en cascade avec l'utilisateur ; la réinitialisation des données garde `User`, elle supprime donc les autorisations explicitement dans `AccountRepository.deleteUserData` ; test.

### T-03 · Service d'autorisation : consentement, droits, offre Pro

- **US** : US-01 · **Priorité** : MUST · **Points** : 5 · **Dépend de** : T-02 · **Commits** : —
- **Fichiers** : `apps/core-backend/services/mcp-grant.service.ts`, `repositories/`, `test/`

Critères d'acceptation :
- [ ] Consentement : l'utilisateur doit avoir une session ; les droits accordés ne dépassent pas ceux demandés ; `read` seul par défaut.
- [ ] Plan Pro vérifié à la création et à chaque appel ; autorisation et révocation écrites au journal d'audit (V3-07).
- [ ] Tests : droits réduits, offre gratuite, retour à l'offre gratuite.

### T-13 · Jetons d'accès et de rafraîchissement : hachage, rotation, expiration, révocation

- **US** : US-01 · **Priorité** : MUST · **Points** : 3 · **Dépend de** : T-03 · **Commits** : —
- **Fichiers** : `apps/core-backend/services/mcp-grant.service.ts`, `middleware/`, `test/`

Critères d'acceptation :
- [ ] Jetons aléatoires forts, jamais stockés en clair, comparaison à temps constant ; jeton d'accès court, jeton de rafraîchissement rotatif ; aucun secret n'est jamais renvoyé à l'interface.
- [ ] Un jeton émis pour un autre serveur est refusé ; un jeton de rafraîchissement déjà utilisé révoque l'autorisation.
- [ ] Tests : invalide, expiré, révoqué = `401`.

### T-04 · Routes d'autorisation (OAuth du protocole MCP), liste et révocation, `API.md`

- **US** : US-01 · **Priorité** : MUST · **Points** : 5 · **Dépend de** : T-13 · **Commits** : —
- **Fichiers** : `apps/core-backend/routes/mcp-auth/`, `controller/`, `API.md`, `test/`, `deploy/charts/web/templates/ingress.yaml`

Critères d'acceptation :
- [ ] Points d'entrée de découverte, d'autorisation et d'échange de jetons du protocole ; `GET` et `DELETE` des autorisations de l'utilisateur ; aucun secret en réponse ; test de route.
- [ ] Les métadonnées `/.well-known/*` (ressource protégée et serveur d'autorisation) répondent à la racine de l'hôte, y compris derrière l'ingress ; un appel sans jeton reçoit `401` avec leur adresse dans `WWW-Authenticate`.
- [ ] Un document de métadonnées de client n'est lu qu'en HTTPS, hors adresses privées, avec taille et délai bornés ; adresse de retour comparée exactement ; limite de débit sur ces routes.

### T-08 · Web : Paramètres > Assistants IA, révocation

- **US** : US-01 · **Priorité** : MUST · **Points** : 3 · **Dépend de** : T-04 · **Commits** : —
- **Fichiers** : `apps/web/src/features/settings/`, `messages/`, `COMPONENTS.md`, `test/`

Critères d'acceptation :
- [ ] Écran conforme à la maquette `50` ; l'adresse du serveur est copiable, aucun secret n'est affiché ; états chargement, vide, erreur et offre gratuite ; révocation confirmée.

### T-14 · Web : page de consentement

- **US** : US-01 · **Priorité** : MUST · **Points** : 5 · **Dépend de** : T-04 · **Commits** : —
- **Fichiers** : `apps/web/src/app/mcp/`, `apps/web/src/features/mcp/`, `apps/web/src/lib/routes.ts`, `messages/`, `COMPONENTS.md`, `test/`

Critères d'acceptation :
- [ ] Écran conforme à la maquette `50.1` : nom et adresse de l'assistant, droits demandés, « Autoriser » ou « Refuser » ; le nom vient de l'assistant, il est affiché comme non vérifié.
- [ ] Sans session : connexion puis retour à la même demande ; `safeRedirect` accepte cette page et refuse toujours une adresse externe.
- [ ] Demande expirée, déjà traitée ou offre gratuite : message clair ; la page ne s'affiche pas dans un cadre d'un autre site.

### T-10 · Textes FR/EN et guide de connexion d'un client

- **US** : US-01, US-04 · **Priorité** : MUST · **Points** : 2 · **Dépend de** : T-08, T-14 · **Commits** : —
- **Fichiers** : `apps/web/messages/fr.json`, `en.json`

Critères d'acceptation :
- [ ] Clés FR et EN identiques ; exemple de connexion d'un client avec l'adresse du serveur et description du consentement.

## Lot 2. Outils

### T-05 · Serveur MCP monté sur core-backend, registre d'outils, autorisation OAuth

- **US** : US-02 · **Priorité** : MUST · **Points** : 5 · **Dépend de** : T-13 · **Commits** : —
- **Fichiers** : `apps/core-backend/mcp/`, `index.ts`, `package.json`, `AGENTS.md`, `test/`

Critères d'acceptation :
- [ ] SDK officiel ajouté (D2) ; point d'entrée HTTP authentifié par l'autorisation de l'assistant ; registre d'outils avec descriptions ; en-tête `Origin` vérifié ; point d'entrée derrière un flag (V1-27).
- [ ] Une erreur métier (`AppError`) devient une erreur d'outil avec son code, sans détail interne ; la couche `mcp/` est décrite dans l'`AGENTS.md` de core-backend.
- [ ] Aucun import de `prisma` dans un outil : les outils appellent des services.

### T-06 · Outils de lecture : backtests, risque, projection, produits

- **US** : US-02 · **Priorité** : MUST · **Points** : 5 · **Dépend de** : T-05 · **Commits** : —
- **Fichiers** : `apps/core-backend/mcp/tools/`, `test/`

Critères d'acceptation :
- [ ] Outils validés par `zod`, réponses paginées et bornées ; objets d'un autre utilisateur inexistants.
- [ ] Un test par outil : réponse, entrée invalide, objet d'un autre utilisateur.

### T-07 · Outil `create_backtest` : droit `write`, limite du plan, idempotence

- **US** : US-03 · **Priorité** : MUST · **Points** : 5 · **Dépend de** : T-05 · **Commits** : —
- **Fichiers** : `apps/core-backend/mcp/tools/create-backtest.ts`, `services/`, `prisma/`, `test/`

Critères d'acceptation :
- [ ] Droit `write` exigé ; limite du plan ; flux asynchrone habituel.
- [ ] Clé d'idempotence enregistrée avec le backtest (champ nullable, unique par utilisateur, migration) : un rejeu renvoie le même backtest.
- [ ] Tests : droit insuffisant, limite atteinte, rejeu, deux appels simultanés.

## Lot 3. Maîtrise

### T-09 · Limite de requêtes par assistant connecté et écriture dans le journal d'audit (V3-07)

- **US** : US-04 · **Priorité** : MUST · **Points** : 3 · **Dépend de** : T-05 · **Commits** : —
- **Fichiers** : `apps/core-backend/middleware/`, `services/`

Critères d'acceptation :
- [ ] `express-rate-limit` par assistant connecté ; chaque appel d'outil journalisé (assistant, outil, issue), sans contenu ; dépassement = `429` ; tests.

### T-12 · E2E : connecter un assistant, appeler un outil, révoquer

- **US** : US-04 · **Priorité** : SHOULD · **Points** : 3 · **Dépend de** : T-06, T-08, T-14 · **Commits** : —
- **Fichiers** : `apps/web/e2e/mcp.e2e.ts`

Critères d'acceptation :
- [ ] Consentement d'un assistant factice, appel d'un outil de lecture, révocation puis `401`.
