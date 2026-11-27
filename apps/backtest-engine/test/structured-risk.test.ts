import { expect, test } from "bun:test"
import type { AutocallableInput, CapitalGuaranteedInput, ReverseConvertibleInput, StructuredBasket } from "@azimut/contracts"
import { MONTE_CARLO_SEED } from "../constants/pricing.constants"
import { optionGreeks } from "../engine/options"
import { continuousRate, priceCapitalGuaranteed, priceReverseConvertible } from "../engine/structured"
import { priceAutocallable } from "../engine/structured-mc"
import { structuredRisk } from "../engine/structured-risk"

const common = { underlying: "^STOXX50E", nominal: 1000, maturityYears: 3, rate: 0.03, volatility: 0.18, dividendYield: 0.02, valueDate: "2026-10-28" }
const guaranteed: CapitalGuaranteedInput = { product: "CAPITAL_GUARANTEED", ...common, guarantee: 1, callStrike: 1 }
const convertible: ReverseConvertibleInput = { product: "REVERSE_CONVERTIBLE", ...common, couponRate: 0.06, putStrike: 1 }
const autocall: AutocallableInput = { product: "AUTOCALLABLE", ...common, couponRate: 0.06, recallLevel: 1, protectionBarrier: 0.6 }

const basket = (correlation: number, mode: StructuredBasket["mode"] = "WORST_OF"): StructuredBasket => ({
    mode,
    underlyings: [
        { symbol: "AIR.PA", spot: 100, volatility: 0.25, dividendYield: 0.02 },
        { symbol: "MC.PA", spot: 700, volatility: 0.3, dividendYield: 0.01 },
    ],
    correlations: [
        [1, correlation],
        [correlation, 1],
    ],
})

test("capital garanti, un sous-jacent : le delta est la participation × le delta Black-Scholes du call, pour +1 %", () => {
    const result = priceCapitalGuaranteed(guaranteed)
    const risk = structuredRisk(guaranteed, result, MONTE_CARLO_SEED)
    const greeks = optionGreeks("CALL", { spot: 1000, strike: 1000, maturityYears: 3, rate: continuousRate(0.03), dividendYield: 0.02, volatility: 0.18 })

    expect(risk.underlyings).toHaveLength(1)
    expect(risk.underlyings[0]!.symbol).toBe("^STOXX50E")
    // Différence finie sur +1 % : l'écart au delta analytique est le terme de gamma (½ Γ (1 % S)²)
    expect(risk.underlyings[0]!.delta).toBeCloseTo(result.participation * greeks.delta * 0.01 * 1000, 0)
    expect(risk.underlyings[0]!.vega).toBeGreaterThan(0)
    expect(risk.correlationSensitivity).toBeNull()
})

test("capital garanti avec marge cible : le delta n'est pas nul, les conditions offertes restent fixes", () => {
    const input = { ...guaranteed, targetMargin: 0.04 }
    const risk = structuredRisk(input, priceCapitalGuaranteed(input), MONTE_CARLO_SEED)

    expect(risk.underlyings[0]!.delta).toBeGreaterThan(1)
})

test("reverse convertible : la vente du put donne un vega négatif et un delta positif", () => {
    const risk = structuredRisk(convertible, priceReverseConvertible(convertible), MONTE_CARLO_SEED)

    expect(risk.underlyings[0]!.vega).toBeLessThan(0)
    expect(risk.underlyings[0]!.delta).toBeGreaterThan(0)
})

test("marge nette : marge − coût de couverture, rapportée au prix client", () => {
    const input = { ...convertible, hedgingCost: 0.01 }
    const result = priceReverseConvertible(input)
    const risk = structuredRisk(input, result, MONTE_CARLO_SEED)

    expect(risk.hedgingCost).toBe(10)
    expect(risk.netMargin).toBeCloseTo(result.margin - 10, 2)
    expect(risk.netMarginRatio).toBeCloseTo(risk.netMargin / 1000, 4)
    expect(structuredRisk(convertible, priceReverseConvertible(convertible), MONTE_CARLO_SEED).hedgingCost).toBe(0)
})

test("panier worst-of : un delta et un vega par sous-jacent, la hausse de corrélation fait monter la valeur", () => {
    const input: CapitalGuaranteedInput = { ...guaranteed, basket: basket(0.3), targetMargin: 0.04 }
    const convertibleBasket: ReverseConvertibleInput = { ...convertible, basket: basket(0.3), targetMargin: 0.03 }
    const risk = structuredRisk(convertibleBasket, priceReverseConvertible(convertibleBasket), MONTE_CARLO_SEED)

    expect(risk.underlyings.map(({ symbol }) => symbol)).toEqual(["AIR.PA", "MC.PA"])
    expect(risk.underlyings.every(({ delta }) => delta > 0)).toBe(true)
    // Put vendu sur le pire : plus de corrélation, moins de dispersion, put moins cher, valeur du produit plus haute
    expect(risk.correlationSensitivity).toBeGreaterThan(0)
    expect(structuredRisk(input, priceCapitalGuaranteed(input), MONTE_CARLO_SEED).correlationSensitivity).not.toBeNull()
})

test("autocallable : mêmes graine et trajectoires, même risque ; delta positif, marge cible gardée fixe", () => {
    const input: AutocallableInput = { ...autocall, targetMargin: 0.04 }
    const result = priceAutocallable(input, MONTE_CARLO_SEED, 20_000)
    const first = structuredRisk(input, result, MONTE_CARLO_SEED)

    expect(structuredRisk(input, result, MONTE_CARLO_SEED)).toEqual(first)
    expect(first.underlyings[0]!.delta).toBeGreaterThan(0)
})

test("corrélations déjà proches de 1 entre trois sous-jacents : le bump reste valide, la sensibilité est calculée", () => {
    // Matrice valide dont une valeur propre est proche de 0 : +0,1 brut à chaque coefficient la rendrait invalide
    const input: ReverseConvertibleInput = {
        ...convertible,
        basket: {
            mode: "WORST_OF",
            underlyings: ["A", "B", "C"].map((symbol) => ({ symbol, spot: 100, volatility: 0.2, dividendYield: 0 })),
            correlations: [
                [1, 0.95, 0.92],
                [0.95, 1, 0.8],
                [0.92, 0.8, 1],
            ],
        },
    }
    const risk = structuredRisk(input, priceReverseConvertible(input), MONTE_CARLO_SEED)

    expect(risk.correlationSensitivity).toBeGreaterThan(0)
    expect(risk.underlyings).toHaveLength(3)
})

test("un résultat d'un autre produit que l'entrée est refusé", () => {
    expect(() => structuredRisk(convertible, priceCapitalGuaranteed(guaranteed), MONTE_CARLO_SEED)).toThrow("does not match")
})
