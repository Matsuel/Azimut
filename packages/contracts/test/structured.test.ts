import { expect, test } from "bun:test"
import { structuredInputSchema, structuredProductSchema, structuredProductWriteSchema, structuredResultSchema, termSheetSchema } from "../src/structured"

const common = { underlying: "^STOXX50E", nominal: 1000, maturityYears: 5, rate: 0.03, volatility: 0.18, dividendYield: 0.02, valueDate: "2026-10-28" }
const guaranteed = { product: "CAPITAL_GUARANTEED" as const, ...common, guarantee: 1, callStrike: 1 }
const autocall = { product: "AUTOCALLABLE" as const, ...common, couponRate: 0.06, recallLevel: 1, protectionBarrier: 0.6 }
const asset = (symbol: string) => ({ symbol, spot: 100, volatility: 0.2, dividendYield: 0.02 })
const basket = {
    mode: "WORST_OF" as const,
    underlyings: [asset("A"), asset("B")],
    correlations: [
        [1, 0.5],
        [0.5, 1],
    ],
}
const parses = (input: unknown) => structuredInputSchema.safeParse(input).success

test("les champs de l'évolution sont optionnels : une saisie livrée reste valide", () => {
    expect(parses(guaranteed)).toBe(true)
    expect(parses(autocall)).toBe(true)
    expect(structuredInputSchema.parse(autocall)).toEqual(autocall)
})

test("panier : 2 à 5 sous-jacents, matrice carrée symétrique de diagonale 1", () => {
    expect(parses({ ...guaranteed, basket })).toBe(true)
    expect(parses({ ...guaranteed, basket: { ...basket, underlyings: [asset("A")], correlations: [[1]] } })).toBe(false)
    expect(parses({ ...guaranteed, basket: { ...basket, correlations: [[1, 0.5]] } })).toBe(false)
    expect(parses({ ...guaranteed, basket: { ...basket, correlations: [[1, 0.5], [0.4, 1]] } })).toBe(false)
    expect(parses({ ...guaranteed, basket: { ...basket, correlations: [[0.9, 0.5], [0.5, 1]] } })).toBe(false)
    expect(parses({ ...guaranteed, basket: { ...basket, correlations: [[1, 1.5], [1.5, 1]] } })).toBe(false)
    const six = Array.from({ length: 6 }, (_, i) => asset(`S${i}`))
    const identity = six.map((_, i) => six.map((__, j) => (i === j ? 1 : 0)))
    expect(parses({ ...guaranteed, basket: { mode: "AVERAGE", underlyings: six, correlations: identity } })).toBe(false)
})

test("niveaux en prix (D27) : exigent le cours et un seul sous-jacent", () => {
    expect(parses({ ...guaranteed, spot: 4500, callStrikePrice: 4600 })).toBe(true)
    expect(parses({ ...guaranteed, callStrikePrice: 4600 })).toBe(false)
    expect(parses({ ...guaranteed, spot: 4500, callStrikePrice: 4600, basket })).toBe(false)
    expect(parses({ ...autocall, spot: 4500, recallPrice: 4500, protectionBarrierPrice: 2700 })).toBe(true)
    expect(parses({ ...autocall, protectionBarrierPrice: 2700 })).toBe(false)
})

test("autocallable : fréquence, coupon mémoire, période de non-rappel qui laisse au moins une observation", () => {
    expect(parses({ ...autocall, observationFrequency: "QUARTERLY", memoryCoupon: false, nonCallObservations: 4 })).toBe(true)
    expect(parses({ ...autocall, observationFrequency: "MONTHLY" })).toBe(false)
    expect(parses({ ...autocall, nonCallObservations: 5 })).toBe(false)
    expect(parses({ ...autocall, observationFrequency: "SEMI_ANNUAL", nonCallObservations: 9 })).toBe(true)
    expect(parses({ ...autocall, observationFrequency: "SEMI_ANNUAL", nonCallObservations: 10 })).toBe(false)
})

