"use client"

import { Plus } from "lucide-react"
import { useTranslations } from "next-intl"
import { useState } from "react"
import { useFormContext, useWatch } from "react-hook-form"
import { NumberField } from "@/components/form/fields/number-field"
import { SymbolPicker } from "@/components/symbol-picker"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { useBasketActions } from "./basket-actions"
import { BASKET_SIZE } from "./constants"
import type { StructuredFormValues } from "./schema"
import { WEIGHT_TOLERANCE } from "./schema"

/** Ligne de poids : symbole, barre de part, poids saisi en points (comme `AllocationRow` du backtest). */
function WeightRow({ index, symbol, weight }: { index: number; symbol: string; weight: number }) {
    return (
        <div className="grid grid-cols-[minmax(0,8rem)_1fr_6rem] items-center gap-4">
            <span className="text-body-medium truncate">{symbol}</span>
            <Progress value={weight} variant="chart" />
            <NumberField<StructuredFormValues> name={`underlyings.${index}.weight`} />
        </div>
    )
}

/** Carte « Poids du panier » : poids de la moyenne (D35), sans effet en worst-of et en best-of ; ajout d'un sous-jacent jusqu'à `BASKET_SIZE.max`. */
export function WeightsCard() {
    const t = useTranslations("pages.structured.underlyings")
    const form = useFormContext<StructuredFormValues>()
    const actions = useBasketActions(form)
    const underlyings = useWatch({ control: form.control, name: "underlyings" })
    const [picking, setPicking] = useState(false)
    // Somme des poids saisis, affichée pour que la saisie tombe à 100 ; le contrat l'exige pour la moyenne
    const total = underlyings.reduce((sum, { weight }) => sum + weight, 0)

    return (
        <Card>
            <CardHeader>
                <CardTitle>{t("weights.title")}</CardTitle>
                <CardDescription>{t("weights.description")}</CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col gap-4">
                {underlyings.map(({ symbol, weight }, index) => (
                    <WeightRow key={symbol} index={index} symbol={symbol} weight={weight} />
                ))}
                <div className="flex items-center justify-between gap-4">
                    {actions.canAdd ? (
                        <Button variant="link" className="px-0" onClick={() => setPicking(true)}>
                            <Plus />
                            {t("weights.add", { count: underlyings.length, max: BASKET_SIZE.max })}
                        </Button>
                    ) : (
                        <span />
                    )}
                    <span className="flex items-center gap-2 text-muted-foreground">
                        {t("weights.total")}
                        <Badge variant={Math.abs(total - 100) <= WEIGHT_TOLERANCE ? "success" : "outline"}>
                            {total} %
                        </Badge>
                    </span>
                </div>
                <SymbolPicker
                    open={picking}
                    onOpenChange={setPicking}
                    exclude={underlyings.map(({ symbol }) => symbol)}
                    onSelect={(item) => actions.add(item.symbol)}
                />
            </CardContent>
        </Card>
    )
}
