"use client"

import { useTranslations } from "next-intl"
import { Dash } from "@/components/dash"
import { StateCard } from "@/components/state-card"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { useFormatters } from "@/lib/format"
import { cn } from "@/lib/utils"
import { TRADE_OFF_BADGES } from "./badges"
import type { StructuredInput, StructuredResult, StructuredTradeOffRow } from "./types"
import { currencyOf } from "./utils"

// Colonnes de condition offerte selon le produit : participation (capital garanti), coupon de période puis annuel (autocallable), annuel seul (reverse convertible)
function conditionColumns(product: StructuredResult["product"]) {
    if (product === "CAPITAL_GUARANTEED") return ["participation"] as const
    return product === "AUTOCALLABLE" ? (["periodCoupon", "couponRate"] as const) : (["couponRate"] as const)
}

type ConditionColumn = ReturnType<typeof conditionColumns>[number]

// Condition offerte d'une ligne : le pourcentage du moteur, ou « négatif » (inatteignable) sans prix ni participation
function ConditionCell({
    row,
    column,
    negative,
}: {
    row: StructuredTradeOffRow
    column: ConditionColumn
    negative: string
}) {
    const f = useFormatters()
    const value = row[column]
    if (value !== undefined) return f.formatPercent2(value)
    return column === "participation" ? <Dash /> : <span className="text-destructive">{negative}</span>
}

/** Carte « Compromis marge · coupon » (étape 5) : ce que le moteur offrirait pour d'autres marges, mêmes hypothèses de marché (D33) ; une marge inatteignable est dite, sans prix. */
export function TradeOffCard({ result, input }: { result: StructuredResult | null; input: StructuredInput | null }) {
    const t = useTranslations("pages.structured.marginStep.tradeOff")
    const f = useFormatters()
    if (!result?.tradeOff || !input) return <StateCard message={t("pending")} />
    const frequency = ("observationFrequency" in input && input.observationFrequency) || "ANNUAL"
    // Coupon par période et coupon annuel se confondent en fréquence annuelle : une seule colonne
    const columns = conditionColumns(result.product).filter(
        (column) => frequency !== "ANNUAL" || column !== "periodCoupon",
    )
    const heading = (column: (typeof columns)[number]) =>
        column === "periodCoupon"
            ? t(`periodCoupon.${frequency}`)
            : t(column === "couponRate" ? "annualCoupon" : "participation")
    return (
        <Card className="xl:col-span-2">
            <CardHeader>
                <CardTitle>{t("title")}</CardTitle>
                <CardDescription>{t("description")}</CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col gap-3">
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>{t("margin")}</TableHead>
                            <TableHead className="text-right">{t("fairValue")}</TableHead>
                            {columns.map((column) => (
                                <TableHead key={column} className="text-right">
                                    {heading(column)}
                                </TableHead>
                            ))}
                            <TableHead className="text-right">{t("status")}</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {result.tradeOff.map((row) => (
                            <TableRow key={row.targetMargin} className={cn(row.status === "SELECTED" && "bg-muted")}>
                                <TableCell className="text-body-medium">
                                    {row.status === "SELECTED"
                                        ? t("target", { margin: f.formatPercent1(row.targetMargin) })
                                        : f.formatPercent1(row.targetMargin)}
                                </TableCell>
                                <TableCell className="text-right">
                                    {f.formatPrice(row.fairValue, currencyOf(input))}
                                </TableCell>
                                {columns.map((column) => (
                                    <TableCell key={column} className="text-right">
                                        <ConditionCell row={row} column={column} negative={t("negative")} />
                                    </TableCell>
                                ))}
                                <TableCell className="text-right">
                                    <Badge variant={TRADE_OFF_BADGES[row.status].variant}>
                                        {t(`statuses.${row.status}`)}
                                    </Badge>
                                </TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
                <p className="text-small text-muted-foreground">{t("note")}</p>
            </CardContent>
        </Card>
    )
}
