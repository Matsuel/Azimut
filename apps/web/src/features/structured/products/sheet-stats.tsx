import { useTranslations } from "next-intl"
import { Dash } from "@/components/dash"
import { InfoHint } from "@/components/info-hint"
import { StatCard } from "@/components/stat-card"
import { useFormatters } from "@/lib/format"
import type { StructuredProductDto } from "../types"
import { currencyOf } from "../utils"

/**
 * Compteurs de la fiche (maquette 39.2) : juste valeur du dernier instantané (à défaut, celle de l'émission), marge nette de l'émission, delta et
 * gain à date. Le delta et le gain ne sont pas conservés par les instantanés (TD-73) : `<Dash />` plutôt qu'une valeur recalculée par le web.
 */
export function SheetStats({ product }: { product: StructuredProductDto }) {
    const f = useFormatters()
    const t = useTranslations("pages.structured.sheet.stats")
    const currency = currencyOf(product.input)
    const snapshot = product.snapshots.at(-1)
    const fairValue = snapshot ?? product.result
    const risk = product.result?.risk

    return (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard
                label={<InfoHint entry="structuredFairValue">{t("fairValue")}</InfoHint>}
                value={fairValue ? f.formatPrice(fairValue.fairValue, currency) : <Dash />}
                caption={snapshot ? t("fairValueAt", { date: f.formatDay(snapshot.date) }) : t("fairValueIssue")}
                delta={fairValue ? f.formatPercent1(fairValue.fairValueRatio) : undefined}
            />
            <StatCard
                label={<InfoHint entry="structuredNetMargin">{t("netMargin")}</InfoHint>}
                value={risk ? f.formatPrice(risk.netMargin, currency) : <Dash />}
                caption={t("netMarginCaption")}
                delta={risk ? f.formatPercent1(risk.netMarginRatio) : undefined}
            />
            <StatCard
                label={<InfoHint entry="structuredDelta">{t("delta")}</InfoHint>}
                value={<Dash />}
                caption={t("deltaMissing")}
            />
            <StatCard
                label={<InfoHint entry="structuredGainToDate">{t("gain")}</InfoHint>}
                value={<Dash />}
                caption={t("gainMissing")}
            />
        </div>
    )
}
