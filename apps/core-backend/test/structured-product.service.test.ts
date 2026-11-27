import { expect, test } from "bun:test"
import { BadRequestError, ConflictError, NotFoundError } from "@azimut/http"
import type { IPricingRepository } from "../repositories/pricing.repository"
import type { IStructuredProductRepository } from "../repositories/structured-product.repository"
import type { StructuredProductRecord } from "../interfaces/structured-product.interface"
import StructuredProductService from "../services/structured-product.service"
import { productInput, productRecord } from "./structured-product.fixture"

function setup(stored: StructuredProductRecord | null = productRecord(), transition = true) {
    const calls: string[] = []
    const service = new StructuredProductService()
    service.now = () => new Date("2026-11-27T23:30:00Z")
    service.repo = {
        create: async () => productRecord(),
        listByUser: async () => [productRecord()],
        getById: async () => stored,
        updateDraft: async () => (calls.push("updateDraft"), transition),
        rename: async (_id: string, name: string) => void calls.push(`rename:${name}`),
        issue: async (_id: string, date: Date) => (calls.push(`issue:${date.toISOString().slice(0, 10)}`), transition),
        remove: async () => void calls.push("remove"),
        attachRevaluation: async () => (calls.push("attach"), transition),
    } as IStructuredProductRepository
    return { service, calls }
}

// Demande de pricing STRUCTURED terminée de `productInput`, de l'utilisateur u1
const structuredResult = { product: "CAPITAL_GUARANTEED", fairValue: 9500 }
const pricingRecord = (over: Record<string, unknown> = {}) => ({
    id: "p1",
    userId: "u1",
    kind: "STRUCTURED",
    status: "COMPLETED",
    input: { kind: "STRUCTURED", structured: productInput },
    result: { kind: "STRUCTURED", structured: structuredResult },
    ...over,
})

function setupPricing(stored: unknown) {
    const { service, calls } = setup()
    const attached: unknown[] = []
    service.pricingRepo = { getById: async () => stored } as unknown as IPricingRepository
    service.repo.create = (async (_u: string, _n: string, _i: unknown, result: unknown) => (attached.push(result), productRecord())) as never
    return { service, attached, calls }
}

test("create : avec pricingId, le résultat du calcul de l'utilisateur est rattaché, sans pricingId rien", async () => {
    const withResult = setupPricing(pricingRecord())
    await withResult.service.create("u1", "N", productInput, "p1")
    expect(withResult.attached).toEqual([structuredResult])

    const without = setupPricing(null)
    await without.service.create("u1", "N", productInput)
    expect(without.attached).toEqual([null])
})

test("create : demande inconnue, d'un autre, en cours, d'un autre kind ou de termes différents : BadRequestError, rien d'écrit", async () => {
    for (const stored of [
        null,
        pricingRecord({ userId: "autre" }),
        pricingRecord({ status: "PENDING", result: null }),
        pricingRecord({ input: { kind: "OPTION", option: {} }, result: { kind: "OPTION" } }),
        pricingRecord({ input: { kind: "STRUCTURED", structured: { ...productInput, nominal: 1 } } }),
    ]) {
        const { service, attached } = setupPricing(stored)
        await expect(service.create("u1", "N", productInput, "p1")).rejects.toBeInstanceOf(BadRequestError)
        expect(attached).toEqual([])
    }
})

test("updateDraft : le résultat du calcul remplace l'ancien", async () => {
    const { service } = setupPricing(pricingRecord())
    const written: unknown[] = []
    service.repo.updateDraft = (async (_i: string, _n: string, _in: unknown, result: unknown) => (written.push(result), true)) as never
    await service.updateDraft("s1", "u1", "N", productInput, "p1")
    expect(written).toEqual([structuredResult])
})

test("get : le DTO porte la date d'émission en YYYY-MM-DD ; produit d'un autre ou inconnu : NotFoundError", async () => {
    const issued = setup(productRecord({ status: "ISSUED", issueDate: new Date("2026-11-27") }))
    expect(await issued.service.get("s1", "u1")).toMatchObject({ id: "s1", status: "ISSUED", issueDate: "2026-11-27", result: null })

    await expect(setup(productRecord({ userId: "autre" })).service.get("s1", "u1")).rejects.toBeInstanceOf(NotFoundError)
    await expect(setup(null).service.get("s1", "u1")).rejects.toBeInstanceOf(NotFoundError)
})

