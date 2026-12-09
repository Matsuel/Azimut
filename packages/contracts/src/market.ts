import { z } from "zod";
import { STRUCTURED_BASKET_SIZE } from "./structured";

// Réponses de market-service, relayées telles quelles par le proxy de core-backend jusqu'au web

// Fenêtre d'historique d'un symbole ; l'intervalle des points dépend de la période (market-service)
export const periodSchema = z.enum(["1d", "1w", "1m", "1y", "max"]);

export const marketDataSchema = z.object({
    symbol: z.string().min(1),
    name: z.string().min(1),
    exchange: z.string().min(1),
    assetType: z.string().min(1),
    logoUrl: z.string().optional(),
});

export const marketDetailsSchema = z.object({
    // Instant de cotation
    date: z.iso.datetime(),
    // Clôture de l'intervalle, devise de cotation du symbole ; les intervalles sans clôture sont omis
    price: z.number(),
});

// Réponse de GET /api/market/profile/:id : en-tête de la page d'un symbole
export const marketProfileSchema = z.object({
    symbol: z.string().min(1),
    // `shortName`, sinon `longName`, sinon le symbole (même règle que la liste)
    name: z.string().min(1),
    logoUrl: z.string().optional(),
    // Texte du fournisseur (anglais, non traduit) décrivant l'entreprise ; null pour un actif sans profil (indice, crypto, devise)
    description: z.string().nullable(),
});

export const marketAssetSchema = z.object({
    symbol: z.string().min(1),
    name: z.string().min(1),
    logoUrl: z.string().optional(),
    // Code ISO 4217 de la devise de cotation (`GBp` → "GBP", prix convertis en conséquence)
    currency: z.string().min(1),
    // Dernier cours, devise `currency` ; null si le fournisseur n'en donne pas
    price: z.number().nullable(),
    // Variation sur 24 h en pourcentage (1.5 = +1,5 %), pas en ratio ; null si inconnue
    change24h: z.number().nullable(),
    // Titres échangés sur 24 h ; null si inconnu
    volume24h: z.number().nullable(),
    // Cours des dernières 24 h, un point par heure, devise `currency`
    history: z.array(marketDetailsSchema),
});

// Réponse de GET /api/market/details/:id : série d'un symbole et sa devise de cotation
export const marketHistorySchema = z.object({
    // Code ISO 4217 de la devise de cotation (`GBp` → "GBP", prix convertis en conséquence)
    currency: z.string().min(1),
    points: z.array(marketDetailsSchema),
});

// Nombre maximal de symboles d'une requête de cours journaliers (GET /api/market/closes)
export const MAX_CLOSES_SYMBOLS = 50;

// Clôture journalière d'un symbole, devise de cotation ; `date` = jour de cotation dans le fuseau de la place (`YYYY-MM-DD`)
export const dailyCloseSchema = z.object({
    date: z.iso.date(),
    close: z.number(),
});

// Réponse de GET /api/market/closes : séries triées par date, par symbole demandé
export const dailyClosesSchema = z.record(z.string(), z.array(dailyCloseSchema));

// Dividende détaché : `date` = ex-date dans le fuseau de la place (`YYYY-MM-DD`), `amount` par titre, devise de cotation
export const dividendSchema = z.object({
    date: z.iso.date(),
    amount: z.number().positive(),
});

// Dividendes d'un symbole et sa devise de cotation (code ISO 4217 : "USD", "EUR")
export const symbolDividendsSchema = z.object({
    currency: z.string().min(1),
    dividends: z.array(dividendSchema),
});

// Réponse de GET /api/market/dividends : dividendes triés par date, par symbole demandé
export const dividendsSchema = z.record(z.string(), symbolDividendsSchema);

