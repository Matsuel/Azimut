"use client"

import { useTranslations } from "next-intl"
import { Dash } from "@/components/dash"
import { InfoHint } from "@/components/info-hint"
import { StatCard } from "@/components/stat-card"
import { useFormatters } from "@/lib/format"
import type { StructuredInput, StructuredResult } from "./types"
import { currencyOf } from "./utils"

type StructuredCardsProps = {
    result: StructuredResult | null // dernier résultat du moteur ; absent avant le premier calcul : les cartes affichent un tiret
    input: StructuredInput | null
}

/** Quatrième carte : condition offerte au client, déduite de la marge cible par le moteur (D12) : participation du capital garanti, coupon sinon. */
function OfferedCard({ result, input }: StructuredCardsProps) {
    const f = useFormatters()
    const t = useTranslations("pages.structured.cards")
    const label = <InfoHint entry="structuredOfferedCoupon">{t("offered")}</InfoHint>

    if (result?.product === "CAPITAL_GUARANTEED") {
        return (
            <StatCard
                label={label}
                value={f.formatRate(result.participation)}
                delta={t("participationBadge")}
                caption={t("offeredCaption")}
            />
        )
    }
    const coupon = result?.couponRate
    const period = result?.product === "AUTOCALLABLE" ? result.periodCoupon : undefined
    const frequency = input?.product === "AUTOCALLABLE" ? (input.observationFrequency ?? "ANNUAL") : "ANNUAL"
    return (
        <StatCard
            label={label}
            value={
                coupon == null ? (
                    <Dash />
                ) : (
                    `${f.formatPercent2(period ?? coupon)} / ${t(`periodUnit.${period == null ? "ANNUAL" : frequency}`)}`
                )
            }
            delta={coupon == null ? undefined : t("perYear", { annual: f.formatPercent1(coupon) })}
            caption={t("offeredCaption")}
        />
    )
}

/** Quatre `StatCard` toujours visibles (maquette 39 v3) : juste valeur, prix client, marge et condition offerte, telles que reçues du moteur (aucun calcul côté web). */
export function StructuredCards({ result, input }: StructuredCardsProps) {
    const f = useFormatters()
    const t = useTranslations("pages.structured.cards")
    const money = (value: number) => (result && input ? f.formatPrice(value, currencyOf(input)) : <Dash />)

    return (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard
                label={<InfoHint entry="structuredFairValue">{t("fairValue")}</InfoHint>}
                value={money(result?.fairValue ?? 0)}
                delta={result && f.formatPercent1(result.fairValueRatio)}
                caption={t("fairValueCaption")}
            />
            <StatCard
                label={<InfoHint entry="structuredClientPrice">{t("clientPrice")}</InfoHint>}
                value={money(result?.clientPrice ?? 0)}
                delta={result && t("clientRatio")}
                caption={t("clientCaption")}
            />
            <StatCard
                label={<InfoHint entry="structuredMargin">{t("margin")}</InfoHint>}
                value={money(result?.margin ?? 0)}
                delta={result && f.formatPercent1(result.marginRatio)}
                caption={t("marginCaption")}
            />
            <OfferedCard result={result} input={input} />
        </div>
    )
}
