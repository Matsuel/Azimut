"use client"

import { useTranslations } from "next-intl"
import { ErrorState, LoadingState } from "@/components/query-status"
import { StateCard } from "@/components/state-card"
import { useApiErrorMessages } from "@/lib/api-error"
import { StructuredPage } from "../structured-page"
import { useStructuredProduct } from "./product-hook"

/**
 * Page d'un produit enregistré : un brouillon rouvre le parcours en six étapes avec ses termes ; la fiche d'un produit émis ou remboursé
 * (évolution, vie du contrat) vient avec T-23.
 */
export function ProductPage({ id }: { id: string }) {
    const t = useTranslations("pages.structured")
    const { errorMessage } = useApiErrorMessages()
    const query = useStructuredProduct(id)

    if (query.isPending) return <LoadingState />
    if (query.isError) return <ErrorState message={errorMessage(query.error)} onRetry={() => query.refetch()} />
    if (query.data.status !== "DRAFT") return <StateCard message={t("list.detailSoon")} />
    return <StructuredPage key={query.data.id} product={query.data} />
}
