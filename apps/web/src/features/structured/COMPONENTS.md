# Catalogue web : `features/structured`

Page Structuration (feature 21, maquette `39 · Constructeur de produit v3 (parcours)`) : parcours de structureur en six étapes (besoin, sous-jacents, payoff, marché, marge, résultat) sur un seul formulaire `react-hook-form` (`StructuredFormValues`). Le produit se recalcule à chaque saisie valide : `POST /api/pricing` (kind `STRUCTURED`), lu par `GET /api/pricing/:id` (calculé par backtest-engine, stocké par core-backend). Le web convertit les pourcentages saisis en ratios et affiche les valeurs reçues sans rien calculer (corrélations, niveaux, adéquation, coupon viennent du backend et du moteur). Lot 5b en cours : l'étape 6 porte la décomposition, le payoff, les corrélations du panier et les observations ; la carte Risque (`RiskCard`) y figure aussi. Gabarits d'entrée : [`COMPONENTS.md`](../../../COMPONENTS.md#gabarits).

### StructuredPage

- **Import** : `import { StructuredPage } from "@/features/structured/structured-page"`.
- **Rôle** : parcours en six étapes, route `routes.structuredNew` (`/app/structured/new`) ou, pour un brouillon rouvert, `routes.structuredProduct(id)` (`ProductPage`). Crée le formulaire (`FormProvider`, schéma traduit, saisie de départ `structuredDefaults`, ou `valuesOfProduct` pour un brouillon), branche `useMarketPrefill`, `useProductName`, `useStructuredPricing` et `useSaveProduct`, garde l'étape courante et compose `StructuredHeader`, `StepTabs`, `StructuredCards`, l'erreur éventuelle, le corps de l'étape et `StepButtons` (à l'étape Résultat : `ProductActions`). « Réinitialiser » remet la saisie, la demande et l'étape au départ (celle du brouillon rouvert).
- **Props** : `product` (`StructuredProductDto`, optionnel) : brouillon rouvert, dont les valeurs ne sont pas réécrites par le marché ni par le nom proposé.
- **Source** : `src/features/structured/structured-page.tsx`.

### StructuredHeader

- **Import** : `import { StructuredHeader } from "@/features/structured/structured-header"`.
- **Rôle** : titre, badge « Étape n sur 6 », description du produit (type et mode du panier, sous-jacents, nominal, date des données, mention « pas un conseil ») et bouton « Réinitialiser ».
- **Props** :
  - `values` : `StructuredFormValues`, saisie courante.
  - `step` : `StructuredStep` courante.
  - `valueDate` : date de départ du calcul affiché (`YYYY-MM-DD`), `null` avant un résultat.
  - `onReset()` : remise à zéro.
- **Source** : `src/features/structured/structured-header.tsx`.

### StructuredCards

- **Import** : `import { StructuredCards } from "@/features/structured/structured-cards"`.
- **Rôle** : quatre `StatCard` toujours visibles : juste valeur, prix client (nominal, 100 %), marge et condition offerte (participation du capital garanti, coupon sinon, par période d'observation pour l'autocallable), avec leur `InfoHint`. `<Dash />` tant qu'aucun résultat n'existe.
- **Props** :
  - `result` : `StructuredResult | null`, dernier résultat du moteur.
  - `input` : `StructuredInput | null`, entrée de la même demande.
- **Source** : `src/features/structured/structured-cards.tsx`.

### StepTabs · StepButtons

- **Import** : `import { StepButtons, StepTabs } from "@/features/structured/step-navigation"`.
- **Rôle** : `StepTabs` : barre `FilterTabs` « 1 · Besoin … 6 · Résultat », navigation libre. `StepButtons` : « Précédent · étape » et « Suivant · étape », absents aux extrémités ; à la dernière étape, `actions` prend la place de « Suivant ».
- **Props** : `step` (`StructuredStep`), `onChange(step)` ; `StepButtons` : `actions` (`ReactNode`, optionnel).
- **Source** : `src/features/structured/step-navigation.tsx`.

### StepLayout

