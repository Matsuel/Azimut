import type { StructuredProduct, StructuredSuitability, TermSheetRiskCode } from "@azimut/contracts";

// Adéquation d'un produit au besoin (D32) : règles pédagogiques, pas un conseil en investissement

// Barrière de protection usuelle de l'autocallable (ratio du niveau initial) : la perte tolérée doit au moins la couvrir
export const SUITABILITY_AUTOCALL_BARRIER = 0.6

// Horizon (années) sous lequel le rappel annuel d'un autocallable n'a pas le temps de jouer
export const SUITABILITY_MIN_AUTOCALL_HORIZON_YEARS = 2

// Score de départ (0 peu adapté, 1 possible, 2 recommandé) par besoin, pour chaque produit
export const SUITABILITY_BASE_SCORE = {
    PROTECTION: { CAPITAL_GUARANTEED: 2, AUTOCALLABLE: 1, REVERSE_CONVERTIBLE: 0 },
    INCOME: { CAPITAL_GUARANTEED: 0, AUTOCALLABLE: 2, REVERSE_CONVERTIBLE: 1 },
    PARTICIPATION: { CAPITAL_GUARANTEED: 2, AUTOCALLABLE: 1, REVERSE_CONVERTIBLE: 0 },
} as const satisfies Record<string, Record<StructuredProduct, number>>

// Caractéristiques du produit, indépendantes de son adéquation ; le capital garanti dépend du besoin (participation ou pas de coupon)
export const SUITABILITY_FEATURES = {
    CAPITAL_GUARANTEED: ["CAPITAL_PROTECTED"],
    REVERSE_CONVERTIBLE: ["FIXED_COUPON", "CAPITAL_EXPOSED_FROM_START", "NO_EARLY_RECALL"],
    AUTOCALLABLE: ["REGULAR_COUPON", "EARLY_RECALL", "CAPITAL_EXPOSED_BELOW_BARRIER"],
} as const satisfies Record<StructuredProduct, StructuredSuitability["products"][number]["reasons"]>

// Ordre d'affichage des produits
export const SUITABILITY_PRODUCTS: readonly StructuredProduct[] = ["AUTOCALLABLE", "REVERSE_CONVERTIBLE", "CAPITAL_GUARANTEED"]

// Instantanés conservés par produit (D26) : à l'insertion, les plus anciens au-delà sont purgés
export const STRUCTURED_MAX_SNAPSHOTS = 90

// Fréquence de vérification du job de suivi (ms) : il tourne dès l'heure de clôture atteinte, la garde par jour empêche tout doublon (D25)
export const STRUCTURED_TRACKING_INTERVAL_MS = 15 * 60_000

// Jours avant l'échéance où l'événement « échéance proche » est publié (D25)
export const STRUCTURED_MATURITY_NEAR_DAYS = 30

// Risques d'une term sheet par produit, dans l'ordre d'affichage (22, D7) ; un risque dont la condition n'est pas remplie est omis
export const TERM_SHEET_RISKS = {
    CAPITAL_GUARANTEED: ["EARLY_EXIT", "ISSUER_CREDIT", "CAPPED_PARTICIPATION", "DIVIDENDS_NOT_RECEIVED", "RATE_RISE", "CAPITAL_PROTECTION_AT_MATURITY"],
    REVERSE_CONVERTIBLE: ["EARLY_EXIT", "ISSUER_CREDIT", "LOSS_BELOW_BARRIER", "DIVIDENDS_NOT_RECEIVED", "RATE_RISE"],
    AUTOCALLABLE: ["EARLY_EXIT", "ISSUER_CREDIT", "LOSS_BELOW_BARRIER", "EARLY_RECALL", "DIVIDENDS_NOT_RECEIVED", "RATE_RISE"],
} as const satisfies Record<StructuredProduct, readonly TermSheetRiskCode[]>
