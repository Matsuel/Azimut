import { useMutation, useQueryClient } from "@tanstack/react-query"
import { useEffect, useState } from "react"
import { usePricing } from "../../pricing/hook"
import { renameProduct, revalueProduct, setTracking } from "../api"
import { PRODUCTS_KEY } from "./product-hook"

/**
 * « Revaloriser » : lance la demande, la suit jusqu'à sa fin (`usePricing`) puis relit la fiche et la liste, où l'instantané est ajouté (et le
 * produit remboursé si le moteur détecte un rappel). `pending` couvre la requête et le calcul ; `failed` : la demande est `FAILED` (cours
 * indisponibles, délai dépassé), rien n'est ajouté ; `error` : le refus de l'API.
 */
export function useRevaluation(productId: string) {
    const queryClient = useQueryClient()
    const [pricingId, setPricingId] = useState<string | null>(null)
    const start = useMutation({
        mutationFn: () => revalueProduct(productId),
        onSuccess: (view) => setPricingId(view.id),
    })
    const pricing = usePricing(pricingId)
    const status = pricing.data?.status

    useEffect(() => {
        if (pricingId && status === "COMPLETED") queryClient.invalidateQueries({ queryKey: PRODUCTS_KEY })
    }, [pricingId, status, queryClient])

    return {
        revalue: () => start.mutate(),
        pending: start.isPending || (pricingId !== null && status !== "COMPLETED" && status !== "FAILED"),
        failed: status === "FAILED",
        error: start.error,
    }
}

/** Renomme un produit à tout statut : la réponse entre dans le cache de sa fiche, la liste est relue. */
export function useRenameProduct(productId: string) {
    const queryClient = useQueryClient()
    return useMutation({
        mutationFn: (name: string) => renameProduct(productId, name),
        onSuccess: (product) => {
            queryClient.setQueryData([...PRODUCTS_KEY, "detail", product.id], product)
            return queryClient.invalidateQueries({ queryKey: [...PRODUCTS_KEY, "list"] })
        },
    })
}

/** Active ou coupe le suivi automatique d'un produit émis : la réponse entre dans le cache de sa fiche, la liste est relue. */
export function useSetTracking(productId: string) {
    const queryClient = useQueryClient()
    return useMutation({
        mutationFn: (autoTracking: boolean) => setTracking(productId, autoTracking),
        onSuccess: (product) => {
            queryClient.setQueryData([...PRODUCTS_KEY, "detail", product.id], product)
            return queryClient.invalidateQueries({ queryKey: [...PRODUCTS_KEY, "list"] })
        },
    })
}
