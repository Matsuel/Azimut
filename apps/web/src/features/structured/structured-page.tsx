"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import { useTranslations } from "next-intl"
import { useMemo, useState } from "react"
import { FormProvider, useForm, useWatch } from "react-hook-form"
import { StateCard } from "@/components/state-card"
import { useApiErrorMessages } from "@/lib/api-error"
import type { StructuredStep } from "./constants"
import { useMarketPrefill, useProductName, useStructuredPricing } from "./hook"
import { MarginStep } from "./margin-step"
import { MarketStep } from "./market-step"
import { NeedStep } from "./need-step"
import { PayoffStep } from "./payoff-step"
import { createStructuredSchema, type StructuredFormValues } from "./schema"
import { StepLayout } from "./step-layout"
import { StepButtons, StepTabs } from "./step-navigation"
import { StructuredCards } from "./structured-cards"
import { StructuredHeader } from "./structured-header"
import { UnderlyingsStep } from "./underlyings-step"
import { structuredDefaults } from "./utils"

type PricingShown = Pick<ReturnType<typeof useStructuredPricing>, "result" | "input">

// Corps de l'étape courante ; l'étape 6 ne porte encore que le résumé du produit (T-13, T-18)
function StepBody({ step, result, input }: { step: StructuredStep } & PricingShown) {
    if (step === "need") return <NeedStep />
    if (step === "underlyings") return <UnderlyingsStep />
    if (step === "payoff") return <PayoffStep result={result} input={input} />
    if (step === "market") return <MarketStep result={result} />
    if (step === "margin") return <MarginStep result={result} input={input} />
    return <StepLayout step={step} />
}

/**
 * Page Structuration (maquette 39 v3) : parcours de structureur en six étapes (D19) sur un seul formulaire. Le produit se recalcule à chaque
 * changement valide (`POST` puis `GET /api/pricing/:id`) ; les cartes du haut et le résumé le suivent à toute étape, valeurs telles que calculées par le moteur.
 */
export function StructuredPage() {
    const t = useTranslations("pages.structured")
    const { errorMessage } = useApiErrorMessages()
    const schema = useMemo(() => createStructuredSchema(t), [t])
    const form = useForm<StructuredFormValues>({ resolver: zodResolver(schema), defaultValues: structuredDefaults() })
    const [step, setStep] = useState<StructuredStep>("need")
    useMarketPrefill(form)
    useProductName(form)
    const pricing = useStructuredPricing(form, schema)
    const values = useWatch({ control: form.control }) as StructuredFormValues
    const problem = pricing.createError
        ? errorMessage(pricing.createError)
        : pricing.readFailed
          ? t("states.readError")
          : pricing.view?.status === "FAILED"
            ? t("states.failed", { reason: pricing.view.error ?? "" })
            : null
    const reset = () => {
        form.reset(structuredDefaults())
        pricing.reset()
        setStep("need")
    }

    return (
        <FormProvider {...form}>
            <StructuredHeader
                values={values}
                step={step}
                valueDate={pricing.input?.valueDate ?? null}
                onReset={reset}
            />
            <StepTabs step={step} onChange={setStep} />
            <StructuredCards result={pricing.result} input={pricing.input} />
            {problem && <StateCard error message={problem} />}
            <StepBody step={step} result={pricing.result} input={pricing.input} />
            <StepButtons step={step} onChange={setStep} />
        </FormProvider>
    )
}
