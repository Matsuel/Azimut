import type { useTranslations } from "next-intl"
import { z } from "zod"
import {
    BASKET_MODES,
    BASKET_SIZE,
    MAX_LOSS_OPTIONS,
    NEED_CHOICES,
    NEED_RISK_PROFILES,
    NEED_VIEWS,
    OBSERVATION_FREQUENCIES,
    OBSERVATIONS_PER_YEAR,
    PRODUCT_NAME_LENGTH,
    STRUCTURED_MATURITY_YEARS,
    STRUCTURED_PRODUCT_TYPES,
    VOLATILITY_SOURCES,
} from "./constants"

export type StructuredTranslator = ReturnType<typeof useTranslations<"pages.structured">>

// Somme des poids en points (100 = 100 %) : écart toléré, la saisie à deux décimales ne tombe pas toujours juste
export const WEIGHT_TOLERANCE = 1e-6

/**
 * Saisie du parcours (une seule forme pour les six étapes) : pourcentages saisis en points (`60` = 60 %), convertis en ratios à l'envoi ;
 * corrélations en ratios (de −1 à 1), comme le contrat. Bornes miroir du contrat, le backend reste juge.
 * Le prix client n'est pas saisi : il est déduit de la marge cible (D12).
 */
export function createStructuredSchema(t: StructuredTranslator) {
    const err = (key: string) => ({
        error: t(`form.validation.${key}` as "form.validation.maturity", {
            min: STRUCTURED_MATURITY_YEARS.min,
            max: STRUCTURED_MATURITY_YEARS.max,
        }),
    })
    const number = (key: string) => z.number(err(key))
    const underlying = z.object({
        symbol: z.string().min(1, err("underlying")),
        // Devise de cotation lue sur le marché : tous les sous-jacents d'un panier la partagent, le nominal est dans cette devise
        currency: z.string().min(1),
        // Cours initial, 0 tant que le marché n'est pas lu : le produit ne se calcule pas
        spot: number("spot").gt(0, err("spot")),
        weight: number("weight").gt(0, err("weight")).max(100, err("weight")),
        volatility: number("volatility").gt(0, err("volatility")).max(500, err("volatility")),
        dividendYield: number("dividendYield").min(0, err("dividendYield")).max(100, err("dividendYield")),
        volatilitySource: z.enum(VOLATILITY_SOURCES),
    })
    return z
        .object({
            name: z.string().trim().min(PRODUCT_NAME_LENGTH.min, err("name")).max(PRODUCT_NAME_LENGTH.max, err("name")),
            view: z.enum(NEED_VIEWS),
            riskProfile: z.enum(NEED_RISK_PROFILES),
            need: z.enum(NEED_CHOICES),
            horizonYears: number("maturity")
                .int(err("maturity"))
                .min(STRUCTURED_MATURITY_YEARS.min)
                .max(STRUCTURED_MATURITY_YEARS.max),
            maxLoss: number("maxLoss").refine(
                (value) => (MAX_LOSS_OPTIONS as readonly number[]).includes(value),
                err("maxLoss"),
            ),
            nominal: number("nominal").gt(0, err("nominal")),
            basketMode: z.enum(BASKET_MODES),
            underlyings: z.array(underlying).min(BASKET_SIZE.min).max(BASKET_SIZE.max),
            correlations: z.array(z.array(z.number().min(-1, err("correlation")).max(1, err("correlation")))),
            product: z.enum(STRUCTURED_PRODUCT_TYPES),
            maturityYears: number("maturity")
                .int(err("maturity"))
                .min(STRUCTURED_MATURITY_YEARS.min)
                .max(STRUCTURED_MATURITY_YEARS.max),
            observationFrequency: z.enum(OBSERVATION_FREQUENCIES),
            nonCallObservations: number("nonCall").int(err("nonCall")).min(0, err("nonCall")),
            memoryCoupon: z.boolean(),
            guarantee: number("guarantee").gt(0, err("guarantee")).max(100, err("guarantee")),
            callStrike: number("strike").gt(0, err("strike")).max(200, err("strike")),
            putStrike: number("strike").gt(0, err("strike")).max(200, err("strike")),
            recallLevel: number("recallLevel").gt(0, err("recallLevel")).max(200, err("recallLevel")),
            protectionBarrier: number("barrier").gt(0, err("barrier")).max(100, err("barrier")),
            rate: number("rate").min(0, err("rate")).max(100, err("rate")),
            fundingSpreadBps: number("fundingSpread").min(0, err("fundingSpread")).max(1000, err("fundingSpread")),
            targetMargin: number("targetMargin").min(0, err("targetMargin")).max(50, err("targetMargin")),
            hedgingCost: number("hedgingCost").min(0, err("hedgingCost")).max(100, err("hedgingCost")),
        })
        .superRefine((values, context) => {
            const { underlyings } = values
            const total = underlyings.reduce((sum, { weight }) => sum + weight, 0)
            if (values.basketMode === "AVERAGE" && underlyings.length > 1 && Math.abs(total - 100) > WEIGHT_TOLERANCE) {
                context.addIssue({ code: "custom", path: ["underlyings"], message: t("form.validation.weightsTotal") })
            }
            const observations = values.maturityYears * OBSERVATIONS_PER_YEAR[values.observationFrequency]
            if (values.product === "AUTOCALLABLE" && values.nonCallObservations >= observations) {
                context.addIssue({
                    code: "custom",
                    path: ["nonCallObservations"],
                    message: t("form.validation.nonCall"),
                })
            }
        })
}

export type StructuredFormValues = z.infer<ReturnType<typeof createStructuredSchema>>
