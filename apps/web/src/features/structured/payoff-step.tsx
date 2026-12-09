"use client"

import { useTranslations } from "next-intl"
import { StateCard } from "@/components/state-card"
import { LevelsCard } from "./levels-card"
import { PayoffCard } from "./payoff-card"
import { PayoffSettingsCard } from "./payoff-settings-card"
import { StepLayout } from "./step-layout"
import type { StructuredInput, StructuredResult } from "./types"

/** Étape 3 · Payoff : type de produit et réglages, niveaux en prix et payoff à l'échéance du dernier calcul (D19, D34). */
export function PayoffStep({ result, input }: { result: StructuredResult | null; input: StructuredInput | null }) {
    const t = useTranslations("pages.structured.payoffStep")
    return (
        <StepLayout
            step="payoff"
            main={<PayoffSettingsCard />}
            extra={
                <>
                    <LevelsCard result={result} input={input} />
                    {result && input ? (
                        <PayoffCard result={result} input={input} />
                    ) : (
                        <StateCard message={t("chartPending")} />
                    )}
                </>
            }
        />
    )
}
