import { afterEach, beforeEach, expect, mock, test } from "bun:test"
import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react"
import { NextIntlClientProvider } from "next-intl"
import fr from "../messages/fr.json"
import type { StructuredProductDto } from "../src/features/structured/types"
import { ApiError } from "../src/lib/api"

const renameProduct = mock()
const revalueProduct = mock()
const getPricing = mock()
const setTracking = mock()
const noop = mock()
mock.module("../src/features/structured/api", () => ({
    renameProduct,
    revalueProduct,
    setTracking,
    createProduct: noop,
    deleteProduct: noop,
    getProduct: noop,
    updateProduct: noop,
    issueProduct: noop,
    listProducts: noop,
    getBasketInputs: noop,
    getSuitability: noop,
    getTermSheet: noop,
}))
mock.module("../src/features/pricing/api", () => ({
    getPricing,
    createPricing: noop,
    getRateCurve: noop,
    getOptionInputs: noop,
}))
mock.module("next/navigation", () => ({ useRouter: () => ({ push: noop, replace: noop }) }))

const { ProductSheet } = await import("../src/features/structured/products/product-sheet")
const { snapshotPoints, timelineRows } = await import("../src/features/structured/products/sheet-utils")

const result = {
    product: "AUTOCALLABLE",
    fairValue: 98_000,
    fairValueRatio: 0.98,
    margin: 2000,
    marginRatio: 0.02,
    clientPrice: 100_000,
    couponRate: 0.084,
    observations: [
        { year: 1, date: "2027-07-28", recallLevel: 1, cumulativeCoupon: 0.084, recallProbability: 0.3 },
        { year: 2, date: "2028-07-28", recallLevel: 1, cumulativeCoupon: 0.168, recallProbability: 0.2 },
    ],
    maturityDate: "2029-07-28",
    maturityCumulativeCoupon: 0.252,
    risk: { underlyings: [], correlationSensitivity: null, hedgingCost: 600, netMargin: 1400, netMarginRatio: 0.014 },
}

function product(overrides: Partial<StructuredProductDto> = {}): StructuredProductDto {
    return {
        id: "p1",
        name: "Panier test",
        status: "ISSUED",
        createdAt: "2026-07-27T09:00:00.000Z",
        issueDate: "2026-07-28",
        input: {
            product: "AUTOCALLABLE",
            underlying: "AIR.PA",
            nominal: 100_000,
            maturityYears: 3,
            observationFrequency: "ANNUAL",
            recallLevel: 1,
            protectionBarrier: 0.6,
        },
        result,
        autoTracking: false,
        snapshots: [
            { date: "2026-10-28", fairValue: 98_400, fairValueRatio: 0.984, margin: 1600, barrierTouched: false },
        ],
        events: [],
        ...overrides,
    } as never
}

function renderSheet(value: StructuredProductDto) {
    render(
        <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>
            <NextIntlClientProvider locale="fr" messages={fr}>
                <ProductSheet product={value} />
            </NextIntlClientProvider>
        </QueryClientProvider>,
    )
}

afterEach(cleanup)
beforeEach(() => {
    for (const fake of [renameProduct, revalueProduct, getPricing, setTracking]) fake.mockReset()
})

test("chronologie : les observations passent de « à venir » à « rappel non déclenché » à la date du dernier instantané", () => {
    const rows = timelineRows(product())
    expect(rows.map(({ kind, status }) => `${kind}:${status}`)).toEqual([
        "issue:past",
        "observation:upcoming",
        "observation:upcoming",
        "maturity:upcoming",
    ])
    const later = timelineRows(
        product({
            snapshots: [{ date: "2027-08-01", fairValue: 1, fairValueRatio: 1, margin: 0, barrierTouched: false }],
        }),
    )
    expect(later[1]!.status).toBe("notRecalled")
    expect(later[2]!.status).toBe("upcoming")
})

test("chronologie : un rappel arrête la liste, la barrière touchée et le remboursement y figurent", () => {
    const rows = timelineRows(
        product({
            status: "REDEEMED",
            events: [
                { type: "BARRIER_TOUCHED", date: "2026-12-01" },
                { type: "RECALLED", date: "2027-07-28" },
            ],
        }),
    )
    expect(rows.map(({ kind, status }) => `${kind}:${status}`)).toEqual([
        "issue:past",
        "barrier:barrierTouched",
        "observation:recalled",
        "redemption:redeemed",
    ])
})

