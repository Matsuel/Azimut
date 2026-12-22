import { afterEach, expect, mock, test } from "bun:test"
import { cleanup, fireEvent, render, screen } from "@testing-library/react"
import { NextIntlClientProvider } from "next-intl"
import en from "../messages/en.json"
import { type Column, DataTable } from "../src/components/data-table/data-table"

const push = mock<(href: string) => void>()
mock.module("next/navigation", () => ({ useRouter: () => ({ push }) }))

afterEach(() => {
    cleanup()
    push.mockClear()
})

type Row = { id: string; name: string }
const onAction = mock(() => {})
const columns: Column<Row>[] = [
    { header: "Name", cell: (r) => r.name },
    { header: "Size", cell: (r) => `${r.name.length} letters` },
    {
        header: "Action",
        cell: (r) => (
            <button type="button" onClick={onAction}>
                Delete {r.name}
            </button>
        ),
    },
]

function renderTable(rowHref?: (row: Row) => string) {
    render(
        <NextIntlClientProvider locale="en" messages={en}>
            <DataTable rows={[{ id: "1", name: "Alpha" }]} columns={columns} rowKey={(r) => r.id} rowHref={rowHref} />
        </NextIntlClientProvider>,
    )
}

const href = (row: Row) => `/app/backtest/${row.id}`

test("une ligne navigable porte un lien nommé, atteint au clavier", () => {
    renderTable(href)

    // Entrée sur un lien = clic natif : un vrai `<a href>` sans `tabIndex` retiré suffit au clavier
    const link = screen.getByRole("link", { name: "Alpha" })
    expect(link.getAttribute("href")).toBe("/app/backtest/1")
    expect(link.tabIndex).toBe(0)
    expect(link.className).toContain("focus-visible:ring")
})

test("le clic sur la ligne navigue une seule fois", () => {
    renderTable(href)

    fireEvent.click(screen.getByText("5 letters"))

    expect(push.mock.calls).toEqual([["/app/backtest/1"]])
})

test("le clic sur le lien ou sur un bouton de cellule ne déclenche pas la navigation de la ligne", () => {
    renderTable(href)

    fireEvent.click(screen.getByRole("link", { name: "Alpha" }))
    fireEvent.click(screen.getByRole("button", { name: "Delete Alpha" }))

    expect(push).not.toHaveBeenCalled()
    expect(onAction).toHaveBeenCalledTimes(1)
})

test("sans rowHref, aucun lien", () => {
    renderTable()

    expect(screen.queryByRole("link")).toBeNull()
})
