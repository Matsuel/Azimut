import type { GlossaryKey } from "@/constants/glossary"
import type { StructuredFormValues } from "./schema"
import type { StructuredPerformanceId, StructuredProduct, StructuredProductStatus, StructuredStressId } from "./types"

// Types de produit proposés, dans l'ordre du sélecteur : miroir de STRUCTURED_PRODUCTS (contracts), que le web n'importe pas à l'exécution
export const STRUCTURED_PRODUCT_TYPES = [
    "CAPITAL_GUARANTEED",
    "REVERSE_CONVERTIBLE",
    "AUTOCALLABLE",
] as const satisfies readonly StructuredProduct[]

// Bornes de la maturité, miroir de STRUCTURED_MATURITY_BOUNDS (contracts) ; le backend reste juge
export const STRUCTURED_MATURITY_YEARS = { min: 1, max: 10 } as const

// Devise d'affichage : le produit est calculé en euros sur un nominal, jamais converti
export const STRUCTURED_CURRENCY = "EUR"

// Sous-jacent proposé au départ : d'autres se choisissent par la recherche ; leurs cours, volatilité et dividende préremplissent le formulaire
export const DEFAULT_UNDERLYING = "^STOXX50E"

// Indice Yahoo du taux à 5 ans, préremplissage du taux d'actualisation (la maturité de départ est 5 ans) ; modifiable
export const STRUCTURED_RATE_SYMBOL = "^FVX"

// Étapes du parcours (D19), dans l'ordre : clé de `pages.structured.steps.<clé>`
export const STRUCTURED_STEPS = ["need", "underlyings", "payoff", "market", "margin", "result"] as const
export type StructuredStep = (typeof STRUCTURED_STEPS)[number]

// Choix de l'étape Besoin, miroirs de NEED_VIEWS, NEED_RISK_PROFILES et NEED_CHOICES (contracts), que le web n'importe pas à l'exécution ; le backend reste juge
export const NEED_VIEWS = ["BULLISH", "NEUTRAL", "CAUTIOUS"] as const
export const NEED_RISK_PROFILES = ["PRUDENT", "BALANCED", "DYNAMIC"] as const
export const NEED_CHOICES = ["PROTECTION", "INCOME", "PARTICIPATION"] as const

// Pertes maximales tolérées proposées (% du capital, saisies en points)
export const MAX_LOSS_OPTIONS = [0, 10, 20, 30, 40, 50, 100] as const

// Mode du panier et fréquence d'observation, miroirs de BASKET_MODES et OBSERVATION_FREQUENCIES (contracts)
export const BASKET_MODES = ["WORST_OF", "BEST_OF", "AVERAGE"] as const
export const OBSERVATION_FREQUENCIES = ["ANNUAL", "SEMI_ANNUAL", "QUARTERLY"] as const

// Observations par an de chaque fréquence, miroir de STRUCTURED_OBSERVATIONS_PER_YEAR (contracts)
export const OBSERVATIONS_PER_YEAR = { ANNUAL: 1, SEMI_ANNUAL: 2, QUARTERLY: 4 } as const

// Taille du panier : un sous-jacent seul garde la formule fermée (D13), de 2 à 5 c'est un panier (STRUCTURED_BASKET_SIZE, contracts)
export const BASKET_SIZE = { min: 1, max: 5 } as const

// Longueur du nom du produit (D22)
export const PRODUCT_NAME_LENGTH = { min: 1, max: 80 } as const

// Origine de la volatilité préremplie d'un sous-jacent (D16, D29) : l'implicite de Yahoo, sinon l'historique 1 an en repli
export const VOLATILITY_SOURCES = ["IMPLIED", "HISTORICAL"] as const

// Attente après la dernière saisie avant de recalculer le produit (ms) : un calcul Monte Carlo ne part qu'une fois la saisie posée
export const STRUCTURED_RECALC_DELAY_MS = 800

