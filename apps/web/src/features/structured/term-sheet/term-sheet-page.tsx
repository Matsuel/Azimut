"use client"

import Link from "next/link"
import { useTranslations } from "next-intl"
import { PageHeader } from "@/components/page-layout"
import { ErrorState, LoadingState } from "@/components/query-status"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { useApiErrorMessages } from "@/lib/api-error"
import { routes } from "@/lib/routes"
import { PRODUCT_STATUS_VARIANTS } from "../constants"
import { useTermSheet } from "../products/product-hook"
import { StressCard } from "../stress-card"
import type { TermSheet } from "../types"
import { CharacteristicsCard } from "./characteristics-card"
import { PerformanceCard } from "./performance-card"
import { RisksCard } from "./risks-card"
import { TermSheetStats } from "./term-sheet-stats"

function TermSheetView({ sheet }: { sheet: TermSheet }) {
    const t = useTranslations("pages.structured")
    const s = useTranslations("pages.structured.termSheet")

    return (
        <>
            <PageHeader
                title={s("title", { name: sheet.name })}
                badge={
                    <Badge variant={PRODUCT_STATUS_VARIANTS[sheet.status]}>{t(`list.status.${sheet.status}`)}</Badge>
                }
                description={s("description")}
                actions={
                    <Button
                        variant="outline"
                        nativeButton={false}
                        render={<Link href={routes.structuredProduct(sheet.id)} />}
                    >
                        {s("back")}
                    </Button>
                }
            />
            <TermSheetStats sheet={sheet} />
            <div className="grid grid-cols-1 items-stretch gap-4 xl:grid-cols-2">
                <CharacteristicsCard sheet={sheet} />
                <StressCard stress={sheet.result.stress} input={sheet.input} />
                <PerformanceCard sheet={sheet} />
                <RisksCard sheet={sheet} />
            </div>
        </>
    )
}

/**
 * Page « Term sheet » d'un produit enregistré (22, maquette 40) : en-tête et retour à la fiche, quatre cartes de synthèse, caractéristiques,
 * stress, scénarios de performance et risques à connaître. Lecture seule : tout vient de `GET /api/structured-products/:id/term-sheet`.
 * Un produit sans résultat (`409`) ou inconnu (`404`) affiche l'erreur traduite avec « Réessayer ».
 */
export function TermSheetPage({ id }: { id: string }) {
    const { errorMessage } = useApiErrorMessages()
    const query = useTermSheet(id)

    if (query.isPending) return <LoadingState />
    if (query.isError) return <ErrorState message={errorMessage(query.error)} onRetry={() => query.refetch()} />
    return <TermSheetView sheet={query.data} />
}
