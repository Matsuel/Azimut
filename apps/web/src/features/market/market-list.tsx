"use client"

import { useState } from "react"
import { DataTable } from "@/components/data-table/data-table"
import { TableCard } from "@/components/data-table/table-card"
import { PAGE_SIZE } from "@/constants/pagination"
import { routes } from "@/lib/routes"
import { useMarketColumns } from "./column"
import { useDefaultAssets } from "./hook"
import { SymbolSearch } from "./symbol-search"

/** Écran marché : recherche de symbole, puis actifs par défaut paginés côté serveur ; une ligne ouvre le détail du symbole. */
export function MarketList() {
    const columns = useMarketColumns()
    const [page, setPage] = useState(1)
    const query = useDefaultAssets({ page, pageSize: PAGE_SIZE })

    return (
        <>
            <div className="flex justify-end">
                <SymbolSearch />
            </div>

            <TableCard>
                <DataTable
                    query={{ ...query, data: query.data?.data }}
                    columns={columns}
                    rowKey={(a) => a.symbol}
                    rowHref={(a) => routes.symbol(a.symbol)}
                    pagination={{ page, pageSize: PAGE_SIZE, count: query.data?.count ?? 0, onPageChange: setPage }}
                />
            </TableCard>
        </>
    )
}
