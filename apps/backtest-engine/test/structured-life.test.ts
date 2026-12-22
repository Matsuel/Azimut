import { expect, test } from "bun:test"
import type { AutocallableInput } from "@azimut/contracts"
import { MONTE_CARLO_SEED } from "../constants/pricing.constants"
import { type LifeSeries, replayProduct, valueProduct } from "../engine/structured-life"
import { resolveUnderlyings } from "../engine/basket"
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

test("sans cours à la date de valeur ou avant : lève, le cours saisi (spot) ne le remplace pas", () => {
    expect(() => replayProduct(input, result, series(["2026-06-01", 100]), "2026-07-01")).toThrow("value date")
    expect(() => valueProduct(input, result, series(["2026-06-01", 100]), "2026-07-01")).toThrow("value date")
})

test("date de valeur un jour sans cotation : le départ est la dernière clôture d'avant", () => {
    const life = replayProduct(input, result, series(["2026-01-13", 80], ["2026-01-14", 50], ["2026-01-16", 100]), "2026-01-20")
    expect(life.lastLevel).toBe(2)
})

test("valeur à date : échu sous la barrière, flux reçu et aucune juste valeur restante ; remboursé, valeur figée au rappel", () => {
    const matured = valueProduct(input, result, series(["2026-01-15", 100], ["2027-01-15", 90], ["2028-01-15", 90], ["2029-01-15", 50]), "2030-01-01")
    expect(matured).toEqual({ paid: 500, remainingFairValue: 0, value: 500, gain: -500 })

    const recalled = series(["2026-01-15", 100], ["2027-01-15", 104], ["2027-09-01", 30])
    const early = valueProduct(input, result, recalled, "2027-02-01")
    const later = valueProduct(input, result, recalled, "2028-06-01")
    expect(early).toEqual({ paid: 1060, remainingFairValue: 0, value: 1060, gain: 60 })
    expect(later).toEqual(early)
})

test("valeur à date : produit non encore observé = pricing actuel ; après une observation, reste de vie repricé avec le coupon mémoire des périodes écoulées", () => {
    const fresh = valueProduct(input, result, series(["2026-01-15", 100], ["2026-06-01", 95]), "2026-06-01")
    expect(fresh).toEqual({ paid: 0, remainingFairValue: result.fairValue, value: result.fairValue, gain: Math.round((result.fairValue - 1000) * 100) / 100 })

    const closes = series(["2026-01-15", 100], ["2027-01-15", 90])
    const observed = valueProduct(input, result, closes, "2027-02-01")
    const assets = resolveUnderlyings(input)
    assets.assets = assets.assets.map((asset) => ({ ...asset, start: 0.9 }))
    const rest = { ...input, targetMargin: undefined, couponRate: result.couponRate, maturityYears: 2 }
    const expected = priceAutocallable(rest, MONTE_CARLO_SEED, undefined, assets, 1).fairValue
    expect(observed.paid).toBe(0)
    expect(observed.remainingFairValue).toBe(expected)
    expect(observed.value).toBe(Math.round(expected * 100) / 100)
    // Le coupon mémoire compte la période déjà écoulée : sans `elapsed`, le même reste de vie vaut moins
    expect(expected).toBeGreaterThan(priceAutocallable(rest, MONTE_CARLO_SEED, undefined, assets, 0).fairValue)
})

const basket: AutocallableInput["basket"] = {
    mode: "WORST_OF",
    underlyings: [
        { symbol: "AIR.PA", volatility: 0.2, dividendYield: 0.02, spot: 100 },
        { symbol: "NVDA", volatility: 0.3, dividendYield: 0, spot: 1200 },
    ],
    correlations: [[1, 0.5], [0.5, 1]],
}
const basketInput: AutocallableInput = { ...input, spot: undefined, basket }

test("split 10:1 à cours économiquement inchangé : niveau 1, barrière intacte, rappel à l'observation", () => {
    // Le cours saisi à l'émission reste à 1200 ; le fournisseur réajuste tout l'historique à 120
    const split = { ...input, spot: 1200 }
    const closes = series(["2026-01-15", 120], ["2026-06-01", 120], ["2027-01-15", 120])
    const before = replayProduct(split, result, closes, "2026-06-01")
    expect(before).toMatchObject({ status: "ONGOING", lastLevel: 1, barrierTouched: false, barrierTouchedOn: null })
    const after = replayProduct(split, result, closes, "2027-02-01")
    expect(after).toMatchObject({ status: "REDEEMED", redeemedOn: "2027-01-15", barrierTouched: false })
    expect(valueProduct(split, result, closes, "2027-02-01").value).toBe(1060)
})

test("split : même vie et même valeur qu'une série non réajustée, en panier et avec des niveaux en prix", () => {
    const priced = priceAutocallable(basketInput, MONTE_CARLO_SEED, 2000)
    const pair = (nvda: number): LifeSeries[] => [
        { symbol: "AIR.PA", closes: [{ date: "2026-01-15", close: 100 }, { date: "2026-06-01", close: 95 }, { date: "2027-01-15", close: 97 }] },
        { symbol: "NVDA", closes: [{ date: "2026-01-15", close: nvda }, { date: "2026-06-01", close: nvda * 0.8 }, { date: "2027-01-15", close: nvda * 0.9 }] },
    ]
    for (const asOf of ["2026-06-01", "2027-03-01"]) {
        expect(replayProduct(basketInput, priced, pair(120), asOf)).toEqual(replayProduct(basketInput, priced, pair(1200), asOf))
        expect(valueProduct(basketInput, priced, pair(120), asOf)).toEqual(valueProduct(basketInput, priced, pair(1200), asOf))
    }
    expect(replayProduct(basketInput, priced, pair(120), "2026-06-01")).toMatchObject({ lastLevel: 0.8, barrierTouched: false })

    // Rappel à 110 et barrière à 60 pour un cours initial de 100 : 1,1 et 0,6 du niveau initial, avant comme après le split
    const levels = { ...input, recallPrice: 110, protectionBarrierPrice: 60 }
    const life = replayProduct(levels, priceAutocallable(levels, MONTE_CARLO_SEED, 2000), series(["2026-01-15", 10], ["2026-06-01", 7], ["2027-01-15", 10.5]), "2027-02-01")
    expect(life.observations[0]).toMatchObject({ level: 1.05, recallLevel: 1.1, status: "NOT_RECALLED" })
    expect(life.barrierTouched).toBe(false)
})
