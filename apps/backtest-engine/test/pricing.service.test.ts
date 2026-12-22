import { expect, test } from "bun:test"
import type { BondInput, PricingCompletedPayload, PricingFailedPayload, PricingRequestedPayload, RateCurve } from "@azimut/contracts"
import type { IMarketClient, IOptionChainClient, IRateCurveClient } from "@azimut/market-client"
import type { IPricingPublisher } from "../publishers/pricing.publisher"
import PricingService from "../services/pricing.service"
import { MONTE_CARLO_SEED } from "../constants/pricing.constants"
import { priceAutocallable } from "../engine/structured-mc"

const curve: RateCurve = {
    currency: "USD",
    points: [
        { symbol: "^FVX", maturityYears: 5, rate: 0.05, date: "2026-10-28" },
        { symbol: "^TNX", maturityYears: 10, rate: 0.06, date: "2026-10-28" },
    ],
}

const request = (discount: BondInput["discount"], maturityYears = 5): PricingRequestedPayload => ({
    requestId: "p1",
    kind: "BOND",
    bond: { nominal: 100, couponRate: 0, maturityYears, discount, valueDate: "2026-10-28" },
})

function setup(getRateCurve: () => Promise<RateCurve> = async () => curve) {
    const completed: PricingCompletedPayload[] = []
    const failed: PricingFailedPayload[] = []
    const publisher: IPricingPublisher = { completed: async (p) => void completed.push(p), failed: async (p) => void failed.push(p) }
    const service = new PricingService(publisher)
    let curveReads = 0
    service.repo = { getRateCurve: async () => (curveReads++, getRateCurve()) } as unknown as PricingService["repo"]
    return { service, completed, failed, curveReads: () => curveReads }
}

test("taux plat : zéro-coupon à 3 % sur 5 ans = 86,26, sans lire la courbe", async () => {
    const { service, completed, failed, curveReads } = setup()

    await service.run(request({ source: "FLAT", rate: 0.03 }))

    expect(failed).toEqual([])
    expect(completed).toHaveLength(1)
    expect(completed[0]).toMatchObject({ requestId: "p1", result: { kind: "BOND", bond: { price: 86.26, discountSource: "FLAT" } } })
    expect(curveReads()).toBe(0)
})

test("taux de courbe : courbe lue, taux interpolé à la maturité", async () => {
    const { service, completed } = setup()

    await service.run(request({ source: "CURVE" }, 7))

    expect((completed[0]!.result as Extract<typeof completed[0]["result"], { kind: "BOND" }>).bond).toMatchObject({ rate: 0.054, discountSource: "CURVE", curveDate: "2026-10-28" })
})

test("maturité hors de la courbe : pricing.failed avec la cause, rien de publié en completed", async () => {
    const { service, completed, failed } = setup()

    await service.run(request({ source: "CURVE" }, 20))

    expect(completed).toEqual([])
    expect(failed).toHaveLength(1)
    expect(failed[0]!.reason).toContain("outside the rate curve")
})

test("courbe indisponible : pricing.failed", async () => {
    const { service, failed } = setup(async () => {
        throw new Error("Market data unavailable (market-service responded 502)")
    })

    await service.run(request({ source: "CURVE" }))

    expect(failed[0]!.reason).toContain("market-service responded 502")
})

test("option : prix calculé sur les seuls paramètres, courbe jamais lue", async () => {
    const { service, completed, failed, curveReads } = setup()

    await service.run({
        requestId: "p2",
        kind: "OPTION",
        option: { spot: 100, strike: 100, maturityYears: 1, rate: 0.05, dividendYield: 0, volatility: 0.2 },
    })

    expect(failed).toEqual([])
    expect(completed).toHaveLength(1)
    expect(completed[0]).toMatchObject({ requestId: "p2", result: { kind: "OPTION", option: { call: { price: 10.45 }, put: { price: 5.57 }, parityGap: 0 } } })
    expect(curveReads()).toBe(0)
})