test("coupon : requis sans marge cible, facultatif avec elle (D12, D30)", () => {
    const { couponRate: _coupon, ...withoutCoupon } = autocall
    expect(parses(withoutCoupon)).toBe(false)
    expect(parses({ ...withoutCoupon, targetMargin: 0.04 })).toBe(true)
    expect(parses({ ...withoutCoupon, product: "REVERSE_CONVERTIBLE", putStrike: 1 })).toBe(false)
    expect(parses({ ...withoutCoupon, product: "REVERSE_CONVERTIBLE", putStrike: 1, targetMargin: 0.04 })).toBe(true)
})

test("panier : une seule devise (D13), devise absente acceptée", () => {
    const priced = (currencies: (string | undefined)[]) => ({
        ...guaranteed,
        basket: { ...basket, underlyings: currencies.map((currency, i) => ({ ...asset(`S${i}`), currency })), correlations: [[1, 0.5], [0.5, 1]] },
    })
    expect(parses(priced(["EUR", "EUR"]))).toBe(true)
    expect(parses(priced(["EUR", "USD"]))).toBe(false)
    expect(parses(priced(["EUR", undefined]))).toBe(true)
})

test("panier : poids présents partout et de somme 1, ou absents (D35)", () => {
    const weighted = (weights: (number | undefined)[]) => ({ ...basket, underlyings: weights.map((weight, i) => ({ ...asset(`W${i}`), weight })) })
    expect(parses({ ...guaranteed, basket: weighted([0.6, 0.4]) })).toBe(true)
    expect(parses({ ...guaranteed, basket: weighted([0.6, 0.6]) })).toBe(false)
    expect(parses({ ...guaranteed, basket: weighted([0.6, undefined]) })).toBe(false)
    expect(parses({ ...guaranteed, basket: weighted([undefined, undefined]) })).toBe(true)
})

test("marge cible, spread et coût de couverture bornés", () => {
    expect(parses({ ...guaranteed, targetMargin: 0.04, fundingSpreadBps: 150, hedgingCost: 0.005 })).toBe(true)
    expect(parses({ ...guaranteed, targetMargin: -0.01 })).toBe(false)
    expect(parses({ ...guaranteed, fundingSpreadBps: -1 })).toBe(false)
    expect(parses({ ...guaranteed, hedgingCost: 2 })).toBe(false)
})

test("résultat : risque, corrélations et coupon effectif sont optionnels", () => {
    const result = {
        product: "REVERSE_CONVERTIBLE" as const,
        fairValue: 960,
        fairValueRatio: 0.96,
        clientPrice: 1000,
        margin: 40,
        marginRatio: 0.04,
        bricks: [{ type: "BOND" as const, value: 960, ratio: 0.96 }],
        payoff: [
            { underlyingChange: -0.5, payoff: 600 },
            { underlyingChange: 0, payoff: 1040 },
        ],
        putPrice: 80,
    }
    expect(structuredResultSchema.safeParse(result).success).toBe(true)
    const risk = { underlyings: [{ symbol: "A", delta: -3.2, vega: 1.1 }], correlationSensitivity: null, hedgingCost: 5, netMargin: 35, netMarginRatio: 0.035 }
    expect(structuredResultSchema.safeParse({ ...result, couponRate: 0.05, correlations: [[1]], risk }).success).toBe(true)
    expect(structuredResultSchema.safeParse({ ...result, risk: { ...risk, underlyings: [] } }).success).toBe(false)
})

test("produit enregistré : nom de 1 à 80 caractères, statuts DRAFT, ISSUED, REDEEMED", () => {
    const write = (name: string) => structuredProductWriteSchema.safeParse({ name, input: autocall }).success
    expect(write("Autocall Stoxx")).toBe(true)
    expect(write("")).toBe(false)
    expect(write("   ")).toBe(false)
    expect(write("x".repeat(81))).toBe(false)
    expect(write("x".repeat(80))).toBe(true)
    const product = {
        id: "p1",
        name: "Autocall",
        status: "ISSUED",
        createdAt: "2026-11-27T10:00:00.000Z",
        issueDate: "2026-11-27",
        input: autocall,
        result: null,
        autoTracking: false,
        snapshots: [{ date: "2026-11-28", fairValue: 990, fairValueRatio: 0.99, margin: 10, barrierTouched: false }],
        events: [{ type: "BARRIER_TOUCHED", date: "2026-11-28" }],
    }
    expect(structuredProductSchema.safeParse(product).success).toBe(true)
    expect(structuredProductSchema.safeParse({ ...product, status: "CLOSED" }).success).toBe(false)
    expect(structuredProductSchema.safeParse({ ...product, issueDate: null, status: "DRAFT" }).success).toBe(true)
})

