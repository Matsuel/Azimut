import { expect, test } from "bun:test"
import type { AutocallableInput } from "@azimut/contracts"
import { MONTE_CARLO_SEED } from "../constants/pricing.constants"
import { normalCdf } from "../engine/options"
import { type LifeSeries, replayProduct, valueProduct } from "../engine/structured-life"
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

const DAY = 86_400_000
const yearsBetween = (from: string, to: string) => (Date.parse(to) - Date.parse(from)) / DAY / 365

/**
 * Dernière période en formule fermée, en ratio du nominal : coupon et capital au-dessus du seuil de rappel (digital à 1), capital entre la
 * barrière (0,6) et le seuil, niveau final sous la barrière (put et digital à 0,6). Référence sans simulation.
 */
function lastPeriod(level: number, years: number, coupon: number): number {
    const { rate, dividendYield, volatility } = input
    const drift = Math.log(1 + rate) - dividendYield
    const deviation = volatility * Math.sqrt(years)
    const below = (strike: number) => normalCdf((Math.log(strike / level) - (drift - volatility ** 2 / 2) * years) / deviation)
    const levelBelow = (strike: number) => level * Math.exp(drift * years) * normalCdf((Math.log(strike / level) - (drift + volatility ** 2 / 2) * years) / deviation)
    return (1 + rate) ** -years * ((1 + coupon) * (1 - below(1)) + below(1) - below(0.6) + levelBelow(0.6))
}

/** Deux observations restantes, en ratio du nominal : intégrale sur le niveau à la première (rappel, sinon `lastPeriod` un an plus tard). */
function twoPeriods(level: number, years: number, coupons: [number, number]): number {
    const { rate, dividendYield, volatility } = input
    const width = 0.001
    let sum = 0
    for (let z = -7; z <= 7; z += width) {
        const observed = level * Math.exp((Math.log(1 + rate) - dividendYield - volatility ** 2 / 2) * years + volatility * Math.sqrt(years) * z)
        sum += ((Math.exp((-z * z) / 2) * width) / Math.sqrt(2 * Math.PI)) * (observed >= 1 ? 1 + coupons[0] : lastPeriod(observed, 1, coupons[1]))
    }
    return (1 + rate) ** -years * sum
}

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

test("valeur à la date de valeur = prix d'émission, au centime", () => {
    const variants: AutocallableInput[] = [
        input,
        { ...input, observationFrequency: "QUARTERLY", memoryCoupon: false, nonCallObservations: 2, fundingSpreadBps: 100 },
        { ...input, couponRate: undefined, targetMargin: 0.03 },
        basketInput,
    ]
    for (const variant of variants) {
        const issued = priceAutocallable(variant, MONTE_CARLO_SEED, 2000)
        const closes = (variant.basket ? ["AIR.PA", "NVDA"] : ["AIR.PA"]).map((symbol) => ({ symbol, closes: [{ date: "2026-01-15", close: 87 }] }))
        expect(valueProduct(variant, issued, closes, "2026-01-15")).toEqual({
            paid: 0,
            remainingFairValue: issued.fairValue,
            value: issued.fairValue,
            gain: Math.round((issued.fairValue - 1000) * 100) / 100,
        })
    }
})

test("avant la première observation : la valeur suit les cours du jour, elle n'est pas le prix d'émission", () => {
    const valueAt = (close: number) => valueProduct(input, result, series(["2026-01-15", 100], ["2026-12-15", close]), "2026-12-15").value
    // −60 % : le capital n'est presque plus protégé, la valeur suit le niveau (0,4) et non le prix d'émission
    expect(valueAt(40)).toBeGreaterThan(380)
    expect(valueAt(40)).toBeLessThan(500)
    // +30 % à un mois de l'observation : rappel presque certain, 1060 actualisés sur un mois
    expect(valueAt(130)).toBeGreaterThan(1050)
    expect(valueAt(130)).toBeLessThan(1060)
    expect(result.fairValue).toBeLessThan(valueAt(130))
})

test("trois jours avant l'échéance : égale à la formule fermée (digital et put) sur trois jours", () => {
    const closes = series(["2026-01-15", 100], ["2027-01-15", 90], ["2028-01-15", 90], ["2029-01-12", 65])
    const { value } = valueProduct(input, result, closes, "2029-01-12", MONTE_CARLO_SEED, 100_000)
    expect(value).toBeGreaterThan(998)
    expect(Math.abs(value - 1000 * lastPeriod(0.65, yearsBetween("2029-01-12", "2029-01-15"), 0.18))).toBeLessThan(0.3)
})

test("entre deux observations : égale à l'intégrale sur les deux dates restantes, coupon mémoire des périodes écoulées compris", () => {
    for (const [asOf, level] of [["2027-02-01", 0.9], ["2027-07-16", 0.95], ["2027-12-20", 0.7]] as const) {
        const closes = series(["2026-01-15", 100], ["2027-01-15", 90], [asOf, level * 100])
        const observed = valueProduct(input, result, closes, asOf, MONTE_CARLO_SEED, 100_000)
        const expected = 1000 * twoPeriods(level, yearsBetween(asOf, "2028-01-15"), [0.12, 0.18])
        expect(observed.paid).toBe(0)
        // Erreur standard de la simulation : environ 0,5 €
        expect(Math.abs(observed.value - expected)).toBeLessThan(2)
    }
})

test("période de non-rappel et coupon restants : rappel certain à la troisième observation, valeur calculée à la main", () => {
    const quarterly: AutocallableInput = { ...input, observationFrequency: "QUARTERLY", nonCallObservations: 2 }
    // Une observation passée (15/04), niveau 5 : la deuxième (15/07) est protégée, la troisième (15/10) rappelle toujours
    const closes = series(["2026-01-15", 100], ["2026-04-15", 500], ["2026-06-01", 500])
    const discount = 1.03 ** -yearsBetween("2026-06-01", "2026-10-15")
    for (const [memoryCoupon, coupon] of [[true, 0.045], [false, 0.015]] as const) {
        const variant = { ...quarterly, memoryCoupon }
        const { value } = valueProduct(variant, priceAutocallable(variant, MONTE_CARLO_SEED, 2000), closes, "2026-06-01")
        expect(Math.abs(value - 1000 * (1 + coupon) * discount)).toBeLessThan(0.2)
    }
})

test("à cours constant, la valeur ne saute pas d'un jour à l'autre entre deux observations", () => {
    const quarterly: AutocallableInput = { ...input, observationFrequency: "QUARTERLY" }
    const issued = priceAutocallable(quarterly, MONTE_CARLO_SEED, 20_000)
    const day = (offset: number) => new Date(Date.parse("2026-01-15") + offset * DAY).toISOString().slice(0, 10)
    const valueOn = (offset: number, level: number) => valueProduct(quarterly, issued, series(["2026-01-15", 100], ["2026-01-16", level]), day(offset)).value
    expect(Math.abs(valueOn(1, 100) - issued.fairValue)).toBeLessThan(1)
    // 15/04 (jour 90) est une observation : un niveau de 0,8 n'y rappelle pas, la valeur reste continue
    for (const offset of [1, 45, 88, 89, 90, 91, 120]) {
        expect(Math.abs(valueOn(offset + 1, 80) - valueOn(offset, 80))).toBeLessThan(1)
    }
})
