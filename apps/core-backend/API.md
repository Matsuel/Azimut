# API core-backend

Catalogue des routes HTTP exposées par core-backend (port 8000) et appelées par le web : comment les appeler sans relire le code. Toute création, modification ou suppression de route met à jour son entrée **dans le même diff que le code**, selon le gabarit ci-dessous. En cas d'écart entre ce fichier et le code, le code fait foi : corrige l'entrée.

## Gabarit d'entrée

````markdown
### METHOD /api/<domaine>/<chemin>

- **Auth** : session better-auth requise (`authMiddleware`) | publique.
- **Entrée** :
  - params : `id` (string, cuid).
  - query : aucune.
  - body : `<schemaZod>` (`interfaces/<domaine>.interface.ts`), champs avec unité.
    ```json
    { "champ": "valeur" }
    ```
- **Réponse** : `200` | `201` | `202` | `204`, forme JSON (types sérialisés : `Decimal` → string, dates → ISO).
  ```json
  { "id": "cm…" }
  ```
- **Erreurs** : `400` → validation ; `401` → pas de session ; `404` → … ; `409` → …
- **Effets** : événement Kafka publié (topic, clé), écritures en base | aucun.
- **Appelant** : `fonction()` de `apps/web/src/features/<domaine>/api.ts`, hook `useX()` de `hook.ts` | aucun.
- **Source** : `routes/<domaine>/<domaine>.routes.ts`, `controller/…`, `services/…`.
````

## Sommaire