test("courbe : base 100, l'émission puis un point par instantané", () => {
    expect(snapshotPoints(product()).map(({ date, value }) => [date, Math.round(value * 10) / 10])).toEqual([
        ["2026-07-28", 98],
        ["2026-10-28", 98.4],
    ])
})

test("fiche d'un produit émis : valeur du dernier instantané, delta en tiret, bouton Revaloriser", () => {
    renderSheet(product())
    expect(screen.getByText("Panier test")).toBeTruthy()
    expect(screen.getByText(/Valorisé le 28\/10\/2026/)).toBeTruthy()
    expect(screen.getByRole("button", { name: "Revaloriser" })).toBeTruthy()
    expect(screen.queryByRole("button", { name: "Supprimer" })).toBeNull()
})

test("fiche d'un produit remboursé : pas de Revaloriser, Supprimer présent", () => {
    renderSheet(product({ status: "REDEEMED", events: [{ type: "RECALLED", date: "2027-07-28" }] }))
    expect(screen.queryByRole("button", { name: "Revaloriser" })).toBeNull()
    expect(screen.getByRole("button", { name: "Supprimer" })).toBeTruthy()
    expect(screen.getAllByText("Remboursé").length).toBeGreaterThan(0)
})

test("fiche sans instantané ni résultat : tirets et invitation à revaloriser, sans valeur inventée", () => {
    renderSheet(product({ snapshots: [], result: null }))
    expect(screen.getByText(/Aucun instantané/)).toBeTruthy()
    expect(screen.queryByRole("button", { name: "Revaloriser" })).toBeNull()
})

test("renommer : le champ envoie le nom nettoyé à l'API", async () => {
    renameProduct.mockResolvedValue(product({ name: "Nouveau nom" }))
    renderSheet(product())
    fireEvent.click(screen.getByRole("button", { name: "Renommer" }))
    fireEvent.change(screen.getByLabelText("Nom du produit"), { target: { value: "  Nouveau nom " } })
    fireEvent.click(screen.getByRole("button", { name: "Enregistrer" }))
    await waitFor(() => expect(renameProduct).toHaveBeenCalledWith("p1", "Nouveau nom"))
})

test("revaloriser : la demande est suivie jusqu'à sa fin, un échec affiche son message", async () => {
    revalueProduct.mockResolvedValue({ id: "r1", status: "PENDING" })
    getPricing.mockResolvedValue({ id: "r1", status: "FAILED" })
    renderSheet(product())
    fireEvent.click(screen.getByRole("button", { name: "Revaloriser" }))
    await waitFor(() => expect(revalueProduct).toHaveBeenCalledWith("p1"))
    await waitFor(() => expect(screen.getByText(/La revalorisation a échoué/)).toBeTruthy())
})

test("suivi automatique : l'interrupteur envoie la valeur choisie, le plafond atteint affiche le message de l'API", async () => {
    setTracking.mockResolvedValueOnce(product({ autoTracking: true }))
    renderSheet(product())
    fireEvent.click(screen.getByRole("switch", { name: /Suivi automatique/ }))
    await waitFor(() => expect(setTracking).toHaveBeenCalledWith("p1", true))
    cleanup()

    renderSheet(product({ autoTracking: true }))
    expect(screen.getByText(/Prochain instantané/)).toBeTruthy()
    cleanup()

    setTracking.mockRejectedValueOnce(new ApiError(409, "Conflict", { code: "STRUCTURED_TRACKING_LIMIT_REACHED" }))
    renderSheet(product())
    fireEvent.click(screen.getByRole("switch", { name: /Suivi automatique/ }))
    await waitFor(() => expect(screen.getByText(/Trop de produits suivis automatiquement/)).toBeTruthy())
})

test("suivi automatique : pas de carte pour un produit remboursé", () => {
    renderSheet(product({ status: "REDEEMED" }))
    expect(screen.queryByRole("switch")).toBeNull()
})