- **Import** : `import { StepLayout } from "@/features/structured/step-layout"`.
- **Rôle** : disposition commune d'une étape : carte principale (`main`) à gauche, `ProductSummary` à droite, puis cartes secondaires (`extra`) sur deux colonnes.
- **Props** : `step`, `main` (optionnel), `extra` (optionnel).
- **Source** : `src/features/structured/step-layout.tsx`.

### ProductSummary

- **Import** : `import { ProductSummary } from "@/features/structured/product-summary"`.
- **Rôle** : « Résumé du produit », visible à toute étape : nom, produit et mode, sous-jacents, nominal et maturité, observation, barrières, marché, marge cible. Suit la saisie (`useWatch`) ; les lignes que l'étape courante modifie (`SUMMARY_FOCUS`) sont surlignées.
- **Props** : `step` (`StructuredStep`).
- **Source** : `src/features/structured/product-summary.tsx`.

### NeedStep

- **Import** : `import { NeedStep } from "@/features/structured/need-step"`.
- **Rôle** : étape 1 : carte « Besoin du client » (nom du produit prérempli, vue, profil de risque, besoin principal, horizon, perte tolérée) et `SuitabilityCard` alimentée par `useSuitability`.
- **Props** : aucune (lit le formulaire courant).
- **Source** : `src/features/structured/need-step.tsx`.

### SuitabilityCard

- **Import** : `import { SuitabilityCard } from "@/features/structured/suitability-card"`.
- **Rôle** : tableau « Produits envisagés » : adéquation (`Badge` par niveau) et raisons de chaque type de produit, rendues depuis les codes du backend (`pages.structured.suitability.reasons.<code>`). État de chargement ou d'erreur sans réponse.
- **Props** : `suitability` (`StructuredSuitability | undefined`), `failed` (lecture en erreur).
- **Source** : `src/features/structured/suitability-card.tsx`.

### UnderlyingsStep

- **Import** : `import { UnderlyingsStep } from "@/features/structured/underlyings-step"`.
- **Rôle** : étape 2 : carte « Panier et nominal » (nominal, devise lue sur le marché, mode du panier dès deux sous-jacents), puis `WeightsCard` et `UnderlyingsCard`.
- **Props** : aucune (lit le formulaire courant).
- **Source** : `src/features/structured/underlyings-step.tsx`.

### WeightsCard · UnderlyingsCard

- **Import** : `import { WeightsCard } from "@/features/structured/weights-card"` ; `import { UnderlyingsCard } from "@/features/structured/underlyings-card"`.
- **Rôle** : `WeightsCard` : poids de la moyenne (champ en points et barre `Progress`), total saisi, ajout d'un sous-jacent par `SymbolPicker` jusqu'à 5. `UnderlyingsCard` : une ligne par sous-jacent avec le symbole (ouvre la recherche pour le remplacer), son niveau initial modifiable et le retrait.
- **Props** : aucune (lisent le formulaire courant et `useBasketActions`).
- **Source** : `src/features/structured/weights-card.tsx`, `underlyings-card.tsx`.

### PayoffStep · PayoffSettingsCard · LevelsCard

