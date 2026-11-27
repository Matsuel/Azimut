"use client"

import { useTranslations } from "next-intl"
import { useWatch } from "react-hook-form"
import { NumberField } from "@/components/form/fields/number-field"
import { InfoHint } from "@/components/info-hint"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import type { StructuredFormValues } from "./schema"

/** Carte « Volatilité implicite » (étape 4) : volatilité de chaque sous-jacent en barre (0 à 100 %) et saisie ; la source, implicite ou historique en repli, vient du marché (D16, D29). */
export function VolatilityCard() {
    const t = useTranslations("pages.structured.marketStep.volatility")
    const underlyings = useWatch<StructuredFormValues, "underlyings">({ name: "underlyings" })

    return (
        <Card>
            <CardHeader>
                <CardTitle>{t("title")}</CardTitle>
                <CardDescription>{t("description")}</CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col gap-4">
                <span className="self-start">
                    <InfoHint entry="structuredImpliedVolatility">{t("label")}</InfoHint>
                </span>
                {underlyings.map(({ symbol, volatility, volatilitySource }, index) => (
                    <div key={symbol} className="grid grid-cols-[minmax(0,8rem)_1fr_6rem] items-center gap-4">
                        <div className="flex flex-col">
                            <span className="text-body-medium truncate">{symbol}</span>
                            <span className="text-small text-muted-foreground">{t(volatilitySource)}</span>
                        </div>
                        <Progress value={Math.min(volatility, 100)} variant="chart" />
                        <NumberField<StructuredFormValues> name={`underlyings.${index}.volatility`} />
                    </div>
                ))}
            </CardContent>
        </Card>
    )
}