test("aucune écriture sur le produit d'un autre utilisateur", async () => {
    const { service, calls } = setup(productRecord({ userId: "autre" }))

    await expect(service.updateDraft("s1", "u1", "x", productInput)).rejects.toBeInstanceOf(NotFoundError)
    await expect(service.rename("s1", "u1", "x")).rejects.toBeInstanceOf(NotFoundError)
    await expect(service.issue("s1", "u1")).rejects.toBeInstanceOf(NotFoundError)
    await expect(service.remove("s1", "u1")).rejects.toBeInstanceOf(NotFoundError)
    expect(calls).toEqual([])
})

test("updateDraft : un brouillon change, un produit émis est refusé sans écriture", async () => {
    const draft = setup()
    await draft.service.updateDraft("s1", "u1", "Nouveau", productInput)
    expect(draft.calls).toEqual(["updateDraft"])

    const issued = setup(productRecord({ status: "ISSUED" }))
    await expect(issued.service.updateDraft("s1", "u1", "Nouveau", productInput)).rejects.toBeInstanceOf(ConflictError)
    expect(issued.calls).toEqual([])
})

test("updateDraft : émis entre la lecture et l'écriture (garde par statut à 0 ligne) : ConflictError", async () => {
    await expect(setup(productRecord(), false).service.updateDraft("s1", "u1", "x", productInput)).rejects.toBeInstanceOf(ConflictError)
})

test("issue : date d'émission = jour UTC de l'horloge, une seule fois", async () => {
    const draft = setup()
    await draft.service.issue("s1", "u1")
    expect(draft.calls).toEqual(["issue:2026-11-27"])

    await expect(setup(productRecord({ status: "ISSUED" })).service.issue("s1", "u1")).rejects.toBeInstanceOf(ConflictError)
    await expect(setup(productRecord(), false).service.issue("s1", "u1")).rejects.toBeInstanceOf(ConflictError)
})

test("rename : permis à tout statut, y compris émis et remboursé", async () => {
    for (const status of ["DRAFT", "ISSUED", "REDEEMED"] as const) {
        const { service, calls } = setup(productRecord({ status }))
        await service.rename("s1", "u1", "Autre nom")
        expect(calls).toEqual(["rename:Autre nom"])
    }
})

test("remove : un produit émis se supprime", async () => {
    const { service, calls } = setup(productRecord({ status: "ISSUED" }))
    await service.remove("s1", "u1")
    expect(calls).toEqual(["remove"])
})

// Autocallable émis avec résultat : seul produit revalorisable
const autocallInput = { ...productInput, product: "AUTOCALLABLE", couponRate: 0.06, recallLevel: 1, protectionBarrier: 0.6 }
const autocallResult = { product: "AUTOCALLABLE", fairValue: 990 }
const issuedAutocall = (over: Partial<StructuredProductRecord> = {}) =>
    productRecord({ status: "ISSUED", input: autocallInput as never, result: autocallResult as never, ...over })

test("revalue : un autocallable émis publie la demande avec son résultat ; brouillon, remboursé, autre produit ou sans résultat : ConflictError", async () => {
    const requested: unknown[] = []
    const run = (stored: StructuredProductRecord) => {
        const { service } = setup(stored)
        service.pricing = { createRevaluation: async (...args: unknown[]) => (requested.push(args), { id: "p1" }) } as never
        return service.revalue("s1", "u1")
    }

    expect(await run(issuedAutocall())).toEqual({ id: "p1" } as never)
    expect(requested).toEqual([["u1", autocallInput, { productId: "s1", result: autocallResult }]])

    for (const stored of [issuedAutocall({ status: "DRAFT" }), issuedAutocall({ status: "REDEEMED" }), productRecord({ status: "ISSUED", result: autocallResult as never }), issuedAutocall({ result: null })]) {
        await expect(run(stored)).rejects.toBeInstanceOf(ConflictError)
    }
    expect(requested).toHaveLength(1)
})

test("applyRevaluation : un résultat de revalorisation s'attache au produit, un calcul ordinaire est ignoré sans toucher au dépôt", async () => {
    const revaluation = { productId: "s1", snapshot: { date: "2027-06-01", fairValue: 1060, fairValueRatio: 1.06, margin: -60, barrierTouched: false }, redeemedOn: null, barrierTouchedOn: null }
    const { service, calls } = setup()

    await service.applyRevaluation({ kind: "STRUCTURED", structured: autocallResult, revaluation } as never)
    await service.applyRevaluation({ kind: "STRUCTURED", structured: autocallResult } as never)
    await service.applyRevaluation({ kind: "BOND" } as never)

    expect(calls).toEqual(["attach"])
})
