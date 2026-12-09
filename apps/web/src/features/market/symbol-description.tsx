"use client"

import { useTranslations } from "next-intl"
import { useLayoutEffect, useRef, useState } from "react"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

/**
 * Description d'un symbole telle que la donne le fournisseur : repliée sur 3 lignes par défaut, « Voir plus » / « Voir moins » seulement quand le
 * texte déborde réellement (mesuré, selon la largeur de la page et non un nombre de caractères). Rien n'est rendu sans description (`null`, `undefined` ou vide).
 */
export function SymbolDescription({ description }: { description?: string | null }) {
    const t = useTranslations("market.profile")
    const text = useRef<HTMLParagraphElement>(null)
    const [expanded, setExpanded] = useState(false)
    const [overflowing, setOverflowing] = useState(false)

    // Replié, le texte déborde si son contenu dépasse la boîte de 3 lignes ; déplié, la mesure précédente reste valable
    useLayoutEffect(() => {
        const element = text.current
        if (element && !expanded) setOverflowing(element.scrollHeight > element.clientHeight)
    }, [description, expanded])

    if (!description) return null

    return (
        <div className="flex flex-col items-start gap-1">
            <p ref={text} className={cn("text-body text-muted-foreground", !expanded && "line-clamp-3")}>
                {description}
            </p>
            {overflowing && (
                <Button variant="link" size="sm" className="h-auto p-0" onClick={() => setExpanded((open) => !open)}>
                    {expanded ? t("showLess") : t("showMore")}
                </Button>
            )}
        </div>
    )
}
