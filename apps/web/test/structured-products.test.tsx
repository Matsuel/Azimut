import { afterEach, beforeEach, expect, mock, test } from "bun:test"
import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react"
import { NextIntlClientProvider } from "next-intl"
import fr from "../messages/fr.json"
import { toStructuredPricingInput } from "../src/features/structured/pricing-input"
import { valuesOfProduct } from "../src/features/structured/product-values"
import type { StructuredProductDto } from "../src/features/structured/types"
import { copyName, equalWeights, structuredDefaults } from "../src/features/structured/utils"

const listProducts = mock<() => Promise<StructuredProductDto[]>>()
const createProduct = mock()
const deleteProduct = mock()
const noop = mock()
mock.module("../src/features/structured/api", () => ({
    listProducts,
    createProduct,
    deleteProduct,
    getProduct: noop,
    updateProduct: noop,
    issueProduct: noop,
    renameProduct: noop,
    revalueProduct: noop,
    setTracking: noop,
    getBasketInputs: noop,
    getSuitability: noop,
    getTermSheet: noop,
}))
mock.module("next/navigation", () => ({ useRouter: () => ({ push: noop, replace: noop }) }))

const { ProductsPage } = await import("../src/features/structured/products/products-page")
const { ProductActions } = await import("../src/features/structured/product-actions")

// Saisie complète d'un autocallable : le cours est lu (> 0), sinon le produit ne se calcule pas
const withSpot = () => {
    const values = structuredDefaults()
    values.name = "Autocall test"
    values.underlyings[0]!.spot = 5000
    return values
}

function product(id: string, status: StructuredProductDto["status"], name: string, withResult = false) {
    return {
        id,
        name,
        status,
        createdAt: "2026-11-25T10:00:00.000Z",
        issueDate: status === "DRAFT" ? null : "2026-11-26",
        input: toStructuredPricingInput(withSpot()).structured,
        result: withResult ? { fairValue: 98000, margin: 2000 } : null,
        autoTracking: false,
        snapshots: [],
        events: [],
    } as unknown as StructuredProductDto
}

function renderInApp(node: React.ReactNode) {
    const client = new QueryClient({ defaultOptions: { queries: { retry: false } } })
    render(
        <QueryClientProvider client={client}>
            <NextIntlClientProvider locale="fr" messages={fr}>
                {node}
            </NextIntlClientProvider>
        </QueryClientProvider>,
    )
}

afterEach(cleanup)
beforeEach(() => {
    for (const fake of [listProducts, createProduct, deleteProduct, noop]) fake.mockReset()
    listProducts.mockResolvedValue([
        product("p1", "DRAFT", "Brouillon A"),
        product("p2", "ISSUED", "Émis B", true),
        product("p3", "DRAFT", "Brouillon C"),
    ])
    createProduct.mockResolvedValue({})
    deleteProduct.mockResolvedValue(undefined)
})

test("valuesOfProduct est l'inverse de toStructuredPricingInput : points ↔ ratios, panier compris", () => {
    const single = withSpot()
    expect(valuesOfProduct(single.name, toStructuredPricingInput(single).structured)).toEqual({
        ...single,
        horizonYears: single.maturityYears,
    })

    const basket = withSpot()
    basket.basketMode = "AVERAGE"
    basket.underlyings = ["AIR.PA", "MC.PA", "TTE.PA"].map((symbol, index) => ({
        ...basket.underlyings[0]!,
        symbol,
        weight: equalWeights(3)[index]!,
    }))
    basket.correlations = [
        [1, 0.65, 0.4],
        [0.65, 1, 0.3],
        [0.4, 0.3, 1],
    ]
    const back = valuesOfProduct(basket.name, toStructuredPricingInput(basket).structured)
    expect(back.underlyings.map(({ symbol, weight }) => [symbol, weight])).toEqual([
        ["AIR.PA", 33.33],
        ["MC.PA", 33.33],
        ["TTE.PA", 33.34],
    ])
    expect(back.correlations).toEqual(basket.correlations)
    expect(back.basketMode).toBe("AVERAGE")
})

