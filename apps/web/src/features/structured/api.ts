import { apiFetch } from "@/lib/api"
import type {
    BasketInputs,
    PricingView,
    StructuredProductDto,
    StructuredProductWrite,
    StructuredSuitability,
    StructuredSuitabilityInput,
    TermSheet,
} from "./types"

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

const JSON_HEADERS = { "Content-Type": "application/json" }

/** `GET /api/structured-products` : les produits de l'utilisateur, du plus récent au plus ancien. */
export async function listProducts(): Promise<StructuredProductDto[]> {
    return apiFetch<StructuredProductDto[]>("/structured-products")
}

/** `GET /api/structured-products/:id` : un produit ; `404` s'il n'existe pas ou n'est pas à l'utilisateur. */
export async function getProduct(id: string): Promise<StructuredProductDto> {
    return apiFetch<StructuredProductDto>(`/structured-products/${id}`)
}

/** `GET /api/structured-products/:id/term-sheet` : la fiche d'un produit avec résultat ; `409 STRUCTURED_PRODUCT_NOT_PRICED` sans résultat, `404` s'il n'est pas à l'utilisateur. */
export async function getTermSheet(id: string): Promise<TermSheet> {
    return apiFetch<TermSheet>(`/structured-products/${id}/term-sheet`)
}

/** `POST /api/structured-products` : crée un brouillon. */
export async function createProduct(body: StructuredProductWrite): Promise<StructuredProductDto> {
    return apiFetch<StructuredProductDto>("/structured-products", {
        method: "POST",
        headers: JSON_HEADERS,
        body: JSON.stringify(body),
    })
}

/** `PUT /api/structured-products/:id` : remplace le nom et les termes d'un brouillon (`409` si le produit est émis). */
export async function updateProduct(id: string, body: StructuredProductWrite): Promise<StructuredProductDto> {
    return apiFetch<StructuredProductDto>(`/structured-products/${id}`, {
        method: "PUT",
        headers: JSON_HEADERS,
        body: JSON.stringify(body),
    })
}

/** `POST /api/structured-products/:id/issue` : émet un brouillon, qui fige ses termes (`409` s'il n'est plus brouillon). */
export async function issueProduct(id: string): Promise<StructuredProductDto> {
    return apiFetch<StructuredProductDto>(`/structured-products/${id}/issue`, { method: "POST" })
}

/** `DELETE /api/structured-products/:id` : supprime un produit, ses instantanés et ses événements. */
export async function deleteProduct(id: string): Promise<void> {
    return apiFetch<void>(`/structured-products/${id}`, { method: "DELETE" })
}

/** `PATCH /api/structured-products/:id/name` : renomme un produit à tout statut (les termes ne bougent pas). */
export async function renameProduct(id: string, name: string): Promise<StructuredProductDto> {
    return apiFetch<StructuredProductDto>(`/structured-products/${id}/name`, {
        method: "PATCH",
        headers: JSON_HEADERS,
        body: JSON.stringify({ name }),
    })
}

/** `POST /api/structured-products/:id/revalue` : demande la revalorisation d'un produit émis ; la demande de pricing `PENDING` est à suivre par `GET /api/pricing/:id`. */
export async function revalueProduct(id: string): Promise<PricingView> {
    return apiFetch<PricingView>(`/structured-products/${id}/revalue`, { method: "POST" })
}

/** `PATCH /api/structured-products/:id/tracking` : active ou coupe le suivi automatique ; `409` si le produit ne se revalorise pas ou si le plafond par utilisateur est atteint. */
export async function setTracking(id: string, autoTracking: boolean): Promise<StructuredProductDto> {
    return apiFetch<StructuredProductDto>(`/structured-products/${id}/tracking`, {
        method: "PATCH",
        headers: JSON_HEADERS,
        body: JSON.stringify({ autoTracking }),
    })
}
