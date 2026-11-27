import type { StructuredEvent } from "@azimut/contracts"
import type { StructuredProduct } from "../generated/prisma/client"

// Un produit structuré tel que stocké ; `input`, `result`, `snapshots` et `events` sont des colonnes Json (formes du contrat `structured`)
export type StructuredProductRecord = StructuredProduct

// Événements du contrat ajoutés par une écriture sur un produit émis, avec de quoi notifier (`added` vide : rejeu, rien de nouveau)
export type StructuredEventsOutcome = { productId: string; userId: string; name: string; added: StructuredEvent[] }

// Résultat de l'activation du suivi : `LIMIT` plafond de l'utilisateur atteint, `NOT_ISSUED` produit plus émis (ou supprimé)
export type EnableTrackingOutcome = "ENABLED" | "LIMIT" | "NOT_ISSUED"