- [Conventions communes](#conventions-communes)
- [Auth](#auth) : `ALL /api/auth/{*path}`
- [Market (proxy)](#market-proxy) : `GET /api/market/{search,details/:id,profile/:id,defaults,rates}`
- [Notifications (proxy)](#notifications-proxy) : `GET /api/notifications`, `GET /unread-count`, `GET /stream` (SSE), `POST /read-all`, `POST /:id/read`, `GET`/`PUT /preferences`
- [Portfolio](#portfolio) : `POST`, `GET`, `GET /:id`, `PATCH /:id`, `DELETE /:id`
- [Backtest](#backtest) : `POST`, `POST /preview`, `POST /:id/executions`, `GET /stats`, `POST /batch`, `GET /batch/:batchId`, `POST /batch/:batchId/starts`, `POST /batch/:batchId/executions`, `GET /compare`, `GET /:id`, `GET`
- [Risque](#risque) : `GET /api/risk/:backtestId`, `PUT /api/risk/:backtestId/constraint`
- [Projection](#projection) : `GET /api/projection/:backtestId`
- [Pricing](#pricing) : `POST /api/pricing`, `GET /api/pricing/:id`
- [Produits structurés enregistrés](#produits-structurés-enregistrés) : `POST`, `GET`, `GET /:id`, `PUT /:id`, `PATCH /:id/name`, `POST /:id/issue`, `POST /:id/revalue`, `DELETE /:id` sous `/api/structured-products`
- [Produits structurés](#produits-structurés) : `POST /api/structured/suitability`
- [Compte](#compte) : `POST /api/account/reset`
- [Monitoring (admin)](#monitoring-admin) : `GET /api/admin/monitoring/services`

## Conventions communes

- **Base** : `http://localhost:8000`. Le web appelle via `apiFetch(path)` (`apps/web/src/lib/api.ts`) avec `NEXT_PUBLIC_API_URL=http://localhost:8000/api` : `apiFetch("/backtest")` → `GET /api/backtest`. Cookies envoyés (`credentials: "include"`), CORS limité à `env.WEB_URL` (défaut `http://localhost:3000`, `env.ts`).
- **Ordre d'enregistrement** (`index.ts`) : `GET /liveness` et `GET /readiness` (`registerProbes`), `helmet`, `cors`, limiteur `/api/auth` + `authRouter`, `marketRouter` et `notificationRouter` (avant `express.json()` pour garder le body brut), puis `express.json({ limit: "100kb" })`, `portfolioRouter`, limiteur `/api/backtest` + `backtestRouter`, `riskRouter`, `projectionRouter`, limiteur `/api/pricing` + `pricingRouter`, `accountRouter`, `monitoringRouter`, `errorMiddleware`. Port : `env.PORT` (défaut 8000) ; `env.TRUST_PROXY` (défaut 0) = nombre de reverse proxies devant l'API, pour que les limites de débit comptent par client et non par proxy. Arrêt propre sur `SIGTERM`/`SIGINT` (serveur, consumer et producer Kafka fermés).
- **Santé** (sans auth, hors `/api`, `registerProbes` et `kafkaCheck` de `@azimut/http`) :
  - `GET /liveness` → toujours `200 { "status": "ok" }`, sans toucher aucune dépendance.
  - `GET /readiness` → `200 { "status": "ok", "checks": { "database": "ok", "kafka": "ok" } }` ; `503 { "status": "unavailable", "checks": { … } }` dès qu'un contrôle vaut `"down"`. `database` : la base `trading` répond (`isDbConnected`) ; `kafka` : le consumer (groupe rejoint) et le producer (connecté) sont prêts (`isReady()`). Forme : `readinessResponseSchema` de `@azimut/contracts`.
- **Limites de débit** (par IP, fenêtre 60 s, en-têtes `RateLimit-*`) : `POST /api/auth/*` 30 requêtes (les `GET`, dont `get-session` appelé à chaque page, ne comptent pas) ; `POST /api/backtest` et `POST /api/backtest/:id/executions` 20 requêtes (les lectures et `POST /api/backtest/preview` ne comptent pas). Au-delà : `429`. Body JSON refusé au-delà de 100 ko (`413`).
- **Auth** : `authMiddleware` lit la session better-auth depuis les en-têtes (cookie, ou `Authorization: Bearer` via le plugin `bearer`) et pose `req.userId` et `req.userRole`. `freshAuthMiddleware` fait de même sans le cache de session de 5 min (routes admin, devant `requireAdmin` : rôle sans `admin` → `403`). Sans session : `401 { "error": "Unauthorized", "code": "UNAUTHORIZED" }`.
- **Erreurs** : toute `AppError` est rendue par `error.middleware` en `{ "error": "<message anglais>", "code": "<CODE>", ...data }` avec son statut. Toute autre exception : `500 { "error": "Internal server error", "code": "INTERNAL_ERROR" }`. Le backend ne connaît pas la langue : `error` sert aux logs, le web traduit `code` (`errors.<code>` des dictionnaires, repli `errors.generic`). Les exemples ci-dessous omettent `code` ; il vaut :

  | Code | Statut | Cas |
  | --- | --- | --- |
  | `UNAUTHORIZED` | 401 | pas de session |
  | `ACCESS_DENIED` | 403 | ressource d'un autre utilisateur |
  | `SERVICE_UNAVAILABLE` | 502 | market-service ou notification-service injoignable |
  | `INSUFFICIENT_HISTORY` | 502 | panier dont l'historique de cours commun est trop court pour les corrélations (relayé de market-service) |
  | `INTERNAL_ERROR` | 500 | exception inattendue |
  | `INVALID_QUERY` | 400 | query invalide |
  | `INVALID_BODY` | 400 | body invalide (préférences de notification) |
  | `INVALID_BACKTEST` | 400 | body de backtest invalide |
  | `NAME_REQUIRED` | 400 | `name` de portefeuille absent ou vide |
  | `PORTFOLIO_NOT_FOUND` | 404 | portefeuille inexistant |
  | `BACKTEST_NOT_FOUND` | 404 | backtest inexistant |
  | `BACKTEST_NO_RESULT` | 400 | aucune exécution `COMPLETED` (comparaison) |
  | `EXECUTION_IN_PROGRESS` | 409 | dernière exécution `PENDING`/`RUNNING` |
  | `BACKTEST_QUEUE_FAILED` | 500 | publication Kafka impossible |

  Une issue zod personnalisée porte son code dans `params.code` (à côté de `code: "custom"`, `path`, `message`) : `SYMBOLS_NOT_UNIQUE`, `WEIGHTS_NOT_100`, `END_BEFORE_START`, `RECURRING_AMOUNT_REQUIRED`, `RECURRING_AMOUNT_NOT_ALLOWED`, `INITIAL_AMOUNT_NOT_POSITIVE`, `IDS_NOT_DISTINCT`, `START_DATES_NOT_UNIQUE`, `START_TOO_CLOSE_TO_END`, `DATE_TOO_EARLY`, `END_TOO_LATE`, `AMOUNT_TOO_HIGH`. Une issue zod native (`too_small`…) n'a pas de `params.code`. Les codes sont dans `API_ERROR_CODES` (`packages/contracts/src/error.ts`). Côté web, `apiFetch` lève `ApiError` (`status`, `body`, `code`) ; `apiIssues(error)` extrait `{ path, code }` des `issues` d'un `400`.
- **Sérialisation** : `Decimal` Prisma → string (`"0.001"`), `DateTime` → ISO 8601 (`"2026-01-31T00:00:00.000Z"`). Ratios en fraction (`0.342` = 34,2 %).
- **Propriété** : une ressource d'un autre utilisateur → `403 { "error": "Access denied" }` ; inexistante → `404`. Exception : `GET /api/backtest/compare` répond `404` dans les deux cas.

### Pagination

Les routes de liste (`GET /api/portfolio`, `GET /api/backtest`) suivent le contrat de `packages/contracts/src/pagination.ts` (`@azimut/contracts`) :

- **Query** `paginationQuerySchema` : `page` (int ≥ 1, défaut `1`), `pageSize` (int de 1 à 100, défaut `20`), coercés depuis la query string.
- **Réponse** `Paginated<T>` : `data` (éléments de la page), `count` (total des éléments correspondant au filtre, toutes pages confondues), `page`, `pageSize` (valeurs appliquées, défauts compris).
  ```json
  { "data": [], "count": 42, "page": 3, "pageSize": 20 }
  ```
- Page au-delà de la dernière → `200` avec `data: []` et le `count` réel.
- Query invalide (`page=0`, `pageSize=101`, `page=abc`…) → `400 { "error": "Invalid query", "issues": [ZodIssue] }`.

## Auth

### ALL /api/auth/{*path}

- **Auth** : publique (c'est le point d'entrée de l'authentification).
- **Entrée** : définie par better-auth (`lib/auth.ts`) : email + mot de passe (`emailAndPassword`), plugins `admin`, `jwt`, `bearer`. Routeur monté avant `express.json()` : better-auth lit le body brut.
- **Réponse** : définie par better-auth ; la connexion pose le cookie de session (cache cookie de 5 min, `session.cookieCache.maxAge = 300` s).
- **Erreurs** : format better-auth, pas celui de `error.middleware`.
- **Effets** : écritures `User`, `Account`, `Session`, `Verification`, `Jwks` via `prismaAdapter`. Aucun événement Kafka.
- **Appelant** : `authClient` de `apps/web/src/lib/auth.ts` (better-auth/react, `baseURL: "http://localhost:8000"`, `basePath` par défaut `/api/auth`, plugin `adminClient`) :
  - `signIn.email({ email, password })` : `login` de `features/auth/api.ts`, via `useLogin` dans `LoginForm` ;
  - `signUp.email({ name, email, password })` : `register` de `features/auth/api.ts`, via `useRegister` dans `RegisterForm` ;
  - `signOut()` : `components/nav-user.tsx` ;
  - `authClient.getSession(...)` côté serveur : `getSession`/`requireSession`/`isAdmin` de `apps/web/src/lib/session.ts`, utilisés par `apps/web/src/app/app/layout.tsx` et `apps/web/src/app/app/(admin)/layout.tsx`.
- **Source** : `routes/auth/auth.routes.ts`, `controller/auth.controller.ts`, `lib/auth.ts`.

## Market (proxy)

### GET /api/market/search · GET /api/market/details/:id · GET /api/market/profile/:id · GET /api/market/defaults · GET /api/market/rates · GET /api/market/option-inputs · GET /api/market/basket-inputs

- **Auth** : session requise (`authMiddleware`).
- **Entrée** : requête relayée telle quelle (chemin complet `/api/market/...`, query) vers `env.MARKET_SERVICE_URL` (défaut `http://localhost:8001`, `env.ts`). L'en-tête `x-user-id` entrant est supprimé puis remplacé par `req.userId` (anti-usurpation). L'en-tête `x-internal-key` (`INTERNAL_KEY_HEADER`, valeur `INTERNAL_API_KEY`) est ajouté : market-service refuse tout appel qui ne le porte pas.
- **Réponse** : statut et corps de market-service, inchangés. Liste blanche : seules ces sept routes sont relayées ; toute autre (dont `GET /api/market/closes`, réservée à backtest-engine) reçoit la 404 par défaut d'Express. Détail des routes : voir [`apps/market-service/API.md`](../market-service/API.md).
- **Erreurs** : `401` → pas de session ; `502 { "error": "Service unavailable" }` → market-service injoignable ou sans réponse sous 10 s (`proxyTimeout: 10_000`) ; erreurs de market-service relayées avec leur statut.
- **Effets** : aucun.
- **Appelant** : fonctions de `apps/web/src/features/market/api.ts` (détail dans `apps/market-service/API.md`).
- **Source** : `routes/market/market.routes.ts`, `utils/proxy.ts`, `env.ts`.

## Notifications (proxy)

### GET /api/notifications · GET /api/notifications/unread-count · GET /api/notifications/stream · POST /api/notifications/read-all · POST /api/notifications/:id/read · GET /api/notifications/preferences · PUT /api/notifications/preferences

- **Auth** : session requise (`authMiddleware`), flux compris : sans session, `401`.
- **Entrée** : requête relayée telle quelle (chemin complet, query) vers `env.NOTIFICATION_SERVICE_URL` (défaut `http://localhost:8002`, `env.ts`), avec `x-user-id` remplacé par `req.userId` et `x-internal-key` ajouté (même règle que Market). Query de la liste : `category` (`BACKTESTS` | `RISK`), `unread` (`true` | `false`), `page`, `pageSize`.
- **Réponse** : statut et corps de notification-service, inchangés. `GET /api/notifications` → `NotificationList` ; `GET /unread-count` → `{ count }` ; `POST /read-all` et `POST /:id/read` → `204`. `GET`/`PUT /preferences` : préférences de notification de l'utilisateur, corps et réponse définis par notification-service (le `PUT` relaie son body JSON tel quel). `GET /stream` → `text/event-stream` : `: connected` à l'ouverture, `: ping` toutes les 25 s, puis `event: notification` avec une `NotificationView` en JSON ; le web écoute l'événement nommé `notification` (`addEventListener`). Pas de rejeu à la reconnexion. Détail : voir [`apps/notification-service/API.md`](../notification-service/API.md). Liste blanche : toute autre route reçoit la 404 par défaut d'Express.
- **Erreurs** : `401` → pas de session ; `404 NOTIFICATION_NOT_FOUND` → notification inconnue ou d'un autre utilisateur ; `502 { "error": "Service unavailable" }` → service injoignable ou sans réponse sous 10 s (`proxyTimeout: 10_000`). Le flux n'a pas de délai (`proxyTo(url, { stream: true })` : `proxyTimeout: 0`) ; il n'est pas mis en mémoire tampon.
- **Effets** : aucun côté core-backend ; `read` et `read-all` modifient la base `notifications`.
- **Appelant** : `apps/web/src/features/notifications/api.ts` et le flux de la zone `/app`.
- **Source** : `routes/notification/notification.routes.ts`, `utils/proxy.ts`, `env.ts`.

## Portfolio

Réponse `Portfolio` commune :

```json
{ "id": "cm…", "userId": "…", "name": "Principal", "createdAt": "2026-10-28T09:00:00.000Z", "updatedAt": "2026-10-28T09:00:00.000Z" }
```

### POST /api/portfolio

- **Auth** : session requise.
- **Entrée** : body `portfolioSchema` (`interfaces/portfolio.interface.ts`) : `name` string non vide.
  ```json
  { "name": "Principal" }
  ```
- **Réponse** : `201`, `Portfolio` créé.
- **Erreurs** : `400 { "error": "Name is required" }` → body absent ou invalide (`name` absent, vide ou non string ; pas de `issues`) ; `401`.
- **Effets** : écrit un `Portfolio` (`userId` = session). Aucun événement.
- **Appelant** : aucun.
- **Source** : `routes/portfolio/portfolio.routes.ts`, `controller/portfolio.controller.ts`, `services/portfolio.service.ts`.

### GET /api/portfolio

- **Auth** : session requise.
- **Entrée** : query `page`, `pageSize` ([Pagination](#pagination)).
- **Réponse** : `200`, `Paginated<Portfolio>` ([Pagination](#pagination)) : portefeuilles de l'utilisateur, plus récents d'abord (`createdAt desc`).
  ```json
  { "data": [{ "id": "cm…", "name": "Principal", "...": "…" }], "count": 1, "page": 1, "pageSize": 20 }
  ```
- **Erreurs** : `400 { "error": "Invalid query", "issues": [ZodIssue] }` → pagination invalide ; `401`.
- **Effets** : aucun.
- **Appelant** : aucun.
- **Source** : `routes/portfolio/portfolio.routes.ts`, `controller/portfolio.controller.ts`, `services/portfolio.service.ts`.

### GET /api/portfolio/:id

- **Auth** : session requise.
- **Entrée** : params `id` (cuid du portefeuille).
- **Réponse** : `200`, `Portfolio`.
- **Erreurs** : `401` ; `403 { "error": "Access denied" }` → autre propriétaire ; `404 { "error": "Portfolio not found" }`.
- **Effets** : aucun.
- **Appelant** : aucun.
- **Source** : `routes/portfolio/portfolio.routes.ts`, `controller/portfolio.controller.ts`, `services/portfolio.service.ts`.

### PATCH /api/portfolio/:id

- **Auth** : session requise.
- **Entrée** : params `id` ; body `portfolioSchema` (`interfaces/portfolio.interface.ts`) : `name` string non vide, **requis** (pas de mise à jour partielle).
- **Réponse** : `200`, `Portfolio` mis à jour.
- **Erreurs** : `400 { "error": "Name is required" }` → body absent ou invalide ; `401` ; `403 { "error": "Access denied" }` ; `404 { "error": "Portfolio not found" }`.
- **Effets** : met à jour `Portfolio.name`.
- **Appelant** : aucun.
- **Source** : `routes/portfolio/portfolio.routes.ts`, `controller/portfolio.controller.ts`, `services/portfolio.service.ts`.

### DELETE /api/portfolio/:id

- **Auth** : session requise.
- **Entrée** : params `id`.
- **Réponse** : `204`, corps vide.
- **Erreurs** : `401` ; `403 { "error": "Access denied" }` ; `404 { "error": "Portfolio not found" }`.
- **Effets** : supprime le `Portfolio` et, en cascade, ses `TradingAccount`.
- **Appelant** : aucun.
- **Source** : `routes/portfolio/portfolio.routes.ts`, `controller/portfolio.controller.ts`, `services/portfolio.service.ts`.

## Backtest

Formes de réponse communes (`interfaces/backtest.interface.ts`, `prisma/schema.prisma`) :

- **`Backtest`** : `id`, `userId`, `name`, `allocations` (`[{ "id", "backtestId", "symbol", "weight" }]`, `weight` en Decimal string, ratio au pourcent près : `"0.34"` = 34 %, somme = 1 ; ordre non garanti), `startDate`, `endDate` (ISO), `investmentMode` (`"LUMP_SUM"` | `"RECURRING"`), `initialAmount` (Decimal string, devise de saisie), `recurringAmount` (Decimal string | null, montant par versement), `investmentFrequency` (`"DAILY"` | `"WEEKLY"` | `"MONTHLY"` | `"YEARLY"` | null), `rebalanceFrequency` (`"NONE"` | `"MONTHLY"` | `"QUARTERLY"` | `"YEARLY"`, `"NONE"` pour les backtests antérieurs), `feeRate` (Decimal string, fraction : `"0.001"` = 0,1 % par ordre, achat ou vente, D8), `benchmarkSymbol` (string | null, symbole rejoué avec les mêmes versements, dates et frais, D9 ; null sans benchmark et pour les backtests antérieurs), `latestExecutionId` (string | null, id de la dernière exécution créée : sert au filtre `status` et aux stats), `createdAt`, `updatedAt`.
- **`BacktestExecution`** : `id`, `backtestId`, `status` (`"PENDING"` | `"RUNNING"` | `"COMPLETED"` | `"FAILED"` | `"CANCELLED"`), `attempt` (int, 1 pour la première), `startedAt`, `finishedAt` (ISO | null), `error` (string | null, message technique anglais pour les logs), `errorCode` (`"NO_MARKET_DATA"` | `"NOTHING_INVESTED"` | `"ENGINE_FAILED"` | `"EXECUTION_TIMEOUT"` | null ; null pour un échec antérieur à ce champ, traduit par le web via `backtest.executionErrors.<code>`), `createdAt`. Une exécution `PENDING`/`RUNNING` de plus de 15 min passe `FAILED` avec `EXECUTION_TIMEOUT` (balayage toutes les 60 s).
- **Résumé de résultat** (dans `executions[].result`, sans `equityCurve`, `trades`, `holdings`, `dividendEvents`, `lumpSumComparison` ni `benchmark`) : `id`, `executionId`, `finalValue`, `totalInvested` (Decimal string | null, devise, somme des versements), `totalFees` (Decimal string | null, devise, somme des frais des achats et des ventes (D8), déduits de la valeur du portefeuille ; null pour les résultats antérieurs), `profit` (Decimal string | null, devise, valeur finale − total versé ; null pour les résultats antérieurs), `totalReturn` (Decimal string | null, fraction, dividendes réinvestis compris), `priceReturn` (Decimal string | null, fraction : rendement du même backtest sans dividendes ; null pour les résultats antérieurs), `dividendTotal` (Decimal string | null, EUR, dividendes perçus puis réinvestis à l'ex-date sans frais (D1) ; 0 sans dividende, null pour les résultats antérieurs), `dividendGain` (Decimal string | null, EUR, valeur finale − valeur finale du même portefeuille sans dividendes réinvestis ; null pour les résultats antérieurs), `totalTrades` (int), `rebalanceCount` (int | null, rebalancements qui ont passé au moins un ordre, 0 sans rebalancement ; null pour les résultats antérieurs), `maxDrawdown` (Decimal string | null, fraction ≤ 0, hors versements), `maxDrawdownDate` (ISO | null), `maxDrawdownPeakDate` (ISO | null, plus haut précédant le creux du `maxDrawdown`), `maxDrawdownRecoveryDate` (ISO | null, premier jour où ce plus haut est retrouvé ; null si non récupéré), `recoveryDays` (int | null, jours calendaires du plus haut à la récupération ; null si non récupéré), `cagr` (Decimal string | null, fraction annuelle, rendement annualisé hors versements), `volatility` (Decimal string | null, fraction annuelle, écart-type journalier × √252), `sharpeRatio` (Decimal string | null, sans unité, calculé avec `riskFreeRate` ; null si volatilité nulle), `riskFreeRate` (Decimal string | null, fraction annuelle, taux sans risque du Sharpe publié par l'engine ; null pour les résultats antérieurs), dates et `recoveryDays` null sans baisse, `cagr`/`volatility`/`sharpeRatio` null sous deux points, les six null pour les résultats antérieurs, `executionRule` (`"CLOSE_ON_SCHEDULED_DAY"` | null : achat planifié exécuté à la clôture du jour de cotation de l'échéance), `dataSource` (`{ "provider": "yahoo-finance2", "priceType": "TOTAL_RETURN" | "CLOSE_SPLIT_ADJUSTED", "fetchedAt": ISO, "fingerprint": string }` | null : provenance des cours (`TOTAL_RETURN` : dividendes réinvestis, valeurs en EUR ; `CLOSE_SPLIT_ADJUSTED` : résultats antérieurs, hors dividendes), `fingerprint` = SHA-256 hex des séries utilisées, identique entre deux exécutions sur les mêmes données), `createdAt` ; `executionRule` et `dataSource` null pour les résultats antérieurs.
- **`BacktestResult`** complet : résumé + `equityCurve` (`[{ "date": "YYYY-MM-DD", "value": number, "invested": number, "lumpSumValue"?: number, "benchmarkValue"?: number, "priceOnlyValue"?: number }]`, `priceOnlyValue` = valeur du même portefeuille sans dividendes réinvestis, EUR, présent seulement si un dividende a été perçu ; `lumpSumValue` = valeur de l'investissement unique, présent en DCA seulement ; `benchmarkValue` = valeur du benchmark à la même date, présent avec benchmark seulement), `dividendEvents` (`[{ "date": "YYYY-MM-DD", "symbol": string, "amount": number, "quantity": number }] | null`, un dividende perçu par ex-date et par actif, du plus ancien au plus récent : `amount` = EUR encaissés, `quantity` = titres rachetés au cours de l'ex-date ; null pour les résultats antérieurs), `returnBreakdown` (`{ "price": number, "dividends": number, "local": number, "fx": number | null } | null`, ratios : rendement du cours seul en devise locale, apport des dividendes, rendement local, contribution du change = `totalReturn` − `local`, null si tous les actifs cotent en EUR ; null pour les résultats antérieurs), `trades` (`[{ "date": "YYYY-MM-DD", "symbol": string, "side": "BUY" | "SELL", "price": number, "quantity": number, "amount": number, "fee": number }]`, ordres exécutés, achats et ventes de rebalancement : `price` = cours d'exécution, `quantity` = titres achetés ou vendus (fractionnaire, positif), `amount` = BUY : montant payé frais compris, SELL : produit brut encaissé net de `fee`, `fee` = frais ; `quantity`, `amount`, `fee` absents des résultats antérieurs, `side` absent = achat (D10)) et `rollingSummary` (`RollingWindow[] | null` : `[{ "years": 1 | 3 | 5, "count": int, "worst", "median", "best" (ratios annuels : rendement annualisé de l'indice TWR sur toutes les fenêtres glissantes de `years` années), "worstDate" (entrée de la pire fenêtre, YYYY-MM-DD), "negativeShare" (0 à 1), "points": [{ "date", "value" }] (rendement annualisé par date d'entrée) }]` ; une durée plus longue que l'historique est absente ; null pour les résultats antérieurs), `holdings` (`[{ "symbol": string, "quantity": number, "value": number }]`, positions finales valorisées au dernier cours ; `[]` pour les résultats antérieurs) et `lumpSumComparison` (`{ "finalValue": number, "totalReturn": number, "maxDrawdown": number, "dcaAdvantage": number }` | null : même total versé investi en une fois au premier jour, mêmes frais, courbe dans `equityCurve[].lumpSumValue` ; ratios en fraction ; `dcaAdvantage` = valeur finale DCA − investissement unique, > 0 si le DCA fait mieux ; null hors DCA et pour les résultats antérieurs) et `benchmark` (`{ "symbol": string, "finalValue": number, "totalReturn": number, "cagr": number | null, "volatility": number | null, "sharpeRatio": number | null, "maxDrawdown": number, "recoveryDays": int | null, "excessCagr": number | null, "excessVolatility": number | null, "excessMaxDrawdown": number, "excessSharpe": number | null }` | null : `benchmarkSymbol` rejoué à 100 % avec les mêmes versements, dates et frais (D9), mêmes définitions que les métriques de la stratégie, courbe dans `equityCurve[].benchmarkValue` ; ratios en fraction ; écarts `excess*` = stratégie − benchmark, en points de ratio (Sharpe sans unité), null si l'une des deux métriques est null ; null sans benchmark et pour les résultats antérieurs).

Les montants sont dans la devise saisie, affichée `EUR` par le web (`BACKTEST_CURRENCY`) ; les cours ne sont pas convertis.

### POST /api/backtest

- **Auth** : session requise.
- **Entrée** : body `createBacktestSchema` (`interfaces/backtest.interface.ts`) :
  - `name` : string non vide ;
  - `investmentMode` : `"LUMP_SUM"` (versement unique de `initialAmount`) | `"RECURRING"` (`initialAmount` le premier jour, puis `recurringAmount` chaque mois) ; enum du contrat `backtest.requested` ;
  - `allocations` : `[{ "symbol": string, "weight": int }]` non vide, `weight` en **pourcent entier** de 1 à 100 (D2), symboles uniques, somme des poids = 100 exactement ; converti en ratio par le schéma (`60` → `0.6`) ;
  - `start`, `end` : dates ISO (`YYYY-MM-DD` ou instant ISO 8601 ; `null`, nombre, jour inexistant et texte libre refusés), `start < end`, pas avant le 1900-01-01 (`BACKTEST_MIN_DATE`), `end` au plus tard demain en UTC (`BACKTEST_MAX_DAYS_AHEAD`) ; bornes comparées au jour saisi (minuit UTC le plus proche) ;
  - `initialAmount` : number de 0 à 1 000 000 000 (`BACKTEST_MAX_AMOUNT`), devise de saisie ; > 0 en `LUMP_SUM` ;
  - `recurringAmount` : number > 0 et ≤ 1 000 000 000 (`BACKTEST_MAX_AMOUNT`), devise de saisie, montant de chaque versement mensuel ; **requis** en `RECURRING`, **interdit** en `LUMP_SUM` ;
  - `rebalanceFrequency` : `"NONE"` | `"MONTHLY"` | `"QUARTERLY"` | `"YEARLY"` (`REBALANCE_FREQUENCIES` du contrat), optionnel, `"NONE"` par défaut ; retour aux poids cibles au premier jour de cotation de chaque période, à la clôture (D7) ;
  - `fee` : number de 0 à 100, **pourcentage** par ordre, achat ou vente (`0.1` = 0,1 %, D8), stocké en `feeRate = fee / 100` ;
  - `benchmarkSymbol` : string non vide | null, optionnel ; symbole rejoué à 100 % avec les mêmes versements, dates et frais (D9) ; absent ou null = sans benchmark.
  ```json
  { "name": "60/40", "investmentMode": "RECURRING", "allocations": [{ "symbol": "AAPL", "weight": 60 }, { "symbol": "IEF", "weight": 40 }], "start": "2025-10-28T00:00:00.000Z", "end": "2026-10-28T00:00:00.000Z", "initialAmount": 10000, "recurringAmount": 500, "rebalanceFrequency": "YEARLY", "fee": 0.1, "benchmarkSymbol": "URTH" }
  ```
- **Réponse** : `202`, `Backtest` créé avec `executions: [execution PENDING, attempt 1, result null]`. Le calcul est asynchrone : suivre via `GET /api/backtest/:id`.
  ```json
  { "id": "cm…", "name": "60/40", "allocations": [{ "symbol": "AAPL", "weight": "0.6", "...": "…" }, { "symbol": "IEF", "weight": "0.4", "...": "…" }], "investmentMode": "RECURRING", "initialAmount": "10000", "recurringAmount": "500", "investmentFrequency": "MONTHLY", "rebalanceFrequency": "YEARLY", "feeRate": "0.001", "benchmarkSymbol": "URTH", "...": "…", "executions": [{ "id": "cm…", "status": "PENDING", "attempt": 1, "result": null, "...": "…" }] }
  ```
- **Erreurs** : `400 { "error": "Invalid backtest", "issues": [ZodIssue] }` → body invalide, une issue par erreur avec son chemin : `["end"]` `"Must be after start"` ou `END_TOO_LATE` ; `["start"]` ou `["end"]` `DATE_TOO_EARLY` ; `["initialAmount"]` ou `["recurringAmount"]` `AMOUNT_TOO_HIGH` ; `["allocations"]` `"Weights must sum to 100"` (somme ≠ 100), `"Symbols must be unique"` (symbole en double) ou tableau vide ; `["allocations", i, "weight"]` → poids non entier, < 1 ou > 100 ; `["recurringAmount"]` `"Required for RECURRING"` / `"Only allowed for RECURRING"` ; `["initialAmount"]` `"Must be positive for LUMP_SUM"`. Les anciens champs `strategy`, `symbols`, `amount` ne sont plus acceptés ; `401` ; `500 { "error": "Backtest could not be queued" }` → publication Kafka impossible (le backtest reste créé, son exécution passe `FAILED`).
- **Effets** : écrit `Backtest` (`investmentMode`, `initialAmount`, `recurringAmount` ou null, `investmentFrequency: MONTHLY` en `RECURRING` et null sinon, `rebalanceFrequency`, `benchmarkSymbol` ou null), ses `BacktestAllocation` (une ligne par actif, `weight` en ratio, création imbriquée dans la même transaction) et une `BacktestExecution` `PENDING`. Publie `backtest.requested` (clé `executionId`, payload `BacktestRequestedPayload` de `@azimut/contracts`). Les événements `backtest.started|completed|failed` font ensuite évoluer l'exécution.
- **Appelant** : `createBacktest(values)` de `apps/web/src/features/backtest/api.ts`, hook `useCreateBacktest()` (invalide `["backtest", "list"]` et `["backtest", "stats"]`) ; utilisé par `NewBacktestForm` et `QuickBacktestForm`.
- **Source** : `routes/backtest/backtest.routes.ts`, `controller/backtest.controller.ts`, `services/backtest.service.ts`, `interfaces/backtest.interface.ts`.

### POST /api/backtest/preview

- **Auth** : session requise.
- **Entrée** : body `createBacktestSchema`, identique à `POST /api/backtest` (mêmes champs, mêmes règles). Seuls `investmentMode`, `start`, `end` et `rebalanceFrequency` influent sur la réponse.
- **Réponse** : `200`, `BacktestPreview` (`@azimut/contracts`, partagé avec le web). **Estimations calendaires**, calculées par le service sans appel à l'engine : jours ouvrés du lundi au vendredi de `start` (inclus) à `end` (exclu), chaque date ramenée au minuit UTC le plus proche (jour saisi en heure locale) ; jours fériés et premier cours commun des symboles inconnus avant le chargement des cours, donc l'exécution peut différer d'une unité.
  - `contributionCount` (int) : jours de versement ; `1` en `LUMP_SUM`, un par mois civil contenant un jour ouvré en `RECURRING` (le capital initial s'ajoute au premier) ; `0` sans jour ouvré ;
  - `rebalanceCount` (int) : premier jour ouvré de chaque période `MONTHLY` / `QUARTERLY` / `YEARLY`, hors premier jour (règle D7 de l'engine) ; `0` pour `NONE` ;
  - `dataSource` : `PRICE_DATA_SOURCE`, fournisseur et type des cours que chargera l'engine.
  ```json
  { "contributionCount": 12, "rebalanceCount": 3, "dataSource": { "provider": "yahoo-finance2", "priceType": "TOTAL_RETURN" } }
  ```
- **Erreurs** : `400 { "error": "Invalid backtest", "issues": [ZodIssue] }` → mêmes issues que `POST /api/backtest` ; `401`.
- **Effets** : aucun (ni écriture, ni événement).
- **Appelant** : `previewBacktest(values)` de `apps/web/src/features/backtest/api.ts`, hook `useBacktestPreview(values)` (clé `["backtest", "preview", values]`, désactivé si `values` est `null`) ; utilisé par `BacktestPreviewSummary` (formulaire « Nouveau backtest »), appel débouncé.
- **Source** : `routes/backtest/backtest.routes.ts`, `controller/backtest.controller.ts`, `services/backtest.service.ts` (`preview`, `businessDays`, `periodKey` recopiée de l'engine), `packages/contracts/src/backtest.ts`.

### POST /api/backtest/:id/executions

- **Auth** : session requise.
- **Entrée** : params `id` (cuid du backtest) ; pas de body.
- **Réponse** : `202`, `BacktestExecution` créée (`status: "PENDING"`, `attempt` = dernière + 1).
  ```json
  { "id": "cm…", "backtestId": "cm…", "status": "PENDING", "attempt": 2, "startedAt": null, "finishedAt": null, "error": null, "createdAt": "…" }
  ```
- **Erreurs** : `401` ; `403 { "error": "Access denied" }` ; `404 { "error": "Backtest not found" }` ; `409 { "error": "An execution is already in progress", "executionId": "…" }` → dernière exécution `PENDING` ou `RUNNING` (`ACTIVE_STATUSES`) ; `500 { "error": "Backtest could not be queued" }` → publication Kafka impossible (l'exécution passe `FAILED`).
- **Effets** : écrit une `BacktestExecution`, publie `backtest.requested` (clé `executionId`) avec les paramètres (dont `rebalanceFrequency` et `benchmarkSymbol`) et l'allocation stockés du backtest.
- **Appelant** : `rerunBacktest(id)` de `apps/web/src/features/backtest/api.ts`, hook `useRerunBacktest(id)` (invalide `["backtest"]`) ; utilisé par `BacktestDetail`.
- **Source** : `routes/backtest/backtest.routes.ts`, `controller/backtest.controller.ts`, `services/backtest.service.ts`, `constants/backtest.constants.ts`.

### GET /api/backtest/stats

- **Auth** : session requise.
- **Entrée** : aucune. Route enregistrée avant `/:id` (sinon `stats` serait lu comme un id).
- **Réponse** : `200`, `BacktestStats` (`@azimut/contracts`, partagé avec le web) : backtests de l'utilisateur comptés selon le statut de leur **dernière** exécution. `total` = tous les backtests ; `active` = dernière exécution `PENDING` ou `RUNNING` (`ACTIVE_STATUSES`) ; `completed` = `COMPLETED` ; `failed` = `FAILED` ; `completedRate` = `completed / total`, `failedRate` = `failed / total` (fractions non arrondies, `0` si `total = 0`).
  ```json
  { "total": 13, "active": 6, "completed": 5, "failed": 2, "completedRate": 0.38461538461538464, "failedRate": 0.15384615384615385 }
  ```
- **Erreurs** : `401`.
- **Effets** : aucun.
- **Appelant** : `getBacktestStats()` de `apps/web/src/features/backtest/api.ts`, hook `useBacktestStats()` (clé `["backtest", "stats"]`) ; utilisé par `BacktestList` → `BacktestStats`.
- **Source** : `routes/backtest/backtest.routes.ts`, `controller/backtest.controller.ts`, `services/backtest.service.ts`, `repositories/backtest.repository.ts`, `constants/backtest.constants.ts`.

### POST /api/backtest/batch

- **Auth** : session requise.
- **Entrée** : body `createBatchSchema` (`interfaces/backtest.interface.ts`) : les champs de `POST /api/backtest` sauf `start`, remplacé par `startDates` (2 à 10 dates distinctes, chacune au moins un an avant `end`, la fin commune).
  ```json
  { "name": "Portefeuille A", "investmentMode": "LUMP_SUM", "allocations": [{ "symbol": "AAPL", "weight": 60 }, { "symbol": "IEF", "weight": 40 }], "startDates": ["2016-01-01", "2017-01-01"], "end": "2026-06-30", "initialAmount": 10000, "fee": 0.1 }
  ```
- **Réponse** : `202 { "batchId": string, "backtests": Backtest[] }` : un backtest par date, du plus ancien au plus récent, du même nom, chacun avec sa première exécution `PENDING`.
- **Erreurs** : `400 INVALID_BACKTEST` (issues : `START_DATES_NOT_UNIQUE`, `START_TOO_CLOSE_TO_END` sur `startDates`, nombre de dates hors 2–10, règles du mode d'investissement, bornes de dates et de montants de `POST /api/backtest` : `DATE_TOO_EARLY` sur `startDates[i]`, `END_TOO_LATE`, `AMOUNT_TOO_HIGH`) → rien n'est créé ; `401` ; `500 BACKTEST_QUEUE_FAILED` si un départ n'a pas pu être publié (les départs déjà créés restent).
- **Effets** : un backtest, une exécution et un événement `backtest.requested` (clé = `executionId`) par date.
- **Appelant** : `createBacktestBatch(values)` de `apps/web/src/features/backtest/api.ts`, hook `useCreateBacktestBatch()` ; utilisé par `NewBacktestForm`.
- **Source** : `routes/backtest/backtest.routes.ts`, `controller/backtest.controller.ts`, `services/backtest.service.ts` (`createBatch`), `interfaces/backtest.interface.ts`.

### GET /api/backtest/batch/:batchId

- **Auth** : session requise.
- **Entrée** : params `batchId`. Route à deux segments : pas de conflit avec `/:id`.
- **Réponse** : `200`, `BacktestBatch` (`@azimut/contracts`) :
  - `name`, `endDate` (ISO, fin commune), `status` (`COMPLETED` si tous les départs le sont, `FAILED` si l'un a échoué, sinon `RUNNING`/`PENDING`) ;
  - `rows` triées par `startDate` croissante : `{ backtestId, startDate (ISO), status (dernière exécution), result, rank }` ; `result` = `{ finalValue, cagr, volatility, sharpeRatio, maxDrawdown, totalReturn }` (Decimal string | null, unités de `BacktestResult`) du dernier résultat `COMPLETED`, `null` tant qu'il n'existe pas ; `rank` = `"BEST"` / `"WORST"` (meilleur / pire CAGR), `null` sinon et tant que le lot n'est pas entièrement terminé ;
  - `summary` (null tant qu'aucun départ n'est terminé) : `medianCagr` (ratio annuel), `cagrSpread` (meilleur − pire CAGR, points de ratio), `worstStart` (`{ startDate, cagr }`), `window` (fenêtre de 3 ans du départ le plus ancien : `{ years, worst, worstDate, negativeShare, count }`, null si l'historique est plus court) ;
  - `rollingSummary` : fenêtres glissantes (1, 3, 5 ans) du départ le plus ancien (`RollingWindow[]` : `years`, `count`, `worst`, `median`, `best` en ratio annuel, `worstDate`, `negativeShare` entre 0 et 1, `points` = `[{ date, value }]` rendement annualisé par date d'entrée), null tant qu'il n'est pas terminé.
  Aucun recalcul moteur : valeurs lues du stockage.
  ```json
  { "batchId": "7c9e…", "name": "Portefeuille A", "endDate": "2026-06-30T00:00:00.000Z", "status": "COMPLETED", "rows": [{ "backtestId": "cm…", "startDate": "2016-01-01T00:00:00.000Z", "status": "COMPLETED", "result": { "finalValue": "30480", "cagr": "0.112", "volatility": "0.158", "sharpeRatio": "0.7", "maxDrawdown": "-0.241", "totalReturn": "2.048" }, "rank": null }], "summary": { "medianCagr": 0.104, "cagrSpread": 0.062, "worstStart": { "startDate": "2022-01-01T00:00:00.000Z", "cagr": 0.061 }, "window": { "years": 3, "worst": -0.041, "worstDate": "2022-01-03", "negativeShare": 0.08, "count": 1870 } }, "rollingSummary": [{ "years": 3, "count": 1870, "worst": -0.041, "median": 0.106, "best": 0.228, "worstDate": "2022-01-03", "negativeShare": 0.08, "points": [{ "date": "2016-01-04", "value": 0.12 }] }] }
  ```
- **Erreurs** : `401` ; `403` → lot d'un autre utilisateur ; `404 BACKTEST_NOT_FOUND` → lot inconnu.
- **Effets** : aucun.
- **Appelant** : `getBacktestBatch(batchId)` de `apps/web/src/features/backtest/api.ts`, hook `useBacktestBatch(batchId)` (rafraîchi toutes les 2 s tant qu'un départ est actif) ; utilisé par `BacktestBatchView`.
- **Source** : `routes/backtest/backtest.routes.ts`, `controller/backtest.controller.ts`, `services/backtest.service.ts` (`getBatch`), `repositories/backtest.repository.ts` (`getBatch`), `packages/contracts/src/backtest.ts`.

### POST /api/backtest/batch/:batchId/starts

- **Auth** : session requise.
- **Entrée** : params `batchId` ; body `batchStartDatesSchema` : `{ "startDates": ["2018-01-01", "2020-01-01"] }` (2 à 10 dates distinctes, chacune au moins un an avant la fin commune du lot). La stratégie et la fin commune sont celles du lot.
- **Réponse** : `202 { "batchId": string, "backtests": Backtest[] }` : un **nouveau** lot ; l'ancien reste intact.
- **Erreurs** : `400 INVALID_BACKTEST` (dates invalides, en double ou avant le 1900-01-01 : `DATE_TOO_EARLY`) ou `400 START_TOO_CLOSE_TO_END` ; `401` ; `403` ; `404 BACKTEST_NOT_FOUND`.
- **Effets** : comme `POST /api/backtest/batch`.
- **Appelant** : `restartBacktestBatch(batchId, startDates)`, hook `useRestartBacktestBatch(batchId)` ; utilisé par la carte « Dates de départ » de `BacktestBatchView`.
- **Source** : `services/backtest.service.ts` (`restartBatch`).

### POST /api/backtest/batch/:batchId/executions

- **Auth** : session requise.
- **Entrée** : params `batchId`.
- **Réponse** : `202`, la liste des nouvelles exécutions (une par départ).
- **Erreurs** : `401` ; `403` ; `404 BACKTEST_NOT_FOUND` ; `409 EXECUTION_IN_PROGRESS` si un départ a une exécution active (rien n'est relancé).
- **Effets** : une exécution `PENDING` et un `backtest.requested` par départ.
- **Appelant** : `rerunBacktestBatch(batchId)`, hook `useRerunBacktestBatch(batchId)` ; bouton « Relancer le lot ».
- **Source** : `services/backtest.service.ts` (`rerunBatch`).

### GET /api/backtest/compare

- **Auth** : session requise.
- **Entrée** : query `backtestCompareQuerySchema` (`interfaces/backtest.interface.ts`) : `ids` = exactement deux cuid de backtests **distincts**, séparés par une virgule, dans l'ordre A, B. Route enregistrée avant `/:id` (sinon `compare` serait lu comme un id).
  ```
  GET /api/backtest/compare?ids=cmA…,cmB…
  ```
- **Réponse** : `200`, `BacktestComparison` (`@azimut/contracts`, partagé avec le web) :
  - `a`, `b` (`ComparedBacktest`, dans l'ordre de `ids`) : paramètres `id`, `name`, `startDate`, `endDate` (ISO), `investmentMode`, `rebalanceFrequency`, `feeRate` (Decimal string, fraction par ordre), `benchmarkSymbol` (string | null) ; `allocations` (`[{ "symbol", "weight" }]`, `weight` Decimal string, ratio) ; `result` = dernier résultat de la dernière exécution `COMPLETED`, réduit à `finalValue`, `totalInvested`, `totalReturn`, `cagr`, `volatility`, `sharpeRatio`, `maxDrawdown` (Decimal string | null, mêmes unités que `BacktestResult`), `maxDrawdownPeakDate` (ISO | null), `recoveryDays` (int | null), `benchmark` (objet | null, comme `BacktestResult.benchmark`) et `equityCurve` (comme `BacktestResult.equityCurve`, avec `benchmarkValue` si benchmark) ; ni `trades`, ni `holdings` ;
  - `deltas` : `{ "cagr", "volatility", "sharpeRatio", "maxDrawdown", "totalReturn" }` (`COMPARED_METRICS`), écart **A − B** calculé par le service en points de ratio (`0.013` = +1,3 pt ; Sharpe sans unité), comme `benchmark.excess*` ; `null` si la métrique manque d'un côté (résultat antérieur, moins de deux points) ;
  - `homogeneous` : `true` si même période (dates de début et de fin), mêmes frais et même benchmark ;
  - `differences` : paramètres qui diffèrent parmi `"period"`, `"feeRate"`, `"benchmarkSymbol"` (`COMPARISON_PARAMETERS`, dans cet ordre) ; `[]` si homogène.
  ```json
  { "a": { "id": "cmA…", "name": "60/40", "startDate": "2020-01-01T00:00:00.000Z", "endDate": "2025-01-01T00:00:00.000Z", "investmentMode": "LUMP_SUM", "rebalanceFrequency": "YEARLY", "feeRate": "0.001", "benchmarkSymbol": "URTH", "allocations": [{ "symbol": "AAPL", "weight": "0.6" }, { "symbol": "IEF", "weight": "0.4" }], "result": { "finalValue": "14230.12", "totalInvested": "10000", "totalReturn": "0.423012", "cagr": "0.072", "volatility": "0.121", "sharpeRatio": "0.595041", "maxDrawdown": "-0.18", "maxDrawdownPeakDate": "2022-01-03T00:00:00.000Z", "recoveryDays": 210, "benchmark": { "symbol": "URTH", "...": "…" }, "equityCurve": [{ "date": "2020-01-02", "value": 10000, "invested": 10010, "benchmarkValue": 9990, "drawdown": 0 }] } }, "b": { "id": "cmB…", "...": "…" }, "deltas": { "cagr": 0.012, "volatility": -0.034, "sharpeRatio": 0.21, "maxDrawdown": 0.05, "totalReturn": 0.081 }, "homogeneous": false, "differences": ["feeRate"] }
  ```
- **Erreurs** : `400 { "error": "Invalid query", "issues": [ZodIssue] }` → `ids` absent, un seul id, plus de deux, id vide (`ids=a,`) ou deux fois le même (`"Ids must be distinct"`) ; `400 { "error": "Backtest has no completed result", "id": "…" }` → aucune exécution `COMPLETED` pour ce backtest ; `401` ; `404 { "error": "Backtest not found", "id": "…" }` → backtest inexistant **ou d'un autre utilisateur** (pas de `403` : l'existence n'est pas révélée).
- **Effets** : aucun. Lecture légère (propriété + nombre d'exécutions `COMPLETED`, sans colonne lourde) puis lecture des paramètres, allocations et du dernier résultat terminé des deux backtests.
- **Appelant** : `compareBacktests(a, b)` de `apps/web/src/features/backtest/api.ts`, hook `useBacktestComparison(a, b)` (clé `["backtest", "compare", a, b]`, désactivé sans deux ids distincts) ; utilisé par `BacktestCompare` (page `/app/backtest/compare?ids=a,b`).
- **Source** : `routes/backtest/backtest.routes.ts`, `controller/backtest.controller.ts`, `services/backtest.service.ts` (`compare`), `repositories/backtest.repository.ts` (`countExecutionsByIds`, `getComparedByIds`), `constants/backtest.constants.ts` (`COMPARABLE_STATUSES`), `packages/contracts/src/backtest.ts`.

### GET /api/backtest/:id

- **Auth** : session requise.
- **Entrée** : params `id`.
- **Réponse** : `200`, `BacktestDetails` : `Backtest` + `executions` (toutes, plus récente d'abord, chacune avec son résumé de résultat ou `null`) + `result` (`BacktestResult` de la dernière exécution `COMPLETED`, ou `null`, hors `risk` et `projection` : voir [Risque](#risque) et [Projection](#projection)) + `hasDividendDetails` (booléen : dividendes perçus ou effet de change à détailler sur l'écran « Dividendes et change » ; faux sans résultat ou pour un résultat antérieur à `returnBreakdown`).
  ```json
  { "id": "cm…", "name": "…", "executions": [{ "status": "COMPLETED", "attempt": 1, "result": { "totalReturn": "0.123456", "totalTrades": 12, "...": "…" } }], "result": { "finalValue": "11234.56", "totalInvested": "10010", "totalFees": "10.01", "profit": "1224.56", "totalReturn": "0.123456", "rebalanceCount": 3, "maxDrawdown": "-0.08", "maxDrawdownDate": "2026-03-10T00:00:00.000Z", "maxDrawdownPeakDate": "2026-02-12T00:00:00.000Z", "maxDrawdownRecoveryDate": "2026-05-04T00:00:00.000Z", "recoveryDays": 81, "cagr": "0.071234", "volatility": "0.153201", "sharpeRatio": "0.464973", "riskFreeRate": "0", "equityCurve": [{ "date": "2025-11-03", "value": 1000, "invested": 1001, "lumpSumValue": 10000 }], "trades": [{ "date": "2025-11-03", "symbol": "AAPL", "price": 268.5, "quantity": 3.720670, "amount": 1000, "fee": 1 }], "holdings": [{ "symbol": "AAPL", "quantity": 41.2, "value": 11234.56 }], "lumpSumComparison": { "finalValue": 11890.2, "totalReturn": 0.187831, "maxDrawdown": -0.12, "dcaAdvantage": -655.64 }, "benchmark": { "symbol": "URTH", "finalValue": 11502.3, "totalReturn": 0.149081, "cagr": 0.081, "volatility": 0.141, "sharpeRatio": 0.574468, "maxDrawdown": -0.07, "recoveryDays": 64, "excessCagr": -0.009766, "excessVolatility": 0.012201, "excessMaxDrawdown": -0.01, "excessSharpe": -0.109495 }, "executionRule": "CLOSE_ON_SCHEDULED_DAY", "dataSource": { "provider": "yahoo-finance2", "priceType": "TOTAL_RETURN", "fetchedAt": "2026-10-30T10:12:03.000Z", "fingerprint": "7e2c42c9…" }, "...": "…" } }
  ```
- **Erreurs** : `401` ; `403 { "error": "Access denied" }` ; `404 { "error": "Backtest not found" }`.
- **Effets** : aucun.
- **Appelant** : `getBacktest(id)` de `apps/web/src/features/backtest/api.ts`, hook `useBacktest(id)` (clé `["backtest", "detail", id]`, rafraîchi toutes les 2 s tant que la dernière exécution est active) ; utilisé par `BacktestDetail`.
- **Source** : `routes/backtest/backtest.routes.ts`, `controller/backtest.controller.ts`, `services/backtest.service.ts`, `repositories/backtest.repository.ts`.

### GET /api/backtest

- **Auth** : session requise.
- **Entrée** : query `backtestListQuerySchema` (`interfaces/backtest.interface.ts`) :
  - `page`, `pageSize` ([Pagination](#pagination)) ;
  - `status` (optionnel) : statuts séparés par des virgules parmi `DRAFT`, `PENDING`, `RUNNING`, `COMPLETED`, `FAILED`, `CANCELLED` ; ne garde que les backtests dont la **dernière** exécution a l'un de ces statuts (`count` en tient compte). Absent = tous ;
  - `hasResult` (optionnel, `"true"` | `"false"`) : `true` ne garde que les backtests qui ont au moins une exécution `COMPLETED`, même relancés depuis (backtests comparables par `GET /api/backtest/compare`) ; combinable avec `status`.
  ```
  GET /api/backtest?page=1&pageSize=20&status=PENDING,RUNNING
  GET /api/backtest?page=1&pageSize=100&hasResult=true
  ```
- **Réponse** : `200`, `Paginated<BacktestWithExecutions>` ([Pagination](#pagination)) : backtests de l'utilisateur, plus récents d'abord (`createdAt desc`) ; chacun porte son `allocations` et `executions` limité à **la dernière** exécution (avec résumé de résultat, cf. `GET /api/backtest/:id`, ou `null` : métriques dont `cagr`, sans `equityCurve`, `trades`, `holdings`, `lumpSumComparison` ni `benchmark`).
  ```json
  { "data": [{ "id": "cm…", "name": "…", "executions": [{ "status": "RUNNING", "attempt": 1, "result": null, "...": "…" }], "...": "…" }], "count": 6, "page": 1, "pageSize": 20 }
  ```
- **Erreurs** : `400 { "error": "Invalid query", "issues": [ZodIssue] }` → pagination invalide, `status` inconnu (`status=FOO`, `status=PENDING,`) ou `hasResult` hors `true`/`false` ; `401`.
- **Effets** : aucun.
- **Appelant** : `getBacktests(params)` de `apps/web/src/features/backtest/api.ts`, hook `useBacktests(params)` (clé `["backtest", "list", params]`, `keepPreviousData`) ; utilisé par `BacktestList` (colonnes Allocation et CAGR) et `ComparisonSelection` (`hasResult=true`).
- **Source** : `routes/backtest/backtest.routes.ts`, `controller/backtest.controller.ts`, `services/backtest.service.ts`, `repositories/backtest.repository.ts`.

## Risque

Calculé par `risk-engine` après chaque backtest (`risk.completed`), stocké avec le résultat par core-backend (reçu avant ce résultat, il est gardé sur l'exécution puis rattaché avec lui). Les ratios sont des nombres JSON (pas des `Decimal` sérialisés) : `0.132` = 13,2 %.

### GET /api/risk/:backtestId

- **Auth** : session requise.
- **Entrée** : params `backtestId` (string, cuid).
- **Réponse** : `200`, `RiskView` (`packages/contracts/src/risk.ts`), calculé sur le **dernier résultat terminé** du backtest. `state` : `COMPUTED` (`risk` et `reading` renseignés), `INSUFFICIENT_DATA` (moins de 250 jours de cotation communs : aucun chiffre partiel), `UNAVAILABLE` (ancien résultat, exécution en cours ou en échec, `risk.completed` pas encore reçu : bouton « Relancer le backtest »). `reading` : paire la plus corrélée (`null` avec un seul actif) et actif contribuant le plus. `constraint` : `null` sans limite saisie ou sans résultat terminé ; `measured` = `maxDrawdown` du résultat (ratio ≤ 0), `previous` = limite précédente (`null` à la première vérification).
  ```json
  { "state": "COMPUTED", "risk": { "commonDays": 502, "volatility": 0.153, "var95": -0.021, "cvar95": -0.031, "assets": [{ "symbol": "AAPL", "weight": 0.6, "volatility": 0.27, "riskContribution": 0.72 }, { "symbol": "URTH", "weight": 0.4, "volatility": 0.14, "riskContribution": 0.28 }], "correlations": [[1, 0.62], [0.62, 1]], "hhi": 0.52, "effectiveAssets": 1.92, "maxWeight": 0.6 }, "reading": { "mostCorrelatedPair": { "first": "AAPL", "second": "URTH", "correlation": 0.62 }, "topContributor": { "symbol": "AAPL", "riskContribution": 0.72 } }, "constraint": { "measured": -0.214, "current": { "limit": 0.15, "status": "VIOLATED" }, "previous": { "limit": 0.25, "status": "RESPECTED" } } }
  ```
- **Erreurs** : `401` ; `403 { "error": "Access denied" }` ; `404 { "error": "Backtest not found" }`.
- **Effets** : aucun.
- **Appelant** : `getRisk` (`features/risk/api.ts`), page Risque.
- **Source** : `routes/risk/risk.routes.ts`, `controller/risk.controller.ts`, `services/risk.service.ts`, `repositories/risk.repository.ts`.

### PUT /api/risk/:backtestId/constraint

- **Auth** : session requise (propriétaire seulement).
- **Entrée** :
  - params : `backtestId`.
  - body : `riskConstraintInputSchema` (`packages/contracts/src/risk.ts`) : `maxDrawdownLimit` ratio de `0.01` à `0.99`, au pourcent près (le web convertit l'entier saisi de 1 à 99 %).
    ```json
    { "maxDrawdownLimit": 0.15 }
    ```
- **Réponse** : `200`, `RiskView` (cf. ci-dessus) avec la contrainte réévaluée à partir du `maxDrawdown` stocké, sans relancer l'engine. La limite précédente devient `previous` (D12) ; une limite identique à l'actuelle ne change rien. Respectée si `|maxDrawdown| ≤ limite`.
- **Erreurs** : `400 { "code": "INVALID_RISK_LIMIT", "issues": [ZodIssue] }` → limite hors plage, non entière en pourcent ou non numérique (limite inchangée) ; `400 { "code": "BACKTEST_NO_RESULT" }` → aucun résultat terminé ; `401` ; `403` ; `404`.
- **Effets** : écrit `maxDrawdownLimit` et `previousMaxDrawdownLimit` du backtest ; aucun événement.
- **Appelant** : `setRiskLimit` (`features/risk/api.ts`), page Risque (contrainte de drawdown).
- **Source** : `routes/risk/risk.routes.ts`, `controller/risk.controller.ts`, `services/risk.service.ts`, `repositories/risk.repository.ts`.

## Projection

Calculée par `risk-engine` après le risque de chaque backtest (`projection.completed`), stockée avec le résultat par core-backend (reçue avant ce résultat, elle est gardée sur l'exécution, puis rattachée et notifiée avec lui). Les valeurs sont des nombres JSON en EUR, les probabilités des ratios (`0.2` = 20 %).

### GET /api/projection/:backtestId

- **Auth** : session requise.
- **Entrée** : params `backtestId` (string, cuid).
- **Réponse** : `200`, `ProjectionView` (`packages/contracts/src/projection.ts`), calculée sur le **dernier résultat terminé** du backtest. `state` : `COMPUTED` (`projection` renseignée), `INSUFFICIENT_DATA` (historique insuffisant, moins de 2 jours de cotation communs, ou un actif sans cours : aucun chiffre partiel), `PENDING` (résultat créé avec le suivi de la projection, `projection.completed` pas encore reçu depuis moins de 10 min, `PROJECTION_TIMEOUT_MS` : calcul en cours), `UNAVAILABLE` (ancien résultat, exécution en cours ou en échec, ou attente de plus de 10 min : risk-engine n'a pas répondu, le web propose de relancer le backtest). `history` : une entrée par exécution du backtest qui a un résultat ou est en cours, tentative décroissante : `{ executionId, attempt, computedAt (ISO 8601, `null` tant que `projection.completed` n'est pas reçu), durationMs (millisecondes mesurées par risk-engine, optionnel dans `projection.completed` : `null` si non reçue, ancien résultat ou message antérieur à D13), state }`, avec `state` de la même règle que la vue, expiration comprise (`PENDING` pour une exécution en cours). `projection` : `null` sauf si `COMPUTED` ; `points` = percentiles p5 à p95 par jour ouvré depuis aujourd'hui, `years` = mêmes percentiles à chaque fin d'année avec `lossProbability` (part des chemins sous le capital de départ).
  ```json
  { "state": "COMPUTED", "history": [{ "executionId": "c1", "attempt": 1, "computedAt": "2026-11-16T10:00:00.000Z", "durationMs": 700, "state": "COMPUTED" }], "projection": { "seed": 42, "paths": 10000, "blockDays": 21, "capital": 10000, "historyStart": "2021-01-04", "historyEnd": "2026-10-30", "historyDays": 1480, "points": [{ "day": 0, "p5": 10000, "p10": 10000, "p25": 10000, "p50": 10000, "p75": 10000, "p90": 10000, "p95": 10000 }], "years": [{ "years": 1, "day": 252, "p5": 8100, "p10": 8700, "p25": 9600, "p50": 10800, "p75": 12100, "p90": 13400, "p95": 14300, "lossProbability": 0.27 }] } }
  ```
- **Erreurs** : `401` ; `403 { "error": "Access denied" }` ; `404 { "error": "Backtest not found" }`.
- **Effets** : aucun.
- **Appelant** : `getProjection` (`features/projection/api.ts`), page Projection.
- **Source** : `routes/projection/projection.routes.ts`, `controller/projection.controller.ts`, `services/projection.service.ts`, `repositories/projection.repository.ts`.

## Pricing

Calcul de prix demandé à backtest-engine par `pricing.requested`, résultat reçu par `pricing.completed` ou `pricing.failed` (V1-17). Le web interroge la demande jusqu'à ce qu'elle ne soit plus `PENDING`.

### POST /api/pricing

- **Auth** : session requise.
- **Entrée** : body `PricingInput` (`packages/contracts/src/pricing.ts`) : `kind` (`BOND`, `OPTION`, `OPTION_CHAIN`, `OPTION_MC` ou `STRUCTURED`), puis selon le `kind` : `bond`, `option`, `chain`, `monteCarlo` ou `structured`. `bond` : `nominal` (EUR > 0), `couponRate` (ratio annuel 0..1, `0` = zéro-coupon), `maturityYears` (entier de 1 à 30), `discount` (`{ source: "CURVE" }` pour le taux de la courbe US interpolé à la maturité, ou `{ source: "FLAT", rate }` avec `rate` ratio annuel 0..1), `valueDate` (`YYYY-MM-DD`, ne date que les échéances). `option` (européenne, Black-Scholes à dividende continu) : `spot` et `strike` (devise du sous-jacent, > 0), `maturityYears` (années, > 0, au plus 30), `rate` (ratio annuel continu, de -0,1 à 1), `dividendYield` (ratio annuel continu, 0..1), `volatility` (ratio annuel, > 0, au plus 5). Une entrée `OPTION` terminée porte `result.option` : prix, valeur intrinsèque, valeur temps et point mort du call et du put, parité call-put, grille `payoffGrid` de 21 cours finaux (payoff et gain net de prime à l'achat). `chain` (chaîne d'options, V1-19) : `symbol` (non vide après `trim`) ; backtest-engine lit la chaîne du jour, le taux et le dividende auprès de market-service. Une entrée `OPTION_CHAIN` terminée porte `result.chain` : `contractsTotal`, `contractsKept` et `discarded` (par cause), `atmVolatility`, `historicalVolatility` (ratios annuels) et `volatilityPremium` (leur écart, ratio ; `null` sans donnée), `smile` (une courbe strike → volatilité implicite par échéance, 3 au plus, options hors de la monnaie retenues) et `chain` (lignes de la première échéance : `bid`, `ask`, `mid`, `impliedVolatility` du moteur, `yahooVolatility` indicative, `status` `KEPT`, `NO_BID_ASK`, `NO_PRICE` ou `IV_OUT_OF_BOUNDS`, `greeks` des lignes retenues). `monteCarlo` (option pricée par simulation, V1-20) : les paramètres de `option` (maturité d'au plus 1 an), plus `barrier` (devise du sous-jacent, > 0, différent du spot : sous le spot, barrière basse ; au-dessus, barrière haute) et `paths` (nombre de trajectoires, entier de 10 000 à 1 000 000, 100 000 par défaut) ; la graine n'est pas saisissable (fixe, publiée dans le résultat). Une entrée `OPTION_MC` terminée porte `result.monteCarlo` : prix et erreur standard du call vanille, du knock-out et du knock-in sur les mêmes trajectoires, prix Black-Scholes de référence, écart en erreurs standard (`blackScholesGap`) et `validated` (écart < 3 erreurs standard), `parityGap`, `convergence` (prix de la vanille sur 1 %, 5 %, 10 %, 50 % et 100 % des trajectoires) et `sample` (20 trajectoires de clôtures, `touched` si la barrière est touchée). `structured` (produit structuré, V1-21) : `product` (`CAPITAL_GUARANTEED`, `REVERSE_CONVERTIBLE` ou `AUTOCALLABLE`), puis `underlying` (libellé, non vide), `nominal` (EUR > 0), `maturityYears` (entier de 1 à 10), `rate` (ratio annuel composé 0..1, actualisation), `volatility` (ratio annuel, > 0, au plus 5), `dividendYield` (ratio annuel continu, 0..1 : le produit ne perçoit pas les dividendes, ils abaissent le prix du call), `valueDate` (`YYYY-MM-DD`) ; `CAPITAL_GUARANTEED` : `guarantee` (ratio du nominal, 0 exclu à 1) et `callStrike` (ratio du niveau initial, au plus 2) ; `REVERSE_CONVERTIBLE` : `couponRate` (ratio annuel du nominal) et `putStrike` (ratio du niveau initial) ; `AUTOCALLABLE` : `couponRate`, `recallLevel` (seuil de rappel) et `protectionBarrier` (ratio du niveau initial, au plus 1), puis les réglages facultatifs `observationFrequency` (`ANNUAL` par défaut, `SEMI_ANNUAL` ou `QUARTERLY`), `memoryCoupon` (`true` par défaut : coupon cumulé versé au rappel ; `false` : seulement celui de la période) et `nonCallObservations` (entier ≥ 0, observations sans rappel possible, inférieur au nombre d'observations). Champs communs facultatifs (D12 à D17, D20, D27) : `targetMargin` (ratio du nominal, 0 à 0,5 : le prix client et la condition offerte, participation ou coupon, deviennent des sorties de l'engine ; `couponRate` est alors facultatif et ignoré, sans marge cible il est requis), `fundingSpreadBps` (points de base, 0 à 1000 : le zéro-coupon est escompté à taux + spread), `hedgingCost` (ratio du nominal, 0 à 1 : coût de couverture retranché pour la marge nette), `spot` et les niveaux en prix `callStrikePrice`, `putStrikePrice`, `recallPrice`, `protectionBarrierPrice` (devise du sous-jacent, prioritaires sur le ratio ; exigent `spot` et un seul sous-jacent), et `basket` (panier de 2 à 5 sous-jacents, D13) : `mode` (`WORST_OF`, `BEST_OF` ou `AVERAGE`), `underlyings` (`symbol`, `spot`, `volatility`, `dividendYield`, `currency` facultative : une seule devise par panier ; `weight` facultatif, ratio de la moyenne `AVERAGE`, tous présents avec une somme de 1 ou tous absents pour des poids égaux, D35) et `correlations` (matrice carrée symétrique de diagonale 1, dans l'ordre des sous-jacents ; une matrice non semi-définie positive fait échouer le calcul, `FAILED` avec la cause). Avec un panier, `volatility` et `dividendYield` ne servent plus qu'au libellé et le calcul passe en Monte Carlo. Sans `targetMargin`, le prix client est le nominal à 100 %. Une entrée `STRUCTURED` terminée porte `result.structured` (discriminé par `product`) : `fairValue`, `clientPrice`, `margin` (EUR) et leurs ratios, `bricks` (valeur de chaque brique, négative pour le put vendu), `payoff` (de −50 % à +60 % du sous-jacent, pas de 5 points), `correlations` (panier seulement), `levels` (par sous-jacent, en devise : `initial`, puis `strike`, `recall` ou `protection` selon le produit ; absent sans `spot` ni panier, D34), `discountRate` (ratio annuel, taux + spread), `tradeOff` (avec une marge cible seulement, D33 : une ligne par marge de 1, 2, 3, 4 et 9 % et par marge cible, triées, avec `targetMargin`, `fairValue` visée, `couponRate` et `periodCoupon` ou `participation` offerts, `status` `SELECTED`, `POSSIBLE` ou `UNREACHABLE` ; une ligne inatteignable n'a pas de condition) et `risk` (D20, D31) : `underlyings` (par sous-jacent, `delta` en EUR pour +1 % et `vega` en EUR pour +1 point de volatilité), `correlationSensitivity` (EUR pour +10 points de corrélation en moyenne, `null` pour un sous-jacent unique), `hedgingCost`, `netMargin` (EUR) et `netMarginRatio`, `stress` (V1-22, D3 : `reference` = juste valeur sans choc, `scenarios` = quatre lignes dans l'ordre `MARKET` (−30 % de chaque sous-jacent), `VOLATILITY` (+10 points, `from` et `to` en ratio annuel, moyenne simple pour un panier), `RATE` (+1 point, `from` et `to` en ratio annuel composé) et `TIME` (+1 an écoulé), chacune avec `status` (`OK` ou `UNAVAILABLE`), `shock`, `price` et `change` en EUR, `changeRatio` ; conditions offertes fixes ; `TIME` est `UNAVAILABLE` pour une échéance d'un an ou moins, prix et variations `null`) et `performance` (D4 : trois lignes `UNFAVORABLE` (−20 %), `NEUTRAL` (+10 %), `FAVORABLE` (+40 %), chacune avec `underlyingChange`, `years` jusqu'au remboursement, `redemption` en EUR et `annualReturn` en ratio annuel composé) ; plus `optionBudget`, `callPrice` et `participation` pour le capital garanti, `putPrice` et `couponRate` (effectif) pour le reverse convertible, `couponRate` (effectif), `periodCoupon` (ratio du nominal par observation), `standardError`, `observations` (une par observation avant l'échéance, avec `recallProbability`), `maturityDate`, `maturityProbability` et `recallProbability` pour l'autocallable (Monte Carlo, graine fixe). `correlations`, `risk`, `levels`, `discountRate`, `tradeOff`, `periodCoupon` et `couponRate` sont absents d'un résultat antérieur à l'évolution du 2026-11-25 : l'écran affiche un tiret. `stress` et `performance` sont absents d'un résultat antérieur à V1-22 : l'écran affiche un tiret. Une demande invalide (hors bornes, `product` inconnu) : `400 INVALID_PRICING`. Exemple : `{ "kind": "OPTION", "option": { "spot": 100, "strike": 100, "maturityYears": 1, "rate": 0.05, "dividendYield": 0, "volatility": 0.2 } }`.
- **Réponse** : `202`, `PricingView` : `status` `PENDING`, `result` et `error` `null`.
  ```json
  { "id": "c1", "kind": "BOND", "status": "PENDING", "input": { "kind": "BOND", "bond": { "nominal": 100, "couponRate": 0, "maturityYears": 5, "discount": { "source": "FLAT", "rate": 0.03 }, "valueDate": "2026-10-28" } }, "result": null, "error": null, "createdAt": "2026-11-20T10:00:00.000Z" }
  ```
- **Erreurs** : `400 { "code": "INVALID_PRICING", "issues": [ZodIssue] }` ; `401` ; `429` → plus de `PRICING_CREATE_RATE_LIMIT` (30) demandes par minute et par client (`pricingCreateRateLimit`, les `GET` ne comptent pas) ; `500 { "code": "PRICING_QUEUE_FAILED" }` → `pricing.requested` non publié, la demande est passée `FAILED`.
- **Effets** : crée la demande `PENDING` et publie `pricing.requested` (clé Kafka = id de la demande).
- **Appelant** : `createPricing` (`features/pricing/api.ts`), page Taux.
- **Source** : `routes/pricing/pricing.routes.ts`, `controller/pricing.controller.ts`, `services/pricing.service.ts`, `repositories/pricing.repository.ts`.

### GET /api/pricing/:id

- **Auth** : session requise ; la demande doit appartenir à l'utilisateur.
- **Entrée** : params `id` (string, cuid).
- **Réponse** : `200`, `PricingView`. `status` : `PENDING` (calcul en cours), `COMPLETED` (`result` : `PricingResult`, `bond` = taux utilisé `rate` et sa source, `curveDate`, `price` et `totalCashFlow` (flux non actualisés) en EUR, `macaulayDuration` et `modifiedDuration` en années, `priceChangeOnRatePlusOnePoint` ratio, `flows` : `year`, `date`, `cashFlow` et `presentValue` en EUR, `discountFactor`), `FAILED` (`error` : cause, par exemple maturité hors de la courbe, ou `Pricing timed out…` quand la demande est restée `PENDING` plus de `PRICING_TIMEOUT_MS`, 2 min : backtest-engine n'a pas répondu ; l'expiration est écrite à la lecture).
- **Erreurs** : `401` ; `403 { "error": "Access denied" }` ; `404 { "code": "PRICING_NOT_FOUND" }`.
- **Effets** : aucun. Les transitions `PENDING` → `COMPLETED` / `FAILED` viennent de `pricing.completed` / `pricing.failed` (gardées par statut, un rejeu est ignoré).
- **Appelant** : `getPricing` (`features/pricing/api.ts`), hook `usePricing()`.
- **Source** : `routes/pricing/pricing.routes.ts`, `controller/pricing.controller.ts`, `services/pricing.service.ts`.

## Produits structurés

Parcours de structuration (V1-21) ; le prix passe par `POST /api/pricing` (`kind` `STRUCTURED`).

### POST /api/structured/suitability

- **Auth** : session requise.
- **Entrée** : body `StructuredSuitabilityInput` (`packages/contracts/src/structured.ts`) : `view` (`BULLISH`, `NEUTRAL`, `CAUTIOUS`), `riskProfile` (`PRUDENT`, `BALANCED`, `DYNAMIC`), `need` (`PROTECTION`, `INCOME`, `PARTICIPATION`), `horizonYears` (entier de 1 à 10), `maxLoss` (ratio du capital 0..1, perte tolérée).
- **Réponse** : `200`, `StructuredSuitability` : `products`, un par type (autocallable, reverse convertible, capital garanti, dans cet ordre), avec `fit` (`RECOMMENDED`, `POSSIBLE`, `POOR`) et `reasons` (codes `STRUCTURED_SUITABILITY_REASONS`, jamais de texte : le web rend une phrase par code). Règles pédagogiques (D32) : score de départ du besoin moins un point par réserve (vue, profil, perte tolérée sous la barrière usuelle de 60 %, horizon sous 2 ans), constantes de `constants/structured.constants.ts`.
  ```json
  { "products": [ { "product": "AUTOCALLABLE", "fit": "RECOMMENDED", "reasons": ["REGULAR_COUPON", "EARLY_RECALL", "CAPITAL_EXPOSED_BELOW_BARRIER"] } ] }
  ```
- **Erreurs** : `400 { "code": "INVALID_STRUCTURED_SUITABILITY", "issues": [ZodIssue] }` ; `401`.
- **Effets** : aucun (calcul pur, pas de base ni d'événement).
- **Appelant** : étape 1 du parcours Structuration (lot 5b de V1-21, à venir).
- **Source** : `routes/structured/structured.routes.ts`, `controller/structured.controller.ts`, `services/structured-suitability.service.ts`.

## Produits structurés enregistrés

Produits que l'utilisateur garde (V1-21, D22 et D23) : un brouillon (`DRAFT`) se modifie, un produit émis (`ISSUED`) a ses termes figés, un produit remboursé (`REDEEMED`) est arrêté : plus de revalorisation. Toutes les routes exigent la session et n'atteignent que les produits de l'utilisateur : le produit d'un autre est indiscernable d'un produit inexistant (`404`). Réponse commune `StructuredProductDto` (`packages/contracts/src/structured.ts`) : `id`, `name`, `status`, `createdAt` (ISO 8601 UTC), `issueDate` (`YYYY-MM-DD`, `null` pour un brouillon), `input` (`StructuredInput`), `result` (`StructuredResult` du dernier calcul, `null` tant qu'aucun n'est rattaché), `autoTracking` (faux par défaut), `snapshots` (`StructuredSnapshot[]`, du plus ancien au plus récent, 90 au plus, les plus anciens purgés) et `events` (`StructuredEvent[]` : `BARRIER_TOUCHED`, `RECALLED`, chacun avec sa date `YYYY-MM-DD`).

### POST /api/structured-products

- **Auth** : session requise.
- **Entrée** : body `{ name, input, pricingId? }` : `name` (1 à 80 caractères après `trim`, doublon accepté), `input` (`StructuredInput`, mêmes règles que `POST /api/pricing`) et `pricingId`, l'identifiant de la demande `POST /api/pricing` terminée qui a calculé ces termes (celui que le web lit déjà pour l'étape Résultat). Le web n'envoie jamais le résultat : le serveur lit celui de la demande.
- **Réponse** : `201`, `StructuredProductDto` en `DRAFT` ; `result` = résultat de la demande `pricingId`, `null` sans `pricingId`.
- **Erreurs** : `400 { "code": "INVALID_STRUCTURED_PRODUCT", "issues": [ZodIssue] }` ou `{ "pricingId" }` → demande `pricingId` inconnue, d'un autre utilisateur, pas encore `COMPLETED`, d'un autre `kind` ou calculée sur d'autres termes que `input` ; `401`.
- **Effets** : crée la ligne ; aucun événement.
- **Appelant** : « Enregistrer » de l'étape Résultat (T-22, à venir).
- **Source** : `routes/structured-product/structured-product.routes.ts`, `controller/structured-product.controller.ts`, `services/structured-product.service.ts`.

### GET /api/structured-products

- **Auth** : session requise.
- **Entrée** : aucune.
- **Réponse** : `200`, `StructuredProductDto[]` de l'utilisateur, du plus récent au plus ancien.
- **Erreurs** : `401`.
- **Effets** : aucun.
- **Appelant** : liste « Mes produits » (T-22, à venir).

### GET /api/structured-products/:id

- **Auth** : session requise ; le produit doit appartenir à l'utilisateur.
- **Entrée** : param `id` (string, cuid).
- **Réponse** : `200`, `StructuredProductDto`.
- **Erreurs** : `401` ; `404 { "code": "STRUCTURED_PRODUCT_NOT_FOUND" }`.
- **Effets** : aucun.
- **Appelant** : fiche produit (T-23, à venir).

### GET /api/structured-products/:id/term-sheet

- **Auth** : session requise ; le produit doit appartenir à l'utilisateur.
- **Entrée** : param `id` (string, cuid).
- **Réponse** : `200`, `TermSheet` (`packages/contracts/src/structured.ts`) : `id`, `name`, `status`, `issueDate`, `input` (caractéristiques), `result` (dernier résultat, avec `stress` et `performance` quand il en a), `worstStress` (`MARKET`, `VOLATILITY`, `RATE` ou `TIME` : le scénario calculé à la plus forte baisse de valeur ; `null` sans stress ou si aucun ne baisse la valeur) et `risks` : liste de `{ code, params }` (jamais de texte, le web écrit les phrases), dans l'ordre d'affichage du produit. Codes : `EARLY_EXIT` (`change` : variation du pire stress, ratio), `ISSUER_CREDIT`, `CAPPED_PARTICIPATION` (`participation` < 1, capital garanti), `LOSS_BELOW_BARRIER` (`level` : strike ou barrière, ratio du niveau initial), `EARLY_RECALL` (autocallable), `DIVIDENDS_NOT_RECEIVED` (un dividende > 0), `RATE_RISE` (`change` : variation du stress de taux quand elle est négative), `CAPITAL_PROTECTION_AT_MATURITY` (`guarantee`, ratio du nominal). Un résultat antérieur sans `stress` omet `EARLY_EXIT` et `RATE_RISE`.
- **Erreurs** : `401` ; `404 { "code": "STRUCTURED_PRODUCT_NOT_FOUND" }` ; `409 { "code": "STRUCTURED_PRODUCT_NOT_PRICED" }` → produit sans résultat rattaché.
- **Effets** : aucun, rien n'est recalculé.
- **Appelant** : page `structured/[id]/term-sheet` (V1-22, T-08, à venir).
- **Source** : `controller/structured-product.controller.ts`, `services/structured-product.service.ts` (`termSheet`), `services/structured-term-sheet.service.ts` (`buildTermSheet`).

### PUT /api/structured-products/:id

- **Auth** : session requise ; le produit doit appartenir à l'utilisateur.
- **Entrée** : param `id` ; body `{ name, input, pricingId? }` comme à la création.
- **Réponse** : `200`, `StructuredProductDto`. Le résultat est remplacé par celui de `pricingId`, ou remis à `null` sans `pricingId` : il avait été calculé sur d'anciens termes.
- **Erreurs** : `400 INVALID_STRUCTURED_PRODUCT` ; `401` ; `404 STRUCTURED_PRODUCT_NOT_FOUND` ; `409 { "code": "STRUCTURED_PRODUCT_NOT_DRAFT" }` → produit émis ou remboursé (garde par statut, y compris un produit émis entre la lecture et l'écriture).
- **Effets** : met à jour le brouillon.
- **Appelant** : « Enregistrer » d'un brouillon existant (T-22, à venir).

### PATCH /api/structured-products/:id/name

- **Auth** : session requise ; le produit doit appartenir à l'utilisateur.
- **Entrée** : param `id` ; body `{ name }` (1 à 80 caractères).
- **Réponse** : `200`, `StructuredProductDto`. Permis à tout statut : le nom n'est pas un terme du contrat.
- **Erreurs** : `400 INVALID_STRUCTURED_PRODUCT` ; `401` ; `404 STRUCTURED_PRODUCT_NOT_FOUND`.
- **Effets** : met à jour le nom seul.
- **Appelant** : renommage depuis la liste et la fiche (T-22, T-23, à venir).

### POST /api/structured-products/:id/issue

- **Auth** : session requise ; le produit doit appartenir à l'utilisateur.
- **Entrée** : param `id` ; aucun body.
- **Réponse** : `200`, `StructuredProductDto` en `ISSUED`, `issueDate` = jour UTC de l'émission.
- **Erreurs** : `401` ; `404 STRUCTURED_PRODUCT_NOT_FOUND` ; `409 STRUCTURED_PRODUCT_NOT_DRAFT` → déjà émis (rejeu ou double clic) ou remboursé.
- **Effets** : transition gardée `DRAFT` → `ISSUED` : fige les termes (`PUT` refusé ensuite) et fixe la date d'émission, une seule fois.
- **Appelant** : « Émettre le produit » (T-22, à venir).

### POST /api/structured-products/:id/revalue

- **Auth** : session requise ; le produit doit appartenir à l'utilisateur.
- **Entrée** : param `id` ; aucun body.
- **Réponse** : `202`, `PricingView` en `PENDING` : la demande de calcul, à suivre par `GET /api/pricing/:id` (même polling que le prix). À `COMPLETED`, relire `GET /api/structured-products/:id` : un instantané est ajouté (`snapshots`), et si le moteur détecte un rappel le produit est `REDEEMED`. Une demande `FAILED` (cours indisponibles, délai dépassé) n'ajoute rien.
- **Erreurs** : `401` ; `404 STRUCTURED_PRODUCT_NOT_FOUND` ; `409 { "code": "STRUCTURED_PRODUCT_NOT_REVALUABLE" }` → produit pas `ISSUED` (brouillon sans vie, remboursé qui ne se revalorise plus, D26), sans résultat, ou autre qu'un autocallable (seul produit dont le moteur rejoue la vie).
- **Effets** : publie `pricing.requested` (`kind` `STRUCTURED`, avec `revaluation: { productId, result }`) ; backtest-engine lit les clôtures du ou des sous-jacents depuis la date de valeur (et 15 jours avant, pour un départ un jour sans cotation), rejoue le produit et publie `pricing.completed` avec `revaluation` (`snapshot`, `redeemedOn`, `barrierTouchedOn`). core-backend l'attache par une transition gardée sur `ISSUED` : l'instantané du même jour est remplacé (rejeu sans effet), les 90 plus récents sont gardés, la barrière touchée ajoute l'événement `BARRIER_TOUCHED`, un rappel passe le produit en `REDEEMED`, coupe `autoTracking` et ajoute `RECALLED`. L'instantané n'a pas de risque : celui de l'émission reste dans `result.risk`.
- **Appelant** : « Revaloriser » de la fiche produit (T-23, à venir).
- **Source** : `controller/structured-product.controller.ts`, `services/structured-product.service.ts` (`revalue`, `applyRevaluation`), `consumers/pricing.consumer.ts`, `repositories/structured-product.repository.ts` (`attachRevaluation`).

### PATCH /api/structured-products/:id/tracking

- **Auth** : session requise ; le produit doit appartenir à l'utilisateur.
- **Entrée** : param `id` ; body `{ "autoTracking": boolean }`.
- **Réponse** : `200`, `StructuredProductDto` avec `autoTracking` à jour.
- **Erreurs** : `400 INVALID_STRUCTURED_PRODUCT` ; `401` ; `404 STRUCTURED_PRODUCT_NOT_FOUND` ; en activation seulement : `409 STRUCTURED_PRODUCT_NOT_REVALUABLE` (pas un autocallable `ISSUED` avec résultat) et `409 { "code": "STRUCTURED_TRACKING_LIMIT_REACHED", "data": { "limit": n } }` (plafond `STRUCTURED_TRACKING_MAX_PER_USER` d'autres produits suivis atteint). Couper est permis à tout statut.
- **Effets** : active (éteint par défaut) ou coupe le suivi quotidien (D25). Un job de core-backend, une fois passée l'heure `STRUCTURED_TRACKING_HOUR_UTC`, publie la même demande que `POST /:id/revalue` pour chaque produit suivi, au plus une fois par jour (colonne `lastTrackedOn`). Un produit échu ou plus revalorisable sort du suivi ; un rappel le coupe aussi. Chaque événement du contrat (`RECALLED`, `BARRIER_TOUCHED`, `MATURITY_NEAR` à 30 jours de l'échéance) publie `notification.requested` (type `STRUCTURED_PRODUCT_EVENT`, catégorie `RISK`, `dedupKey` `STRUCTURED_PRODUCT_EVENT:<produit>:<événement>:<date>`, params `productId`, `name`, `event`, `date`).
- **Appelant** : interrupteur « Suivi automatique » de la fiche produit (T-26, à venir).
- **Source** : `controller/structured-product.controller.ts`, `services/structured-product.service.ts` (`setTracking`, `trackAll`), `repositories/structured-product.repository.ts` (`enableTracking`, `claimTracking`).

### DELETE /api/structured-products/:id

- **Auth** : session requise ; le produit doit appartenir à l'utilisateur.
- **Entrée** : param `id`.
- **Réponse** : `204`, sans corps. Permis à tout statut (D23).
- **Erreurs** : `401` ; `404 STRUCTURED_PRODUCT_NOT_FOUND`.
- **Effets** : supprime le produit et, avec lui, ses instantanés et événements.
- **Appelant** : liste et fiche (T-22, T-23, à venir).

## Compte

### POST /api/account/reset

- **Auth** : session requise ; l'utilisateur est celui de la session (`req.userId`), jamais le corps.
- **Entrée** : aucune (pas de body).
- **Réponse** : `204`, sans corps.
- **Erreurs** : `401` → pas de session ; `500` → la transaction a échoué (rien n'est supprimé ni publié) ou la publication de `user.data.reset` a échoué (données `trading` déjà supprimées : relancer l'appel, la suppression est idempotente).
- **Effets** : **irréversible**. En une transaction, supprime les backtests (allocations, exécutions et résultats en cascade), les portefeuilles (comptes de trading en cascade), les demandes de pricing et les produits structurés (instantanés et événements compris, suivi automatique arrêté) de l'utilisateur ; `User`, `Account` et `Session` restent. Après le succès, publie `user.data.reset` `{ userId }` (clé Kafka = `userId`) : notification-service purge les notifications et préférences de l'utilisateur. Un échec de publication fait échouer l'appel. Un résultat d'engine arrivé après la suppression (`backtest.completed`, `risk.completed`, `projection.completed`, `pricing.completed` et sa revalorisation) est ignoré (ligne absente, aucune erreur).
- **Appelant** : `apps/web/src/features/settings`.
- **Source** : `routes/account/account.routes.ts`, `controller/account.controller.ts`, `services/account.service.ts`, `repositories/account.repository.ts`.

## Monitoring (admin)

État des cinq services lu sur leurs sondes `/readiness` (V1-16). Les dépendances viennent des `checks` renvoyés par chaque service ; core-backend calcule l'état et la synthèse, le web les affiche.

### GET /api/admin/monitoring/services

- **Auth** : session administrateur, relue sans cache (`freshAuthMiddleware` puis `requireAdmin`).
- **Entrée** : aucune.
- **Réponse** : `200`, `MonitoringServicesResponse` (`packages/contracts/src/monitoring.ts`). `services` : une ligne par service dans l'ordre de `MONITORED_SERVICES`, `state` = `up` (sonde `200`), `degraded` (`503`, `checks` de la réponse), `down` (délai de 2 s `MONITORING_PROBE_TIMEOUT_MS` dépassé, connexion refusée ou réponse hors contrat : sans `checks`, `latencyMs: null`) ; `latencyMs` en millisecondes ; `checkedAt` ISO 8601. core-backend se sonde sans appel réseau. `summary` : nombres de services par état et `downServices` (noms, même ordre).
  ```json
  { "services": [{ "service": "core-backend", "state": "up", "checks": { "database": "ok", "kafka": "ok" }, "latencyMs": 3, "checkedAt": "2026-11-19T10:00:00.000Z" }, { "service": "risk-engine", "state": "down", "latencyMs": null, "checkedAt": "2026-11-19T10:00:02.000Z" }], "summary": { "total": 5, "up": 3, "degraded": 1, "down": 1, "downServices": ["risk-engine"] } }
  ```
- **Erreurs** : `401` sans session ; `403 { "error": "Access denied" }` sans rôle administrateur.
- **Effets** : aucun (lecture des sondes, en parallèle).
- **Appelant** : `features/monitoring/api.ts`, page Monitoring (admin).
- **Source** : `routes/monitoring/monitoring.routes.ts`, `controller/monitoring.controller.ts`, `services/monitoring.service.ts`.
