"use client"

import { useTranslations } from "next-intl"
import { Dash } from "@/components/dash"
import { StateCard } from "@/components/state-card"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { useFormatters } from "@/lib/format"
import type { StructuredInput, StructuredResult } from "./types"
import { currencyOf } from "./utils"

// Colonnes de niveaux, dans l'ordre de la maquette : une colonne n'apparaît que si un sous-jacent a ce niveau (selon le produit)
const LEVEL_COLUMNS = ["strike", "recall", "protection"] as const

/** Carte « Niveaux en prix » (étape 3) : strike, rappel et protection de chaque sous-jacent en prix, ramenés du pourcentage par le moteur (D34), sans conversion côté web. */
export function LevelsCard({ result, input }: { result: StructuredResult | null; input: StructuredInput | null }) {
    const t = useTranslations("pages.structured.payoffStep.levels")
    const f = useFormatters()
    const levels = result?.levels
    if (!result || !input || !levels) return <StateCard message={t("pending")} />
    const currency = currencyOf(input)
    const columns = LEVEL_COLUMNS.filter((column) => levels.some((level) => level[column] !== undefined))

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
                            <TableHead>{t("underlying")}</TableHead>
                            <TableHead className="text-right">{t("initial")}</TableHead>
                            {columns.map((column) => (
                                <TableHead key={column} className="text-right">
                                    {t(column)}
                                </TableHead>
                            ))}
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {levels.map((level) => (
                            <TableRow key={level.symbol}>
                                <TableCell className="text-body-medium">{level.symbol}</TableCell>
                                <TableCell className="text-right">{f.formatPrice(level.initial, currency)}</TableCell>
                                {columns.map((column) => (
                                    <TableCell key={column} className="text-right">
                                        {level[column] === undefined ? (
                                            <Dash />
                                        ) : (
                                            f.formatPrice(level[column], currency)
                                        )}
                                    </TableCell>
                                ))}
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </CardContent>
        </Card>
    )
}
