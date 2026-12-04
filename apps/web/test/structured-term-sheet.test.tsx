import { afterEach, beforeEach, expect, mock, test } from "bun:test"
import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { cleanup, render, screen, waitFor, within } from "@testing-library/react"
import { NextIntlClientProvider } from "next-intl"
import en from "../messages/en.json"
import fr from "../messages/fr.json"
import type { StructuredInput, StructuredStress, TermSheet } from "../src/features/structured/types"
import { ApiError } from "../src/lib/api"

const getTermSheet = mock()
const noop = mock()
mock.module("../src/features/structured/api", () => ({
    getTermSheet,
    listProducts: noop,
    getProduct: noop,
    createProduct: noop,
    updateProduct: noop,
    issueProduct: noop,
    renameProduct: noop,
    revalueProduct: noop,
    setTracking: noop,
    deleteProduct: noop,
    getBasketInputs: noop,
    getSuitability: noop,
}))

const { TermSheetPage } = await import("../src/features/structured/term-sheet/term-sheet-page")
const { StressCard } = await import("../src/features/structured/stress-card")

const input: StructuredInput = {
    product: "CAPITAL_GUARANTEED",
    underlying: "^STOXX50E",
    nominal: 1000,
    maturityYears: 5,
    rate: 0.03,
    volatility: 0.18,
    dividendYield: 0.02,
    valueDate: "2026-10-28",
    guarantee: 1,
    callStrike: 1,
}

const row = (
    id: "MARKET" | "VOLATILITY" | "RATE" | "TIME",
    shock: number,
    price: number | null,
    changeRatio: number | null,
    extra = {},
) => ({
    id,
    status: price === null ? ("UNAVAILABLE" as const) : ("OK" as const),
    shock,
    price,
    change: price === null ? null : price - 962.4,
    changeRatio,
    ...extra,
})
const stress: StructuredStress = {
    reference: 962.4,
    scenarios: [
        row("MARKET", -0.3, 870.1, -0.096),
        row("VOLATILITY", 0.1, 985.3, 0.024, { from: 0.18, to: 0.28 }),
        row("RATE", 0.01, 916.2, -0.048, { from: 0.03, to: 0.04 }),
        row("TIME", 1, null, null),
    ],
}

const sheet = (over: Partial<TermSheet["result"]> = {}): TermSheet => ({
    id: "p1",
    name: "Capital garanti Stoxx",
    status: "ISSUED",
    issueDate: "2026-10-28",
    input,
    worstStress: "MARKET",
    result: {
        product: "CAPITAL_GUARANTEED",
        fairValue: 962.4,
        fairValueRatio: 0.9624,
        clientPrice: 1000,
        margin: 37.6,
        marginRatio: 0.0376,
        bricks: [],
        payoff: [],
        optionBudget: 100,
        callPrice: 140,
        participation: 0.72,
        stress,
        performance: [
            { id: "UNFAVORABLE", underlyingChange: -0.2, years: 5, redemption: 1000, annualReturn: 0 },
            { id: "NEUTRAL", underlyingChange: 0.1, years: 5, redemption: 1072, annualReturn: 0.0141 },
            { id: "FAVORABLE", underlyingChange: 0.4, years: 5, redemption: 1288, annualReturn: 0.0517 },
        ],
        ...over,
    } as TermSheet["result"],
    risks: [
        { code: "EARLY_EXIT", params: { change: -0.096 } },
        { code: "ISSUER_CREDIT", params: {} },
        { code: "CAPPED_PARTICIPATION", params: { participation: 0.72 } },
    ],
})

function renderInApp(node: React.ReactNode, locale: "fr" | "en" = "fr") {
    const client = new QueryClient({ defaultOptions: { queries: { retry: false } } })
    render(
        <QueryClientProvider client={client}>
            <NextIntlClientProvider locale={locale} messages={locale === "fr" ? fr : en}>
                {node}
            </NextIntlClientProvider>
        </QueryClientProvider>,
    )
}

// Les formatters français mettent une espace insécable avant « % » et, selon l'ICU, un vrai signe moins : on les ramène à « espace » et « - »
const plain = (content: string) =>
    content
        .replace(/[\u202f\u00a0]/g, " ")
        .replace(/\u2212/g, "-")
        .trim()