const stressRow = (id: "MARKET" | "VOLATILITY" | "RATE" | "TIME", over: object = {}) => ({ id, status: "OK", shock: 0.1, price: 950, change: -10, changeRatio: -0.0104, ...over })
const stress = {
    reference: 960,
    scenarios: [stressRow("MARKET", { shock: -0.3 }), stressRow("VOLATILITY", { from: 0.18, to: 0.28 }), stressRow("RATE", { from: 0.03, to: 0.04 }), stressRow("TIME", { shock: 1, status: "UNAVAILABLE", price: null, change: null, changeRatio: null })],
}
const performance = [
    { id: "UNFAVORABLE", underlyingChange: -0.2, years: 5, redemption: 1000, annualReturn: 0 },
    { id: "NEUTRAL", underlyingChange: 0.1, years: 5, redemption: 1072, annualReturn: 0.0141 },
    { id: "FAVORABLE", underlyingChange: 0.4, years: 5, redemption: 1288, annualReturn: 0.0517 },
]
const guaranteedResult = {
    product: "CAPITAL_GUARANTEED",
    fairValue: 960,
    fairValueRatio: 0.96,
    clientPrice: 1000,
    margin: 40,
    marginRatio: 0.04,
    bricks: [{ type: "ZERO_COUPON", value: 860, ratio: 0.86 }],
    payoff: [
        { underlyingChange: -0.5, payoff: 1000 },
        { underlyingChange: 0.6, payoff: 1300 },
    ],
    optionBudget: 100,
    callPrice: 150,
    participation: 0.67,
}

test("stress et performance (V1-22) : optionnels, un résultat antérieur reste valide", () => {
    expect(structuredResultSchema.safeParse(guaranteedResult).success).toBe(true)
    expect(structuredResultSchema.safeParse({ ...guaranteedResult, stress, performance }).success).toBe(true)
})

test("stress : quatre scénarios exactement, une ligne indisponible n'a ni prix ni variation", () => {
    const parse = (value: unknown) => structuredResultSchema.safeParse({ ...guaranteedResult, stress: value }).success
    expect(parse({ ...stress, scenarios: stress.scenarios.slice(0, 3) })).toBe(false)
    expect(parse({ ...stress, scenarios: [{ ...stressRow("MARKET"), id: "CREDIT" }, ...stress.scenarios.slice(1)] })).toBe(false)
    expect(parse({ ...stress, scenarios: [{ ...stressRow("MARKET"), status: "ERROR" }, ...stress.scenarios.slice(1)] })).toBe(false)
})

test("performance : trois scénarios exactement, une durée strictement positive", () => {
    const parse = (value: unknown) => structuredResultSchema.safeParse({ ...guaranteedResult, performance: value }).success
    expect(parse(performance.slice(0, 2))).toBe(false)
    expect(parse([{ ...performance[0]!, years: 0 }, performance[1], performance[2]])).toBe(false)
})

test("term sheet : produit enregistré et résultat, risques en codes sans texte rendu", () => {
    const sheet = {
        id: "p1",
        name: "Capital garanti",
        status: "ISSUED",
        issueDate: "2026-11-27",
        input: guaranteed,
        result: { ...guaranteedResult, stress, performance },
        worstStress: "MARKET",
        risks: [{ code: "EARLY_EXIT", params: { change: -0.096 } }, { code: "ISSUER_CREDIT", params: {} }],
    }
    expect(termSheetSchema.safeParse(sheet).success).toBe(true)
    expect(termSheetSchema.safeParse({ ...sheet, worstStress: null }).success).toBe(true)
    expect(termSheetSchema.safeParse({ ...sheet, result: null }).success).toBe(false)
    expect(termSheetSchema.safeParse({ ...sheet, risks: [{ code: "ANYTHING", params: {} }] }).success).toBe(false)
})
