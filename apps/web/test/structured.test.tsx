import { afterEach, beforeEach, expect, mock, test } from "bun:test"
import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react"
import { NextIntlClientProvider } from "next-intl"
import type { ReactNode } from "react"
import fr from "../messages/fr.json"
import type { PricingInput, PricingView } from "../src/features/pricing/types"
import { toStructuredPricingInput } from "../src/features/structured/pricing-input"
import type { StructuredResult } from "../src/features/structured/types"
import { equalWeights, structuredDefaults, underlyingDefaults } from "../src/features/structured/utils"

const createPricing = mock<(input: PricingInput) => Promise<PricingView>>()
const getPricing = mock<(id: string) => Promise<PricingView>>()
const getRateCurve = mock()
const getOptionInputs = mock()
mock.module("../src/features/pricing/api", () => ({ createPricing, getPricing, getRateCurve, getOptionInputs }))
const getBasketInputs = mock()
const getSuitability = mock()
mock.module("../src/features/structured/api", () => ({ getBasketInputs, getSuitability }))

const { StructuredPage } = await import("../src/features/structured/structured-page")

afterEach(cleanup)
beforeEach(() => {
    for (const fake of [createPricing, getPricing, getRateCurve, getOptionInputs, getBasketInputs, getSuitability])
        fake.mockReset()
    getRateCurve.mockRejectedValue(new Error("no curve"))
    getOptionInputs.mockResolvedValue({
        symbol: "^STOXX50E",
        currency: "EUR",
        spot: 5000,
        dividendYield: 0.031,
        volatility: 0.152,
        impliedVolatility: 0.2,
    })
    getSuitability.mockResolvedValue({
        products: [
            { product: "AUTOCALLABLE", fit: "RECOMMENDED", reasons: ["REGULAR_COUPON", "EARLY_RECALL"] },
            { product: "CAPITAL_GUARANTEED", fit: "POOR", reasons: ["NO_COUPON"] },
        ],
    })
    // Le calcul rend l'entrée reçue : le résultat affiché est celui de la saisie
    createPricing.mockImplementation(async (input) => ({
        id: "s1",
        kind: "STRUCTURED",
        status: "PENDING",
        input,
        result: null,
        error: null,
        createdAt: "2026-11-27T10:00:00.000Z",
    }))
})

const autocallable: StructuredResult = {
    product: "AUTOCALLABLE",
    fairValue: 98000,
    fairValueRatio: 0.98,
    clientPrice: 100000,
    margin: 2000,
    marginRatio: 0.02,
    bricks: [{ type: "ZERO_COUPON", value: 98000, ratio: 0.98 }],
    payoff: [
        { underlyingChange: -0.5, payoff: 50000 },
        { underlyingChange: 0.6, payoff: 100000 },
    ],
    couponRate: 0.084,
    periodCoupon: 0.084,
    standardError: 10,
    paths: 100_000,
    seed: 42,
    observations: [],
    maturityProbability: 0.3,
    recallProbability: 0.7,
    maturityDate: "2031-11-27",
    maturityCumulativeCoupon: 0.42,
}

function renderPage() {
    const client = new QueryClient({ defaultOptions: { queries: { retry: false } } })
    const wrapper = ({ children }: { children: ReactNode }) => (
        <NextIntlClientProvider locale="fr" messages={fr}>
            <QueryClientProvider client={client}>{children}</QueryClientProvider>
        </NextIntlClientProvider>
    )
    return render(<StructuredPage />, { wrapper })
}

const sentStructured = () => {
    const sent = createPricing.mock.calls.at(-1)![0]
    return sent.kind === "STRUCTURED" ? sent.structured : null
}
const slow = { timeout: 4000 }

test("toStructuredPricingInput : un seul sous-jacent sans panier, pourcentages en ratios, marge cible envoyée, aucun coupon saisi", () => {
    const values = structuredDefaults()
    values.underlyings[0]!.spot = 5000
    const { structured } = toStructuredPricingInput(values, new Date("2026-11-27T12:00:00Z"))

    expect(structured).toMatchObject({
        product: "AUTOCALLABLE",
        nominal: 100000,
        rate: 0.03,
        spot: 5000,
        targetMargin: 0.04,
        fundingSpreadBps: 0,
        hedgingCost: 0,
        recallLevel: 1,
        protectionBarrier: 0.6,
        observationFrequency: "ANNUAL",
        memoryCoupon: true,
        valueDate: "2026-11-27",
    })
    expect("basket" in structured).toBe(false)
    expect("couponRate" in structured).toBe(false)
})