const text = (expected: string) => screen.getByText((content) => plain(content) === expected)
const textContaining = (part: string) => screen.getByText((content) => plain(content).includes(part))

afterEach(cleanup)
beforeEach(() => getTermSheet.mockReset())

test("carte Stress : une ligne par scénario avec définition, prix et variation, la référence, « Non disponible » pour un an écoulé", () => {
    renderInApp(<StressCard stress={stress} input={input} />)

    expect(text("Marché -30 %")).toBeTruthy()
    expect(text("Sous-jacent -30 %")).toBeTruthy()
    expect(text("Volatilité +10 pts")).toBeTruthy()
    expect(text("18 % → 28 %")).toBeTruthy()
    expect(text("Taux +1 pt")).toBeTruthy()
    expect(text("3 % → 4 %")).toBeTruthy()
    expect(text("+1 an écoulé")).toBeTruthy()
    expect(text("Non disponible")).toBeTruthy()
    expect(text("Référence")).toBeTruthy()
    expect(text("-9,60 %")).toBeTruthy()
    expect(text("+2,40 %")).toBeTruthy()
})

test("carte Stress : un résultat antérieur sans stress affiche un tiret et un message, rien d'inventé", () => {
    renderInApp(<StressCard stress={undefined} input={input} />)

    expect(screen.getByText(/Stress non calculé pour ce résultat/)).toBeTruthy()
    expect(screen.queryByText("Marché -30 %")).toBeNull()
})

test("page term sheet : cartes de synthèse, caractéristiques, stress, performance et risques écrits depuis les codes", async () => {
    getTermSheet.mockResolvedValue(sheet())
    renderInApp(<TermSheetPage id="p1" />)

    expect(await screen.findByText("Term sheet · Capital garanti Stoxx")).toBeTruthy()
    expect(getTermSheet).toHaveBeenCalledWith("p1")
    expect(screen.getByText("Pire stress")).toBeTruthy()
    expect(screen.getByText("Caractéristiques")).toBeTruthy()
    expect(screen.getByText("Scénarios de performance à l’échéance")).toBeTruthy()
    expect(screen.getByRole("button", { name: "Retour à la fiche produit" }).getAttribute("href")).toBe(
        "/app/structured/p1",
    )
    // Phrases de risque : valeurs de `params` converties en pourcentage, aucun texte venu de l'API
    expect(textContaining("la protection ne joue pas (-9,6 % dans le pire stress)")).toBeTruthy()
    expect(screen.getByText("Gain limité à 72 % de la hausse du sous-jacent.")).toBeTruthy()
})

test("page term sheet : un résultat antérieur affiche des tirets dans les cartes sans stress ni performance", async () => {
    getTermSheet.mockResolvedValue({
        ...sheet({ stress: undefined, performance: undefined }),
        worstStress: null,
        risks: [],
    })
    renderInApp(<TermSheetPage id="p1" />)

    expect(await screen.findByText(/Stress non calculé/)).toBeTruthy()
    expect(screen.getByText(/Scénarios non calculés/)).toBeTruthy()
    expect(screen.getByText("Aucun choc ne baisse la valeur")).toBeTruthy()
})

test("page term sheet : un produit sans résultat affiche l'erreur traduite", async () => {
    getTermSheet.mockRejectedValue(new ApiError(409, "Conflict", { error: "x", code: "STRUCTURED_PRODUCT_NOT_PRICED" }))
    renderInApp(<TermSheetPage id="p1" />)

    await waitFor(() => expect(screen.getByText(/n’a pas de term sheet/)).toBeTruthy())
})

test("anglais : mêmes cartes, textes du dictionnaire anglais", async () => {
    getTermSheet.mockResolvedValue(sheet())
    renderInApp(<TermSheetPage id="p1" />, "en")

    expect(await screen.findByText("Term sheet · Capital garanti Stoxx")).toBeTruthy()
    const risks = screen.getByText("Risks").closest("div[data-slot='card']") as HTMLElement
    expect(within(risks).getByText("Issuer credit risk: not modelled in this sheet.")).toBeTruthy()
})
