"use client"

import { useTranslations } from "next-intl"
import { CartesianGrid, Line, LineChart, ReferenceLine, XAxis, YAxis } from "recharts"
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { type ChartConfig, ChartContainer } from "@/components/ui/chart"
import { useFormatters } from "@/lib/format"
import { PAYOFF_COLORS } from "./constants"
import { useStructuredNotes } from "./notes"
import type { StructuredInput, StructuredResult } from "./types"
import { currencyOf, payoffRows } from "./utils"

// Repères de l'axe des variations du sous-jacent (ratios), lus par la maquette : de −50 % à +60 %
const PAYOFF_TICKS = [-0.5, -0.25, 0, 0.25, 0.6]

const config = {
    payoff: { color: PAYOFF_COLORS.product },
    underlying: { color: PAYOFF_COLORS.underlying },
} satisfies ChartConfig

// Courbes du montant reçu et du sous-jacent détenu en direct, sur l'axe des variations du sous-jacent
function PayoffPlot({ result, input }: { result: StructuredResult; input: StructuredInput }) {
    const f = useFormatters()

    return (
        <ChartContainer config={config} className="aspect-auto h-64 w-full">
            <LineChart
                data={payoffRows(result.payoff, input.nominal)}
                margin={{ top: 16, right: 16, bottom: 0, left: 0 }}
            >
                <CartesianGrid vertical={false} />
                <XAxis
                    type="number"
                    dataKey="underlyingChange"
                    domain={["dataMin", "dataMax"]}
                    tickLine={false}
                    axisLine={false}
                    ticks={PAYOFF_TICKS}
                    tickFormatter={(change) => f.formatRate(change)}
                />
                <YAxis
                    width={64}
                    tickLine={false}
                    axisLine={false}
                    domain={["auto", "auto"]}
                    tickFormatter={(v) => f.formatWholePrice(v, currencyOf(input))}
                />
                <ReferenceLine x={0} stroke="var(--muted-foreground)" strokeDasharray="4 4" />
                <Line
                    dataKey="underlying"
                    stroke={PAYOFF_COLORS.underlying}
                    strokeDasharray="4 4"
                    strokeWidth={1.5}
                    dot={false}
                    isAnimationActive={false}
                />
                <Line
                    dataKey="payoff"
                    stroke={PAYOFF_COLORS.product}
                    strokeWidth={2}
                    dot={false}
                    isAnimationActive={false}
                />
            </LineChart>
        </ChartContainer>
    )
}

/** Carte « Payoff à l'échéance » (maquette 39) : montant reçu pour le nominal selon la variation du sous-jacent, face au sous-jacent détenu en direct (pointillés). */
export function PayoffCard({ result, input }: { result: StructuredResult; input: StructuredInput }) {
    const f = useFormatters()
    const t = useTranslations("pages.structured")
    const notes = useStructuredNotes()

    return (
        <Card>
            <CardHeader>
                <CardTitle>{t("payoff.title")}</CardTitle>
                <CardDescription>
                    {t("payoff.subtitle", { nominal: f.formatPrice(input.nominal, currencyOf(input)) })}
                </CardDescription>
                <CardAction className="col-start-1 row-start-3 flex flex-wrap justify-self-start gap-x-4 gap-y-1 pt-2 text-small text-muted-foreground sm:col-start-2 sm:row-start-1 sm:justify-self-end sm:pt-0">
                    <span className="flex items-center gap-1.5">
                        <span className="size-2 rounded-full" style={{ backgroundColor: PAYOFF_COLORS.product }} />
                        {t(`products.${result.product}`)}
                    </span>
                    <span className="flex items-center gap-1.5">
                        <span className="h-0.5 w-3" style={{ backgroundColor: PAYOFF_COLORS.underlying }} />
                        {t("payoff.underlying")}
                    </span>
                </CardAction>
            </CardHeader>
            <CardContent className="flex flex-col gap-3">
                <PayoffPlot result={result} input={input} />
                <p className="text-small text-muted-foreground">{notes.payoff(result, input)}</p>
            </CardContent>
        </Card>
    )
}
