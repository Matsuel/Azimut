import { toDay } from "../pricing/utils"
import type { StructuredFormValues } from "./schema"
import type { StructuredInput } from "./types"

const ratio = (percent: number) => percent / 100

type Underlying = StructuredFormValues["underlyings"][number]

// Panier du contrat (D13) : les poids ne servent qu'à la moyenne (D35), les corrélations sont celles du formulaire
function basketOf(values: StructuredFormValues) {
    return {
        mode: values.basketMode,
        underlyings: values.underlyings.map((underlying: Underlying) => ({
            symbol: underlying.symbol,
            spot: underlying.spot,
            volatility: ratio(underlying.volatility),
            dividendYield: ratio(underlying.dividendYield),
            currency: underlying.currency,
            ...(values.basketMode === "AVERAGE" && { weight: ratio(underlying.weight) }),
        })),
        correlations: values.correlations,
    }
}

// Champs de la saisie propres au produit choisi
function productFields(values: StructuredFormValues) {
    if (values.product === "CAPITAL_GUARANTEED") {
        return { product: values.product, guarantee: ratio(values.guarantee), callStrike: ratio(values.callStrike) }
    }
    if (values.product === "REVERSE_CONVERTIBLE") return { product: values.product, putStrike: ratio(values.putStrike) }
    return {
        product: values.product,
        recallLevel: ratio(values.recallLevel),
        protectionBarrier: ratio(values.protectionBarrier),
        observationFrequency: values.observationFrequency,
        memoryCoupon: values.memoryCoupon,
        nonCallObservations: values.nonCallObservations,
    }
}

/**
 * Saisie du parcours → corps de `POST /api/pricing` : pourcentages en ratios, date de départ = aujourd'hui, seuls les champs du produit
 * choisi sont envoyés. Un sous-jacent seul garde la formule fermée ; de 2 à 5 c'est un panier (D13). Le prix client est déduit de la
 * marge cible par le moteur (D12) : aucun coupon ni participation n'est saisi.
 */
export function toStructuredPricingInput(
    values: StructuredFormValues,
    today: Date = new Date(),
): { kind: "STRUCTURED"; structured: StructuredInput } {
    const [first] = values.underlyings
    const structured = {
        ...productFields(values),
        underlying: values.underlyings.map(({ symbol }) => symbol).join(" · "),
        nominal: values.nominal,
        maturityYears: values.maturityYears,
        rate: ratio(values.rate),
        volatility: ratio(first!.volatility),
        dividendYield: ratio(first!.dividendYield),
        valueDate: toDay(today),
        spot: first!.spot,
        targetMargin: ratio(values.targetMargin),
        fundingSpreadBps: values.fundingSpreadBps,
        hedgingCost: ratio(values.hedgingCost),
        ...(values.underlyings.length > 1 && { basket: basketOf(values) }),
    } as StructuredInput
    return { kind: "STRUCTURED", structured }
}