- **Import** : `import { PayoffStep } from "@/features/structured/payoff-step"` (cartes : `payoff-settings-card.tsx`, `levels-card.tsx`).
- **Rôle** : étape 3. `PayoffSettingsCard` : type de produit (`ChoiceField`, produit « recommandé » lu de `useSuitability`), maturité, et les champs du produit choisi (`PRODUCT_FIELDS` ; fréquence, non-rappel et coupon mémoire pour l'autocallable) ; le coupon n'est jamais saisi. `LevelsCard` : strike, rappel et protection en prix par sous-jacent, tels que le moteur les rend (`levels`, D34). `PayoffCard` : payoff à l'échéance.
- **Props** : `PayoffStep` et `LevelsCard` : `result` (`StructuredResult | null`), `input` (`StructuredInput | null`) ; `PayoffSettingsCard` : aucune.

### MarketStep · RateCard · VolatilityCard · CorrelationsCard · DividendsCard

- **Import** : `import { MarketStep } from "@/features/structured/market-step"` (cartes : `rate-card.tsx`, `volatility-card.tsx`, `correlations-card.tsx`, `dividends-card.tsx`).
- **Rôle** : étape 4. `RateCard` : taux sans risque, spread de financement, courbe de référence et taux d'actualisation lu dans le résultat (`discountRate`, `prop` seule). `VolatilityCard` : volatilité par sous-jacent (barre 0 à 100 %, saisie) et sa source. `CorrelationsCard` : une ligne par paire, modifiable (écrite des deux côtés de la matrice), pastille « modifiée » et « Revenir à l'historique » (lit `useBasketInputs`). `DividendsCard` : dividende continu modifiable, source de la volatilité, niveau initial.
- **Props** : `MarketStep` : `result` (`StructuredResult | null`) ; `RateCard` : `discountRate` (`number | undefined`, ratio annuel composé) ; les autres : aucune.

### MarginStep · MarginCard · TradeOffCard

- **Import** : `import { MarginStep } from "@/features/structured/margin-step"` (cartes : `margin-card.tsx`, `trade-off-card.tsx`).
- **Rôle** : étape 5. `MarginCard` : marge cible et coût de couverture (% du nominal). `TradeOffCard` : compromis marge · coupon du moteur (`tradeOff`, D33), colonnes selon le produit (participation, coupon de période puis annuel, ou annuel), ligne retenue surlignée, ligne inatteignable sans prix.
- **Props** : `MarginStep` et `TradeOffCard` : `result`, `input` ; `MarginCard` : aucune.

### ProductActions

- **Import** : `import { ProductActions } from "@/features/structured/product-actions"`.
- **Rôle** : boutons de fin de parcours (maquette 39, étape 6) : « Term sheet » (lien vers `routes.structuredTermSheet(id)` ; désactivé avant « Enregistrer »), « Enregistrer en brouillon » et « Émettre le produit » (confirmation `AppAlertDialog` : émettre fige les termes) ; « Brouillon enregistré » à côté après la mise à jour d'un brouillon ouvert.
- **Props** : `onSave()`, `onIssue()`, `pending` (désactive les deux boutons), `saved`, `termSheetHref` (`string | null` : fiche du produit enregistré avec résultat, `null` avant « Enregistrer »).
- **Source** : `src/features/structured/product-actions.tsx`.

### ProductsPage · ProductPage

- **Import** : `import { ProductsPage } from "@/features/structured/products/products-page"` (page : `products/product-page.tsx`).
- **Rôle** : `ProductsPage` : écran de la route `routes.structured` (maquette 39.1 « Mes produits »), compteurs (`ProductStats` : total, brouillons, émis), tableau filtré tous / brouillons / émis (`useProductColumns` : nom, type, sous-jacents, statut, juste valeur et marge du dernier résultat, `<Dash />` sans résultat, date), ouvrir, dupliquer (nouveau brouillon « nom (copie) ») et supprimer avec confirmation ; « Nouveau produit » ouvre `routes.structuredNew`. `ProductPage` : route `routes.structuredProduct(id)` ; un brouillon rouvre `StructuredPage`, un produit émis ou remboursé affiche `ProductSheet`.
- **Props** : `ProductsPage` aucune ; `ProductPage` : `id` (string).
- **Source** : `src/features/structured/products/`.

### ProductSheet

- **Import** : `import { ProductSheet } from "@/features/structured/products/product-sheet"`.
- **Rôle** : fiche d'un produit émis ou remboursé (maquette 39.2) : `SheetHeader` (nom, badge de statut, description ; renommer en place à tout statut, dupliquer en brouillon, « Term sheet » (lien vers la fiche, produit avec résultat), revaloriser pour un autocallable émis avec résultat, supprimer avec confirmation pour un produit remboursé), `SheetStats` (juste valeur du dernier instantané, marge nette de l'émission, delta et gain à date en `<Dash />` : non conservés par les instantanés, TD-73), `SnapshotsCard` (courbe de la juste valeur en base 100, repères rouge barrière touchée et vert rappel), `TermsCard` (termes figés, prix client, coupon ou participation) et `TimelineCard` (émission, observations, échéance, barrière, remboursement ; « passé » ou « à venir » jugé à la date du dernier instantané). Rien n'est calculé : les helpers de `sheet-utils.ts` (`snapshotPoints`, `timelineRows`, `eventDate`) ne font que ranger les dates et les statuts reçus. `TrackingCard` (`products/tracking-card.tsx`, produit émis seulement, sous `TermsCard`) : interrupteur `Switch` « Suivi automatique » (`InfoHint`, `useSetTracking` → `PATCH /api/structured-products/:id/tracking`), phrase « Prochain instantané » tant qu'il est actif, message de l'API sous l'interrupteur (plafond atteint, produit non revalorisable).
- **Props** : `product` (`StructuredProductDto`).
- **Source** : `src/features/structured/products/` (`product-sheet.tsx`, `sheet-header.tsx`, `sheet-stats.tsx`, `snapshots-card.tsx`, `terms-card.tsx`, `timeline-card.tsx`, `sheet-utils.ts`).

