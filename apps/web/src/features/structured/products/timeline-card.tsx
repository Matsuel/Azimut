import { useTranslations } from "next-intl"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { useFormatters } from "@/lib/format"
import type { StructuredProductDto } from "../types"
import { currencyOf } from "../utils"
import { type TimelineRow, timelineRows } from "./sheet-utils"

// Variante du badge de statut d'une ligne : vert pour un rappel, rouge pour une barrière touchée, contour pour le reste
const STATUS_VARIANTS = {
    past: "secondary",
    upcoming: "secondary",
    notRecalled: "outline",
    recalled: "success",
    barrierTouched: "destructive",
    redeemed: "outline",
} as const satisfies Record<TimelineRow["status"], "secondary" | "outline" | "success" | "destructive">

/**
 * Carte « Chronologie du contrat » (maquette 39.2) : émission, observations, échéance, barrière touchée et remboursement, par date, avec leur
 * statut. Construite des dates du résultat et des événements reçus ; le pire sous-jacent par observation et les flux payés n'étant pas conservés,
 * le détail ne les cite pas.
 */
export function TimelineCard({ product }: { product: StructuredProductDto }) {
    const f = useFormatters()
    const t = useTranslations("pages.structured.sheet.timeline")
    const currency = currencyOf(product.input)
    const detail = (row: TimelineRow) =>
        t(`details.${row.kind}`, {
            price: f.formatPrice(product.result?.clientPrice ?? product.input.nominal, currency),
            nominal: f.formatPrice(product.input.nominal, currency),
            recall: f.formatRate(row.recallLevel ?? 0),
            coupon: f.formatRate(row.cumulativeCoupon ?? 0),
        })

    return (
        <Card>
            <CardHeader>
                <CardTitle>{t("title")}</CardTitle>
                <CardDescription>{t("description")}</CardDescription>
            </CardHeader>
            <CardContent>
                <Table>
                    <TableHeader>
                        <TableRow variant="static">
                            <TableHead variant="caption">{t("date")}</TableHead>
                            <TableHead variant="caption">{t("event")}</TableHead>
                            <TableHead variant="caption">{t("detail")}</TableHead>
                            <TableHead variant="caption" className="text-right">
                                {t("status")}
                            </TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {timelineRows(product).map((row) => (
                            <TableRow key={row.key} variant="static" className="h-11">
                                <TableCell>{f.formatDay(row.date)}</TableCell>
                                <TableCell className="text-body-semibold">
                                    {t(`kind.${row.kind}`, { index: row.index ?? 0 })}
                                </TableCell>
                                <TableCell>{detail(row)}</TableCell>
                                <TableCell className="text-right">
                                    <Badge variant={STATUS_VARIANTS[row.status]}>{t(`statuses.${row.status}`)}</Badge>
                                </TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </CardContent>
        </Card>
    )
}