test("option hors plage numérique : pricing.failed, rien en completed", async () => {
    const { service, completed, failed } = setup()

    await service.run({
        requestId: "p3",
        kind: "OPTION",
        option: { spot: 100, strike: 100, maturityYears: 1, rate: 0.05, dividendYield: 0, volatility: 1e-320 },
    })

    expect(completed).toEqual([])
    expect(failed[0]).toMatchObject({ requestId: "p3", reason: "Option parameters out of numeric range" })
})

// Chaîne d'options (19)
const quote = (strike: number, bid: number, ask: number) => ({ strike, bid, ask, lastPrice: ask, volume: 1, yahooVolatility: null })
const chainOf = (expiration: string) => ({
    symbol: "SPY",
    spot: 100,
    expirations: ["2026-11-02", "2026-12-18", "2027-01-15", "2027-02-19", "2027-03-19"],
    expiration,
    calls: [quote(100, 4.2, 4.4), quote(130, 0, 0)],
    puts: [quote(90, 0.9, 1.1)],
})
const chainRequest: PricingRequestedPayload = { requestId: "c1", kind: "OPTION_CHAIN", chain: { symbol: "SPY" } }

function setupChain(overrides: Partial<IOptionChainClient & IRateCurveClient & Pick<IMarketClient, "getDailyCloses">> = {}) {
    const { service, completed, failed } = setup()
    const expirationsRead: (string | undefined)[] = []
    service.now = () => new Date("2026-10-28T10:00:00Z")
    service.repo = {
        getRateCurve: async () => curve,
        getOptionInputs: async () => ({ symbol: "SPY", currency: "USD", spot: 100, dividendYield: 0.01, volatility: 0.2 }),
        getOptionChain: async (_symbol: string, expiration?: string) => (expirationsRead.push(expiration), chainOf(expiration ?? "2026-11-02")),
        // 40 clôtures qui alternent : seules les 31 dernières servent
        getDailyCloses: async () => ({ SPY: Array.from({ length: 40 }, (_, i) => ({ date: `2026-09-${String((i % 28) + 1).padStart(2, "0")}`, close: 100 * (i % 2 ? 1.01 : 1) })) }),
        ...overrides,
    }
    return { service, completed, failed, expirationsRead }
}

test("chaîne : 3 échéances à 14 jours ou plus, taux court de la courbe, volatilité historique 30 jours", async () => {
    const { service, completed, failed, expirationsRead } = setupChain()

    await service.run(chainRequest)

    expect(failed).toEqual([])
    const result = completed[0]!.result
    if (result.kind !== "OPTION_CHAIN") throw new Error("kind")
    expect(result.chain.smile.map((curve) => curve.expiration)).toEqual(["2026-12-18", "2027-01-15", "2027-02-19"])
    expect(result.chain.chainExpiration).toBe("2026-12-18")
    expect(result.chain).toMatchObject({ asOf: "2026-10-28", spot: 100, rate: 0.05, dividendYield: 0.01, contractsTotal: 9, discarded: { noBidAsk: 3 } })
    expect(result.chain.historicalVolatility).toBeGreaterThan(0)
    // La chaîne la plus proche (2026-11-02, écartée) n'est relue que pour les échéances retenues
    expect(expirationsRead).toEqual([undefined, "2026-12-18", "2027-01-15", "2027-02-19"])
})

test("chaîne : aucune échéance assez lointaine → pricing.failed avec la cause", async () => {
    const { service, completed, failed } = setupChain({
        getOptionChain: async () => ({ ...chainOf("2026-11-02"), expirations: ["2026-11-02"] }),
    })

    await service.run(chainRequest)

    expect(completed).toEqual([])
    expect(failed[0]!.reason).toContain("No option expiration")
})

