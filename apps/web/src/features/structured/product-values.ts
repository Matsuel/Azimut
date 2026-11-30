import { toPercent } from "../pricing/utils"
import { STRUCTURED_CURRENCY } from "./constants"
import type { StructuredFormValues } from "./schema"
import type { StructuredInput } from "./types"
import { equalWeights, structuredDefaults } from "./utils"

type FormUnderlying = StructuredFormValues["underlyings"][number]

// Sous-jacents saisis d'un produit : le panier, sinon le sous-jacent seul. La devise d'un sous-jacent seul n'est pas enregistrée (euro) et la source
// de volatilité non plus (historique) : le préremplissage du marché les relit si le cours manque.
function underlyingsOf(input: StructuredInput): FormUnderlying[] {
    if (!input.basket) {
        return [
            {
                symbol: input.underlying,
                currency: STRUCTURED_CURRENCY,
                spot: input.spot ?? 0,
                weight: 100,
                volatility: toPercent(input.volatility),
                dividendYield: toPercent(input.dividendYield),
                volatilitySource: "HISTORICAL",
            },
        ]
    }
    const weights = equalWeights(input.basket.underlyings.length)
    return input.basket.underlyings.map((underlying, index) => ({
        symbol: underlying.symbol,
        currency: underlying.currency ?? STRUCTURED_CURRENCY,
        spot: underlying.spot,
        weight: underlying.weight == null ? weights[index]! : toPercent(underlying.weight),
        volatility: toPercent(underlying.volatility),
        dividendYield: toPercent(underlying.dividendYield),
        volatilitySource: "HISTORICAL",
    }))
}

// Champs propres au produit enregistré ; les autres gardent leur valeur de départ
function productValues(input: StructuredInput): Partial<StructuredFormValues> {
    if (input.product === "CAPITAL_GUARANTEED") {
        return { guarantee: toPercent(input.guarantee), callStrike: toPercent(input.callStrike) }
    }
    if (input.product === "REVERSE_CONVERTIBLE") return { putStrike: toPercent(input.putStrike) }
    return {
        recallLevel: toPercent(input.recallLevel),
        protectionBarrier: toPercent(input.protectionBarrier),
        observationFrequency: input.observationFrequency ?? "ANNUAL",
        memoryCoupon: input.memoryCoupon ?? true,
        nonCallObservations: input.nonCallObservations ?? 0,
    }
}

/**
 * Saisie du parcours d'un produit enregistré : l'inverse de `toStructuredPricingInput` (ratios → points). Les choix de l'étape Besoin (vue,
 * profil, besoin, perte tolérée) ne sont pas enregistrés avec le produit : ils reprennent leur valeur de départ, la maturité fait l'horizon.
 */
export function valuesOfProduct(name: string, input: StructuredInput): StructuredFormValues {
    const base = structuredDefaults()
    return {
        ...base,
        ...productValues(input),
        name,
        product: input.product,
        horizonYears: input.maturityYears,
        nominal: input.nominal,
        maturityYears: input.maturityYears,
        rate: toPercent(input.rate),
        fundingSpreadBps: input.fundingSpreadBps ?? 0,
        targetMargin: input.targetMargin == null ? base.targetMargin : toPercent(input.targetMargin),
        hedgingCost: toPercent(input.hedgingCost ?? 0),
        basketMode: input.basket?.mode ?? base.basketMode,
        underlyings: underlyingsOf(input),
        correlations: input.basket?.correlations ?? base.correlations,
    }
}
