import { expect, test } from "bun:test"
import { ConflictError, NotFoundError } from "@azimut/http"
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
    } as IStructuredProductRepository
    return { service, calls }
}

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
