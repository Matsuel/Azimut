"use client"

import { useTranslations } from "next-intl"
import { useWatch } from "react-hook-form"
import { FilterTabs } from "@/components/filter-tabs"
import { AppField } from "@/components/form/field"
import { NumberField } from "@/components/form/fields/number-field"
import { OptionSelect } from "@/components/option-select"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { useFormatters } from "@/lib/format"
import { ChoiceField } from "./choice-field"
import {
    FIELD_HINTS,
    OBSERVATION_FREQUENCIES,
    OBSERVATIONS_PER_YEAR,
    PRODUCT_FIELDS,
    STRUCTURED_MATURITY_YEARS,
    STRUCTURED_PRODUCT_TYPES,
} from "./constants"
import { useSuitability } from "./hook"
import type { StructuredFormValues } from "./schema"

// Produit conseillé pour le besoin de l'étape 1 : le premier que le backend classe `RECOMMENDED` (D32), rien s'il n'y en a pas
function useRecommendedProduct() {
    const [view, riskProfile, need, horizonYears, maxLoss] = useWatch<
        StructuredFormValues,
        ["view", "riskProfile", "need", "horizonYears", "maxLoss"]
    >({ name: ["view", "riskProfile", "need", "horizonYears", "maxLoss"] })
    const suitability = useSuitability({ view, riskProfile, need, horizonYears, maxLoss: maxLoss / 100 })
    return suitability.data?.products.find(({ fit }) => fit === "RECOMMENDED")?.product
}

/** Champs de l'autocallable : fréquence d'observation, non-rappel (en années, pour le lire) et coupon mémoire. */
function ObservationFields() {
    const t = useTranslations("pages.structured")
    const f = useFormatters()
    const [frequency, nonCall] = useWatch<StructuredFormValues, ["observationFrequency", "nonCallObservations"]>({
        name: ["observationFrequency", "nonCallObservations"],
    })
    const frequencies = OBSERVATION_FREQUENCIES.map((value) => ({ value, label: t(`form.frequencies.${value}`) }))
    const memory = [
        { value: "yes", label: t("payoffStep.memoryYes") },
        { value: "no", label: t("payoffStep.memoryNo") },
    ]

    return (
        <>
            <AppField<StructuredFormValues> name="observationFrequency" label={t("payoffStep.frequency")}>
                {({ field }) => (
                    <OptionSelect
                        id={field.name}
                        value={field.value as string}
                        options={frequencies}
                        onChange={field.onChange}
                    />
                )}
            </AppField>
            <NumberField<StructuredFormValues>
                name="nonCallObservations"
                label={t("payoffStep.nonCall")}
                description={t("payoffStep.nonCallYears", {
                    years: f.formatYears(nonCall / OBSERVATIONS_PER_YEAR[frequency]),
                })}
            />
            <AppField<StructuredFormValues>
                name="memoryCoupon"
                label={t("payoffStep.memory")}
                hint="structuredMemoryCoupon"
            >
                {({ field }) => (
                    <FilterTabs
                        value={field.value ? "yes" : "no"}
                        options={memory}
                        className="self-start"
                        onChange={(value) => field.onChange(value === "yes")}
                    />
                )}
            </AppField>
        </>
    )
}

/** Carte « Payoff et réglages » (étape 3) : type de produit, maturité et niveaux du produit choisi ; le coupon n'est jamais saisi, le moteur le résout (D12). */
export function PayoffSettingsCard() {
    const t = useTranslations("pages.structured")
    const product = useWatch<StructuredFormValues, "product">({ name: "product" })
    const recommended = useRecommendedProduct()
    const products = STRUCTURED_PRODUCT_TYPES.map((value) => ({ value, label: t(`products.${value}`) }))
    const maturities = Array.from(
        { length: STRUCTURED_MATURITY_YEARS.max - STRUCTURED_MATURITY_YEARS.min + 1 },
        (_, index) => {
            const years = STRUCTURED_MATURITY_YEARS.min + index
            return { value: String(years), label: t("form.maturityOption", { years }) }
        },
    )

    return (
        <Card>
            <CardHeader>
                <CardTitle>{t("payoffStep.settings.title")}</CardTitle>
                <CardDescription>{t("payoffStep.settings.description")}</CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col gap-4">
                <ChoiceField name="product" label={t("payoffStep.productType")} options={products} />
                {recommended && (
                    <p className="text-small text-muted-foreground">
                        {t("payoffStep.recommended", { product: t(`products.${recommended}`) })}
                    </p>
                )}
                <div className="grid gap-4 sm:grid-cols-2">
                    <AppField<StructuredFormValues> name="maturityYears" label={t("form.maturity")}>
                        {({ field, invalid }) => (
                            <OptionSelect
                                id={field.name}
                                value={String(field.value)}
                                options={maturities}
                                onChange={(value) => field.onChange(Number(value))}
                                invalid={invalid}
                            />
                        )}
                    </AppField>
                    {product === "AUTOCALLABLE" && <ObservationFields />}
                    {PRODUCT_FIELDS[product].map((field) => (
                        <NumberField<StructuredFormValues>
                            key={field}
                            name={field}
                            label={t(`form.${field}`)}
                            hint={FIELD_HINTS[field as keyof typeof FIELD_HINTS]}
                        />
                    ))}
                </div>
                <p className="text-small text-muted-foreground">{t(`payoffStep.solved.${product}`)}</p>
            </CardContent>
        </Card>
    )
}
