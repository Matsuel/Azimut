import { expect, test } from "bun:test"
import type { NotificationRequestedPayload, StructuredEvent } from "@azimut/contracts"
import { BadRequestError, ConflictError, NotFoundError } from "@azimut/http"
import type { IPricingRepository } from "../repositories/pricing.repository"
import type { IStructuredProductRepository } from "../repositories/structured-product.repository"
import type { EnableTrackingOutcome, StructuredProductRecord } from "../interfaces/structured-product.interface"
import StructuredProductService from "../services/structured-product.service"
import { productInput, productRecord } from "./structured-product.fixture"

// Événements ajoutés par la prochaine écriture du faux dépôt
const outcome = { productId: "s1", userId: "u1", name: "Mon produit", added: [] as StructuredEvent[] }

function setup(
    stored: StructuredProductRecord | null = productRecord(),
    transition = true,
    { tracked = [] as StructuredProductRecord[], enable = "ENABLED" as EnableTrackingOutcome, claim = true } = {},
) {
    const calls: string[] = []
    const published: NotificationRequestedPayload[] = []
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
        attachRevaluation: async () => (calls.push("attach"), transition ? outcome : null),
        addEvent: async (_id: string, event: StructuredEvent) => (calls.push(`event:${event.type}`), { ...outcome, added: [event] }),
        listTracked: async () => tracked,
        enableTracking: async () => (calls.push("enable"), enable),
        disableTracking: async () => void calls.push("disable"),
        claimTracking: async () => (calls.push("claim"), claim),
    } as unknown as IStructuredProductRepository
    service.notify = async (payload) => void published.push(payload)
    return { service, calls, published }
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

test("applyRevaluation : un rappel et une barrière touchée publient une notification par événement ajouté, un rejeu (rien d'ajouté) n'en publie pas", async () => {
    const revaluation = { productId: "s1", snapshot: { date: "2027-06-01", fairValue: 1060, fairValueRatio: 1.06, margin: -60, barrierTouched: true }, redeemedOn: "2027-01-15", barrierTouchedOn: null }
    const { service, published } = setup()
    service.repo.attachRevaluation = async () => ({ ...outcome, added: [{ type: "RECALLED", date: "2027-01-15" }] })

    await service.applyRevaluation({ kind: "STRUCTURED", structured: autocallResult, revaluation } as never)
    expect(published).toEqual([
        {
            userId: "u1",
            type: "STRUCTURED_PRODUCT_EVENT",
            dedupKey: "STRUCTURED_PRODUCT_EVENT:s1:RECALLED:2027-01-15",
            occurredAt: "2026-11-27T23:30:00.000Z",
            params: { productId: "s1", name: "Mon produit", event: "RECALLED", date: "2027-01-15" },
        },
    ])

    service.repo.attachRevaluation = async () => ({ ...outcome, added: [] })
    await service.applyRevaluation({ kind: "STRUCTURED", structured: autocallResult, revaluation } as never)
    service.repo.attachRevaluation = async () => null
    await service.applyRevaluation({ kind: "STRUCTURED", structured: autocallResult, revaluation } as never)
    expect(published).toHaveLength(1)
})

test("setTracking : activer exige un autocallable émis avec résultat, le plafond refuse en ConflictError, couper est permis à tout statut", async () => {
    const ok = setup(issuedAutocall())
    expect(await ok.service.setTracking("s1", "u1", true)).toMatchObject({ id: "s1" })
    expect(ok.calls).toEqual(["enable"])

    for (const stored of [productRecord(), issuedAutocall({ status: "REDEEMED" }), issuedAutocall({ result: null })]) {
        const refused = setup(stored)
        await expect(refused.service.setTracking("s1", "u1", true)).rejects.toBeInstanceOf(ConflictError)
        expect(refused.calls).toEqual([])
    }
    await expect(setup(issuedAutocall(), true, { enable: "LIMIT" }).service.setTracking("s1", "u1", true)).rejects.toMatchObject({ code: "STRUCTURED_TRACKING_LIMIT_REACHED" })
    await expect(setup(issuedAutocall(), true, { enable: "NOT_ISSUED" }).service.setTracking("s1", "u1", true)).rejects.toMatchObject({ code: "STRUCTURED_PRODUCT_NOT_REVALUABLE" })
    await expect(setup(null).service.setTracking("s1", "u1", true)).rejects.toBeInstanceOf(NotFoundError)

    const off = setup(issuedAutocall({ status: "REDEEMED" }))
    await off.service.setTracking("s1", "u1", false)
    expect(off.calls).toEqual(["disable"])
})

