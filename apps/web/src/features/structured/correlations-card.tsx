"use client"

import { useTranslations } from "next-intl"
import { useFormContext, useWatch } from "react-hook-form"
import { AppField } from "@/components/form/field"
import { InfoHint } from "@/components/info-hint"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Progress } from "@/components/ui/progress"
import { useFormatters } from "@/lib/format"
import { useBasketInputs } from "./hook"
import type { StructuredFormValues } from "./schema"
import { roundCorrelations } from "./utils"

// Paires du triangle supérieur de la matrice : la corrélation est symétrique, une seule ligne par paire
const pairsOf = (size: number) =>
    Array.from({ length: size }, (_, row) =>
        Array.from({ length: size - row - 1 }, (_, offset) => [row, row + offset + 1] as const),
    ).flat()

type RowProps = { row: number; column: number; label: string; historical: number | undefined }

// Ligne d'une paire : barre (0 à 1), pastille « modifiée » si la valeur s'écarte de l'historique, saisie écrite des deux côtés de la matrice
function CorrelationRow({ row, column, label, historical }: RowProps) {
    const t = useTranslations("pages.structured.marketStep.correlations")
    const f = useFormatters()
    const form = useFormContext<StructuredFormValues>()
    const value = useWatch({ control: form.control, name: `correlations.${row}.${column}` })
    const setPair = (next: number) => {
        form.setValue(`correlations.${row}.${column}`, next, { shouldDirty: true })
        form.setValue(`correlations.${column}.${row}`, next, { shouldDirty: true })
    }

    return (
        <div className="grid grid-cols-[minmax(0,10rem)_1fr_5rem_5rem] items-center gap-4">
            <div className="flex flex-col">
                <span className="text-body-medium truncate">{label}</span>
                {historical !== undefined && (
                    <span className="text-small text-muted-foreground">
                        {t("historical", { value: f.formatDecimal2(historical) })}
                    </span>
                )}
            </div>
            <Progress value={Math.max(0, (value ?? 0) * 100)} variant="chart" />
            <span>
                {historical !== undefined && historical !== value && <Badge variant="outline">{t("modified")}</Badge>}
            </span>
            <AppField<StructuredFormValues> name={`correlations.${row}.${column}`}>
                {({ field }) => (
                    <Input
                        id={field.name}
                        type="number"
                        step="0.01"
                        value={field.value as number}
                        onChange={(event) => setPair(event.target.valueAsNumber)}
                    />
                )}
            </AppField>
        </div>
    )
}

/** Carte « Corrélations » (étape 4) : une ligne par paire du panier, modifiable pour un stress ; « modifiée » dès qu'elle s'écarte de l'historique, « Revenir à l'historique » le rétablit (D13). */
export function CorrelationsCard() {
    const t = useTranslations("pages.structured.marketStep.correlations")
    const form = useFormContext<StructuredFormValues>()
    const symbols = useWatch({ control: form.control, name: "underlyings" }).map(({ symbol }) => symbol)
    const basket = useBasketInputs(symbols)
    const historical = basket.data ? roundCorrelations(basket.data.correlations) : null
    const pairs = pairsOf(symbols.length)

    return (
        <Card>
            <CardHeader>
                <CardTitle>{t("title")}</CardTitle>
                <CardDescription>{t("description")}</CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col gap-4">
                {pairs.length === 0 ? (
                    <p className="text-small text-muted-foreground">{t("single")}</p>
                ) : (
                    <>
                        <span className="self-start">
                            <InfoHint entry="structuredCorrelation">{t("label")}</InfoHint>
                        </span>
                        {pairs.map(([row, column]) => (
                            <CorrelationRow
                                key={`${row}-${column}`}
                                row={row}
                                column={column}
                                label={`${symbols[row]} · ${symbols[column]}`}
                                historical={historical?.[row]?.[column]}
                            />
                        ))}
                        <div className="flex items-center justify-between gap-4">
                            <span className="text-small text-muted-foreground">
                                {basket.isError ? t("failed") : t("note")}
                            </span>
                            <Button
                                variant="outline"
                                disabled={!historical}
                                onClick={() =>
                                    historical && form.setValue("correlations", historical, { shouldDirty: true })
                                }
                            >
                                {t("revert")}
                            </Button>
                        </div>
                    </>
                )}
            </CardContent>
        </Card>
    )
}
