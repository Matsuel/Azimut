"use client"

import { ErrorState, LoadingState } from "@/components/query-status"
import { useApiErrorMessages } from "@/lib/api-error"
import { StructuredPage } from "../structured-page"
import { useStructuredProduct } from "./product-hook"
import { ProductSheet } from "./product-sheet"

/**
 * Page d'un produit enregistré : un brouillon rouvre le parcours en six étapes avec ses termes ; la fiche d'un produit émis ou remboursé
 * (`ProductSheet` : évolution, vie du contrat) s'affiche à la place.
 */
export function ProductPage({ id }: { id: string }) {
    const { errorMessage } = useApiErrorMessages()
    const query = useStructuredProduct(id)

    if (query.isPending) return <LoadingState />
    if (query.isError) return <ErrorState message={errorMessage(query.error)} onRetry={() => query.refetch()} />
    if (query.data.status !== "DRAFT") return <ProductSheet product={query.data} />
    return <StructuredPage key={query.data.id} product={query.data} />
}
