import type { StructuredFit, StructuredTradeOffRow } from "./types"

// Variant de `Badge` de chaque niveau d'adéquation d'un produit au besoin (D32)
export const FIT_BADGES = {
    RECOMMENDED: { variant: "success" },
    POSSIBLE: { variant: "outline" },
    POOR: { variant: "secondary" },
} as const satisfies Record<StructuredFit, { variant: "success" | "outline" | "secondary" }>

// Variant de `Badge` du statut de chaque ligne du compromis marge · coupon (D33)
export const TRADE_OFF_BADGES = {
    SELECTED: { variant: "success" },
    POSSIBLE: { variant: "outline" },
    UNREACHABLE: { variant: "destructive" },
} as const satisfies Record<StructuredTradeOffRow["status"], { variant: "success" | "outline" | "destructive" }>
