import { expect, test } from "bun:test"
import type { AutocallableInput, CapitalGuaranteedInput, ReverseConvertibleInput, StructuredBasket, StructuredStressId } from "@azimut/contracts"
import { MONTE_CARLO_SEED } from "../constants/pricing.constants"
import { priceCapitalGuaranteed, priceReverseConvertible } from "../engine/structured"
import { priceAutocallable } from "../engine/structured-mc"
import { structuredStress } from "../engine/structured-stress"

const common = { underlying: "^STOXX50E", nominal: 1000, maturityYears: 5, rate: 0.03, volatility: 0.18, dividendYield: 0.02, valueDate: "2026-10-28" }
const guaranteed: CapitalGuaranteedInput = { product: "CAPITAL_GUARANTEED", ...common, guarantee: 1, callStrike: 1 }
const convertible: ReverseConvertibleInput = { product: "REVERSE_CONVERTIBLE", ...common, couponRate: 0.06, putStrike: 1 }
const autocall: AutocallableInput = { product: "AUTOCALLABLE", ...common, couponRate: 0.06, recallLevel: 1, protectionBarrier: 0.6 }
const basket: StructuredBasket = {
    mode: "WORST_OF",
    underlyings: [
        { symbol: "AIR.PA", spot: 100, volatility: 0.25, dividendYield: 0.02 },
        { symbol: "MC.PA", spot: 700, volatility: 0.3, dividendYield: 0.01 },
    ],
    correlations: [
        [1, 0.5],
        [0.5, 1],
    ],
}

const row = (stress: ReturnType<typeof structuredStress>, id: StructuredStressId) => stress.scenarios.find((scenario) => scenario.id === id)!

test("capital garanti : la référence est la juste valeur du résultat, quatre lignes dans l'ordre de l'écran", () => {
    const result = priceCapitalGuaranteed(guaranteed)
    const stress = structuredStress(guaranteed, result, MONTE_CARLO_SEED)

    expect(stress.reference).toBe(result.fairValue)
    expect(stress.scenarios.map(({ id }) => id)).toEqual(["MARKET", "VOLATILITY", "RATE", "TIME"])
    expect(stress.scenarios.every(({ status }) => status === "OK")).toBe(true)
    for (const { price, change, changeRatio } of stress.scenarios) {
        expect(change).toBeCloseTo(price! - stress.reference, 2)
        expect(changeRatio).toBeCloseTo(change! / stress.reference, 3)
    }
})

test("capital garanti : un marché à −30 % et une hausse de taux baissent la valeur, un an écoulé la monte", () => {
    const stress = structuredStress(guaranteed, priceCapitalGuaranteed(guaranteed), MONTE_CARLO_SEED)

    expect(row(stress, "MARKET").change).toBeLessThan(0)
    expect(row(stress, "RATE").change).toBeLessThan(0)
    // Le zéro-coupon se rapproche de la garantie, le call perd de la valeur temps : le premier l'emporte sur un capital garanti
    expect(row(stress, "TIME").change).toBeGreaterThan(0)
    expect(row(stress, "MARKET")).toMatchObject({ shock: -0.3 })
    expect(row(stress, "RATE")).toMatchObject({ shock: 0.01, from: 0.03, to: 0.04 })
    expect(row(stress, "VOLATILITY")).toMatchObject({ shock: 0.1, from: 0.18, to: 0.28 })
})

test("reverse convertible : le put vendu perd quand le marché baisse ou que la volatilité monte", () => {
    const stress = structuredStress(convertible, priceReverseConvertible(convertible), MONTE_CARLO_SEED)

    expect(row(stress, "MARKET").change).toBeLessThan(0)
    expect(row(stress, "VOLATILITY").change).toBeLessThan(0)
    expect(row(stress, "RATE").change).toBeLessThan(0)
})

test("reverse convertible : un an écoulé compte le coupon déjà versé", () => {
    const result = priceReverseConvertible(convertible)
    const time = row(structuredStress(convertible, result, MONTE_CARLO_SEED), "TIME")
    const rest = priceReverseConvertible({ ...convertible, maturityYears: 4 })

    // Reste de vie à 4 ans au même coupon + coupon de la première année ; l'écart est celui du put à 4 ans, conditions offertes fixes
    expect(time.price).toBeGreaterThan(rest.bricks[0]!.value - rest.putPrice - 1)
})

test("un an écoulé est indisponible quand l'échéance est d'un an ou moins : ni prix ni variation, jamais une erreur", () => {
    const input = { ...guaranteed, guarantee: 0.9, maturityYears: 1 }
    const stress = structuredStress(input, priceCapitalGuaranteed(input), MONTE_CARLO_SEED)

    expect(row(stress, "TIME")).toEqual({ id: "TIME", status: "UNAVAILABLE", shock: 1, price: null, change: null, changeRatio: null })
    expect(row(stress, "MARKET").status).toBe("OK")
})

test("autocallable en panier : mêmes graine et tirages, même stress ; la volatilité publiée est la moyenne du panier", () => {
    const input: AutocallableInput = { ...autocall, basket, targetMargin: 0.04, maturityYears: 3 }
    const result = priceAutocallable(input, MONTE_CARLO_SEED)
    const first = structuredStress(input, result, MONTE_CARLO_SEED)

    expect(structuredStress(input, result, MONTE_CARLO_SEED)).toEqual(first)
    expect(row(first, "MARKET").change).toBeLessThan(0)
    expect(row(first, "VOLATILITY")).toMatchObject({ from: 0.275, to: 0.375 })
    expect(row(first, "TIME").status).toBe("OK")
})

test("autocallable trimestriel : un an écoulé ramène la période de non-rappel et compte les coupons écoulés", () => {
    const input: AutocallableInput = { ...autocall, maturityYears: 3, observationFrequency: "QUARTERLY", nonCallObservations: 4 }
    const result = priceAutocallable(input, MONTE_CARLO_SEED)
    const time = row(structuredStress(input, result, MONTE_CARLO_SEED), "TIME")

    expect(time.status).toBe("OK")
    // Après un an, le rappel devient possible dès la prochaine observation : la valeur ne s'effondre pas
    expect(Math.abs(time.changeRatio!)).toBeLessThan(0.2)
})

test("un résultat d'un autre produit est refusé", () => {
    expect(() => structuredStress(guaranteed, priceReverseConvertible(convertible), MONTE_CARLO_SEED)).toThrow("Result does not match")
})
