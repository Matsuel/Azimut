"use client"

import { useTranslations } from "next-intl"
import { useWatch } from "react-hook-form"
import { AppField } from "@/components/form/field"
import { TextField } from "@/components/form/fields/text-field"
import { OptionSelect } from "@/components/option-select"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { ChoiceField } from "./choice-field"
import { MAX_LOSS_OPTIONS, NEED_CHOICES, NEED_RISK_PROFILES, NEED_VIEWS, STRUCTURED_MATURITY_YEARS } from "./constants"
import { useSuitability } from "./hook"
import type { StructuredFormValues } from "./schema"
import { StepLayout } from "./step-layout"
import { SuitabilityCard } from "./suitability-card"

/** Carte « Besoin du client » : nom du produit, vue, profil de risque, besoin principal, horizon et perte tolérée. */
function NeedCard() {
    const t = useTranslations("pages.structured.need")
    const horizons = Array.from(
        { length: STRUCTURED_MATURITY_YEARS.max - STRUCTURED_MATURITY_YEARS.min + 1 },
        (_, index) => {
            const years = STRUCTURED_MATURITY_YEARS.min + index
            return { value: String(years), label: t("horizonOption", { years }) }
        },
    )
    const losses = MAX_LOSS_OPTIONS.map((loss) => ({
        value: String(loss),
        label: loss === 0 ? t("noLoss") : t("lossOption", { loss }),
    }))
    const choices = <V extends string>(group: "views" | "riskProfiles" | "needs", values: readonly V[]) =>
        values.map((value) => ({ value, label: t(`${group}.${value}` as "views.BULLISH") }))

    return (
        <Card>
            <CardHeader>
                <CardTitle>{t("title")}</CardTitle>
                <CardDescription>{t("description")}</CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col gap-4">
                <TextField<StructuredFormValues> name="name" label={t("name")} description={t("nameHelp")} />
                <ChoiceField name="view" label={t("view")} options={choices("views", NEED_VIEWS)} />
                <ChoiceField
                    name="riskProfile"
                    label={t("riskProfile")}
                    options={choices("riskProfiles", NEED_RISK_PROFILES)}
                />
                <ChoiceField name="need" label={t("mainNeed")} options={choices("needs", NEED_CHOICES)} />
                <div className="grid gap-4 sm:grid-cols-2">
                    <AppField<StructuredFormValues> name="horizonYears" label={t("horizon")}>
                        {({ field, invalid }) => (
                            <OptionSelect
                                id={field.name}
                                value={String(field.value)}
                                options={horizons}
                                invalid={invalid}
                                onChange={(value) => field.onChange(Number(value))}
                            />
                        )}
                    </AppField>
                    <AppField<StructuredFormValues> name="maxLoss" label={t("maxLoss")}>
                        {({ field, invalid }) => (
                            <OptionSelect
                                id={field.name}
                                value={String(field.value)}
                                options={losses}
                                invalid={invalid}
                                onChange={(value) => field.onChange(Number(value))}
                            />
                        )}
                    </AppField>
                </div>
            </CardContent>
        </Card>
    )
}

/** Étape 1 · Besoin : ce que le client cherche, puis les produits envisagés et leur adéquation (calculée par le backend). */
export function NeedStep() {
    const [view, riskProfile, need, horizonYears, maxLoss] = useWatch<
        StructuredFormValues,
        ["view", "riskProfile", "need", "horizonYears", "maxLoss"]
    >({
        name: ["view", "riskProfile", "need", "horizonYears", "maxLoss"],
    })
    const suitability = useSuitability({ view, riskProfile, need, horizonYears, maxLoss: maxLoss / 100 })

    return (
        <StepLayout
            step="need"
            main={<NeedCard />}
            extra={
                <div className="xl:col-span-2">
                    <SuitabilityCard suitability={suitability.data} failed={suitability.isError} />
                </div>
            }
        />
    )
}