test("chaîne : symbole inconnu de market-service → pricing.failed", async () => {
    const { service, failed } = setupChain({
        getOptionInputs: async () => {
            throw new Error("Market data unavailable (market-service responded 404 SYMBOL_NOT_FOUND)")
        },
    })

    await service.run(chainRequest)

    expect(failed[0]!.reason).toContain("SYMBOL_NOT_FOUND")
})

test("option Monte Carlo : prix sur les seuls paramètres avec la graine fixe, courbe jamais lue", async () => {
    const { service, completed, failed, curveReads } = setup()
    const monteCarlo = { spot: 100, strike: 100, maturityYears: 0.25, rate: 0.05, dividendYield: 0, volatility: 0.2, barrier: 90, paths: 10_000 }

    await service.run({ requestId: "p5", kind: "OPTION_MC", monteCarlo })

    expect(failed).toEqual([])
    const result = completed[0]!.result
    expect(result.kind === "OPTION_MC" && result.monteCarlo).toMatchObject({ seed: 42, paths: 10_000, barrierDirection: "DOWN", validated: true })
    expect(curveReads()).toBe(0)
})

test("option Monte Carlo avec barrière au spot : pricing.failed avec la cause", async () => {
    const { service, completed, failed } = setup()

    await service.run({ requestId: "p6", kind: "OPTION_MC", monteCarlo: { spot: 100, strike: 100, maturityYears: 0.25, rate: 0.05, dividendYield: 0, volatility: 0.2, barrier: 100, paths: 10_000 } })

    expect(completed).toEqual([])
    expect(failed[0]!.reason).toContain("Barrier must differ")
})

test("produit structuré : prix sur les seuls paramètres, courbe jamais lue ; capital garanti sans budget d'option : pricing.failed", async () => {
    const { service, completed, failed, curveReads } = setup()
    const common = { underlying: "^STOXX50E", nominal: 1000, maturityYears: 5, rate: 0.03, volatility: 0.18, dividendYield: 0.02, valueDate: "2026-10-28" }

    await service.run({ requestId: "p7", kind: "STRUCTURED", structured: { product: "REVERSE_CONVERTIBLE", ...common, couponRate: 0.04, putStrike: 1 } })
    await service.run({ requestId: "p8", kind: "STRUCTURED", structured: { product: "CAPITAL_GUARANTEED", ...common, rate: 0, maturityYears: 1, guarantee: 1, callStrike: 1 } })

    const result = completed[0]!.result
    expect(result.kind === "STRUCTURED" && result.structured).toMatchObject({ product: "REVERSE_CONVERTIBLE", clientPrice: 1000 })
    expect(result.kind === "STRUCTURED" && result.structured.risk).toMatchObject({ hedgingCost: 0, netMargin: result.kind === "STRUCTURED" && result.structured.margin })
    expect(failed[0]!.reason).toContain("Option budget")
    expect(curveReads()).toBe(0)
})

test("produit structuré : le résultat porte le stress et les scénarios de performance (22), un an écoulé indisponible à une échéance d'un an", async () => {
    const { service, completed } = setup()
    const common = { underlying: "^STOXX50E", nominal: 1000, rate: 0.03, volatility: 0.18, dividendYield: 0.02, valueDate: "2026-10-28" }

    await service.run({ requestId: "p9", kind: "STRUCTURED", structured: { product: "REVERSE_CONVERTIBLE", ...common, maturityYears: 3, couponRate: 0.04, putStrike: 1 } })
    await service.run({ requestId: "p10", kind: "STRUCTURED", structured: { product: "REVERSE_CONVERTIBLE", ...common, maturityYears: 1, couponRate: 0.04, putStrike: 1 } })

    const [longer, short] = completed.map(({ result }) => (result.kind === "STRUCTURED" ? result.structured : null))
    expect(longer!.stress!.scenarios.map(({ id, status }) => [id, status])).toEqual([["MARKET", "OK"], ["VOLATILITY", "OK"], ["RATE", "OK"], ["TIME", "OK"]])
    expect(longer!.stress!.reference).toBe(longer!.fairValue)
    expect(longer!.performance!.map(({ id }) => id)).toEqual(["UNFAVORABLE", "NEUTRAL", "FAVORABLE"])
    expect(short!.stress!.scenarios.find(({ id }) => id === "TIME")).toMatchObject({ status: "UNAVAILABLE", price: null })
})

