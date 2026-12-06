"use client"

import { useTranslations } from "next-intl"
import { StateCard } from "@/components/state-card"
import { BasketCorrelationsCard } from "./basket-correlations-card"
import { DecompositionCard } from "./decomposition-card"
import { ObservationsCard } from "./observations-card"
import { PayoffCard } from "./payoff-card"
import { RiskCard } from "./risk-card"
import { StepLayout } from "./step-layout"
import { StressCard } from "./stress-card"
import type { StructuredInput, StructuredResult } from "./types"

/** Étape 6 · Résultat : décomposition du produit, payoff à l'échéance, corrélations du panier, risque, stress (22) et, pour l'autocallable, ses dates d'observation (D19). */
export function ResultStep({ result, input }: { result: StructuredResult | null; input: StructuredInput | null }) {
    const t = useTranslations("pages.structured.resultStep")
    if (!result || !input) return <StepLayout step="result" main={<StateCard message={t("pending")} />} />

    return (
        <StepLayout
            step="result"
            main={<DecompositionCard result={result} input={input} />}
            extra={
                <>
                    {/* Sans panier, pas de matrice à côté : le payoff prend toute la largeur */}
                    <div className={input.basket ? "min-w-0" : "min-w-0 xl:col-span-2"}>
                        <PayoffCard result={result} input={input} />
                    </div>
                    <BasketCorrelationsCard result={result} input={input} />
                    <div className="min-w-0 xl:col-span-2">
                        <RiskCard result={result} input={input} />
                    </div>
                    <div className="min-w-0 xl:col-span-2">
                        <StressCard stress={result.stress} input={input} />
                    </div>
                    {result.product === "AUTOCALLABLE" && (
                        <div className="min-w-0 xl:col-span-2">
                            <ObservationsCard result={result} input={input} />
                        </div>
                    )}
                </>
            }
        />
    )
}
