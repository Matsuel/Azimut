# Azimut

Monorepo Bun (`workspaces`: `apps/*`, `packages/*`). Laboratoire de portefeuille simulé (backtest, risque, optimisation), piloté par événements Kafka. Vision complète : `README.md`.

Ces règles sont **strictes** : un écart doit être justifié dans le résumé rendu à l'utilisateur. Les règles mécaniques (SQL brut, `process.env`, tailles, clés FR/EN…) sont bloquées par `bun run verify` (hook Stop et CI) ; le reste est relu d'après la section « Revue de code » de `CLAUDE.md`. Chaque dossier a son `AGENTS.md` (règles de ses couches) : lis celui du dossier où tu travailles, en plus de celui-ci.

## Règle d'or

**Respecter les conventions déjà en place.** Avant d'écrire du code, lis 2-3 fichiers voisins de la même couche et copie leur forme (nommage, imports, indentation, exports, gestion d'erreurs).

- Garde la structure actuelle des dossiers. Une couche ou un dossier nouveau n'apparaît que si aucun existant ne convient.
- Refactor, renommage, reformatage et nouvelle dépendance restent dans le périmètre demandé.
- Pas d'abstraction spéculative, de config pour une valeur fixe, de code mort ni de commentaire qui répète le code. Un commentaire explique un _pourquoi_ (unité, règle métier, piège).
- Une tâche = un diff minimal, lisible, cohérent.

## Structure

| Chemin | Rôle |
| --- | --- |
| `apps/core-backend` | API Express 5 + Prisma + better-auth (port 8000). **Référence d'architecture backend**, accès à la base du domaine (`trading`). |
| `apps/notification-service` | API Express 5 + consumer Kafka (port 8002) avec **sa propre base** `notifications` (Prisma) : enregistre les notifications de `notification.requested`, les expose derrière le proxy de core-backend et les pousse en SSE. |
| `apps/backtest-engine` | Worker Kafka sans base, sans API (seules ses sondes écoutent, port 8003) : consomme `backtest.requested`, lit les cours auprès de market-service, calcule, publie le résultat. |
| `apps/risk-engine` | Worker Kafka sans base, sans API (seules ses sondes écoutent, port 8004) : consomme `backtest.completed`, lit les cours auprès de market-service, calcule le risque (corrélations, VaR/CVaR, contributions), publie `risk.completed`. |
| `apps/market-service` | **Seul service qui appelle yahoo-finance2** (port 8001, cache mémoire) : appelé via le proxy de core-backend pour le web, directement par backtest-engine pour les cours d'un backtest. |
| `apps/web` | Next.js 16 (App Router) + React 19 + Tailwind 4 + shadcn/base-ui. N'appelle que core-backend. |
| `packages/contracts` | Schémas zod et topics partagés entre services. |
| `packages/kafka` | `KafkaClient`, `KafkaProducer`, `KafkaConsumer`, `createKafkaEvent`. |
| `packages/utils` | `Logger` partagé, `onShutdown`, `DAY_MS`, `round`, `TRADING_DAYS_PER_YEAR`, PRNG seedé (`mulberry32`, `standardNormal`), change (`fxPairSymbol`, `rateOn`), calendrier de simulation (`periodKey`, `businessDays`, `estimateSchedule`), rôle administrateur (`hasAdminRole`, importé par le web via `@azimut/utils/roles`). |
| `packages/market-client` | `MarketClient` : cours et dividendes lus auprès de market-service (clé interne, délai, seconde tentative, réponse validée par le contrat) pour backtest-engine et risk-engine. |
| `packages/http` | Socle des services Express : `AppError` et sous-classes, `RouteDescriptor`/`registerRoutes`, `errorMiddleware`, sondes (`registerProbes`, `startProbeServer`, `kafkaCheck`). |
| `roadmap/` | Suivi des features : un dossier par feature (`README.md`, `US.md`, `TASKS.md`), maintenu avec le skill `feature-roadmap`. Le `README.md` d'une feature porte ses décisions (`D<n>`, écrans modifiés) : il se lit en entier avec ses cadres Figma avant d'en coder la première ligne (skill `implementer-feature`), et toute décision prise en conversation s'y écrit au moment où elle est prise. |
| `docs/adr/` | Décisions d'architecture (ADR) : pourquoi le système est fait ainsi. **Lis l'index avant de toucher à l'architecture, à un contrat ou à une règle de propriété** ; une décision `accepted` ne se contourne pas sans un nouvel ADR qui la remplace (format et critères dans `docs/adr/README.md`). |
| `docs/titre/` | Dossier du titre RNCP39583 : matrice des 34 compétences, matière des livrables (faits et manques, jamais les textes rendus), cahier de recettes, fiches d'anomalie. Tenu par le skill `rapport-titre` (voir « Dossier du titre »). |

