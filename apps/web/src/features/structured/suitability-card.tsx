"use client"

import { useTranslations } from "next-intl"
import { InfoHint } from "@/components/info-hint"
import { StateCard } from "@/components/state-card"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { FIT_BADGES } from "./constants"
import type { StructuredSuitability } from "./types"

/** Carte « Produits envisagés » (étape 1) : adéquation de chaque produit au besoin et ses raisons, telles que classées par le backend (D32) ; le web n'en rend que le texte. */
export function SuitabilityCard({
    suitability,
    failed,
}: {
    suitability: StructuredSuitability | undefined
    failed: boolean
}) {
    const t = useTranslations("pages.structured.suitability")
    const tProducts = useTranslations("pages.structured.products")

    if (!suitability) return <StateCard error={failed} message={t(failed ? "error" : "loading")} />
    return (
        <Card>
            <CardHeader>
                <CardTitle>{t("title")}</CardTitle>
                <CardDescription>{t("description")}</CardDescription>
            </CardHeader>
            <CardContent>
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>{t("product")}</TableHead>
                            <TableHead>
                                <InfoHint entry="structuredSuitability">{t("fit")}</InfoHint>
                            </TableHead>
                            <TableHead>{t("why")}</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {suitability.products.map(({ product, fit, reasons }) => (
                            <TableRow key={product}>
                                <TableCell className="text-body-medium">{tProducts(product)}</TableCell>
                                <TableCell>
                                    <Badge variant={FIT_BADGES[fit].variant}>{t(`fits.${fit}`)}</Badge>
                                </TableCell>
                                <TableCell className="whitespace-normal text-muted-foreground">
                                    {reasons.map((reason) => t(`reasons.${reason}`)).join(" · ")}
                                </TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </CardContent>
        </Card>
    )
}