// Saisie initiale (pourcentages saisis, pas des ratios) ; le sous-jacent attend son cours (0) tant que le marché n'est pas lu
export const DEFAULT_STRUCTURED: StructuredFormValues = {
    name: "",
    view: "NEUTRAL",
    riskProfile: "BALANCED",
    need: "INCOME",
    horizonYears: 5,
    maxLoss: 40,
    nominal: 100000,
    basketMode: "WORST_OF",
    underlyings: [
        {
            symbol: DEFAULT_UNDERLYING,
            currency: "EUR",
            spot: 0,
            weight: 100,
            volatility: 18,
            dividendYield: 0,
            volatilitySource: "HISTORICAL",
        },
    ],
    correlations: [[1]],
    product: "AUTOCALLABLE",
    maturityYears: 5,
    observationFrequency: "ANNUAL",
    nonCallObservations: 0,
    memoryCoupon: true,
    guarantee: 100,
    callStrike: 100,
    putStrike: 100,
    recallLevel: 100,
    protectionBarrier: 60,
    rate: 3,
    fundingSpreadBps: 0,
    targetMargin: 4,
    hedgingCost: 0,
}

// Champs propres à chaque produit : seuls ceux-là sont affichés (étape 3) et envoyés
export const PRODUCT_FIELDS = {
    CAPITAL_GUARANTEED: ["guarantee", "callStrike"],
    REVERSE_CONVERTIBLE: ["putStrike"],
    AUTOCALLABLE: ["recallLevel", "protectionBarrier"],
} as const satisfies Record<StructuredProduct, readonly string[]>

// Couleur de chaque segment de la barre de décomposition et de sa légende
export const SEGMENT_COLORS = {
    ZERO_COUPON: "var(--chart-1)",
    BOND: "var(--chart-1)",
    CALL: "var(--chart-2)",
    AUTOCALL_NET_COUPONS: "var(--chart-2)",
    PUT: "var(--chart-4)",
    FAIR_VALUE: "var(--chart-1)",
    MARGIN: "var(--muted-foreground)",
} as const

export const PAYOFF_COLORS = { product: "var(--chart-1)", underlying: "var(--muted-foreground)" } as const

// Aide (`InfoHint`) du libellé d'un champ de saisie : seuls les paramètres qui changent le calcul sans se lire d'eux-mêmes en ont une
export const FIELD_HINTS = {
    recallLevel: "structuredRecallLevel",
    protectionBarrier: "structuredProtectionBarrier",
} as const satisfies Partial<Record<string, GlossaryKey>>

// Lignes du résumé du produit, dans l'ordre : clé de `pages.structured.summary.<clé>`
export const SUMMARY_ROWS = [
    "name",
    "product",
    "underlyings",
    "nominal",
    "observation",
    "barriers",
    "market",
    "margin",
] as const
export type SummaryRow = (typeof SUMMARY_ROWS)[number]

// Lignes du résumé que chaque étape modifie : elles sont surlignées pour montrer ce que l'étape décide
export const SUMMARY_FOCUS: Record<StructuredStep, readonly SummaryRow[]> = {
    need: ["name", "product"],
    underlyings: ["underlyings", "nominal"],
    payoff: ["product", "nominal", "observation", "barriers"],
    market: ["market"],
    margin: ["margin"],
    result: [],
}

// Filtres de la liste « Mes produits » : tous, ou un statut ; clé de `pages.structured.list.filters.<clé>`
export const PRODUCT_FILTERS = ["all", "DRAFT", "ISSUED"] as const
export type ProductFilter = (typeof PRODUCT_FILTERS)[number]

// Variante du badge de chaque statut (libellé `pages.structured.list.status.<statut>`)
export const PRODUCT_STATUS_VARIANTS = {
    DRAFT: "secondary",
    ISSUED: "success",
    REDEEMED: "outline",
} as const satisfies Record<StructuredProductStatus, "secondary" | "success" | "outline">

// Aide (glossaire) de chaque scénario de stress et de performance (22, D9)
export const STRESS_HINTS = {
    MARKET: "structuredStressMarket",
    VOLATILITY: "structuredStressVolatility",
    RATE: "structuredStressRate",
    TIME: "structuredStressTime",
} as const satisfies Record<StructuredStressId, GlossaryKey>

export const PERFORMANCE_HINTS = {
    UNFAVORABLE: "structuredPerformanceUnfavorable",
    NEUTRAL: "structuredPerformanceNeutral",
    FAVORABLE: "structuredPerformanceFavorable",
} as const satisfies Record<StructuredPerformanceId, GlossaryKey>