## Responsabilités : qui calcule quoi

Chaque valeur a **un seul propriétaire**. Le propriétaire la calcule, la stocke et l'expose ; les autres la lisent.

| Propriétaire | Responsabilité |
| --- | --- |
| `backtest-engine/engine/` | Tout calcul de simulation : valeur, montant investi, rendement, drawdown, ordres, courbes. Pur et testé. |
| `risk-engine/engine/` | Tout calcul de risque : corrélations, VaR/CVaR, contributions, concentration. Pur et testé. |
| `core-backend/services/` | Règles métier : autorisation, transitions de statut, invariants (« une exécution active à la fois »), mapping entrée → DTO, publication d'événements. Seul écrivain de la base `trading` (la base `notifications` appartient à `notification-service`). |
| `notification-service/` | Notifications : enregistrement idempotent (`dedupKey`), liste, compteur, lu / non lu, flux SSE, purge à 90 jours. Seul écrivain de la base `notifications`. |
| `packages/contracts` | Forme et unités des données échangées entre services. |
| `web` | **Affichage** des valeurs reçues de l'API. |

Le web se limite à : formater (devise, date, durée entre deux timestamps), convertir une unité (ratio `0,342` → `34,2 %`), trier/filtrer pour l'affichage, gérer l'état d'interface. Quand l'écran a besoin d'une valeur métier absente de l'API (un total, une métrique, une règle), **ajoute-la côté backend** (engine → contrat → base → API), puis affiche-la. Test rapide : si deux clients différents devaient montrer le même chiffre, ce chiffre vient du backend.

## Catalogues d'usage

Chaque app qui expose quelque chose de réutilisable tient un **catalogue** : comment l'utiliser, sans relire son code.

| Catalogue | Contenu |
| --- | --- |
| `apps/core-backend/API.md` | Routes HTTP appelées par le web : méthode, chemin, auth, entrée, réponse, erreurs, effets (événements publiés), appelant web. |
| `apps/market-service/API.md` | Routes internes relayées par le proxy de core-backend. |
| `apps/web/COMPONENTS.md` | Gabarits d'entrée, sommaire de tout le catalogue web, composants partagés (`components/`), champs de formulaire, formatters de `lib/format.ts`. |
| `apps/web/src/features/<domaine>/COMPONENTS.md` | Exports publics d'une feature web (écrans, sections, `api.ts`, `hook.ts`, `schema.ts`, `constants.ts`, `utils.ts`, `column.tsx`, `types.ts`), référencés par le sommaire de `apps/web/COMPONENTS.md`. |

- **Lis le catalogue d'abord** : avant d'appeler une route, d'utiliser un composant ou d'en créer un, consulte le catalogue concerné. Il fait foi pour l'usage (props, body, réponses).
- **Documente dès la création** : créer, modifier ou supprimer une route ou un composant catalogué met à jour son entrée dans le même diff, selon le gabarit écrit en tête du catalogue.
- Catalogue et code divergent → le code fait foi ; corrige l'entrée dans ton diff.

## Rangement : une signification, un seul endroit

- **Cherche avant de créer** : catalogue d'usage, puis `grep` du nom ou de la valeur. Un helper, une constante ou un composant équivalent existe → réutilise-le ou étends-le.
- **Constantes** : une valeur métier écrite deux fois (statuts, devise, topic, fréquence) devient une constante nommée dans `constants/` (backend) ou `features/<domaine>/constants.ts` (web).
- **Types** : un type qui décrit une donnée d'un contrat ou de Prisma en est **dérivé** (`z.infer`, `Pick`, `Omit`, `Prisma.XGetPayload`), jamais recopié champ par champ.
- **Helpers** : un helper vit dans la couche de sa responsabilité (formatage web → `lib/format.ts`, helper de domaine → `features/<domaine>/utils.ts`, calcul → `engine/`). Code partagé entre apps → `packages/*`, importé par `@azimut/<nom>` ; jamais d'import relatif entre apps.
- **Fichiers** : un fichier = une responsabilité, nommé `<domaine>.<couche>.ts` côté backend. `index.ts` (backend) et `page.tsx` (web) ne font que câbler/composer.

