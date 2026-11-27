"use client"

import { useTranslations } from "next-intl"
import { NumberField } from "@/components/form/fields/number-field"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import type { StructuredFormValues } from "./schema"

/** Carte « Marge cible » (étape 5) : la marge que l'émetteur garde, dont le moteur déduit le coupon ou la participation (D12), et le coût de couverture, réservé à la marge nette de l'étape 6. */
export function MarginCard() {
    const t = useTranslations("pages.structured.marginStep.target")

    return (
        <Card>
            <CardHeader>
                <CardTitle>{t("title")}</CardTitle>
                <CardDescription>{t("description")}</CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col gap-4">
                <div className="grid gap-4 sm:grid-cols-2">
                    <NumberField<StructuredFormValues>
                        name="targetMargin"
                        label={t("margin")}
                        hint="structuredTargetMargin"
                    />
                    <NumberField<StructuredFormValues> name="hedgingCost" label={t("hedging")} />
                </div>
                <p className="text-small text-muted-foreground">{t("help")}</p>
            </CardContent>
        </Card>
    )
}
