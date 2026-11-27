"use client"

import { Search, X } from "lucide-react"
import { useTranslations } from "next-intl"
import { useState } from "react"
import { useFormContext, useWatch } from "react-hook-form"
import { AppField } from "@/components/form/field"
import { NumberField } from "@/components/form/fields/number-field"
import { SymbolPicker } from "@/components/symbol-picker"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { useBasketActions } from "./basket-actions"
import { BASKET_SIZE } from "./constants"
import type { StructuredFormValues } from "./schema"

/** Ligne de sous-jacent : le symbole (ouvre la recherche pour le remplacer), son niveau initial modifiable, retrait. */
function UnderlyingRow({ index, symbol, removable }: { index: number; symbol: string; removable: boolean }) {
    const t = useTranslations("pages.structured.underlyings")
    const form = useFormContext<StructuredFormValues>()
    const actions = useBasketActions(form)
    const [picking, setPicking] = useState(false)
    const symbols = useWatch({ control: form.control, name: "underlyings" }).map((underlying) => underlying.symbol)

    return (
        <div className="grid grid-cols-[1fr_8rem_auto] items-end gap-4">
            <AppField<StructuredFormValues>
                name={`underlyings.${index}.symbol`}
                label={index === 0 ? t("symbol") : undefined}
            >
                {({ field }) => (
                    <Button
                        type="button"
                        variant="outline"
                        id={field.name}
                        className="w-full justify-between"
                        onClick={() => setPicking(true)}
                    >
                        {symbol}
                        <Search />
                    </Button>
                )}
            </AppField>
            <NumberField<StructuredFormValues>
                name={`underlyings.${index}.spot`}
                label={index === 0 ? t("initialLevel") : undefined}
            />
            <Button
                type="button"
                variant="ghost"
                size="icon"
                disabled={!removable}
                aria-label={t("remove", { symbol })}
                onClick={() => actions.remove(index)}
            >
                <X />
            </Button>
            <SymbolPicker
                open={picking}
                onOpenChange={setPicking}
                exclude={symbols}
                onSelect={(item) => actions.replace(index, item.symbol)}
            />
        </div>
    )
}

/** Carte « Sous-jacents » : recherche de symbole et niveau initial (dernier cours coté, modifiable) de chaque sous-jacent. */
export function UnderlyingsCard() {
    const t = useTranslations("pages.structured.underlyings")
    const underlyings = useWatch<StructuredFormValues, "underlyings">({ name: "underlyings" })

    return (
        <Card>
            <CardHeader>
                <CardTitle>{t("list.title")}</CardTitle>
                <CardDescription>{t("list.description")}</CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col gap-4">
                {underlyings.map(({ symbol }, index) => (
                    <UnderlyingRow
                        key={symbol}
                        index={index}
                        symbol={symbol}
                        removable={underlyings.length > BASKET_SIZE.min}
                    />
                ))}
            </CardContent>
        </Card>
    )
}
