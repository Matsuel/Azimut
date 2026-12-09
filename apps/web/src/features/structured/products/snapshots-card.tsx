"use client"

import { useTranslations } from "next-intl"
import { CartesianGrid, Line, LineChart, ReferenceLine, XAxis, YAxis } from "recharts"
import { InfoHint } from "@/components/info-hint"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { type ChartConfig, ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart"
import { useFormatters } from "@/lib/format"
import { PAYOFF_COLORS } from "../constants"
import type { StructuredProductDto } from "../types"
import { eventDate, snapshotPoints } from "./sheet-utils"

const config = { value: { color: PAYOFF_COLORS.product } } satisfies ChartConfig

/**
 * Carte « Évolution des instantanés » (maquette 39.2) : juste valeur en base 100 à l'émission, un point par instantané. Repère rouge à la
 * première barrière touchée, vert au rappel (la courbe s'arrête alors, produit remboursé). Un seul point : message d'invitation à revaloriser.
 */
export function SnapshotsCard({ product }: { product: StructuredProductDto }) {
    const f = useFormatters()
    const t = useTranslations("pages.structured.sheet.snapshots")
    const points = snapshotPoints(product)
    const touchedOn = points.find(({ barrierTouched }) => barrierTouched)?.date ?? eventDate(product, "BARRIER_TOUCHED")
    const recalledOn = eventDate(product, "RECALLED")

    return (
        <Card>
            <CardHeader>
                <CardTitle>
                    <InfoHint entry="structuredSnapshots">{t("title")}</InfoHint>
                </CardTitle>
                <CardDescription>
                    {t(product.status === "REDEEMED" ? "descriptionRedeemed" : "description")}
                </CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col gap-4">
                {points.length < 2 ? (
                    <p className="text-small text-muted-foreground">{t("empty")}</p>
                ) : (
                    <ChartContainer config={config} className="aspect-auto h-72 w-full">
                        <LineChart data={points} margin={{ top: 16, right: 16, bottom: 0, left: 0 }}>
                            <CartesianGrid vertical={false} />
                            <XAxis dataKey="date" tickLine={false} axisLine={false} tickFormatter={f.formatDay} />
                            <YAxis
                                width={48}
                                tickLine={false}
                                axisLine={false}
                                domain={["auto", "auto"]}
                                tickFormatter={f.formatDecimal1}
                            />
                            <ReferenceLine y={100} stroke="var(--muted-foreground)" strokeDasharray="4 4" />
                            {touchedOn && (
                                <ReferenceLine x={touchedOn} stroke="var(--destructive)" strokeDasharray="4 4" />
                            )}
                            {recalledOn && (
                                <ReferenceLine x={recalledOn} stroke="var(--success)" strokeDasharray="4 4" />
                            )}
                            <ChartTooltip
                                cursor={false}
                                content={
                                    <ChartTooltipContent
                                        hideIndicator
                                        labelFormatter={(_, payload) => {
                                            const date = String(payload?.[0]?.payload.date)
                                            if (date === touchedOn) return t("barrier", { date: f.formatDay(date) })
                                            if (date === recalledOn) return t("recalled", { date: f.formatDay(date) })
                                            return f.formatDay(date)
                                        }}
                                        formatter={(value) => (
                                            <span className="text-body-medium">{f.formatDecimal1(Number(value))}</span>
                                        )}
                                    />
                                }
                            />
                            <Line
                                dataKey="value"
                                name={t("fairValue")}
                                stroke="var(--color-value)"
                                strokeWidth={2}
                                dot={{ r: 3 }}
                                isAnimationActive={false}
                            />
                        </LineChart>
                    </ChartContainer>
                )}
                <p className="text-small text-muted-foreground">{t("note")}</p>
            </CardContent>
        </Card>
    )
}
