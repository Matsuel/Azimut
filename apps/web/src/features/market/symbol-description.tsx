import { cn } from "@/lib/utils"

/** Description d'un symbole telle que la donne le fournisseur, en entier. Rien n'est rendu sans description (`null`, `undefined` ou vide). */
export function SymbolDescription({ description, className }: { description?: string | null; className?: string }) {
    if (!description) return null
    return <p className={cn("text-body text-muted-foreground", className)}>{description}</p>
}
