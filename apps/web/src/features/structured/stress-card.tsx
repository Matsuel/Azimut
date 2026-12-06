"use client"

import { useTranslations } from "next-intl"
import { Dash } from "@/components/dash"
import { InfoHint } from "@/components/info-hint"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { useFormatters } from "@/lib/format"
import { trendOf, trendStyles } from "@/lib/trend"
import { STRESS_HINTS } from "./constants"
import type { StructuredInput, StructuredStress, StructuredStressRow } from "./types"
import { currencyOf, stressValues } from "./utils"

function StressRow({ row, input }: { row: StructuredStressRow; input: StructuredInput }) {
    const f = useFormatters()
    const t = useTranslations("pages.structured.stress")
    const values = stressValues(f, row)
    const available = row.status === "OK" && row.price !== null && row.changeRatio !== null

    return (
        <TableRow variant="static" className="h-11">
            <TableCell className="text-body-semibold">
                <InfoHint entry={STRESS_HINTS[row.id]}>{t(`label.${row.id}`, values)}</InfoHint>
            </TableCell>
            <TableCell>{available ? t(`definition.${row.id}`, values) : t("unavailable")}</TableCell>
            <TableCell className="text-right">
                {available ? f.formatPrice(row.price!, currencyOf(input)) : <Dash />}
            </TableCell>
            <TableCell className={`text-right ${available ? trendStyles[trendOf(row.changeRatio!)].text : ""}`}>
                {available ? f.formatRatio(row.changeRatio!) : <Dash />}
            </TableCell>
        </TableRow>
    )
}

/**
 * Carte « Stress · quatre scénarios fixes » (22, maquette 40) : une ligne par choc (marché, volatilité, taux, temps) avec sa définition, le prix
 * du produit après le choc et sa variation, puis la référence sans choc. Valeurs de l'engine, conditions offertes fixes ; un scénario
 * `UNAVAILABLE` affiche « Non disponible » et des tirets. `<Dash />` et un message pour un résultat antérieur sans stress.
 */
export function StressCard({ stress, input }: { stress: StructuredStress | undefined; input: StructuredInput }) {
    const f = useFormatters()
    const t = useTranslations("pages.structured.stress")

    return (
        <Card className="h-full">
            <CardHeader>
                <CardTitle>{t("title")}</CardTitle>
                <CardDescription>{t("description")}</CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col gap-4">
                {stress ? (
                    <>
                        <Table>
                            <TableHeader>
                                <TableRow variant="static">
                                    <TableHead variant="caption">{t("columns.scenario")}</TableHead>
                                    <TableHead variant="caption">{t("columns.definition")}</TableHead>
                                    <TableHead variant="caption" className="text-right">
                                        {t("columns.price")}
                                    </TableHead>
                                    <TableHead variant="caption" className="text-right">
                                        {t("columns.change")}
                                    </TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {stress.scenarios.map((row) => (
                                    <StressRow key={row.id} row={row} input={input} />
                                ))}
                                <TableRow variant="static" className="h-11 text-muted-foreground">
                                    <TableCell>{t("reference")}</TableCell>
                                    <TableCell>{t("noShock")}</TableCell>
                                    <TableCell className="text-right">
                                        {f.formatPrice(stress.reference, currencyOf(input))}
                                    </TableCell>
                                    <TableCell className="text-right">
                                        <Dash />
                                    </TableCell>
                                </TableRow>
                            </TableBody>
                        </Table>
                        <p className="text-small text-muted-foreground">{t("note")}</p>
                    </>
                ) : (
                    <p className="flex items-center gap-2 text-small text-muted-foreground">
                        <Dash />
                        {t("missing")}
                    </p>
                )}
            </CardContent>
        </Card>
    )
}
