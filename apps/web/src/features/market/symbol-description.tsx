"use client"

import { useTranslations } from "next-intl"
import { useState } from "react"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { DESCRIPTION_COLLAPSE_LENGTH } from "./constants"

/** Description d'un symbole telle que la donne le fournisseur ; repliée à 3 lignes au-delà de `DESCRIPTION_COLLAPSE_LENGTH` caractères. Rien n'est rendu sans description (`null`, `undefined` ou vide). */
export function SymbolDescription({ description }: { description?: string | null }) {
    const t = useTranslations("market.profile")
    const [expanded, setExpanded] = useState(false)

    if (!description) return null
    const long = description.length > DESCRIPTION_COLLAPSE_LENGTH

    return (
        <div className="flex flex-col items-start gap-1">
            <p className={cn("text-body text-muted-foreground", long && !expanded && "line-clamp-3")}>{description}</p>
            {long && (
                <Button variant="link" size="sm" className="h-auto p-0" onClick={() => setExpanded((open) => !open)}>
                    {expanded ? t("showLess") : t("showMore")}
                </Button>
            )}
        </div>
    )
}
