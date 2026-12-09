"use client"

import { useTranslations } from "next-intl"
import { useWatch } from "react-hook-form"
import { NumberField } from "@/components/form/fields/number-field"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { useFormatters } from "@/lib/format"
import type { StructuredFormValues } from "./schema"

/** Carte « Dividendes et sources » (étape 4) : dividende continu modifiable, source de la volatilité et niveau initial de chaque sous-jacent. */
export function DividendsCard() {
    const t = useTranslations("pages.structured.marketStep")
    const f = useFormatters()
    const underlyings = useWatch<StructuredFormValues, "underlyings">({ name: "underlyings" })

    return (
        <Card className="xl:col-span-2">
            <CardHeader>
                <CardTitle>{t("dividends.title")}</CardTitle>
                <CardDescription>{t("dividends.description")}</CardDescription>
            </CardHeader>
            <CardContent>
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>{t("dividends.underlying")}</TableHead>
                            <TableHead>{t("dividends.dividend")}</TableHead>
                            <TableHead>{t("dividends.source")}</TableHead>
                            <TableHead className="text-right">{t("dividends.initial")}</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {underlyings.map(({ symbol, currency, spot, volatilitySource }, index) => (
                            <TableRow key={symbol}>
                                <TableCell className="text-body-medium">{symbol}</TableCell>
                                <TableCell className="w-40">
                                    <NumberField<StructuredFormValues> name={`underlyings.${index}.dividendYield`} />
                                </TableCell>
                                <TableCell>
                                    <Badge variant="outline">{t(`volatility.${volatilitySource}`)}</Badge>
                                </TableCell>
                                <TableCell className="text-right">{f.formatPrice(spot, currency)}</TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </CardContent>
        </Card>
    )
}