test("toStructuredPricingInput : un panier envoie corrélations et devise, les poids seulement pour la moyenne", () => {
    const values = structuredDefaults()
    values.underlyings = [
        {
            symbol: "AIR.PA",
            currency: "EUR",
            spot: 154.8,
            weight: 60,
            volatility: 27,
            dividendYield: 1.8,
            volatilitySource: "IMPLIED",
        },
        {
            symbol: "MC.PA",
            currency: "EUR",
            spot: 612.4,
            weight: 40,
            volatility: 30,
            dividendYield: 2,
            volatilitySource: "HISTORICAL",
        },
    ]
    values.correlations = [
        [1, 0.5],
        [0.5, 1],
    ]
    values.product = "CAPITAL_GUARANTEED"

    const worst = toStructuredPricingInput(values).structured
    expect(worst.basket?.mode).toBe("WORST_OF")
    expect(worst.basket?.correlations).toEqual([
        [1, 0.5],
        [0.5, 1],
    ])
    expect(worst.basket?.underlyings[0]).toMatchObject({ symbol: "AIR.PA", volatility: 0.27, currency: "EUR" })
    expect(worst.basket?.underlyings[0] && "weight" in worst.basket.underlyings[0]).toBe(false)
    expect(worst).toMatchObject({ guarantee: 1, callStrike: 1, underlying: "AIR.PA · MC.PA" })

    const average = toStructuredPricingInput({ ...values, basketMode: "AVERAGE" }).structured
    expect(average.basket?.underlyings.map(({ weight }) => weight)).toEqual([0.6, 0.4])
})

test("poids égaux : la somme fait toujours 100, le dernier absorbe l'arrondi", () => {
    expect(equalWeights(1)).toEqual([100])
    expect(equalWeights(3)).toEqual([33.33, 33.33, 33.34])
    for (const count of [2, 3, 4, 5])
        expect(equalWeights(count).reduce((sum, weight) => sum + weight, 0)).toBeCloseTo(100, 10)
})

test("underlyingDefaults : l'implicite prime sur l'historique, qui sert de repli", () => {
    const inputs = { symbol: "A", currency: "USD", spot: 10, dividendYield: 0.012, volatility: 0.162495 }
    expect(underlyingDefaults({ ...inputs, impliedVolatility: 0.274 })).toEqual({
        spot: 10,
        currency: "USD",
        dividendYield: 1.2,
        volatility: 27.4,
        volatilitySource: "IMPLIED",
    })
    expect(underlyingDefaults(inputs)).toMatchObject({ volatility: 16.25, volatilitySource: "HISTORICAL" })
    expect(underlyingDefaults({ ...inputs, volatility: null })).not.toHaveProperty("volatility")
})

test("étape 1 : nom préremplie, adéquation rendue depuis les codes du backend, étapes navigables", async () => {
    renderPage()

    await waitFor(() =>
        expect((screen.getByLabelText("Nom du produit") as HTMLInputElement).value).toBe("Autocallable · ^STOXX50E"),
    )
    expect(await screen.findByText("Recommandé")).toBeTruthy()
    expect(screen.getByText(/coupon régulier · rappel anticipé possible/)).toBeTruthy()
    expect(screen.getByText("Étape 1 sur 6")).toBeTruthy()
    expect(getSuitability).toHaveBeenCalledWith({
        view: "NEUTRAL",
        riskProfile: "BALANCED",
        need: "INCOME",
        horizonYears: 5,
        maxLoss: 0.4,
    })

    fireEvent.click(screen.getByRole("button", { name: "Suivant · Sous-jacents" }))
    expect(await screen.findByText("Panier et nominal")).toBeTruthy()
    expect(screen.getByText("Étape 2 sur 6")).toBeTruthy()
})

test("marché lu : le produit se recalcule avec les valeurs préremplies, une seule demande, et les cartes affichent le résultat reçu", async () => {
    getPricing.mockImplementation(async () => ({
        id: "s1",
        kind: "STRUCTURED",
        status: "COMPLETED",
        input: createPricing.mock.calls.at(-1)![0],
        result: { kind: "STRUCTURED", structured: autocallable },
        error: null,
        createdAt: "2026-11-27T10:00:00.000Z",
    }))
    renderPage()

    await waitFor(() => expect(createPricing).toHaveBeenCalled(), slow)
    expect(sentStructured()).toMatchObject({ spot: 5000, volatility: 0.2, dividendYield: 0.031 })
    expect((await screen.findAllByText(/98\D000/, {}, slow)).length).toBeGreaterThan(0)
    expect(screen.getByText(/8,40\D%\D\/\Dan/)).toBeTruthy()
    expect(createPricing).toHaveBeenCalledTimes(1)
})

test("calcul en échec : la cause est affichée", async () => {
    getPricing.mockImplementation(async () => ({
        id: "s1",
        kind: "STRUCTURED",
        status: "FAILED",
        input: createPricing.mock.calls.at(-1)![0],
        result: null,
        error: "Correlation matrix is not positive semi-definite",
        createdAt: "2026-11-27T10:00:00.000Z",
    }))
    renderPage()

    expect(await screen.findByText(/not positive semi-definite/, {}, slow)).toBeTruthy()
})

test("Réinitialiser : le parcours repart de la première étape", async () => {
    renderPage()
    fireEvent.click(screen.getByRole("button", { name: "Suivant · Sous-jacents" }))
    fireEvent.click(screen.getByRole("button", { name: "Réinitialiser" }))

    expect(await screen.findByText("Étape 1 sur 6")).toBeTruthy()
})