## Contrats et événements Kafka

- Enveloppe `KafkaEvent<T>` (`eventId`, `eventType`, `occurredAt`, `version`, `payload`) via `createKafkaEvent` ; topics `domaine.action` en constantes dans `packages/contracts`.
- Kafka est **at-least-once** : tout consommateur est idempotent (transitions gardées par statut côté core-backend). Un message invalide est loggué et ignoré, jamais une cause de crash. Un handler qui lève (base indisponible…) est loggué avec `topic`, `partition` et `offset` par `KafkaConsumer`, puis l'exception repart à kafkajs, qui rejoue le message. Après `MAX_HANDLER_ATTEMPTS` échecs, le message part dans `<topic>.dlq` et la partition avance ; une panne passagère, reconnue par l'`isTransient` que chaque service donne à son `KafkaConsumer`, ne compte pas (ADR 0014). Un nouveau topic se déclare dans `deploy/charts/kafka/values.yaml` avec sa file `.dlq`.
- `notification.requested` : publié par core-backend après chaque transition gardée qui a modifié une ligne, consommé par `notification-service`. Il porte un type et des valeurs chiffrées, jamais de texte rendu ; `dedupKey` métier unique côté service.
- Changer un contrat = mettre à jour producteur **et** consommateur dans le même diff, puis signaler à l'utilisateur de redémarrer les services concernés.
- Chaque champ numérique d'un contrat documente son unité en commentaire (ratio, devise, date `YYYY-MM-DD`).

## Conventions communes

