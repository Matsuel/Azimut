import type { ReactNode } from "react"
import type { StructuredStep } from "./constants"
import { ProductSummary } from "./product-summary"

/** Disposition commune des étapes : la carte de l'étape à gauche, le résumé du produit à droite, puis les cartes secondaires sur deux colonnes. */
export function StepLayout({ step, main, extra }: { step: StructuredStep; main?: ReactNode; extra?: ReactNode }) {
    return (
        <>
            <div className="grid gap-6 xl:grid-cols-2">
                {main}
                <ProductSummary step={step} />
            </div>
            {extra && <div className="grid gap-6 xl:grid-cols-2">{extra}</div>}
        </>
    )
}
