"use client"

import { useTranslations } from "next-intl"
import { type ReactNode } from "react"
import { useWatch } from "react-hook-form"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { useFormatters } from "@/lib/format"
import { cn } from "@/lib/utils"
import { PRODUCT_FIELDS, type StructuredStep, SUMMARY_FOCUS, SUMMARY_ROWS, type SummaryRow } from "./constants"
import type { StructuredFormValues } from "./schema"
import { currencyOf } from "./utils"

// Valeur affichée de chaque ligne : saisie reformatée, jamais calculée
function useSummaryValues(values: StructuredFormValues): Record<SummaryRow, ReactNode> {
    const f = useFormatters()
    const t = useTranslations("pages.structured")
    const percent = (points: number) => f.formatPercent1(points / 100)
    const { underlyings, product } = values
    const basket = underlyings.length > 1
    const mode = basket ? ` · ${t(`underlyings.modes.${values.basketMode}`)}` : ""
    const barriers = PRODUCT_FIELDS[product].map((field) =>
        t("summary.level", { name: t(`form.${field}Short`), value: percent(values[field]) }),
    )
    const volatility = underlyings.every(({ volatilitySource }) => volatilitySource === "IMPLIED")
        ? "implied"
        : "historical"

    return {
        name: values.name,
        product: `${t(`products.${product}`)}${mode}`,
        underlyings: underlyings.map(({ symbol }) => symbol).join(", "),
        nominal: `${f.formatPrice(values.nominal, currencyOf(values))} · ${f.formatYears(values.maturityYears)}`,
        observation:
            product === "AUTOCALLABLE"
                ? t("summary.observation", {
                      frequency: t(`form.frequencies.${values.observationFrequency}`),
                      memory: t(`form.memory.${values.memoryCoupon ? "yes" : "no"}`),
                      nonCall: values.nonCallObservations,
                  })
                : t("summary.atMaturity"),
        barriers: barriers.join(" · "),
        market: t("summary.market", {
            volatility: t(`summary.volatility.${volatility}`),
            spread: values.fundingSpreadBps,
        }),
        margin: t("summary.margin", { margin: percent(values.targetMargin), hedging: percent(values.hedgingCost) }),
    }
}

/** Résumé du produit (D19), visible à toute étape : les lignes que l'étape courante modifie sont surlignées ; il suit la saisie, sans rien calculer. */
export function ProductSummary({ step }: { step: StructuredStep }) {
    const t = useTranslations("pages.structured")
    const values = useWatch() as StructuredFormValues
    const rows = useSummaryValues(values)
    const focus: readonly SummaryRow[] = SUMMARY_FOCUS[step]

    return (
        <Card>
            <CardHeader>
                <CardTitle>{t("summary.title")}</CardTitle>
                <CardDescription>{t("summary.description")}</CardDescription>
            </CardHeader>
            <CardContent>
                <dl className="flex flex-col gap-1.5">
                    {SUMMARY_ROWS.map((row) => (
                        <div
                            key={row}
                            className={cn(
                                "grid gap-x-4 rounded-md px-2 py-1.5 sm:grid-cols-[9.5rem_1fr]",
                                focus.includes(row) && "bg-muted",
                            )}
                        >
                            <dt className="text-muted-foreground">{t(`summary.rows.${row}`)}</dt>
                            <dd className="text-body-medium">{rows[row]}</dd>
                        </div>
                    ))}
                </dl>
            </CardContent>
        </Card>
    )
}