test("copyName garde le suffixe et raccourcit le nom pour tenir dans 80 caractères", () => {
    expect(copyName("Panier", " (copie)")).toBe("Panier (copie)")
    expect(copyName("x".repeat(80), " (copie)")).toHaveLength(80)
    expect(copyName("x".repeat(80), " (copie)").endsWith(" (copie)")).toBe(true)
})

test("la liste Mes produits compte brouillons et émis, filtre par statut et tire un tiret sans résultat", async () => {
    renderInApp(<ProductsPage />)

    expect(await screen.findByText("Brouillon A")).toBeTruthy()
    expect(screen.getByText("1 sur 3")).toBeTruthy()
    expect(screen.getByText("Émis B")).toBeTruthy()
    // Juste valeur du seul produit qui porte un résultat
    expect(screen.getAllByText(/98\s?000,00/)).toHaveLength(1)

    fireEvent.click(screen.getByRole("tab", { name: "Brouillons" }))
    expect(screen.queryByText("Émis B")).toBeNull()
    expect(screen.getByText("Brouillon C")).toBeTruthy()
})

test("Dupliquer crée un brouillon du même produit, au nom suffixé", async () => {
    renderInApp(<ProductsPage />)
    await screen.findByText("Émis B")

    const row = screen.getByText("Émis B").closest("tr")!
    fireEvent.click(within(row).getByRole("button", { name: "Dupliquer" }))

    await waitFor(() => expect(createProduct).toHaveBeenCalledTimes(1))
    const [body] = createProduct.mock.calls[0]!
    expect(body.name).toBe("Émis B (copie)")
    expect(body.input.product).toBe("AUTOCALLABLE")
})

test("Supprimer demande confirmation avant d'appeler l'API", async () => {
    renderInApp(<ProductsPage />)
    await screen.findByText("Brouillon A")

    const row = screen.getByText("Brouillon A").closest("tr")!
    fireEvent.click(within(row).getByRole("button", { name: "Supprimer" }))
    expect(await screen.findByText("Supprimer ce brouillon ?")).toBeTruthy()
    expect(deleteProduct).not.toHaveBeenCalled()

    const dialog = screen.getByRole("alertdialog")
    fireEvent.click(within(dialog).getByRole("button", { name: "Supprimer" }))
    await waitFor(() => expect(deleteProduct).toHaveBeenCalledTimes(1))
    expect(deleteProduct.mock.calls[0]![0]).toBe("p1")
})

test("Émettre le produit passe par une confirmation ; Enregistrer en brouillon part directement", async () => {
    const onSave = mock()
    const onIssue = mock()
    renderInApp(<ProductActions onSave={onSave} onIssue={onIssue} pending={false} saved termSheetHref={null} />)

    expect(screen.getByRole("status").textContent).toBe("Brouillon enregistré")
    // Produit pas encore enregistré : pas de fiche à ouvrir
    expect((screen.getByRole("button", { name: "Term sheet" }) as HTMLButtonElement).disabled).toBe(true)
    fireEvent.click(screen.getByRole("button", { name: "Enregistrer en brouillon" }))
    expect(onSave).toHaveBeenCalledTimes(1)

    fireEvent.click(screen.getByRole("button", { name: "Émettre le produit" }))
    expect(onIssue).not.toHaveBeenCalled()
    const dialog = await screen.findByRole("alertdialog")
    fireEvent.click(within(dialog).getByRole("button", { name: "Émettre" }))
    expect(onIssue).toHaveBeenCalledTimes(1)
})

test("Term sheet : lien vers la fiche du produit enregistré", () => {
    renderInApp(
        <ProductActions
            onSave={mock()}
            onIssue={mock()}
            pending={false}
            saved={false}
            termSheetHref="/app/structured/p1/term-sheet"
        />,
    )

    expect(screen.getByRole("button", { name: "Term sheet" }).getAttribute("href")).toBe(
        "/app/structured/p1/term-sheet",
    )
})
