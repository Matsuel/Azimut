"use client"

import type { StructuredProductDto } from "../types"
import { SheetHeader } from "./sheet-header"
import { SheetStats } from "./sheet-stats"
import { SnapshotsCard } from "./snapshots-card"
import { TermsCard } from "./terms-card"
import { TimelineCard } from "./timeline-card"

/**
 * Fiche d'un produit émis ou remboursé (maquette 39.2) : en-tête et actions, compteurs, courbe des instantanés à côté des termes du contrat,
 * puis chronologie. Le suivi automatique (interrupteur, plafond atteint) vient avec T-26.
 */
export function ProductSheet({ product }: { product: StructuredProductDto }) {
    return (
        <>
            <SheetHeader product={product} />
            <SheetStats product={product} />
            <div className="grid grid-cols-1 items-start gap-4 xl:grid-cols-2">
                <SnapshotsCard product={product} />
                <TermsCard product={product} />
            </div>
            <TimelineCard product={product} />
        </>
    )
}
