import { expect, test } from "bun:test"
import type { AutocallableInput, CapitalGuaranteedInput, ReverseConvertibleInput, StructuredBasket } from "@azimut/contracts"
import { priceCapitalGuaranteed, priceReverseConvertible } from "../engine/structured"
import { priceAutocallable } from "../engine/structured-mc"
import { structuredPerformance } from "../engine/structured-performance"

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

test("trois scénarios fixes, du défavorable au favorable : −20 %, +10 %, +40 %", () => {
    const rows = structuredPerformance(guaranteed, priceCapitalGuaranteed(guaranteed))

    expect(rows.map(({ id, underlyingChange }) => [id, underlyingChange])).toEqual([
        ["UNFAVORABLE", -0.2],
        ["NEUTRAL", 0.1],
        ["FAVORABLE", 0.4],
    ])
})

test("capital garanti : plancher à la garantie, puis participation à la hausse au-dessus du strike", () => {
    const result = priceCapitalGuaranteed(guaranteed)
    const [unfavorable, neutral, favorable] = structuredPerformance(guaranteed, result)

    expect(unfavorable).toMatchObject({ redemption: 1000, years: 5, annualReturn: 0 })
    expect(neutral!.redemption).toBeCloseTo(1000 * (1 + result.participation * 0.1), 1)
    expect(favorable!.redemption).toBeCloseTo(1000 * (1 + result.participation * 0.4), 1)
    // Rendement annuel composé : (remboursement ÷ nominal)^(1/5) − 1
    expect(favorable!.annualReturn).toBeCloseTo((favorable!.redemption / 1000) ** (1 / 5) - 1, 4)
})

test("reverse convertible : coupons de toute la durée, perte du put sous le strike", () => {
    const [unfavorable, neutral] = structuredPerformance(convertible, priceReverseConvertible(convertible))

    expect(unfavorable!.redemption).toBeCloseTo(1000 * (1 + 0.06 * 5 - 0.2), 1)
    expect(neutral!.redemption).toBeCloseTo(1000 * (1 + 0.06 * 5), 1)
})

test("autocallable : rappelé à la première observation si le niveau final atteint le seuil, sinon à l'échéance", () => {
    const result = priceAutocallable(autocall, 42, 2_000)
    const [unfavorable, neutral, favorable] = structuredPerformance(autocall, result)

    expect(neutral).toMatchObject({ years: 1, redemption: 1060, annualReturn: 0.06 })
    expect(favorable).toMatchObject({ years: 1, redemption: 1060 })
    // −20 % reste au-dessus de la barrière à 60 % : capital rendu à l'échéance, sans coupon
    expect(unfavorable).toMatchObject({ years: 5, redemption: 1000, annualReturn: 0 })
})

test("autocallable : la période de non-rappel retarde le rappel, le coupon mémoire cumule les périodes écoulées", () => {
    const input: AutocallableInput = { ...autocall, nonCallObservations: 1 }
    const [, neutral] = structuredPerformance(input, priceAutocallable(input, 42, 2_000))
    expect(neutral).toMatchObject({ years: 2, redemption: 1120 })

    const noMemory: AutocallableInput = { ...input, memoryCoupon: false }
    expect(structuredPerformance(noMemory, priceAutocallable(noMemory, 42, 2_000))[1]).toMatchObject({ years: 2, redemption: 1060 })
})

test("autocallable sous la barrière : le capital suit le niveau final", () => {
    const input: AutocallableInput = { ...autocall, protectionBarrier: 0.9 }
    const [unfavorable] = structuredPerformance(input, priceAutocallable(input, 42, 2_000))

    expect(unfavorable).toMatchObject({ redemption: 800, years: 5 })
    expect(unfavorable!.annualReturn).toBeCloseTo(0.8 ** (1 / 5) - 1, 4)
})

test("panier : le même niveau final sur chaque sous-jacent, quel que soit l'agrégat", () => {
    const input: AutocallableInput = { ...autocall, basket }
    const rows = structuredPerformance(input, priceAutocallable(input, 42, 2_000))

    expect(rows[1]).toMatchObject({ years: 1, redemption: 1060 })
})

test("un résultat d'un autre produit est refusé", () => {
    expect(() => structuredPerformance(guaranteed, priceReverseConvertible(convertible))).toThrow("Result does not match")
})