test("revalorisation : l'instantané porte la valeur à date aux cours lus, le rappel et la barrière ; un autre produit : pricing.failed", async () => {
    const { service, completed, failed } = setup()
    const input = { product: "AUTOCALLABLE", underlying: "AIR.PA", nominal: 1000, maturityYears: 3, rate: 0.03, volatility: 0.2, dividendYield: 0.02, valueDate: "2026-01-15", couponRate: 0.06, recallLevel: 1, protectionBarrier: 0.6, spot: 100 } as const
    const result = priceAutocallable(input, MONTE_CARLO_SEED, 2000)
    service.now = () => new Date("2027-06-01T10:00:00Z")
    service.repo = { getDailyCloses: async () => ({ "AIR.PA": [{ date: "2026-01-15", close: 100 }, { date: "2026-06-10", close: 55 }, { date: "2027-01-15", close: 104 }] }) } as unknown as PricingService["repo"]

    await service.run({ requestId: "r1", kind: "STRUCTURED", structured: input, revaluation: { productId: "s1", result } })
    await service.run({ requestId: "r2", kind: "STRUCTURED", structured: { ...input, product: "REVERSE_CONVERTIBLE", putStrike: 1 } as never, revaluation: { productId: "s1", result } })

    const done = completed[0]!.result
    expect(done.kind === "STRUCTURED" && done.revaluation).toEqual({
        productId: "s1",
        snapshot: { date: "2027-06-01", fairValue: 1060, fairValueRatio: 1.06, margin: -60, barrierTouched: true },
        redeemedOn: "2027-01-15",
        barrierTouchedOn: "2026-06-10",
    })
    expect(failed[0]!.reason).toContain("Only an autocallable")
})

test("revalorisation : les cours sont lus avant la date de valeur, un dimanche part de la clôture du vendredi", async () => {
    const { service, completed, failed } = setup()
    const input = { product: "AUTOCALLABLE", underlying: "AIR.PA", nominal: 1000, maturityYears: 3, rate: 0.03, volatility: 0.2, dividendYield: 0.02, valueDate: "2026-01-18", couponRate: 0.06, recallLevel: 1, protectionBarrier: 0.6, spot: 100 } as const
    const result = priceAutocallable(input, MONTE_CARLO_SEED, 2000)
    // Split 10:1 depuis l'émission : tout l'historique est réajusté, le cours saisi ne l'est pas
    const history = [{ date: "2026-01-16", close: 10 }, { date: "2026-01-19", close: 10 }, { date: "2026-02-02", close: 5.5 }]
    service.now = () => new Date("2026-02-02T18:00:00Z")
    service.repo = {
        getDailyCloses: async (_symbols: string[], start: Date) => ({ "AIR.PA": history.filter(({ date }) => new Date(date) >= start) }),
    } as unknown as PricingService["repo"]

    await service.run({ requestId: "r3", kind: "STRUCTURED", structured: input, revaluation: { productId: "s1", result } })

    expect(failed).toEqual([])
    const done = completed[0]!.result
    const revaluation = done.kind === "STRUCTURED" ? done.revaluation! : null
    expect(revaluation).toMatchObject({ redeemedOn: null, barrierTouchedOn: "2026-02-02", snapshot: { date: "2026-02-02", barrierTouched: true } })
    // −45 % deux semaines après l'émission : l'instantané suit le cours, il ne reprend pas le prix d'émission
    expect(revaluation!.snapshot.fairValue).toBeLessThan(result.fairValue - 200)
})
