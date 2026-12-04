import { afterEach, expect, test } from "bun:test"
import { cleanup, render, screen } from "@testing-library/react"
import { NextIntlClientProvider } from "next-intl"
import fr from "../messages/fr.json"
import { SymbolDescription } from "../src/features/market/symbol-description"

afterEach(cleanup)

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

test("description longue : affichée en entier, sans bouton", () => {
    const text = "x".repeat(1500)
    renderDescription(text)

    expect(screen.getByText(text)).toBeTruthy()
    expect(screen.queryByRole("button")).toBeNull()
})
