import { afterEach, expect, spyOn, test } from "bun:test"
import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { cleanup, render, screen, waitFor } from "@testing-library/react"
import { NextIntlClientProvider } from "next-intl"
import fr from "../messages/fr.json"
import { GET } from "../src/app/health/route"
import { resetBackendHealth } from "../src/features/maintenance/backend-health"
import { MaintenanceGuard } from "../src/features/maintenance/maintenance-guard"

let fetchSpy: ReturnType<typeof spyOn> | undefined

afterEach(() => {
    cleanup()
    resetBackendHealth()
    fetchSpy?.mockRestore()
})

/** `fetch` répond `status` pour toute URL, ou échoue (réseau) si `status` est `null`. */
function serverAnswers(status: number | null) {
    fetchSpy = spyOn(globalThis, "fetch").mockImplementation((async () => {
        if (status === null) throw new TypeError("fetch failed")
        return new Response(null, { status })
    }) as never)
}

const renderGuard = () =>
    render(
        <NextIntlClientProvider locale="fr" messages={fr}>
            <QueryClientProvider client={new QueryClient()}>
                <MaintenanceGuard>
                    <p>contenu</p>
                </MaintenanceGuard>
            </QueryClientProvider>
        </NextIntlClientProvider>,
    )

test("serveur up : la page s'affiche, sans écran de maintenance", async () => {
    serverAnswers(200)
    renderGuard()
    await waitFor(() => expect(fetchSpy).toHaveBeenCalled())
    expect(screen.getByText("contenu")).toBeTruthy()
    expect(screen.queryByRole("alert")?.outerHTML).toBeUndefined()
})

test("serveur down : l'écran de maintenance recouvre la page, enfants toujours montés", async () => {
    serverAnswers(503)
    renderGuard()
    // Une relance (3 s) avant de conclure
    expect(await screen.findByRole("alert", {}, { timeout: 6_000 })).toBeTruthy()
    expect(screen.getByText("Maintenance en cours")).toBeTruthy()
    expect(screen.getByText("contenu")).toBeTruthy()
})

test("GET /health : 200 quand /readiness répond, 503 sinon", async () => {
    serverAnswers(200)
    expect((await GET()).status).toBe(200)
    fetchSpy?.mockRestore()
    resetBackendHealth()

    serverAnswers(503)
    expect((await GET()).status).toBe(503)
    fetchSpy?.mockRestore()
    resetBackendHealth()

    serverAnswers(null)
    const down = await GET()
    expect(down.status).toBe(503)
    expect(await down.json()).toEqual({ status: "unavailable" })
})

test("GET /health : un seul appel à core-backend pour des clients simultanés ou rapprochés", async () => {
    serverAnswers(200)
    await Promise.all([GET(), GET(), GET()])
    await GET()
    expect(fetchSpy).toHaveBeenCalledTimes(1)
})

test("GET /health : un verdict indisponible est relu après 2 s, un verdict prêt reste mémorisé 10 s", async () => {
    const now = spyOn(Date, "now").mockReturnValue(1_000_000)
    try {
        serverAnswers(503)
        expect((await GET()).status).toBe(503)
        fetchSpy?.mockRestore()

        // Le backend est revenu : 3 s plus tard le verdict négatif est périmé
        now.mockReturnValue(1_003_000)
        serverAnswers(200)
        expect((await GET()).status).toBe(200)

        // Verdict prêt : toujours mémorisé 9 s plus tard
        now.mockReturnValue(1_012_000)
        await GET()
        expect(fetchSpy).toHaveBeenCalledTimes(1)
    } finally {
        now.mockRestore()
    }
})
