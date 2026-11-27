"use client"

import { useTranslations } from "next-intl"
import type { ReactNode } from "react"
import { NumberField } from "@/components/form/fields/number-field"
import { InfoHint } from "@/components/info-hint"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Field, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { useFormatters } from "@/lib/format"
import type { StructuredFormValues } from "./schema"

// Champ en lecture seule : une valeur que le formulaire ne porte pas (courbe de référence, taux lu dans le résultat)
function ReadOnlyField({ label, value }: { label: ReactNode; value: string }) {
    return (
        <Field>
            <FieldLabel>{label}</FieldLabel>
            <Input value={value} placeholder="—" readOnly />
        </Field>
    )
}

/** Carte « Taux et financement » (étape 4) : taux sans risque, spread de l'émetteur et taux d'actualisation tel que le moteur l'a utilisé (D17, D34) ; absent d'un résultat antérieur. */
export function RateCard({ discountRate }: { discountRate: number | undefined }) {
    const t = useTranslations("pages.structured.marketStep.rate")
    const f = useFormatters()

    return (
        <Card>
            <CardHeader>
                <CardTitle>{t("title")}</CardTitle>
                <CardDescription>{t("description")}</CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col gap-4">
                <div className="grid gap-4 sm:grid-cols-2">
                    <NumberField<StructuredFormValues> name="rate" label={t("riskFree")} />
                    <NumberField<StructuredFormValues>
                        name="fundingSpreadBps"
                        label={t("spread")}
                        hint="structuredFundingSpread"
                    />
                    <ReadOnlyField label={t("curve")} value={t("curveValue")} />
                    <ReadOnlyField
                        label={<InfoHint entry="structuredDiscountRate">{t("discount")}</InfoHint>}
                        value={discountRate === undefined ? "" : f.formatPercent2(discountRate)}
                    />
                </div>
                <p className="text-small text-muted-foreground">{t("help")}</p>
            </CardContent>
        </Card>
    )
}
