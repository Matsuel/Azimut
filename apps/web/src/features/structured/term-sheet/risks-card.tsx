import { useTranslations } from "next-intl"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { useFormatters } from "@/lib/format"
import type { TermSheet } from "../types"

/**
 * Carte « Risques » de la term sheet (22, D7, maquette 40) : une phrase par code de risque reçu de core-backend, écrite depuis les dictionnaires
 * (`pages.structured.termSheet.risks.<code>`) ; les valeurs chiffrées de `params` sont converties en pourcentage sans autre calcul.
 */
export function RisksCard({ sheet }: { sheet: TermSheet }) {
    const f = useFormatters()
    const t = useTranslations("pages.structured.termSheet.risks")

    return (
        <Card className="h-full">
            <CardHeader>
                <CardTitle>{t("title")}</CardTitle>
                <CardDescription>{t("description")}</CardDescription>
            </CardHeader>
            <CardContent>
                <ul className="flex list-disc flex-col gap-3 pl-5 text-body">
                    {sheet.risks.map(({ code, params }) => (
                        <li key={code}>
                            {t(
                                `codes.${code}`,
                                Object.fromEntries(
                                    Object.entries(params).map(([key, value]) => [key, f.formatPercent(value)]),
                                ),
                            )}
                        </li>
                    ))}
                </ul>
            </CardContent>
        </Card>
    )
}
