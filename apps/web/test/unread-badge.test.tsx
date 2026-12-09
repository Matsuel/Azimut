import { expect, test } from "bun:test"
// Vrai hook, compteur fourni par le cache de React Query : un `mock.module` du hook vaut pour tout le process et casserait les fichiers
// qui en utilisent d'autres exports (stream.tsx) selon l'ordre d'exécution (TD-82)
import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { render, screen } from "@testing-library/react"
import { notificationsKey } from "../src/features/notifications/hook"
import { UnreadBadge } from "../src/features/notifications/unread-badge"

const renderBadge = () => {
    const client = new QueryClient({ defaultOptions: { queries: { staleTime: Infinity } } })
    client.setQueryData([...notificationsKey, "unread-count"], { count: 3 })
    return render(
        <QueryClientProvider client={client}>
            <UnreadBadge />
        </QueryClientProvider>,
    )
}

test("le compteur garde son texte clair sur fond primary au survol et sur l'onglet actif du menu", () => {
    renderBadge()
    const classes = screen.getByText("3").className.split(" ")

    expect(classes).toContain("text-primary-foreground")
    expect(classes).toContain("peer-hover/menu-button:text-primary-foreground")
    expect(classes).toContain("peer-data-active/menu-button:text-primary-foreground")
    expect(classes).not.toContain("peer-hover/menu-button:text-sidebar-accent-foreground")
})
