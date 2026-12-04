import { useTranslations } from "next-intl"
import { Dash } from "@/components/dash"
import { InfoHint } from "@/components/info-hint"
import { StatCard } from "@/components/stat-card"
import { useFormatters } from "@/lib/format"
import { toneOf } from "@/lib/trend"
import type { TermSheet } from "../types"
import { currencyOf, stressValues } from "../utils"

/**
 * Quatre cartes de synthèse de la term sheet (22, maquette 40) : juste valeur, prix client, marge et pire stress, valeurs du résultat telles
 * que reçues. Le pire stress est celui que l'API désigne (`worstStress`) ; `<Dash />` sans stress ou si aucun choc ne baisse la valeur.
 */
export function TermSheetStats({ sheet }: { sheet: TermSheet }) {
    const f = useFormatters()
    const t = useTranslations("pages.structured.termSheet.stats")
    const s = useTranslations("pages.structured.stress")
    const { result, input } = sheet
    const currency = currencyOf(input)
    const worst = result.stress?.scenarios.find(({ id }) => id === sheet.worstStress)

    return (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard
                label={<InfoHint entry="structuredFairValue">{t("fairValue")}</InfoHint>}
                value={f.formatPrice(result.fairValue, currency)}
                delta={f.formatPercent1(result.fairValueRatio)}
                caption={t("fairValueCaption", { date: f.formatDay(input.valueDate) })}
            />
            <StatCard
                label={<InfoHint entry="structuredClientPrice">{t("clientPrice")}</InfoHint>}
                value={f.formatPrice(result.clientPrice, currency)}
                delta={t("clientRatio")}
                caption={t("clientPriceCaption", { nominal: f.formatPrice(input.nominal, currency) })}
            />
            <StatCard
                label={<InfoHint entry="structuredMargin">{t("margin")}</InfoHint>}
                value={f.formatPrice(result.margin, currency)}
                delta={f.formatPercent1(result.marginRatio)}
                caption={t("marginCaption")}
            />
            <StatCard
                label={<InfoHint entry="structuredWorstStress">{t("worstStress")}</InfoHint>}
                value={worst?.changeRatio == null ? <Dash /> : f.formatRatio(worst.changeRatio)}
                delta={worst && s(`short.${worst.id}`)}
                tone={worst?.changeRatio == null ? "neutral" : toneOf(worst.changeRatio)}
                caption={
                    worst?.price == null
                        ? t("worstStressNone")
                        : t("worstStressCaption", {
                              price: f.formatPrice(worst.price, currency),
                              shock: s(`label.${worst.id}`, stressValues(f, worst)),
                          })
                }
            />
        </div>
    )
}
