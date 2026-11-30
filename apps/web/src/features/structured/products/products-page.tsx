"use client"

import Link from "next/link"
import { useTranslations } from "next-intl"
import { useState } from "react"
import { DataTable } from "@/components/data-table/data-table"
import { TableCard } from "@/components/data-table/table-card"
import { FilterTabs } from "@/components/filter-tabs"
import { PageHeader } from "@/components/page-layout"
import { StateCard } from "@/components/state-card"
import { Button } from "@/components/ui/button"
import { useApiErrorMessages } from "@/lib/api-error"
import { routes } from "@/lib/routes"
import { PRODUCT_FILTERS, type ProductFilter } from "../constants"
import type { StructuredProductDto } from "../types"
import { copyName } from "../utils"
import { useProductColumns } from "./product-columns"
import { useCreateProduct, useDeleteProduct, useStructuredProducts } from "./product-hook"
import { ProductStats } from "./product-stats"

/**
 * Page « Mes produits » (maquette 39.1) : compteurs, liste filtrée par statut (tous, brouillons, émis), ouvrir, dupliquer en brouillon et
 * supprimer avec confirmation. « Nouveau produit » ouvre le parcours vide.
 */
export function ProductsPage() {
    const t = useTranslations("pages.structured")
    const { errorMessage } = useApiErrorMessages()
    const [filter, setFilter] = useState<ProductFilter>("all")
    const query = useStructuredProducts()
    const create = useCreateProduct()
    const remove = useDeleteProduct()
    const duplicate = (product: StructuredProductDto) =>
        create.mutate({
            name: copyName(product.name, t("list.copySuffix")),
            input: product.input,
        })
    const columns = useProductColumns({ onDuplicate: duplicate, onDelete: (product) => remove.mutate(product.id) })
    const rows = query.data?.filter(({ status }) => filter === "all" || status === filter)
    const failure = create.error ?? remove.error

    return (
        <>
            <PageHeader
                title={t("list.title")}
                description={t("list.description")}
                actions={
                    <Button nativeButton={false} render={<Link href={routes.structuredNew} />}>
                        {t("list.new")}
                    </Button>
                }
            />
            <ProductStats products={query.data} />
            {failure && <StateCard error message={errorMessage(failure)} />}
            <TableCard
                title={t("list.tableTitle")}
                description={t("list.tableDescription")}
                actions={
                    <FilterTabs
                        value={filter}
                        onChange={setFilter}
                        options={PRODUCT_FILTERS.map((value) => ({ value, label: t(`list.filters.${value}`) }))}
                    />
                }
            >
                <DataTable
                    query={{ ...query, data: rows }}
                    columns={columns}
                    rowKey={(product) => product.id}
                    emptyMessage={t("list.empty")}
                />
            </TableCard>
        </>
    )
}
