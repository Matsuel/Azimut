import { afterEach, expect, mock, test } from "bun:test"
import { cleanup, fireEvent, render, screen } from "@testing-library/react"
import { NextIntlClientProvider } from "next-intl"
import en from "../messages/en.json"
import { DataTable } from "../src/components/data-table/data-table"
import { ErrorState, LoadingState } from "../src/components/query-status"

afterEach(cleanup)

test("ErrorState affiche le message et relance au clic sur Retry", () => {
    const onRetry = mock(() => {})

    render(
        <NextIntlClientProvider locale="en" messages={en}>
            <ErrorState message="Backtest not found." onRetry={onRetry} />
        </NextIntlClientProvider>,
    )
    fireEvent.click(screen.getByRole("button", { name: en.common.retry }))

    expect(screen.getByText("Backtest not found.")).toBeTruthy()
    expect(onRetry).toHaveBeenCalledTimes(1)
})

test("LoadingState est un skeleton annoncé comme chargement, sans spinner", () => {
    const { container } = render(
        <NextIntlClientProvider locale="en" messages={en}>
            <LoadingState className="h-40" />
        </NextIntlClientProvider>,
    )

    const block = screen.getByRole("status", { name: en.common.loading })
    expect(block.getAttribute("data-slot")).toBe("skeleton")
    expect(block.className).toContain("h-40")
    expect(container.querySelector("svg")).toBeNull()
})

test("DataTable en chargement affiche des lignes skeleton, ni spinner ni données", () => {
    const columns = [
        { header: "A", cell: (r: { id: string }) => r.id },
        { header: "B", cell: (r: { id: string }) => r.id },
    ]
    render(
        <NextIntlClientProvider locale="en" messages={en}>
            <DataTable
                query={{ data: undefined, isPending: true, isError: false, error: null, refetch: () => {} }}
                columns={columns}
                rowKey={(r) => r.id}
            />
        </NextIntlClientProvider>,
    )

    expect(document.querySelectorAll("[data-slot=skeleton]").length).toBe(10)
    expect(document.querySelector("svg")).toBeNull()
})
