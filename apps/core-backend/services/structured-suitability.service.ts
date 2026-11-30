import type { StructuredFit, StructuredProduct, StructuredSuitability, StructuredSuitabilityInput } from "@azimut/contracts"
import {
    SUITABILITY_AUTOCALL_BARRIER,
    SUITABILITY_BASE_SCORE,
    SUITABILITY_FEATURES,
    SUITABILITY_MIN_AUTOCALL_HORIZON_YEARS,
    SUITABILITY_PRODUCTS,
} from "../constants/structured.constants"

type Reason = StructuredSuitability["products"][number]["reasons"][number]

/** Ajustement du score d'un produit par la vue, le profil, la perte tolérée et l'horizon : une cause par point retiré. */
function penalties(product: StructuredProduct, { view, riskProfile, maxLoss, horizonYears }: StructuredSuitabilityInput): Reason[] {
    const causes: Reason[] = []
    if (product === "REVERSE_CONVERTIBLE") {
        if (view === "CAUTIOUS") causes.push("VIEW_CAUTIOUS")
        if (riskProfile === "PRUDENT") causes.push("PROFILE_PRUDENT")
    }
    if (product === "AUTOCALLABLE") {
        if (view === "BULLISH") causes.push("VIEW_BULLISH_CAPPED")
        if (maxLoss < 1 - SUITABILITY_AUTOCALL_BARRIER) causes.push("LOSS_BELOW_BARRIER")
        if (horizonYears < SUITABILITY_MIN_AUTOCALL_HORIZON_YEARS) causes.push("SHORT_HORIZON")
    }
    if (product === "CAPITAL_GUARANTEED" && riskProfile === "DYNAMIC") causes.push("PROFILE_DYNAMIC")
    return causes
}

const fitOf = (score: number): StructuredFit => (score >= 2 ? "RECOMMENDED" : score === 1 ? "POSSIBLE" : "POOR")

/**
 * Adéquation de chaque type de produit au besoin décrit (D32) : score de départ du besoin, moins un point par cause de réserve
 * (jamais sous 0). Pur ; le web rend une phrase par cause, aucun texte ici.
 */
export function assessSuitability(input: StructuredSuitabilityInput): StructuredSuitability {
    return {
        products: SUITABILITY_PRODUCTS.map((product) => {
            const causes = penalties(product, input)
            const features: Reason[] = [...SUITABILITY_FEATURES[product]]
            if (product === "CAPITAL_GUARANTEED") features.push(input.need === "INCOME" ? "NO_COUPON" : "PARTICIPATION_TO_RISE")
            return { product, fit: fitOf(Math.max(SUITABILITY_BASE_SCORE[input.need][product] - causes.length, 0)), reasons: [...features, ...causes] }
        }),
    }
}
