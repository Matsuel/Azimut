// Produit structuré (POST /api/pricing, kind STRUCTURED) : montants en devise du panier, niveaux et taux en ratios (0,6 = 60 % du niveau initial)
export type {
    AutocallableResult,
    AutocallObservation,
    BasketInputs,
    CapitalGuaranteedResult,
    OptionInputs,
    PricingView,
    ReverseConvertibleResult,
    StructuredBasketMode,
    StructuredBrick,
    StructuredBrickType,
    StructuredFit,
    StructuredInput,
    StructuredLevels,
    StructuredObservationFrequency,
    StructuredPayoffPoint,
    StructuredProduct,
    StructuredProductDto,
    StructuredProductStatus,
    StructuredProductWrite,
    StructuredResult,
    StructuredRisk,
    StructuredSensitivity,
    StructuredSuitability,
    StructuredSuitabilityInput,
    StructuredTradeOffRow,
} from "@azimut/contracts"

import type { StructuredSuitability } from "@azimut/contracts"

// Code de raison d'une adéquation : l'écran en rend une phrase (`pages.structured.suitability.reasons.<code>`)
export type SuitabilityReason = StructuredSuitability["products"][number]["reasons"][number]