// Autocallable émis suivi dont l'échéance est `maturityDate`
const trackedProduct = (maturityDate: string) => issuedAutocall({ autoTracking: true, result: { ...autocallResult, maturityDate } as never })

function trackSetup(maturityDate: string, claim = true, at = "2026-11-27T22:30:00Z") {
    const run = setup(undefined, true, { tracked: [trackedProduct(maturityDate)], claim })
    run.service.now = () => new Date(at)
    const requested: unknown[] = []
    run.service.pricing = { createRevaluation: async (...args: unknown[]) => (requested.push(args), { id: "p1" }) } as never
    return { ...run, requested }
}

test("trackAll : avant l'heure de clôture rien ne part ; après, une revalorisation est publiée pour le produit suivi, une fois par jour", async () => {
    const early = trackSetup("2030-11-27", true, "2026-11-27T10:00:00Z")
    await early.service.trackAll()
    expect(early.calls).toEqual([])
    expect(early.requested).toEqual([])

    const run = trackSetup("2030-11-27")
    await run.service.trackAll()
    expect(run.calls).toEqual(["claim"])
    expect(run.requested).toEqual([["u1", autocallInput, { productId: "s1", result: { ...autocallResult, maturityDate: "2030-11-27" } }]])

    const replay = trackSetup("2030-11-27", false)
    await replay.service.trackAll()
    expect(replay.requested).toEqual([])
})

test("trackAll : échéance dans 30 jours, l'événement « échéance proche » est notifié ; échu ou plus revalorisable, le produit sort du suivi", async () => {
    const near = trackSetup("2026-12-20")
    await near.service.trackAll()
    expect(near.calls).toEqual(["event:MATURITY_NEAR", "claim"])
    expect(near.published).toMatchObject([{ type: "STRUCTURED_PRODUCT_EVENT", dedupKey: "STRUCTURED_PRODUCT_EVENT:s1:MATURITY_NEAR:2026-12-20", params: { event: "MATURITY_NEAR", date: "2026-12-20" } }])
    expect(near.requested).toHaveLength(1)

    const matured = trackSetup("2026-11-26")
    await matured.service.trackAll()
    expect(matured.calls).toEqual(["disable"])
    expect(matured.requested).toEqual([])
})

test("trackAll : l'échec d'un produit n'arrête pas les suivants", async () => {
    const run = setup(undefined, true, { tracked: [trackedProduct("2030-11-27"), trackedProduct("2030-11-27")] })
    run.service.now = () => new Date("2026-11-27T22:30:00Z")
    let attempts = 0
    run.service.pricing = { createRevaluation: async () => { attempts++; throw new Error("kafka down") } } as never

    await run.service.trackAll()
    expect(attempts).toBe(2)
})

test("termSheet : un produit avec résultat donne sa fiche, sans résultat ConflictError, d'un autre NotFoundError", async () => {
    const result = { product: "CAPITAL_GUARANTEED", participation: 0.7, fairValue: 9500 } as never
    const priced = setup(productRecord({ result, status: "ISSUED", issueDate: new Date("2026-11-27") }))

    expect(await priced.service.termSheet("s1", "u1")).toMatchObject({ id: "s1", name: "Mon produit", status: "ISSUED", issueDate: "2026-11-27", result })
    await expect(setup(productRecord({ result: null })).service.termSheet("s1", "u1")).rejects.toBeInstanceOf(ConflictError)
    await expect(priced.service.termSheet("s1", "u2")).rejects.toBeInstanceOf(NotFoundError)
})
