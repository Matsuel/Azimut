"use client"

import { useTranslations } from "next-intl"
import { PageHeader } from "@/components/page-layout"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { useFormatters } from "@/lib/format"
import { STRUCTURED_STEPS, type StructuredStep } from "./constants"
import type { StructuredFormValues } from "./schema"
import { currencyOf } from "./utils"

type StructuredHeaderProps = {
    values: StructuredFormValues // saisie courante : la description reprend produit, sous-jacents et nominal
    step: StructuredStep
    valueDate: string | null // date de départ du calcul affiché (YYYY-MM-DD), absente avant un résultat
    onReset: () => void
}

/** En-tête de la page Structuration (maquette 39 v3) : titre, badge « Étape n sur 6 », description du produit et bouton « Réinitialiser ». */
export function StructuredHeader({ values, step, valueDate, onReset }: StructuredHeaderProps) {
    const f = useFormatters()
    const t = useTranslations("pages.structured")
    const basket = values.underlyings.length > 1
    const product = `${t(`products.${values.product}`)}${basket ? ` ${t(`underlyings.modesShort.${values.basketMode}`)}` : ""}`

    return (
        <PageHeader
            title={t("title")}
            badge={
                <Badge variant="outline">
                    {t("steps.badge", { step: STRUCTURED_STEPS.indexOf(step) + 1, total: STRUCTURED_STEPS.length })}
                </Badge>
            }
            description={t("description", {
                product,
                underlyings: values.underlyings.map(({ symbol }) => symbol).join(", "),
                nominal: f.formatPrice(values.nominal, currencyOf(values)),
                date: valueDate ? f.formatMediumDate(valueDate) : "—",
            })}
            actions={
                <Button variant="outline" onClick={onReset}>
                    {t("reset")}
                </Button>
            }
        />
    )
}
