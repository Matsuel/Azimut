"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import { useTranslations } from "next-intl"
import { useMemo, useState } from "react"
import { FormProvider, useForm, useWatch } from "react-hook-form"
import { StateCard } from "@/components/state-card"
import { useApiErrorMessages } from "@/lib/api-error"
import { routes } from "@/lib/routes"
import type { StructuredStep } from "./constants"
import { useMarketPrefill, useProductName, useStructuredPricing } from "./hook"
import { MarginStep } from "./margin-step"
import { MarketStep } from "./market-step"
import { NeedStep } from "./need-step"
import { PayoffStep } from "./payoff-step"
import { ProductActions } from "./product-actions"
import { valuesOfProduct } from "./product-values"
import { useSaveProduct } from "./products/product-hook"
import { ResultStep } from "./result-step"
import { createStructuredSchema, type StructuredFormValues } from "./schema"
import { StepButtons, StepTabs } from "./step-navigation"
import { StructuredCards } from "./structured-cards"
import { StructuredHeader } from "./structured-header"
import type { StructuredProductDto } from "./types"
import { UnderlyingsStep } from "./underlyings-step"
import { structuredDefaults } from "./utils"

type PricingShown = Pick<ReturnType<typeof useStructuredPricing>, "result" | "input">

// Corps de l'étape courante
function StepBody({ step, result, input }: { step: StructuredStep } & PricingShown) {
    if (step === "need") return <NeedStep />
    if (step === "underlyings") return <UnderlyingsStep />
    if (step === "payoff") return <PayoffStep result={result} input={input} />
    if (step === "market") return <MarketStep result={result} />
    if (step === "margin") return <MarginStep result={result} input={input} />
    return <ResultStep result={result} input={input} />
}

/**
 * Page Structuration (maquette 39 v3) : parcours de structureur en six étapes (D19) sur un seul formulaire. Le produit se recalcule à chaque
 * changement valide (`POST` puis `GET /api/pricing/:id`) ; les cartes du haut et le résumé le suivent à toute étape, valeurs telles que calculées par le moteur.
 * `product` : brouillon rouvert, dont les termes reprennent le parcours ; « Enregistrer » le met à jour au lieu d'en créer un.
 */
export function StructuredPage({ product }: { product?: StructuredProductDto }) {
    const t = useTranslations("pages.structured")
    const { errorMessage } = useApiErrorMessages()
    const schema = useMemo(() => createStructuredSchema(t), [t])
    const form = useForm<StructuredFormValues>({
        resolver: zodResolver(schema),
        defaultValues: product ? valuesOfProduct(product.name, product.input) : structuredDefaults(),
    })
    const [step, setStep] = useState<StructuredStep>("need")
    useMarketPrefill(form, !!product)
    useProductName(form, !!product)
    const pricing = useStructuredPricing(form, schema)
    const saving = useSaveProduct({ form, product, pricingIdOf: pricing.pricingIdOf })
    const values = useWatch({ control: form.control }) as StructuredFormValues
    const problem = pricing.createError
        ? errorMessage(pricing.createError)
        : pricing.readFailed
          ? t("states.readError")
          : pricing.view?.status === "FAILED"
            ? t("states.failed", { reason: pricing.view.error ?? "" })
            : saving.error
              ? errorMessage(saving.error)
              : saving.invalid
                ? t("save.invalid")
                : null
    const reset = () => {
        form.reset(product ? valuesOfProduct(product.name, product.input) : structuredDefaults())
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
            <StepButtons
                step={step}
                onChange={setStep}
                actions={
                    <ProductActions
                        onSave={saving.save}
                        onIssue={saving.issue}
                        pending={saving.pending}
                        saved={saving.saved}
                        termSheetHref={product?.result ? routes.structuredTermSheet(product.id) : null}
                    />
                }
            />
        </FormProvider>
    )
}
