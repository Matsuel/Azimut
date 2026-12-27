"use client"

import Link from "next/link"
import { useRouter } from "next/navigation"
import type { MouseEvent } from "react"
import { TableCell, TableRow } from "@/components/ui/table"
import type { Column } from "./data-table"

type RowProps<T> = { row: T; columns: Column<T>[] }

function Cells<T>({ row, columns, href }: RowProps<T> & { href?: string }) {
    return columns.map((col, i) => (
        <TableCell key={i} className={col.className}>
            {href && i === 0 ? (
                <Link
                    href={href}
                    className="block rounded-sm outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
                >
                    {col.cell(row)}
                </Link>
            ) : (
                col.cell(row)
            )}
        </TableCell>
    ))
}

// Le clic de souris sur la ligne complète le lien de la première cellule, seul élément atteint au clavier
function LinkedRow<T>({ row, columns, href }: RowProps<T> & { href: string }) {
    const router = useRouter()

    const open = (event: MouseEvent<HTMLTableRowElement>) => {
        // Un lien ou un bouton de cellule garde son comportement : pas de seconde navigation
        if ((event.target as Element).closest("a, button, input, select, textarea, label")) return
        router.push(href)
    }

    return (
        <TableRow onClick={open} className="cursor-pointer">
            <Cells row={row} columns={columns} href={href} />
        </TableRow>
    )
}

/** Lignes de données de `DataTable` ; avec `rowHref`, chaque ligne est navigable. */
export function DataRows<T>({
    rows,
    columns,
    rowKey,
    rowHref,
}: {
    rows: T[]
    columns: Column<T>[]
    rowKey: (row: T) => string
    rowHref?: (row: T) => string
}) {
    return rows.map((row) =>
        rowHref ? (
            <LinkedRow key={rowKey(row)} row={row} columns={columns} href={rowHref(row)} />
        ) : (
            <TableRow key={rowKey(row)}>
                <Cells row={row} columns={columns} />
            </TableRow>
        ),
    )
}
