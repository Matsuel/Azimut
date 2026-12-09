"use client"

import { CorrelationsCard } from "./correlations-card"
import { DividendsCard } from "./dividends-card"
import { RateCard } from "./rate-card"
import { StepLayout } from "./step-layout"
import type { StructuredResult } from "./types"
import { VolatilityCard } from "./volatility-card"

/** Étape 4 · Marché : taux et financement, volatilité, corrélations du panier, dividendes et sources ; tout est prérempli depuis le marché et modifiable (D16, D17, D29). */
export function MarketStep({ result }: { result: StructuredResult | null }) {
    return (
        <StepLayout
            step="market"
            main={<RateCard discountRate={result?.discountRate} />}
            extra={
                <>
                    <VolatilityCard />
                    <CorrelationsCard />
                    <DividendsCard />
                </>
            }
        />
    )
}