- **Tests** : dossier `test/` à la racine de chaque app, fichiers `<sujet>.test.ts`, lancés par `bun test` depuis l'app. Variables d'env factices dans `test/setup.ts` (préchargé par `bunfig.toml`) : un test n'ouvre aucune connexion (base, Kafka). Un repository se teste sur la base `trading_test` (jamais `DATABASE_URL`, forcée par `test/setup.ts` ; `describeWithDb`, vidée entre les tests, tests ignorés si PostgreSQL est éteint). Un service se teste avec un faux repository assigné à `service.repo` ; une route avec `startApp` de `@azimut/http/testing` (vrai Express, service espionné par `spyOn(Service.prototype, …)` restauré en `afterAll`) ; un hook ou composant web avec `@testing-library/react` (`test/render.tsx` fournit le provider de langue). Un comportement ajouté ou une transition modifiée a son test dans le même diff : écris-le **sans attendre qu'on le demande**, dans le fichier de test du sujet s'il existe (`grep` du symbole dans `test/`), sinon dans un nouveau `<sujet>.test.ts`. le hook Stop (`verify --hook`) bloque un diff qui touche du code testable sans toucher `test/` dans le même workspace ; une absence voulue (refactor pur, affichage seul) se justifie dans le résumé.
- **Tests E2E** (Playwright) : `apps/web/e2e/*.e2e.ts`, lancés par `bun run e2e` (racine) contre une stack jetable (`apps/web/e2e/stack.ts` : PostgreSQL et Kafka de `e2e/docker-compose.yml`, services Bun, faux market-service à cours fixes, web buildé ; Docker requis) ; job `e2e` de la CI. Un parcours utilisateur ajouté ou modifié (écran, formulaire, navigation, événement Kafka visible à l'écran) étend le spec de son domaine dans le même diff ; une route ou un écran de market-service ajoute sa réponse à `e2e/fake-market.ts`. Les E2E vérifient que chaque étape arrive à l'écran, jamais les chiffres exacts (tests des engines). Trop lents pour le hook Stop : lance-les avant la PR quand un parcours change.
- **Test de reprise** : `bun run resilience` (racine, Docker requis, `apps/web/e2e/resilience.ts`) tue `backtest-engine` au milieu de simulations sur la même stack jetable et vérifie qu'aucun résultat n'est perdu ni doublé. Hors CI : lance-le quand un consommateur, `packages/kafka` ou l'expiration des exécutions change. Jamais en même temps que `bun run e2e` (mêmes ports).
- **Charge et pannes** : `bun run load` (k6 et Docker requis, `deploy/load/simulations.js` lancé par `apps/web/e2e/load.ts`) envoie des simulations sur la stack jetable, cours fictifs ; `bun run chaos` rejoue la même charge en tuant Kafka, puis PostgreSQL, et échoue si une simulation acceptée n'a pas son résultat. À relancer quand la reprise, un consommateur ou un producteur change ; mesures datées dans `docs/resilience.md`.
- **Alertes** : `bun run alerts` (Docker requis, `apps/web/e2e/alerts.ts`) arrête des services de la stack jetable et vérifie les messages envoyés par Grafana à un faux Discord. À relancer quand `deploy/alerts/` ou une métrique change ; une règle nouvelle a sa page dans `deploy/runbooks/`, seuil justifié compris.
- **Jeu de démo** : `bun run seed` (`apps/core-backend/prisma/demo.ts`) crée par l'API le compte et les simulations de `docs/demo.md` ; toute donnée d'exemple s'y ajoute, il n'y a pas de second seed. `bun run demo:video` enregistre la démonstration sur la stack jetable (`apps/web/e2e/.demo/`, hors Git).

- **Bun partout** : `bun install`, `bun run <script>`, `bun <file>`, `bun test`, `bunx`. Bun charge `.env` : pas de `dotenv`.
- TypeScript `strict`, ESM. `import type` pour les types (`verbatimModuleSyntax`). Pas de `any` dans le nouveau code.
- Indentation 4 espaces dans les apps backend et packages ; `web` est formaté par Biome (`bun run format` dans `apps/web`).
- Logs via `Logger.here()` de `@azimut/utils`.
- **Documentation des fonctions** : chaque fonction ou composant exporté dont le rôle ne se lit pas dans son nom porte un JSDoc `/** */` : ce qu'il fait, unités, cas limites (`null`, erreur levée). Pas de JSDoc qui paraphrase la signature.
- **Résultats stockés qui évoluent** : un champ ajouté à un résultat déjà en base est nullable (ou `@default`) côté Prisma et optionnel côté web ; l'écran affiche `<Dash />` ou masque la légende pour un résultat antérieur, sans recalculer la valeur.
- Validation des entrées, messages et env avec `zod`.
- **Base de données : Prisma Client uniquement** (`findMany`, `count`, `groupBy`, `$transaction`…), jamais de SQL écrit à la main (`$queryRaw`, `$executeRaw`, `Prisma.sql` et leurs variantes `Unsafe`). Une requête que l'API Prisma ne sait pas exprimer se règle par le modèle (relation ou champ dénormalisé, maintenu dans le repository), pas par du SQL. Seule exception : le SQL des fichiers de migration (`prisma/migrations/`), y compris un backfill de données.
- Ne commit jamais de `.env` ni de secret. `process.env` ne se lit que dans `env.ts` de l'app ; exception : les packages sans app hôte (`packages/utils` : `LOG_LEVEL`, `NODE_ENV` ; `packages/kafka` : `KAFKA_*`).
- **Cycle de vie** : chaque process lit son port dans `env.ts`, démarre dans un `main().catch(…)` qui met `process.exitCode = 1` (`process.exit(1)` si le serveur écoute déjà : sinon il garde le process en vie à moitié démarré), et enregistre ses fermetures avec `onShutdown` de `@azimut/utils` (`SIGTERM`/`SIGINT`). Chaque service expose `GET /liveness` (toujours `200`, aucune dépendance) et `GET /readiness` (`200` ou `503` avec `checks`, dépendances déclarées par le service lui-même) via `registerProbes` ou, pour un worker Kafka, `startProbeServer` sur `HEALTH_PORT` (`@azimut/http`) : lues par la page Monitoring et par les probes Kubernetes.

## Commandes

```bash
bun install
bun run dev            # API + market + web + backtest-engine + risk-engine
bun run dev:backend    # core-backend seul
bun run dev:web        # web seul
bun run dev:backtest   # backtest-engine seul
bun run dev:risk       # risk-engine seul
docker build --build-arg APP=core-backend -t azimut-core-backend .   # image d'un service Bun (contexte = racine)
docker build -f apps/web/Dockerfile --build-arg NEXT_PUBLIC_API_URL=<url>/api -t azimut-web .
```

Les images sont construites par `.github/workflows/images.yml` (PR : build et test ; push sur `develop` et `main` : publication sur GHCR, tag = SHA). Pas de `.env` dans une image : la configuration arrive à l'exécution.

## Dette technique

`TECH-DEBT.md` (racine) est le registre de la dette connue. **Tu l'écris toi-même, sans attendre qu'on te le demande** : dès que tu repères une dette que ton diff ne règle pas, tu ajoutes une ligne dans le même diff.

- **Est une dette** : un contournement ou un `TODO` que tu laisses, un test ou une doc que tu n'écris pas faute de périmètre, une duplication ou un écart aux règles de ce fichier que tu constates hors de ton périmètre, un risque (sécurité, perte de données, blocage) que tu aperçois, un seuil de taille dépassé que tu ne découpes pas.
- **N'est pas une dette** : ce que ton diff corrige, une préférence de style, une idée de feature (elle va dans `roadmap/`).
- **Format** : `TD-NN` suivant, gravité (`haute`, `moyenne`, `basse`), zone, ce qui est faux et pourquoi ça coûte, `fichier:ligne`, correction proposée, effort (S, M, L). Cherche d'abord une ligne existante (`grep` du fichier ou du symbole) : complète-la plutôt que d'en ouvrir une seconde.
- **Une dette corrigée** passe dans le tableau « Fermée » (id, date, commit) dans le diff qui la corrige. Une ligne devenue fausse est corrigée ou supprimée.
- Le résumé rendu à l'utilisateur liste les `TD-NN` ajoutés ou fermés.

## Dossier du titre

Le projet est évalué pour un titre professionnel : une preuve notée au moment où elle naît ne se reconstitue pas. **Tu lances le skill `rapport-titre` toi-même, sans attendre qu'on te le demande**, avant la PR d'une feature ou d'un correctif, à la détection d'une anomalie, à l'acceptation d'un ADR et à la publication d'une version. Il met à jour `docs/titre/` et `CHANGELOG.md` dans la même branche.

- Tu rassembles, le candidat rédige : des faits et des idées en listes, aucun texte prêt à rendre. Les livrables rédigés et le budget chiffré restent hors de ce dépôt public.
- Chaque affirmation cite sa source ; un fait qui n'a pas eu lieu s'écrit `À COMPLÉTER : …`, une mise en situation `[FICTIF]`.
- Le résumé rendu à l'utilisateur liste les compétences dont l'état change.

## Parcours métier avant la maquette

Une feature qui modélise un métier financier (structuration, risque, options, devises) commence par son **parcours métier** : 5 lignes décrivant ce que fait le vrai professionnel, étape par étape (entrées saisies, valeurs calculées, ce qui varie, ce qui est lu sur le marché). L'utilisateur le valide, il s'écrit dans le `README.md` de la feature, puis la maquette et le code suivent. Une valeur calculée ne se demande jamais à l'utilisateur, et inversement.

## Avant de rendre la main

Lance `bun run verify` (le hook Stop le lance aussi) : tsc, lint, format et tests des workspaces touchés, plus les règles mécaniques. Corrige chaque ✗ ; corrige ou justifie chaque ⚠ dans le résumé. Vérifie ensuite à la main ce que le script ne juge pas :

1. Responsabilités : le diff web ne contient que de l'affichage ; tout nouveau calcul vit chez son propriétaire.
2. Rangement : aucune constante, helper ou type dupliqué introduit (`grep` les nouveaux noms et littéraux).
3. Catalogues : chaque route ou composant catalogué créé, modifié ou supprimé a son entrée à jour.
4. Diff relu : rien hors périmètre, aucun fichier généré ou de debug oublié.
5. Dette : toute dette repérée et non corrigée a sa ligne dans `TECH-DEBT.md` ; toute dette corrigée y est fermée.
6. Preuve de rendu : l'app tourne, chaque route ou écran modifié est chargé, et `/verifier-rendu` a mesuré chaque écran touché contre sa maquette (ou sa taille d'écran). Un bug visuel corrigé se prouve de la même façon, avant de le dire corrigé. Le résumé liste ce qui n'a pas pu être mesuré et pourquoi : « terminé » n'est écrit qu'avec cette preuve.
