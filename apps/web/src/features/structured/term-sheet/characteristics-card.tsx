import { useTranslations } from "next-intl"
import { DetailRow } from "@/components/detail-row"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { useFormatters } from "@/lib/format"
import type { TermSheet } from "../types"
import { currencyOf, symbolsOf } from "../utils"

/**
 * Carte « Caractéristiques » de la term sheet (22, maquette 40) : ce que le produit promet, lu dans ses termes figés et son résultat (type,
 * sous-jacents, devise, nominal, dates, protection, participation ou coupon, barrières, prix client, émetteur fictif). Lecture seule.
 */
export function CharacteristicsCard({ sheet }: { sheet: TermSheet }) {
    const f = useFormatters()
    const t = useTranslations("pages.structured")
    const s = useTranslations("pages.structured.termSheet.characteristics")
    const { input, result } = sheet
    const currency = currencyOf(input)
    const basket = input.basket ? ` ${t(`underlyings.modesShort.${input.basket.mode}`)}` : ""

    return (
        <Card className="h-full">
            <CardHeader>
                <CardTitle>{s("title")}</CardTitle>
                <CardDescription>{s("description")}</CardDescription>
            </CardHeader>
            <CardContent>
                <dl className="flex flex-col">
                    <DetailRow label={s("type")} divided>
                        {t(`products.${input.product}`)}
                        {basket}
                    </DetailRow>
                    <DetailRow label={s("underlyings")} divided>
                        {symbolsOf(input).join(", ")}
                    </DetailRow>
                    <DetailRow label={s("currency")} divided>
                        {currency}
                    </DetailRow>
                    <DetailRow label={s("nominal")} divided>
                        {f.formatPrice(input.nominal, currency)}
                    </DetailRow>
                    <DetailRow label={s("startDate")} divided>
                        {f.formatDay(input.valueDate)}
                    </DetailRow>
                    <DetailRow label={s("maturity")} divided>
                        {s("maturityValue", { years: input.maturityYears })}
                    </DetailRow>
                    {input.product === "CAPITAL_GUARANTEED" && result.product === "CAPITAL_GUARANTEED" && (
                        <>
                            <DetailRow label={s("protection")} divided>
                                {s("protectionValue", { guarantee: f.formatRate(input.guarantee) })}
                            </DetailRow>
                            <DetailRow label={s("participation")} divided>
                                {s("participationValue", { participation: f.formatRate(result.participation) })}
                            </DetailRow>
                        </>
                    )}
                    {input.product === "AUTOCALLABLE" && (
                        <DetailRow label={s("barriers")} divided>
                            {s("barriersValue", {
                                recall: f.formatRate(input.recallLevel),
                                protection: f.formatRate(input.protectionBarrier),
                            })}
                        </DetailRow>
                    )}
                    {result.product !== "CAPITAL_GUARANTEED" && result.couponRate != null && (
                        <DetailRow label={s("coupon")} divided>
                            {s("couponValue", { coupon: f.formatPercent1(result.couponRate) })}
                        </DetailRow>
                    )}
                    <DetailRow label={s("clientPrice")} divided>
                        {f.formatPrice(result.clientPrice, currency)}
                    </DetailRow>
                    <DetailRow label={s("issuer")}>{s("issuerValue")}</DetailRow>
                </dl>
            </CardContent>
        </Card>
    )
}