### ChoiceField

- **Import** : `import { ChoiceField } from "@/features/structured/choice-field"`.
- **Rôle** : choix court en `FilterTabs` branché sur un champ du formulaire (vue, profil, besoin, mode du panier, type de produit, fréquence).
- **Props** : `name`, `label`, `options` (`{ value, label }[]`), `hint` (entrée de glossaire, optionnel), `onChange(value)` (optionnel, après l'écriture dans le formulaire).
- **Source** : `src/features/structured/choice-field.tsx`.

### ResultStep · BasketCorrelationsCard · RiskCard

- **Import** : `import { ResultStep } from "@/features/structured/result-step"` (cartes : `basket-correlations-card.tsx`, `risk-card.tsx`).
- **Rôle** : étape 6. `ResultStep` : `DecompositionCard` à côté du résumé, puis `PayoffCard`, `BasketCorrelationsCard`, `RiskCard`, `StressCard` (22) et, pour l'autocallable, `ObservationsCard` ; message d'attente tant qu'aucun résultat n'existe. `BasketCorrelationsCard` : la matrice que le moteur a utilisée (`result.correlations`, `CorrelationGrid` de `features/risk`) et une phrase de lecture selon le mode du panier ; `<Dash />` et un message pour un résultat antérieur sans matrice ; rien pour un sous-jacent seul. `RiskCard` : marge nette, coût de couverture et sensibilité à +10 points de corrélation en `StatCard`, tableau delta et vega par sous-jacent (valeurs de `result.risk`, rien de calculé) ; `<Dash />` et un message pour un résultat antérieur sans risque.
- **Props** : `result` (`StructuredResult | null`, requis non nul pour `BasketCorrelationsCard`), `input` (`StructuredInput | null`).

### DecompositionCard

- **Import** : `import { DecompositionCard } from "@/features/structured/decomposition-card"`.
- **Rôle** : carte « Décomposition » : barre empilée (`barSegments`), légende, tableau des briques (valeur, part du nominal), juste valeur, marge, prix client, puis la note de calcul de `useStructuredNotes`.
- **Props** : `result` et `input` (voir `StructuredCards`).
- **Source** : `src/features/structured/decomposition-card.tsx`.

### PayoffCard

- **Import** : `import { PayoffCard } from "@/features/structured/payoff-card"`.
- **Rôle** : carte « Payoff à l'échéance » : `LineChart` du montant reçu pour le nominal selon la variation du sous-jacent (de −50 % à +60 %), diagonale du sous-jacent en pointillés, note par produit.
- **Props** : `result` et `input` (voir `StructuredCards`).
- **Source** : `src/features/structured/payoff-card.tsx`.

### ObservationsCard

- **Import** : `import { ObservationsCard } from "@/features/structured/observations-card"`.
- **Rôle** : carte « Autocallable · dates d'observation » : prix simulé et erreur standard, barrière de protection, une ligne par année (seuil de rappel, coupon cumulé, probabilité de rappel), ligne d'échéance (probabilité d'y arriver sans rappel), note (trajectoires, seed). Ne rend rien pour une saisie d'un autre produit.
- **Props** :
  - `result` : `AutocallableResult`.
  - `input` : `StructuredInput`.
- **Source** : `src/features/structured/observations-card.tsx`.

### `features/structured/notes.ts`

- **Import** : `import { useStructuredNotes } from "@/features/structured/notes"`.

| Export | Rôle |
| --- | --- |
| `useStructuredNotes()` | `{ decomposition(result, input), payoff(result, input) }` : phrases de bas de carte composées des valeurs du moteur. |

### `features/structured/types.ts`

- **Import** : `import type { StructuredInput, StructuredResult, … } from "@/features/structured/types"`.
- **Rôle** : réexporte les types du contrat `STRUCTURED` (entrée, résultat par produit, brique, point de payoff, observation) ; montants en EUR, niveaux en ratios.

### `features/structured/api.ts`

- **Import** : `import { getBasketInputs, getSuitability, listProducts, … } from "@/features/structured/api"`.

| Export | Rôle |
| --- | --- |
| `getBasketInputs(symbols)` | `GET /api/market/basket-inputs` : corrélations historiques (1 an) d'un panier de 2 à 5 symboles. |
| `getSuitability(input)` | `POST /api/structured/suitability` : adéquation de chaque produit au besoin, codes de raison sans texte. |
| `listProducts()`, `getProduct(id)` | `GET /api/structured-products` (du plus récent au plus ancien) et `GET /api/structured-products/:id`. |
| `createProduct(body)`, `updateProduct(id, body)` | `POST` et `PUT /api/structured-products` : brouillon créé ou mis à jour (`name`, `input`, `pricingId` optionnel qui rattache le résultat calculé). |
| `issueProduct(id)`, `deleteProduct(id)` | `POST /api/structured-products/:id/issue` (fige les termes) et `DELETE`. |
| `renameProduct(id, name)`, `revalueProduct(id)` | `PATCH /api/structured-products/:id/name` (tout statut) et `POST …/revalue` (`202`, demande de pricing `PENDING` à suivre par `GET /api/pricing/:id`). |

### `features/structured/hook.ts`

- **Import** : `import { useStructuredPricing, useMarketPrefill, … } from "@/features/structured/hook"`.

| Export | Rôle |
| --- | --- |
| `useStructuredPricing(form, schema)` | Relance `POST /api/pricing` quand la saisie, posée 800 ms, change et reste valide (seul le nom peut manquer) ; lit la demande ; renvoie `view`, `input`, `result` (le dernier reste affiché pendant le calcul suivant), `readFailed`, `createError`, `pending`, `pricingIdOf(values)` (identifiant de la demande terminée sur ces valeurs, `null` si le calcul n'est pas à jour) et `reset()`. |
| `useMarketPrefill(form, saved?)` | Remplit le formulaire une fois par symbole (cours, devise, volatilité implicite sinon historique, dividende), le taux à 5 ans et les corrélations historiques ; renvoie `historicalCorrelations` et `correlationsFailed` ; `saved` : un produit enregistré garde ses valeurs. |
| `useProductName(form, saved?)` | Nom « type · sous-jacents » tant que l'utilisateur ne l'a pas saisi (D22) ; un produit enregistré (`saved`) garde le sien. |
| `useSuitability(need)` | Adéquation des produits au besoin (clé `["structured", "suitability", besoin]`). |
| `useBasketInputs(symbols)` | Corrélations historiques d'un panier (sans requête sous 2 symboles). |

### `features/structured/products/product-hook.ts`

- **Import** : `import { useStructuredProducts, useSaveProduct, … } from "@/features/structured/products/product-hook"`.

| Export | Rôle |
| --- | --- |
| `useStructuredProducts()`, `useStructuredProduct(id)` | Liste (clé `["structured", "products", "list"]`) et fiche (`…, "detail", id`) ; un `404` n'est pas relancé. |
| `useCreateProduct()`, `useDeleteProduct()` | Création (ou copie) d'un brouillon et suppression ; la liste est relue. |
| `useRenameProduct(id)`, `useRevaluation(id)` (`products/revaluation-hook.ts`) | Renommage ; revalorisation suivie par `usePricing` jusqu'à sa fin, qui relit la fiche et la liste (`revalue`, `pending`, `failed`, `error`). |
| `useSaveProduct({ form, product?, pricingIdOf })` | « Enregistrer » (crée puis ouvre le brouillon, ou met à jour celui qui est ouvert) et « Émettre » (enregistre, émet, revient à la liste) ; une saisie invalide n'envoie rien. Renvoie `save`, `issue`, `invalid`, `error`, `saved`, `pending`. |

### `features/structured/product-values.ts`

- **Import** : `import { valuesOfProduct } from "@/features/structured/product-values"`.

| Export | Rôle |
| --- | --- |
| `valuesOfProduct(name, input)` | Saisie du parcours d'un produit enregistré : l'inverse de `toStructuredPricingInput` (ratios → points) ; les choix du besoin, non enregistrés, reprennent leur départ. |

### `features/structured/basket-actions.ts`

- **Import** : `import { useBasketActions } from "@/features/structured/basket-actions"`.

| Export | Rôle |
| --- | --- |
| `useBasketActions(form)` | `add(symbol)`, `replace(index, symbol)`, `remove(index)` et `canAdd` : chaque changement remet des poids égaux et une corrélation nulle jusqu'à la lecture de l'historique. |

### `features/structured/schema.ts`

- **Import** : `import { createStructuredSchema, type StructuredFormValues } from "@/features/structured/schema"`.

| Export | Rôle |
| --- | --- |
| `createStructuredSchema(t)` | Schéma zod traduit du parcours entier : nom (1 à 80), besoin, nominal > 0, panier de 1 à 5 sous-jacents, corrélations de −1 à 1, produit et ses niveaux, marché, marge cible ; poids de la moyenne de somme 100, non-rappel inférieur au nombre d'observations. |
| `StructuredFormValues` | Type de la saisie, dérivé du schéma (pourcentages en points). |
| `WEIGHT_TOLERANCE` | Écart toléré sur la somme des poids, en points. |
| `StructuredTranslator` | Traducteur de `pages.structured`. |

### `features/structured/pricing-input.ts`

- **Import** : `import { toStructuredPricingInput } from "@/features/structured/pricing-input"`.

| Export | Rôle |
| --- | --- |
| `toStructuredPricingInput(values, today?)` | Saisie → corps de `POST /api/pricing` : pourcentages en ratios, date du jour, un sous-jacent sans panier ou un panier avec corrélations (poids pour la moyenne seulement), champs du seul produit choisi, marge cible envoyée, jamais de coupon ni de prix client. |

### `features/structured/utils.ts`

- **Import** : `import { structuredDefaults, structuredOf, payoffRows, … } from "@/features/structured/utils"`.

| Export | Rôle |
| --- | --- |
| `roundCorrelations(matrix)` | Corrélations à 2 décimales, comme saisies. |
| `structuredDefaults()` | Copie de la saisie de départ. |
| `currencyOf(valuesOrInput)` | Devise du produit : celle de cotation du premier sous-jacent, l'euro à défaut. |
| `equalWeights(count)` | Poids égaux en points, le dernier absorbe l'arrondi. |
| `identityCorrelations(size)` | Matrice d'identité (corrélations d'attente). |
| `underlyingDefaults(inputs)` | Cours, devise, dividende et volatilité (implicite, sinon historique) d'un sous-jacent, en pourcentages saisis. |
| `rateDefault(curve)` | Taux à 5 ans de la courbe US en pourcentage saisi. |
| `toInputPercent(ratio)` | Ratio → pourcentage saisi à 2 décimales. |
| `structuredOf(view)` | Entrée et résultat (`COMPLETED`) d'une vue `STRUCTURED` ; `null` pour un autre kind. |
| `payoffRows(payoff, nominal)` | Lignes du graphique : le payoff reçu et la diagonale du sous-jacent. |
| `barSegments(result)` | Segments de la barre de décomposition. |
| `symbolsOf(input)` | Symboles du sous-jacent ou du panier d'un produit. |
| `copyName(name, suffix)` | Nom d'une copie, raccourci pour tenir dans 80 caractères. |

### `features/structured/constants.ts`

- **Import** : `import { STRUCTURED_STEPS, PRODUCT_FIELDS, … } from "@/features/structured/constants"`.

| Export | Rôle (et unité) |
| --- | --- |
| `STRUCTURED_STEPS`, `SUMMARY_ROWS`, `SUMMARY_FOCUS` | Les six étapes, les lignes du résumé et celles que chaque étape surligne. |
| `STRUCTURED_PRODUCT_TYPES`, `NEED_VIEWS`, `NEED_RISK_PROFILES`, `NEED_CHOICES`, `BASKET_MODES`, `OBSERVATION_FREQUENCIES`, `OBSERVATIONS_PER_YEAR` | Choix proposés, miroirs du contrat (le web n'importe pas zod à l'exécution). |
| `BASKET_SIZE`, `PRODUCT_NAME_LENGTH`, `MAX_LOSS_OPTIONS`, `STRUCTURED_MATURITY_YEARS` | Bornes de saisie (pourcentages en points, maturités en années). |
| `STRUCTURED_RECALC_DELAY_MS` | Attente avant de recalculer le produit (ms). |
| `DEFAULT_STRUCTURED`, `DEFAULT_UNDERLYING`, `STRUCTURED_RATE_SYMBOL` | Saisie de départ ; sous-jacent de départ ; indice Yahoo du taux à 5 ans. |
| `PRODUCT_FIELDS`, `FIT_BADGES`, `VOLATILITY_SOURCES` | Champs de chaque produit ; variant de `Badge` par adéquation ; origine de la volatilité. |
| `STRUCTURED_CURRENCY`, `SEGMENT_COLORS`, `PAYOFF_COLORS` | Devise de repli et couleurs des graphiques. |
| `PRODUCT_FILTERS`, `PRODUCT_STATUS_VARIANTS` | Filtres de la liste « Mes produits » ; variant de `Badge` par statut. |

### StressCard

- **Import** : `import { StressCard } from "@/features/structured/stress-card"`.
- **Rôle** : carte « Stress · quatre scénarios fixes » (22, maquette 40 et étape 6) : une ligne par choc (marché −30 %, volatilité +10 points, taux +1 point, +1 an écoulé) avec libellé (`InfoHint` par scénario), définition, prix et variation colorée, puis la référence sans choc. Un scénario `UNAVAILABLE` affiche « Non disponible » et des tirets ; `<Dash />` et un message pour un résultat antérieur sans `stress`. Valeurs de l'engine, `stressValues` (`utils.ts`) ne fait que convertir le choc en pourcentage ou en points.
- **Props** : `stress` (`StructuredStress | undefined`, `result.stress`), `input` (`StructuredInput`, pour la devise).
- **Source** : `src/features/structured/stress-card.tsx`.

### TermSheetPage

- **Import** : `import { TermSheetPage } from "@/features/structured/term-sheet/term-sheet-page"`.
- **Rôle** : page `routes.structuredTermSheet(id)` (22, maquette 40), lecture seule de `GET /api/structured-products/:id/term-sheet` (`useTermSheet`) : en-tête (nom, badge de statut, « Retour à la fiche produit »), `TermSheetStats` (juste valeur, prix client, marge, pire stress désigné par l'API), `CharacteristicsCard`, `StressCard`, `PerformanceCard` (trois scénarios fixes : sous-jacent final, remboursement, durée, rendement annuel) et `RisksCard` (une phrase par code de risque de l'API, valeurs en pourcentage). Chargement et erreur (404, `STRUCTURED_PRODUCT_NOT_PRICED` traduit) gérés ; `<Dash />` pour un résultat antérieur sans stress ni performance.
- **Props** : `id` (string, identifiant du produit).
- **Source** : `src/features/structured/term-sheet/`.
