import { apiFetch } from "@/lib/api"
import type { BasketInputs, StructuredSuitability, StructuredSuitabilityInput } from "./types"

/** `GET /api/market/basket-inputs` : corrélations historiques (1 an) d'un panier de 2 à 5 symboles, dans l'ordre demandé. */
export async function getBasketInputs(symbols: string[]): Promise<BasketInputs> {
    return apiFetch<BasketInputs>(`/market/basket-inputs?${new URLSearchParams({ symbols: symbols.join(",") })}`)
}

/** `POST /api/structured/suitability` : adéquation de chaque type de produit au besoin du client (règles du backend, codes de raison sans texte). */
export async function getSuitability(input: StructuredSuitabilityInput): Promise<StructuredSuitability> {
    return apiFetch<StructuredSuitability>("/structured/suitability", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(input),
    })
}
