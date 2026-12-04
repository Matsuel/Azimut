import { afterEach, expect, test } from "bun:test"
import { cleanup, fireEvent, render, screen } from "@testing-library/react"
import { NextIntlClientProvider } from "next-intl"
import fr from "../messages/fr.json"
import { DESCRIPTION_COLLAPSE_LENGTH } from "../src/features/market/constants"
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

test("description longue : repliée, « Voir plus » la déplie et « Voir moins » la replie", () => {
    const text = "x".repeat(DESCRIPTION_COLLAPSE_LENGTH + 1)
    renderDescription(text)

    expect(screen.getByText(text).className).toContain("line-clamp-3")
    fireEvent.click(screen.getByRole("button", { name: "Voir plus" }))
    expect(screen.getByText(text).className).not.toContain("line-clamp-3")
    fireEvent.click(screen.getByRole("button", { name: "Voir moins" }))
    expect(screen.getByText(text).className).toContain("line-clamp-3")
})
