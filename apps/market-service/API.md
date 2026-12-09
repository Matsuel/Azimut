# API market-service

Catalogue des routes internes de market-service (port 8001, données yahoo-finance2). Le web ne les appelle **jamais directement** : il passe par le proxy de core-backend (`GET /api/market/{search,details/:id,profile/:id,defaults}`, liste blanche) (voir [`apps/core-backend/API.md`](../core-backend/API.md#market-proxy)), qui vérifie la session et transmet l'utilisateur dans l'en-tête `x-user-id`. Toute création, modification ou suppression de route met à jour son entrée **dans le même diff que le code**, selon le gabarit ci-dessous. En cas d'écart, le code fait foi : corrige l'entrée.

## Gabarit d'entrée

````markdown
### METHOD /api/market/<chemin>

- **Auth** : aucune ici ; session vérifiée par le proxy core-backend, utilisateur dans `x-user-id` (lu | non lu).
- **Entrée** :
  - params : `id` (…).
  - query : `champ` (type, valeurs admises).
  - body : aucun | schéma zod (`interfaces/market.interface.ts`).
- **Réponse** : `200`, forme JSON avec unités (devise, pourcentage, dates ISO).
  ```json
  [{ "symbol": "AAPL" }]
  ```
- **Erreurs** : `400` → … ; `500` → …
- **Effets** : aucun (lecture yahoo-finance2) | …
- **Appelant** : `fonction()` de `apps/web/src/features/market/api.ts`, hook `useX()` de `hook.ts` | aucun.
- **Source** : `routes/market/market.routes.ts`, `controller/market.controller.ts`, `services/market.service.ts`, `repositories/market.repository.ts`.
````

## Sommaire

- [Conventions communes](#conventions-communes)
- [`GET /api/market/search`](#get-apimarketsearch)
- [`GET /api/market/details/:id`](#get-apimarketdetailsid)
- [`GET /api/market/profile/:id`](#get-apimarketprofileid)
- [`GET /api/market/defaults`](#get-apimarketdefaults)
- [`GET /api/market/closes`](#get-apimarketcloses)
- [`GET /api/market/dividends`](#get-apimarketdividends)
- [`GET /api/market/rates`](#get-apimarketrates)
- [`GET /api/market/option-inputs`](#get-apimarketoption-inputs)
- [`GET /api/market/basket-inputs`](#get-apimarketbasket-inputs)
- [`GET /api/market/options`](#get-apimarketoptions)

## Conventions communes

- **Chemin** : identique de bout en bout. Web `apiFetch("/market/search?…")` → core-backend `/api/market/search` → market-service `/api/market/search`.
- **Auth** : pas de session ici, mais `x-internal-key` (valeur `INTERNAL_API_KEY`, posée par le proxy) est exigée sur toutes les routes sauf les sondes → sinon `401 { "error": "Unauthorized" }`. Ne pas exposer ce service publiquement.
- **Sondes** (sans clé interne, `registerProbes` de `@azimut/http`, enregistrées avant `internalAuthMiddleware`) : `GET /liveness` → toujours `200 { "status": "ok" }` ; `GET /readiness` → `200 { "status": "ok", "checks": { "provider": "ok" } }` ou `503 { "status": "unavailable", "checks": { "provider": "down" } }`. Le contrôle `provider` (`MarketService.isProviderReachable`) cote `PROVIDER_PROBE_SYMBOL` (`SPY`) auprès de Yahoo avec un délai de `PROVIDER_PROBE_TIMEOUT_MS` (1,5 s) ; succès comme échec sont gardés `PROVIDER_PROBE_CACHE_TTL_MS` (60 s) : au plus un appel au fournisseur par minute, quel que soit le nombre de sondes. Lu par core-backend (page Monitoring) et Kubernetes.
- **Port** : `env.PORT` (défaut 8001). `x-user-id` est posé par le proxy mais aucune route ne le lit aujourd'hui.
- **Erreurs** : `AppError` → `{ "error": "<message anglais>", "code": "<CODE>", ...data }` avec son statut (mêmes codes que core-backend, voir son `API.md`) ; toute autre exception (erreur yahoo-finance2) → `500 { "error": "Internal server error", "code": "INTERNAL_ERROR" }`. Seules les routes `GET` ci-dessous existent : une autre méthode ou un autre chemin reçoit la 404 par défaut d'Express (HTML).
- **Types** : schémas zod d'entrée propres au service dans `interfaces/market.interface.ts` (`searchMarketSchema`, `marketIdSchema`, `dailyClosesQuerySchema`, `optionInputsQuerySchema`, `basketInputsQuerySchema`) ; `periodSchema` et types de réponse (`MarketData`, `MarketAsset`, `MarketDetails`, `MarketProfile`, `DailyCloses`, `Period`), unités comprises, dans `@azimut/contracts` (`src/market.ts`), partagés avec le web ; pagination (`paginationQuerySchema`, `Paginated<T>`) depuis le même package. Dates sérialisées en ISO 8601. Prix dans la devise de cotation du symbole, sans conversion.
- **Logos** : `logoUrl` vaut `https://img.logo.dev/ticker/<symbol>?token=…&size=64` si `LOGO_DEV_TOKEN` est défini (`env.ts`), sinon absent.

### GET /api/market/search

- **Auth** : aucune ici (proxy core-backend) ; `x-user-id` non lu.
- **Entrée** : query `searchMarketSchema` : `query` (string, au moins 2 caractères après `trim`).
- **Réponse** : `200`, `MarketData[]` : résultats yahoo `search` issus de Yahoo Finance (`isYahooFinance`), limités à ceux qui ont `name`, `exchange` et `assetType`. `name` = `shortname`, sinon `longname`, sinon `symbol` ; `assetType` = `quoteType` yahoo.
  ```json
  [{ "symbol": "AAPL", "name": "Apple Inc.", "exchange": "NMS", "assetType": "EQUITY", "logoUrl": "https://img.logo.dev/ticker/AAPL?token=…&size=64" }]
  ```
- **Erreurs** : `400 { "error": "Invalid query", "code": "INVALID_QUERY" }` → `query` absent ou trop court ; `500` → erreur yahoo-finance2.
- **Effets** : aucun.
- **Appelant** : `getSearchAssets(query)` de `apps/web/src/features/market/api.ts`, hook `useMarketSearch(query)` (clé `["market", "search", query]`, actif si `query.length >= MIN_SEARCH_LENGTH`, soit 3) ; utilisé par `SymbolPicker` (donc `SymbolSearch` et `SymbolsField`).
- **Source** : `routes/market/market.routes.ts`, `controller/market.controller.ts` (`searchMarket`), `services/market.service.ts`, `repositories/market.repository.ts`.

### GET /api/market/details/:id

- **Auth** : aucune ici (proxy core-backend) ; `x-user-id` non lu.
- **Entrée** :
  - params : `id` (`marketIdSchema`, string non vide après `trim`) = symbole yahoo (`AAPL`, `BTC-USD`, `^GSPC`), encodé par l'appelant (`encodeURIComponent`) ;
  - query : `period` (`periodSchema`) **requis** : `"1d"` (24 h, points de 5 min), `"1w"` (7 jours, 1 h), `"1m"` (1 mois, 1 jour), `"1y"` (1 an, 1 semaine), `"max"` (depuis 1970, 1 mois).
- **Réponse** : `200`, `MarketHistory` : `currency` = code ISO 4217 de la devise de cotation ; `points` = un point par intervalle, `date` ISO, `price` = cours de clôture (`close` yahoo) dans `currency` ; un intervalle sans clôture est omis. Un titre coté en sous-unité (`GBp`, `ILA`, `ZAc`) est rendu dans sa devise principale (÷ 100).
  ```json
  { "currency": "USD", "points": [{ "date": "2026-10-28T13:30:00.000Z", "price": 268.41 }] }
  ```
- **Erreurs** : `400 { "error": "Invalid query", "code": "INVALID_QUERY" }` → `id` vide après `trim` ; `400 { "error": "Invalid query", "code": "INVALID_QUERY", "issues": [ZodIssue] }` → `period` absent ou hors liste ; `502 { "error": "Service unavailable", "code": "SERVICE_UNAVAILABLE" }` → le fournisseur ne rend aucune série ; `500` → symbole inconnu ou erreur yahoo-finance2.
- **Effets** : aucun.
- **Appelant** : `getAssetsDetails(symbol, period)` de `apps/web/src/features/market/api.ts`, hook `useMarketDetails(symbol, period)` (clé `["market", "detail", symbol, period]`, `staleTime` 60 s, `keepPreviousData`) ; utilisé par `PriceChart` (`features/market/price-chart.tsx`).
- **Source** : `routes/market/market.routes.ts`, `controller/market.controller.ts` (`getMarketDetails`), `services/market.service.ts`, `repositories/market.repository.ts`.

### GET /api/market/profile/:id

- **Auth** : aucune ici (proxy core-backend) ; `x-user-id` non lu.
- **Entrée** : params : `id` (`marketIdSchema`, string non vide après `trim`) = symbole yahoo, encodé par l'appelant (`encodeURIComponent`).
- **Réponse** : `200`, `MarketProfile` (`@azimut/contracts`) : `name` = `shortName`, sinon `longName` du module `price`, sinon le symbole (même règle que la liste) ; `logoUrl` comme la liste (absent sans `LOGO_DEV_TOKEN`) ; `description` = `assetProfile.longBusinessSummary` yahoo (texte anglais non traduit, `trim`), `null` pour un actif sans profil (indice, crypto, devise). Gardée `PROFILE_CACHE_TTL_MS` (6 h) en cache mémoire.
  ```json
  { "symbol": "AAPL", "name": "Apple Inc.", "logoUrl": "https://img.logo.dev/ticker/AAPL?token=…&size=64", "description": "Apple Inc. designs, manufactures, and markets smartphones…" }
  ```
- **Erreurs** : `400 { "error": "Invalid query", "code": "INVALID_QUERY", "issues": [ZodIssue] }` → `id` vide après `trim` ; `404 { "code": "SYMBOL_NOT_FOUND" }` → symbole inconnu de Yahoo ; `500` → autre erreur yahoo-finance2.
- **Effets** : aucun.
- **Appelant** : `getMarketProfile(symbol)` de `apps/web/src/features/market/api.ts`, hook `useMarketProfile(symbol)` (clé `["market", "profile", symbol]`, `staleTime` 1 h) ; utilisé par `SymbolDetail` (`features/market/symbol-detail.tsx`).
- **Source** : `routes/market/market.routes.ts`, `controller/market.controller.ts` (`getMarketProfile`), `services/market.service.ts`, `repositories/market.repository.ts` (`getProfile`).

### GET /api/market/defaults

- **Auth** : aucune ici (proxy core-backend) ; `x-user-id` non lu.
- **Entrée** : query `paginationQuerySchema` (`@azimut/contracts`), valeurs coercées depuis la query string :
  - `page` (entier ≥ 1, défaut `1`) ;
  - `pageSize` (entier de 1 à 100, défaut `20`).
- **Réponse** : `200`, `Paginated<MarketAsset>` (`@azimut/contracts`). La pagination porte sur les 15 symboles de `DEFAULT_TICKERS` (`constants/market.constants.ts`), dans cet ordre : seuls les symboles de la page demandée sont interrogés sur yahoo-finance2.
  - `count` : nombre total de symboles par défaut (`DEFAULT_TICKERS.length`, soit 15), toutes pages confondues ;
  - `page`, `pageSize` : valeurs appliquées (défauts inclus) ;
  - `data` : `MarketAsset[]` de la page ; `[]` si `page` dépasse la dernière page (`200`, pas d'erreur). Un symbole en échec est omis (loggué en `error`) sans faire échouer la route : `data.length` peut alors être inférieur à `pageSize` même hors dernière page, et ne doit pas servir à calculer le nombre de pages (utiliser `count`).
  - `currency` : code ISO 4217 de la devise de cotation (`GBp` → `GBP`, prix et `history` divisés par 100) ;
  - `price` : `regularMarketPrice`, dans `currency` | null ;
  - `change24h` : `regularMarketChangePercent`, **pourcentage** (`1.5` = +1,5 %) | null ;
  - `volume24h` : `regularMarketVolume`, nombre d'unités échangées | null ;
  - `history` : `MarketDetails[]` des dernières 24 h, points horaires, clôtures `null` exclues.
  ```json
  // GET /api/market/defaults?page=1&pageSize=5
  {
    "data": [{ "symbol": "AAPL", "name": "Apple Inc.", "currency": "USD", "price": 268.41, "change24h": 1.23, "volume24h": 41234567, "history": [{ "date": "2026-10-27T14:30:00.000Z", "price": 266.9 }], "logoUrl": "https://img.logo.dev/ticker/AAPL?token=…&size=64" }],
    "count": 15,
    "page": 1,
    "pageSize": 5
  }
  ```
- **Erreurs** : `400 { "error": "Invalid query", "code": "INVALID_QUERY", "issues": [ZodIssue] }` → `page` ou `pageSize` non entier ou hors bornes ; `500` seulement sur exception inattendue (échecs par symbole absorbés).
- **Effets** : aucun.
- **Appelant** : `getDefaultAssets(params)` de `apps/web/src/features/market/api.ts`, hook `useDefaultAssets(params)` (clé `["market", "list", params]`, `keepPreviousData`, rafraîchi toutes les 30 s) ; utilisé par `MarketList` (`features/market/market-list.tsx`).
- **Source** : `routes/market/market.routes.ts`, `controller/market.controller.ts` (`getDefaultsAssets`), `services/market.service.ts` (`getDefaultsMarketAssets`, découpage de la page), `repositories/market.repository.ts` (`getAssets`), `constants/market.constants.ts`.

### GET /api/market/closes

- **Auth** : `x-internal-key` (comme toute route). Appelée par **backtest-engine** directement, pas par le web ni le proxy.
- **Entrée** :
  - query : `symbols` (liste séparée par des virgules, 1 à `MAX_CLOSES_SYMBOLS` = 50, doublons retirés), `start` et `end` (ISO UTC avec `Z`, `start` < `end`).
- **Réponse** : `200`, `DailyCloses` : pour chaque symbole demandé, ses clôtures journalières triées par date, dans la devise de cotation. `date` = jour de cotation dans le fuseau de la place (`YYYY-MM-DD`), jamais en UTC ; clôtures ajustées des splits, pas des dividendes ; jours sans clôture omis. Un titre coté en sous-unité (`GBp`, `ILA`, `ZAc`) est rendu dans sa devise principale (÷ 100), comme `currency` de `dividends`. Jamais mis en cache.
  ```json
  // GET /api/market/closes?symbols=AAPL&start=2024-01-02T00:00:00.000Z&end=2024-01-10T00:00:00.000Z
  { "AAPL": [{ "date": "2024-01-02", "close": 185.64 }, { "date": "2024-01-03", "close": 184.25 }] }
  ```
- **Erreurs** : `400 { "error": "Invalid query", "code": "INVALID_QUERY", "issues": [ZodIssue] }` → `symbols` vide ou trop long, date non ISO, `start` ≥ `end` ; `500` → symbole inconnu ou erreur yahoo-finance2.
- **Effets** : aucun.
- **Appelant** : `MarketRepository.getDailyCloses` de `apps/backtest-engine/repositories/market.repository.ts`.
- **Source** : `routes/market/market.routes.ts`, `controller/market.controller.ts` (`getDailyCloses`), `services/market.service.ts`, `repositories/market.repository.ts` (`getDailyCloses`), `interfaces/market.interface.ts` (`dailyClosesQuerySchema`).

### GET /api/market/dividends

- **Auth** : `x-internal-key` (comme toute route). Appelée par **backtest-engine** directement, pas par le web ni le proxy.
- **Entrée** : query `dailyClosesQuerySchema`, identique à `closes` : `symbols` (1 à `MAX_CLOSES_SYMBOLS`), `start` et `end` (ISO UTC avec `Z`, `start` < `end`).
- **Réponse** : `200`, `Dividends` : pour chaque symbole demandé, sa devise de cotation (`currency`, ISO 4217, devise principale : `GBp` → `GBP`, montants ÷ 100) et ses dividendes triés par date (`chart` yahoo avec `events: 'div'`). `date` = ex-date dans le fuseau de la place (`YYYY-MM-DD`), `amount` = montant par titre dans la devise de cotation. Liste vide sans dividende. Jamais mis en cache.
  ```json
  // GET /api/market/dividends?symbols=AAPL&start=2024-01-02T00:00:00.000Z&end=2024-12-31T00:00:00.000Z
  { "AAPL": { "currency": "USD", "dividends": [{ "date": "2024-02-09", "amount": 0.24 }] } }
  ```
- **Erreurs** : `400 { "error": "Invalid query", "code": "INVALID_QUERY", "issues": [ZodIssue] }` → mêmes cas que `closes` ; `500` → symbole inconnu ou erreur yahoo-finance2.
- **Effets** : aucun.
- **Appelant** : `MarketRepository.getDividends` de `apps/backtest-engine/repositories/market.repository.ts`.
- **Source** : `routes/market/market.routes.ts`, `controller/market.controller.ts` (`getDividends`), `services/market.service.ts`, `repositories/market.repository.ts` (`getDividends`), `interfaces/market.interface.ts` (`dailyClosesQuerySchema`).

### GET /api/market/rates

- **Auth** : `x-internal-key` (comme toute route). Appelée par le web via le proxy de core-backend (`GET /api/market/rates`, liste blanche) et directement par **backtest-engine** (pricing d'obligation à taux de courbe).
- **Entrée** : aucune.
- **Réponse** : `200`, `RateCurve` : la courbe des taux US, un point par indice Yahoo (`^IRX` 0,25 an, `^FVX` 5 ans, `^TNX` 10 ans, `^TYX` 30 ans), triés par maturité. `rate` = ratio annuel (`0.0421` = 4,21 %), converti du pourcentage Yahoo une seule fois, ici ; `date` = jour de cotation (`YYYY-MM-DD`, fuseau de la place). Gardée 30 min en cache mémoire.
  ```json
  { "currency": "USD", "points": [{ "symbol": "^IRX", "maturityYears": 0.25, "rate": 0.0432, "date": "2026-10-28" }, { "symbol": "^FVX", "maturityYears": 5, "rate": 0.0398, "date": "2026-10-28" }] }
  ```
- **Erreurs** : `502 { "code": "BAD_GATEWAY" }` → un indice sans cotation (courbe à trous refusée) ; `500` → erreur yahoo-finance2.
- **Effets** : aucun (lecture yahoo-finance2).
- **Appelant** : `useRateCurve()` de `apps/web/src/features/pricing/hook.ts` ; `MarketClient.getRateCurve` de `packages/market-client` pour backtest-engine.
- **Source** : `routes/market/market.routes.ts`, `controller/market.controller.ts` (`getRateCurve`), `services/market.service.ts`, `repositories/market.repository.ts` (`getRateCurve`).

### GET /api/market/option-inputs

- **Auth** : `x-internal-key` (comme toute route). Appelée par le web via le proxy de core-backend (`GET /api/market/option-inputs`, liste blanche).
- **Entrée** : query `optionInputsQuerySchema` : `symbol` (string non vide après `trim`).
- **Réponse** : `200`, `OptionInputs` : de quoi préremplir le calculateur d'option (D2, D4). `spot` = dernier cours (`quote`), `currency` = devise principale (`GBp` → `GBP`, montants ÷ 100) ; `dividendYield` = ratio annuel, dividendes des 12 derniers mois / spot (`0` sans dividende) ; `volatility` = ratio annuel, écart-type des rendements logarithmiques journaliers sur 1 an × √252 (`TRADING_DAYS_PER_YEAR`), `null` sous 20 rendements ou sur une série plate ; `impliedVolatility` (optionnel) = ratio annuel (0.25 = 25 %), volatilité implicite de Yahoo (`yahooVolatility` de `getOptionChain`) de l'option au strike le plus proche du cours (moyenne call et put s'ils en ont une), sur la première échéance à au moins 30 jours (`IMPLIED_VOLATILITY_MIN_DAYS`) ; `null` sans chaîne, sans échéance assez lointaine ou sans implicite non nulle ; une chaîne en erreur est loggée (`warn`) et ne fait pas échouer la route. Jamais mis en cache. Le taux sans risque n'y figure pas : le web le lit sur `GET /api/market/rates` (`^IRX`).
  ```json
  // GET /api/market/option-inputs?symbol=AAPL
  { "symbol": "AAPL", "currency": "USD", "spot": 224.4, "dividendYield": 0.005, "volatility": 0.243, "impliedVolatility": 0.25 }
  ```
- **Erreurs** : `400 { "code": "INVALID_QUERY", "issues": [ZodIssue] }` → `symbol` absent ; `404 { "code": "SYMBOL_NOT_FOUND" }` → symbole inconnu ou sans cours ; `500` → erreur yahoo-finance2.
- **Effets** : aucun (lecture yahoo-finance2 : `quote`, `chart` 1 an avec `events: "div"` et `options` pour l'implicite).
- **Appelant** : `getOptionInputs(symbol)` de `apps/web/src/features/pricing/api.ts`, hook `useOptionInputs(symbol)`.
- **Source** : `routes/market/market.routes.ts`, `controller/market.controller.ts` (`getOptionInputs`), `services/market.service.ts`, `repositories/market.repository.ts` (`getOptionInputs`), `utils/option-inputs.ts` (`trailingDividendYield`), `historicalVolatility` de `@azimut/utils`.

### GET /api/market/basket-inputs

- **Auth** : `x-internal-key` (comme toute route). Appelée par le web via le proxy de core-backend (`GET /api/market/basket-inputs`, liste blanche).
- **Entrée** : query `basketInputsQuerySchema` : `symbols` (2 à 5 symboles distincts séparés par des virgules, `STRUCTURED_BASKET_SIZE`, `trim` appliqué ; doublon refusé).
- **Réponse** : `200`, `BasketInputs` : `underlyings` = une entrée par symbole, dans l'ordre demandé, avec les valeurs d'option-inputs (`symbol`, `currency`, `spot`, `dividendYield`, `volatility`, mêmes unités ; pas d'`impliedVolatility`) ; `correlations` = matrice n×n (même ordre) des corrélations de Pearson (ratio de -1 à 1) des rendements logarithmiques journaliers sur 1 an, calculés entre les dates de cotation communes à tous les symboles (`returnsCorrelation` de `@azimut/utils`), diagonale 1, symétrique, arrondie à 4 décimales. Jamais mis en cache.
  ```json
  // GET /api/market/basket-inputs?symbols=AAPL,MSFT
  { "underlyings": [
      { "symbol": "AAPL", "currency": "USD", "spot": 224.4, "dividendYield": 0.005, "volatility": 0.243 },
      { "symbol": "MSFT", "currency": "USD", "spot": 410, "dividendYield": 0.007, "volatility": 0.21 } ],
    "correlations": [[1, 0.62], [0.62, 1]] }
  ```
- **Erreurs** : `400 { "code": "INVALID_QUERY", "issues": [ZodIssue] }` → `symbols` absent, moins de 2 ou plus de 5 symboles, doublon ; `404 { "code": "SYMBOL_NOT_FOUND" }` → symbole inconnu ou sans cours ; `502 { "code": "INSUFFICIENT_HISTORY", "symbols": [...], "minReturns": 60 }` → moins de `BASKET_CORRELATION_MIN_RETURNS` (60) rendements communs ou série plate : aucune corrélation n'est inventée ; `500` → erreur yahoo-finance2.
- **Effets** : aucun (lecture yahoo-finance2 : `quote` et `chart` 1 an par symbole).
- **Appelant** : aucun pour l'instant (lot 5a de la feature 21 : le web le lira pour préremplir un produit structuré sur panier).
- **Source** : `routes/market/market.routes.ts`, `controller/market.controller.ts` (`getBasketInputs`), `services/market.service.ts` (`getBasketInputs`), `repositories/market.repository.ts` (`getOptionInputs`, `getDailyCloses`), `returnsCorrelation` de `@azimut/utils`.

### GET /api/market/options

- **Auth** : `x-internal-key` (comme toute route). **Interne** : absente de la liste blanche du proxy de core-backend, le web ne la lit pas (les résultats passent par `POST /api/pricing`).
- **Entrée** : query `optionChainQuerySchema` : `symbol` (string non vide après `trim`), `expiration` (optionnelle, `YYYY-MM-DD`) ; la plus proche sans `expiration`.
- **Réponse** : `200`, `OptionChain` : chaîne du jour d'une échéance (19, D5). `spot` = dernier cours ; `expirations` = toutes les échéances disponibles, triées ; `expiration` = celle des cotations ; `calls` et `puts` = `OptionQuote` (`strike`, `bid`, `ask`, `lastPrice`, `volume`, `yahooVolatility`). Valeurs brutes de Yahoo, dans la devise de cotation, sans conversion ni filtre : un `bid` ou `ask` absent vaut `0`, `volume` et `yahooVolatility` absents valent `null`. `yahooVolatility` est indicative, jamais utilisée pour calculer. Jamais mis en cache.
  ```json
  // GET /api/market/options?symbol=SPY&expiration=2026-12-19
  { "symbol": "SPY", "spot": 582, "expirations": ["2026-11-21", "2026-12-19"], "expiration": "2026-12-19",
    "calls": [{ "strike": 580, "bid": 15.7, "ask": 16, "lastPrice": 15.85, "volume": 120, "yahooVolatility": 0.184 }], "puts": [] }
  ```
- **Erreurs** : `400 { "code": "INVALID_QUERY", "issues": [ZodIssue] }` → `symbol` absent ou `expiration` mal formée ; `404 { "code": "SYMBOL_NOT_FOUND" }` → symbole inconnu, sans options ou sans cours ; `500` → erreur yahoo-finance2.
- **Effets** : aucun (lecture yahoo-finance2 : `options`).
- **Appelant** : `MarketClient.getOptionChain` de `packages/market-client`, pour le pricing de chaîne de backtest-engine.
- **Source** : `routes/market/market.routes.ts`, `controller/market.controller.ts` (`getOptionChain`), `services/market.service.ts`, `repositories/market.repository.ts` (`getOptionChain`).
