"use client"

import { useTranslations } from "next-intl"
import { useWatch } from "react-hook-form"
import { AppField } from "@/components/form/field"
import { NumberField } from "@/components/form/fields/number-field"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { ChoiceField } from "./choice-field"
import { BASKET_MODES } from "./constants"
import type { StructuredFormValues } from "./schema"
import { StepLayout } from "./step-layout"
import { UnderlyingsCard } from "./underlyings-card"
import { WeightsCard } from "./weights-card"

/** Carte « Panier et nominal » : nominal, devise (celle de cotation des sous-jacents, lue sur le marché) et mode du panier dès deux sous-jacents. */
function BasketCard() {
    const t = useTranslations("pages.structured.underlyings")
    const mode = useWatch<StructuredFormValues, "basketMode">({ name: "basketMode" })
    const count = useWatch<StructuredFormValues, "underlyings">({ name: "underlyings" }).length
    const modes = BASKET_MODES.map((value) => ({ value, label: t(`modes.${value}`) }))

    return (
        <Card>
            <CardHeader>
                <CardTitle>{t("basket.title")}</CardTitle>
                <CardDescription>{t("basket.description")}</CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col gap-4">
                <div className="grid gap-4 sm:grid-cols-2">
                    <NumberField<StructuredFormValues> name="nominal" label={t("nominal")} />
                    <AppField<StructuredFormValues> name="underlyings.0.currency" label={t("currency")}>
                        {({ field }) => <Input id={field.name} value={String(field.value)} readOnly />}
                    </AppField>
                </div>
                {count > 1 ? (
                    <>
                        <ChoiceField name="basketMode" label={t("mode")} options={modes} hint="structuredBasketMode" />
                        <p className="text-small text-muted-foreground">{t(`modeHelp.${mode}`)}</p>
                    </>
                ) : (
                    <p className="text-small text-muted-foreground">{t("singleHelp")}</p>
                )}
            </CardContent>
        </Card>
    )
}

/** Étape 2 · Sous-jacents : nominal, mode du panier, poids de la moyenne, recherche des sous-jacents et niveaux initiaux (D13, D14). */
export function UnderlyingsStep() {
    return (
        <StepLayout
            step="underlyings"
            main={<BasketCard />}
            extra={
                <>
                    <WeightsCard />
                    <UnderlyingsCard />
                </>
            }
        />
    )
}
