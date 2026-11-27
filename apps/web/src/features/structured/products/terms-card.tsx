import { useTranslations } from "next-intl"
import { Dash } from "@/components/dash"
import { DetailRow } from "@/components/detail-row"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { useFormatters } from "@/lib/format"
import type { StructuredProductDto } from "../types"
import { currencyOf, symbolsOf } from "../utils"

/**
 * Carte « Termes du contrat » (maquette 39.2) : les termes figés du produit (type, sous-jacents, nominal, observation, barrières) et, du
 * dernier résultat, prix client, marge et condition offerte (`<Dash />` sans résultat rattaché). Lecture seule : aucune valeur calculée.
 */
export function TermsCard({ product }: { product: StructuredProductDto }) {
    const f = useFormatters()
    const t = useTranslations("pages.structured")
    const s = useTranslations("pages.structured.sheet.terms")
    const { input, result } = product
    const currency = currencyOf(input)
    const basket = input.basket ? ` ${t(`underlyings.modesShort.${input.basket.mode}`)}` : ""
    const coupon =
        result && result.product !== "CAPITAL_GUARANTEED" && result.couponRate != null
            ? s("couponValue", { coupon: f.formatPercent1(result.couponRate) })
            : null

    return (
        <Card>
            <CardHeader>
                <CardTitle>{s("title")}</CardTitle>
                <CardDescription>{s("description")}</CardDescription>
            </CardHeader>
            <CardContent>
                <dl className="flex flex-col">
                    <DetailRow label={s("product")} divided>
                        {t(`products.${input.product}`)}
                        {basket}
                    </DetailRow>
                    <DetailRow label={s("underlyings")} divided>
                        {symbolsOf(input).join(", ")}
                    </DetailRow>
                    <DetailRow label={s("nominal")} divided>
                        {s("nominalValue", {
                            nominal: f.formatPrice(input.nominal, currency),
                            years: input.maturityYears,
                        })}
                    </DetailRow>
                    {input.product === "AUTOCALLABLE" && (
                        <>
                            <DetailRow label={s("observation")} divided>
                                {s("observationValue", {
                                    frequency: t(`form.frequencies.${input.observationFrequency ?? "ANNUAL"}`),
                                    memory: s(input.memoryCoupon === false ? "memoryOff" : "memoryOn"),
                                    nonCall: s("nonCallCount", { count: input.nonCallObservations ?? 0 }),
                                })}
                            </DetailRow>
                            <DetailRow label={s("barriers")} divided>
                                {s("barriersValue", {
                                    recall: f.formatRate(input.recallLevel),
                                    protection: f.formatRate(input.protectionBarrier),
                                })}
                            </DetailRow>
                        </>
                    )}
                    <DetailRow label={s("price")} divided>
                        {result ? (
                            s("priceValue", {
                                price: f.formatPrice(result.clientPrice, currency),
                                margin: f.formatPercent1(result.marginRatio),
                            })
                        ) : (
                            <Dash />
                        )}
                    </DetailRow>
                    {result?.product === "CAPITAL_GUARANTEED" ? (
                        <DetailRow label={s("participation")}>{f.formatRate(result.participation)}</DetailRow>
                    ) : (
                        <DetailRow label={s("coupon")}>{coupon ?? <Dash />}</DetailRow>
                    )}
                </dl>
            </CardContent>
        </Card>
    )
}
