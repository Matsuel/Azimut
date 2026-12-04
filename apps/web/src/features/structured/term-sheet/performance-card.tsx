import { useTranslations } from "next-intl"
import { Dash } from "@/components/dash"
import { InfoHint } from "@/components/info-hint"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { useFormatters } from "@/lib/format"
import { PERFORMANCE_HINTS } from "../constants"
import type { TermSheet } from "../types"
import { currencyOf } from "../utils"

/**
 * Carte « Scénarios de performance à l'échéance » (22, D4, maquette 40) : trois niveaux finaux fixes du sous-jacent (−20 %, +10 %, +40 %), le
 * remboursement, la durée détenue et le rendement annuel, tels que calculés par l'engine. `<Dash />` et un message pour un résultat antérieur.
 */
export function PerformanceCard({ sheet }: { sheet: TermSheet }) {
    const f = useFormatters()
    const t = useTranslations("pages.structured.termSheet.performance")
    const currency = currencyOf(sheet.input)
    const rows = sheet.result.performance

    return (
        <Card className="h-full">
            <CardHeader>
                <CardTitle>{t("title")}</CardTitle>
                <CardDescription>{t("description")}</CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col gap-4">
                {rows ? (
                    <>
                        <Table>
                            <TableHeader>
                                <TableRow variant="static">
                                    <TableHead variant="caption">{t("columns.scenario")}</TableHead>
                                    <TableHead variant="caption" className="text-right">
                                        {t("columns.underlying")}
                                    </TableHead>
                                    <TableHead variant="caption" className="text-right">
                                        {t("columns.redemption")}
                                    </TableHead>
                                    <TableHead variant="caption" className="text-right">
                                        {t("columns.duration")}
                                    </TableHead>
                                    <TableHead variant="caption" className="text-right">
                                        {t("columns.annual")}
                                    </TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {rows.map(({ id, underlyingChange, years, redemption, annualReturn }) => (
                                    <TableRow key={id} variant="static" className="h-11">
                                        <TableCell>
                                            <Badge variant={id === "FAVORABLE" ? "success" : "outline"}>
                                                <InfoHint entry={PERFORMANCE_HINTS[id]}>
                                                    {t(`scenarios.${id}`)}
                                                </InfoHint>
                                            </Badge>
                                        </TableCell>
                                        <TableCell className="text-right">{f.formatRatio(underlyingChange)}</TableCell>
                                        <TableCell className="text-right">
                                            {f.formatPrice(redemption, currency)}
                                        </TableCell>
                                        <TableCell className="text-right">{f.formatYears(years)}</TableCell>
                                        <TableCell className="text-right">{f.formatRatio(annualReturn)}</TableCell>
                                    </TableRow>
                                ))}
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
