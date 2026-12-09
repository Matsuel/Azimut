import { afterEach, beforeEach, expect, test } from "bun:test"
import { cleanup, fireEvent, render, screen } from "@testing-library/react"
import { NextIntlClientProvider } from "next-intl"
import fr from "../messages/fr.json"
import { SymbolDescription } from "../src/features/market/symbol-description"

// Pas de mise en page dans les tests : la hauteur du contenu et celle de la boîte repliée sont simulées
let contentHeight = 0
const boxHeight = 72
const heights = {
    scrollHeight: Object.getOwnPropertyDescriptor(HTMLElement.prototype, "scrollHeight"),
    clientHeight: Object.getOwnPropertyDescriptor(HTMLElement.prototype, "clientHeight"),
}
beforeEach(() => {
    contentHeight = 0 // état du fichier : un test qui le change ne doit pas fausser les suivants
    Object.defineProperty(HTMLElement.prototype, "scrollHeight", { configurable: true, get: () => contentHeight })
    Object.defineProperty(HTMLElement.prototype, "clientHeight", { configurable: true, get: () => boxHeight })
})
afterEach(() => {
    cleanup()
    for (const [name, descriptor] of Object.entries(heights)) {
        if (descriptor) Object.defineProperty(HTMLElement.prototype, name, descriptor)
        else delete (HTMLElement.prototype as unknown as Record<string, unknown>)[name]
    }
})

const renderDescription = (description?: string | null) =>
    render(
        <NextIntlClientProvider locale="fr" messages={fr}>
            <SymbolDescription description={description} />
        </NextIntlClientProvider>,
    )

test("sans description (null, absente, vide) : rien n'est rendu", () => {
    for (const description of [null, undefined, ""]) {
        const { container } = renderDescription(description)
        expect(container.innerHTML).toBe("")
        cleanup()
    }
})

test("description courte : affichée sans bouton", () => {
    renderDescription("Apple designs smartphones.")

    expect(screen.getByText("Apple designs smartphones.")).toBeTruthy()
    expect(screen.queryByRole("button")).toBeNull()
})

test("description qui tient dans les 3 lignes : affichée sans bouton", () => {
    contentHeight = boxHeight
    renderDescription("Apple designs smartphones.")

    expect(screen.getByText("Apple designs smartphones.").className).toContain("line-clamp-3")
    expect(screen.queryByRole("button")).toBeNull()
})

test("description qui déborde : repliée par défaut, « Voir plus » la déplie et « Voir moins » la replie", () => {
    contentHeight = boxHeight * 3
    const text = "x".repeat(1500)
    renderDescription(text)

    expect(screen.getByText(text).className).toContain("line-clamp-3")
    fireEvent.click(screen.getByRole("button", { name: "Voir plus" }))
    expect(screen.getByText(text).className).not.toContain("line-clamp-3")
    fireEvent.click(screen.getByRole("button", { name: "Voir moins" }))
    expect(screen.getByText(text).className).toContain("line-clamp-3")
})