// Réponse de GET /api/market/option-inputs : de quoi préremplir le calculateur d'option d'un symbole (D2, D4)
export const optionInputsSchema = z.object({
    symbol: z.string().min(1),
    // Code ISO 4217 de la devise principale du cours (`GBp` → "GBP")
    currency: z.string().min(1),
    // Devise principale du symbole : dernier cours coté
    spot: z.number().gt(0),
    // Ratio annuel continu (0.005 = 0,5 %) : dividendes des 12 derniers mois / spot ; 0 sans dividende
    dividendYield: z.number().min(0),
    // Ratio annuel (0.243 = 24,3 %) : écart-type des rendements logarithmiques journaliers sur 1 an × √252 ; null sans historique suffisant
    volatility: z.number().gt(0).nullable(),
    // Ratio annuel (0.25 = 25 %) : volatilité implicite publiée par Yahoo pour l'option au strike le plus proche du cours, première échéance à 30 jours ou plus ;
    // null sans chaîne, sans échéance assez lointaine ou sans implicite. Absente d'un service antérieur à T-16
    impliedVolatility: z.number().gt(0).nullable().optional(),
});

// Un sous-jacent du panier : les valeurs d'option-inputs, sans l'implicite (lue sur un seul sous-jacent, pas sur un panier)
export const basketInputsUnderlyingSchema = optionInputsSchema.omit({ impliedVolatility: true });

// Réponse de GET /api/market/basket-inputs : de quoi préremplir un produit sur panier (21, T-11a)
export const basketInputsSchema = z.object({
    // Un élément par symbole demandé, dans l'ordre de la requête
    underlyings: z.array(basketInputsUnderlyingSchema).min(STRUCTURED_BASKET_SIZE.min).max(STRUCTURED_BASKET_SIZE.max),
    // Matrice n×n (même ordre que `underlyings`) : corrélation de Pearson, entre -1 et 1 (0.35 = 35 %), des rendements logarithmiques
    // journaliers sur 1 an, sur les dates de cotation communes aux symboles ; diagonale 1, symétrique, arrondie à 4 décimales
    correlations: z.array(z.array(z.number().min(-1).max(1))),
});

// Une cotation d'option de la chaîne du jour : valeurs Yahoo brutes, le filtre de qualité est appliqué par backtest-engine (19, D2)
export const optionQuoteSchema = z.object({
    // Devise du sous-jacent (> 0) : prix d'exercice
    strike: z.number().gt(0),
    // Devise du sous-jacent : meilleure offre d'achat ; 0 sans offre
    bid: z.number().min(0),
    // Devise du sous-jacent : meilleure offre de vente ; 0 sans offre
    ask: z.number().min(0),
    // Devise du sous-jacent : dernier prix échangé ; 0 sans échange
    lastPrice: z.number().min(0),
    // Nombre de contrats échangés dans la séance ; null si absent
    volume: z.number().min(0).nullable(),
    // Ratio annuel (0.184 = 18,4 %) : volatilité implicite de Yahoo, indicative seulement (jamais utilisée pour calculer) ; null si absente
    yahooVolatility: z.number().min(0).nullable(),
});

// Réponse de GET /api/market/options : chaîne du jour d'un symbole pour une échéance
export const optionChainSchema = z.object({
    symbol: z.string().min(1),
    // Devise du sous-jacent : dernier cours coté
    spot: z.number().gt(0),
    // Échéances disponibles, YYYY-MM-DD, de la plus proche à la plus lointaine
    expirations: z.array(z.iso.date()),
    // Échéance des cotations ci-dessous, YYYY-MM-DD
    expiration: z.iso.date(),
    calls: z.array(optionQuoteSchema),
    puts: z.array(optionQuoteSchema),
});

export type Period = z.infer<typeof periodSchema>;
export type MarketData = z.infer<typeof marketDataSchema>;
export type MarketProfile = z.infer<typeof marketProfileSchema>;
export type MarketDetails = z.infer<typeof marketDetailsSchema>;
export type MarketHistory = z.infer<typeof marketHistorySchema>;
export type DailyClose = z.infer<typeof dailyCloseSchema>;
export type DailyCloses = z.infer<typeof dailyClosesSchema>;
export type MarketAsset = z.infer<typeof marketAssetSchema>;
export type Dividend = z.infer<typeof dividendSchema>;
export type SymbolDividends = z.infer<typeof symbolDividendsSchema>;
export type Dividends = z.infer<typeof dividendsSchema>;
export type OptionInputs = z.infer<typeof optionInputsSchema>;
export type BasketInputs = z.infer<typeof basketInputsSchema>;
export type OptionQuote = z.infer<typeof optionQuoteSchema>;
export type OptionChain = z.infer<typeof optionChainSchema>;
