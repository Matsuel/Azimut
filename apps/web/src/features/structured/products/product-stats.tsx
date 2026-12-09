import { useTranslations } from "next-intl"
import { Dash } from "@/components/dash"
import { StatCard } from "@/components/stat-card"
import type { StructuredProductDto } from "../types"

/**
 * Compteurs de la liste (maquette 39.1) : produits au total, brouillons et produits émis. Comptages de la liste reçue, sans calcul métier ;
 * `products` undefined pendant le chargement.
 */
export function ProductStats({ products }: { products: StructuredProductDto[] | undefined }) {
    const t = useTranslations("pages.structured.list.stats")
    const drafts = products?.filter(({ status }) => status === "DRAFT").length
    const issued = products?.filter(({ status }) => status === "ISSUED").length

    return (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <StatCard label={t("total")} value={products?.length ?? <Dash />} caption={t("totalCaption")} />
            <StatCard label={t("drafts")} value={drafts ?? <Dash />} caption={t("draftsCaption")} />
            <StatCard
                label={t("issued")}
                value={issued ?? <Dash />}
                caption={t("issuedCaption")}
                delta={products ? t("issuedOf", { issued: issued ?? 0, total: products.length }) : undefined}
            />
        </div>
    )
}
