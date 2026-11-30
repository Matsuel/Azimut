"use client"

import { useTranslations } from "next-intl"
import { Dash } from "@/components/dash"
import { InfoHint } from "@/components/info-hint"
import { StatCard } from "@/components/stat-card"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { useFormatters } from "@/lib/format"
import type { StructuredInput, StructuredResult } from "./types"
import { currencyOf } from "./utils"

// Tableau delta et vega par sous-jacent, en devise : valeurs de l'engine, signées
function SensitivitiesTable({ result, input }: { result: StructuredResult; input: StructuredInput }) {
    const f = useFormatters()
    const t = useTranslations("pages.structured.resultStep.risk")
    const currency = currencyOf(input)

    return (
        <Table>
            <TableHeader>
                <TableRow variant="static">
                    <TableHead variant="caption">{t("underlying")}</TableHead>
                    <TableHead variant="caption" className="text-right">
                        <InfoHint entry="structuredDelta">{t("delta")}</InfoHint>
                    </TableHead>
                    <TableHead variant="caption" className="text-right">
                        <InfoHint entry="structuredVega">{t("vega")}</InfoHint>
                    </TableHead>
                </TableRow>
            </TableHeader>
            <TableBody>
                {result.risk?.underlyings.map(({ symbol, delta, vega }) => (
                    <TableRow key={symbol} variant="static" className="h-11">
                        <TableCell className="text-body-semibold">{symbol}</TableCell>
                        <TableCell className="text-right">{f.formatPrice(delta, currency)}</TableCell>
                        <TableCell className="text-right">{f.formatPrice(vega, currency)}</TableCell>
                    </TableRow>
                ))}
            </TableBody>
        </Table>
    )
}

/**
 * Carte « Risque du produit » (étape 6, D20) : delta et vega de chaque sous-jacent, sensibilité à +10 points de corrélation (panier),
 * coût de couverture et marge nette, tels que reçus de l'engine. `<Dash />` et un message pour un résultat antérieur sans risque.
 */
export function RiskCard({ result, input }: { result: StructuredResult; input: StructuredInput }) {
    const f = useFormatters()
    const t = useTranslations("pages.structured.resultStep.risk")
    const currency = currencyOf(input)
    const { risk } = result

    return (
        <Card>
            <CardHeader>
                <CardTitle>{t("title")}</CardTitle>
                <CardDescription>{t("description")}</CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col gap-4">
                {risk ? (
                    <>
                        <div className="grid gap-4 sm:grid-cols-3">
                            <StatCard
                                label={<InfoHint entry="structuredNetMargin">{t("netMargin")}</InfoHint>}
                                value={f.formatPrice(risk.netMargin, currency)}
                                caption={t("netMarginCaption", { ratio: f.formatPercent1(risk.netMarginRatio) })}
                            />
                            <StatCard
                                label={t("hedgingCost")}
                                value={f.formatPrice(risk.hedgingCost, currency)}
                                caption={t("hedgingCostCaption")}
                            />
                            <StatCard
                                label={<InfoHint entry="structuredCorrelationSensitivity">{t("correlation")}</InfoHint>}
                                value={
                                    risk.correlationSensitivity === null ? (
                                        <Dash />
                                    ) : (
                                        f.formatPrice(risk.correlationSensitivity, currency)
                                    )
                                }
                                caption={t(
                                    risk.correlationSensitivity === null ? "correlationSingle" : "correlationCaption",
                                )}
                            />
                        </div>
                        <SensitivitiesTable result={result} input={input} />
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
