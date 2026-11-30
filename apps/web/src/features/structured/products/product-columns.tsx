import Link from "next/link"
import { useTranslations } from "next-intl"
import { AppAlertDialog } from "@/components/app-alert-dialog"
import { Dash } from "@/components/dash"
import type { Column } from "@/components/data-table/data-table"
import { InfoHint } from "@/components/info-hint"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { useFormatters } from "@/lib/format"
import { routes } from "@/lib/routes"
import { PRODUCT_STATUS_VARIANTS } from "../constants"
import type { StructuredProductDto } from "../types"
import { currencyOf, symbolsOf } from "../utils"

type ProductActions = {
    onDuplicate: (product: StructuredProductDto) => void
    onDelete: (product: StructuredProductDto) => void
}

/**
 * Colonnes de la liste « Mes produits » (maquette 39.1) : nom, type, sous-jacents, statut, juste valeur et marge du dernier résultat
 * (`<Dash />` sans résultat rattaché), date de création, puis ouvrir, dupliquer et supprimer (confirmation).
 */
export function useProductColumns({ onDuplicate, onDelete }: ProductActions): Column<StructuredProductDto>[] {
    const f = useFormatters()
    const t = useTranslations("pages.structured")

    return [
        { header: t("list.columns.name"), cell: (p) => <span className="text-body-semibold">{p.name}</span> },
        { header: t("list.columns.type"), cell: (p) => t(`products.${p.input.product}`) },
        { header: t("list.columns.underlyings"), cell: (p) => symbolsOf(p.input).join(", ") },
        {
            header: t("list.columns.status"),
            cell: (p) => <Badge variant={PRODUCT_STATUS_VARIANTS[p.status]}>{t(`list.status.${p.status}`)}</Badge>,
        },
        {
            header: <InfoHint entry="structuredFairValue">{t("list.columns.fairValue")}</InfoHint>,
            className: "text-right",
            cell: (p) => (p.result ? f.formatPrice(p.result.fairValue, currencyOf(p.input)) : <Dash />),
        },
        {
            header: <InfoHint entry="structuredMargin">{t("list.columns.margin")}</InfoHint>,
            className: "text-right",
            cell: (p) => (p.result ? f.formatPrice(p.result.margin, currencyOf(p.input)) : <Dash />),
        },
        { header: t("list.columns.date"), cell: (p) => f.formatDay(p.createdAt) },
        {
            header: t("list.columns.actions"),
            className: "text-right",
            cell: (p) => (
                <div className="flex justify-end gap-1">
                    <Button
                        variant="ghost"
                        size="sm"
                        nativeButton={false}
                        render={<Link href={routes.structuredProduct(p.id)} />}
                    >
                        {t("list.open")}
                    </Button>
                    <Button variant="ghost" size="sm" onClick={() => onDuplicate(p)}>
                        {t("list.duplicate")}
                    </Button>
                    <AppAlertDialog
                        trigger={
                            <Button variant="destructive" size="sm">
                                {t("list.delete")}
                            </Button>
                        }
                        title={t(`list.deleteTitle.${p.status === "DRAFT" ? "DRAFT" : "OTHER"}`)}
                        description={t("list.deleteDescription", { name: p.name })}
                        variant="destructive"
                        confirmLabel={t("list.delete")}
                        onConfirm={() => onDelete(p)}
                    />
                </div>
            ),
        },
    ]
}
