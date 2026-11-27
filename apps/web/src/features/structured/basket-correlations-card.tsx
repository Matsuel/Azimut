"use client"

import { useTranslations } from "next-intl"
import { Dash } from "@/components/dash"
import { InfoHint } from "@/components/info-hint"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { CorrelationGrid } from "../risk/correlation-matrix"
import type { StructuredInput, StructuredResult } from "./types"

/**
 * Carte « Corrélations du panier » (étape 6) : la matrice que le moteur a utilisée (`result.correlations`, dans l'ordre du panier), en lecture ;
 * `<Dash />` pour un résultat antérieur qui ne la conserve pas. Rien pour un sous-jacent seul.
 */
export function BasketCorrelationsCard({ result, input }: { result: StructuredResult; input: StructuredInput }) {
    const t = useTranslations("pages.structured.resultStep.correlations")
    if (!input.basket) return null
    const symbols = input.basket.underlyings.map(({ symbol }) => symbol)

    return (
        <Card>
            <CardHeader>
                <CardTitle>
                    <InfoHint entry="structuredCorrelation">{t("title")}</InfoHint>
                </CardTitle>
                <CardDescription>{t("description")}</CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col gap-4">
                {result.correlations ? (
                    <>
                        <CorrelationGrid symbols={symbols} matrix={result.correlations} />
                        <p className="text-small text-muted-foreground">{t(`reading.${input.basket.mode}`)}</p>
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
