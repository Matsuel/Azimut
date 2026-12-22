import { afterEach, expect, mock, test } from "bun:test"
import { QueryClient, QueryClientProvider, useQuery } from "@tanstack/react-query"
import { cleanup, render, screen } from "@testing-library/react"
import type { ReactNode } from "react"
import { toast } from "sonner"
import { ClearUserData } from "../src/features/auth/clear-user-data"

afterEach(cleanup)

// Écran connecté minimal : lit les backtests de l'utilisateur courant
function Backtests({ load }: { load: () => Promise<string> }) {
    const { data } = useQuery({ queryKey: ["backtest", "list"], queryFn: load, staleTime: 30_000 })
    return <p>{data ?? "chargement"}</p>
}

test("après déconnexion puis connexion, aucune donnée du premier utilisateur ne reste dans l'onglet", async () => {
    const client = new QueryClient()
    const inApp = (node: ReactNode) => <QueryClientProvider client={client}>{node}</QueryClientProvider>
    const loadAda = mock(async () => "Backtest d'Ada")
    const { rerender } = render(inApp(<Backtests load={loadAda} />))
    await screen.findByText("Backtest d'Ada")
    client.setQueryData(["notifications", "unread"], { count: 3 })

    // Déconnexion (ou session expirée) : la page de connexion remplace l'écran connecté
    rerender(inApp(<ClearUserData />))

    expect(client.getQueryCache().getAll()).toEqual([])
    expect(toast.dismiss).toHaveBeenCalled()
    expect(loadAda).toHaveBeenCalledTimes(1) // aucune requête relancée sans session (401)

    // Connexion d'un autre compte
    rerender(inApp(<Backtests load={async () => "Backtest de Grace"} />))

    expect(screen.queryByText("Backtest d'Ada")).toBeNull()
    expect(await screen.findByText("Backtest de Grace")).toBeTruthy()
})

// Lu en texte : importer le layout serveur exigerait `redirect`, absent des mocks de `next/navigation` des autres fichiers
test("les pages de connexion et d'inscription montent ClearUserData", async () => {
    const layout = await Bun.file(new URL("../src/app/(auth)/layout.tsx", import.meta.url)).text()
    expect(layout).toContain("<ClearUserData />")
})
