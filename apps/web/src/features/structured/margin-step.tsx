"use client"

import { MarginCard } from "./margin-card"
import { StepLayout } from "./step-layout"
import { TradeOffCard } from "./trade-off-card"
import type { StructuredInput, StructuredResult } from "./types"

/** Étape 5 · Marge : marge cible et coût de couverture, puis le compromis marge · coupon calculé par le moteur (D12, D33). */
export function MarginStep({ result, input }: { result: StructuredResult | null; input: StructuredInput | null }) {
    return <StepLayout step="margin" main={<MarginCard />} extra={<TradeOffCard result={result} input={input} />} />
}
