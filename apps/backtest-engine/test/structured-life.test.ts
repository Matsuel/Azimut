import { expect, test } from "bun:test"
import type { AutocallableInput } from "@azimut/contracts"
import { MONTE_CARLO_SEED } from "../constants/pricing.constants"
import { type LifeSeries, replayProduct } from "../engine/structured-life"
import { priceAutocallable } from "../engine/structured-mc"

const input: AutocallableInput = {
    product: "AUTOCALLABLE",
    underlying: "AIR.PA",
    nominal: 1000,
    maturityYears: 3,
    rate: 0.03,
    volatility: 0.2,
    dividendYield: 0.02,
    valueDate: "2026-01-15",
    couponRate: 0.06,
    recallLevel: 1,
    protectionBarrier: 0.6,
    spot: 100,
}
const result = priceAutocallable(input, MONTE_CARLO_SEED, 2000)
const series = (...closes: [string, number][]): LifeSeries[] => [{ symbol: "AIR.PA", closes: closes.map(([date, close]) => ({ date, close })) }]

test("rappel au premier jour d'observation : produit remboursé, observations suivantes annulées, un flux nominal + 1 coupon", () => {
    const life = replayProduct(input, result, series(["2026-01-15", 100], ["2027-01-15", 104]), "2027-06-01")
    expect(life.status).toBe("REDEEMED")
    expect(life.redeemedOn).toBe("2027-01-15")
    expect(life.observations.map(({ status }) => status)).toEqual(["RECALLED", "CANCELLED", "CANCELLED"])
    expect(life.paidFlows).toEqual([{ date: "2027-01-15", amount: 1060 }])
})

test("barrière touchée puis remontée : touchée est mémorisée, le produit reste en vie, aucun flux", () => {
    const life = replayProduct(input, result, series(["2026-01-15", 100], ["2026-06-10", 55], ["2026-12-01", 90], ["2027-01-15", 90]), "2027-02-01")
    expect(life.barrierTouched).toBe(true)
    expect(life.barrierTouchedOn).toBe("2026-06-10")
    expect(life.status).toBe("ONGOING")
    expect(life.observations.map(({ status }) => status)).toEqual(["NOT_RECALLED", "PENDING", "PENDING"])
    expect(life.lastLevel).toBe(0.9)
    expect(life.paidFlows).toEqual([])
})

test("échéance sous la barrière : perte, flux nominal × niveau ; rappel impossible pendant la période de non-rappel", () => {
    const protectedInput = { ...input, nonCallObservations: 1 }
    const priced = priceAutocallable(protectedInput, MONTE_CARLO_SEED, 2000)
    const early = replayProduct(protectedInput, priced, series(["2026-01-15", 100], ["2027-01-15", 120]), "2027-02-01")
    expect(early.observations[0]!.status).toBe("NOT_RECALLED")
    expect(early.status).toBe("ONGOING")

    const loss = replayProduct(input, result, series(["2026-01-15", 100], ["2027-01-15", 90], ["2028-01-15", 90], ["2029-01-15", 50]), "2029-02-01")
    expect(loss.status).toBe("MATURED")
    expect(loss.observations.at(-1)!.status).toBe("LOSS")
    expect(loss.paidFlows).toEqual([{ date: "2029-01-15", amount: 500 }])
})

test("sans cours à l'émission ni spot : lève", () => {
    const { spot: _spot, ...noSpot } = input
    expect(() => replayProduct(noSpot, result, series(["2026-06-01", 100]), "2026-07-01")).toThrow("issue date")
})
