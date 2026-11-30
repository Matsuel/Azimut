import type { StructuredInput } from "@azimut/contracts"
import type { StructuredProductRecord } from "../interfaces/structured-product.interface"

// Capital garanti minimal valide
export const productInput = {
    product: "CAPITAL_GUARANTEED",
    underlying: "AIR.PA",
    nominal: 10000,
    maturityYears: 5,
    rate: 0.03,
    volatility: 0.2,
    dividendYield: 0.02,
    valueDate: "2026-11-27",
    guarantee: 1,
    callStrike: 1,
} satisfies StructuredInput

export const productRecord = (over: Partial<StructuredProductRecord> = {}): StructuredProductRecord => ({
    id: "s1",
    userId: "u1",
    name: "Mon produit",
    status: "DRAFT",
    input: productInput as never,
    result: null,
    issueDate: null,
    autoTracking: false,
    lastTrackedOn: null,
    snapshots: [],
    events: [],
    createdAt: new Date("2026-11-27T10:00:00Z"),
    updatedAt: new Date("2026-11-27T10:00:00Z"),
    ...over,
})
