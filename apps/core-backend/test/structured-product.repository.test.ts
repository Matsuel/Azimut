import { beforeEach, expect, test } from "bun:test"
import StructuredProductRepository from "../repositories/structured-product.repository"
import { createUser, describeWithDb, resetDatabase } from "./database"
import { productInput } from "./structured-product.fixture"

const repo = new StructuredProductRepository()

describeWithDb("StructuredProductRepository (base de test)", () => {
    let userId: string
    beforeEach(async () => {
        await resetDatabase()
        userId = await createUser()
    })

    test("create : brouillon sans résultat ni émission, valeurs par défaut", async () => {
        const record = await repo.create(userId, "Mon produit", productInput, null)

        expect(record).toMatchObject({
            userId,
            name: "Mon produit",
            status: "DRAFT",
            input: productInput,
            result: null,
            issueDate: null,
            autoTracking: false,
            snapshots: [],
            events: [],
        })
    })

    test("listByUser : du plus récent au plus ancien, jamais les produits d'un autre", async () => {
        const other = await createUser("u2@test.dev")
        const first = await repo.create(userId, "A", productInput, null)
        const second = await repo.create(userId, "B", productInput, null)
        await repo.create(other, "Autre", productInput, null)

        expect((await repo.listByUser(userId)).map(({ id }) => id)).toEqual([second.id, first.id])
    })

    test("updateDraft : change un brouillon et efface son résultat, sans effet sur un produit émis", async () => {
        const { id } = await repo.create(userId, "A", productInput, null)

        expect(await repo.updateDraft(id, "B", { ...productInput, nominal: 5000 }, null)).toBe(true)
        expect(await repo.getById(id)).toMatchObject({ name: "B", input: { nominal: 5000 }, result: null })

        await repo.issue(id, new Date("2026-11-27"))
        expect(await repo.updateDraft(id, "C", productInput, null)).toBe(false)
        expect((await repo.getById(id))?.name).toBe("B")
    })

    test("create et updateDraft : un résultat fourni est stocké, remplacé puis effacé sans résultat", async () => {
        const result = { product: "CAPITAL_GUARANTEED", fairValue: 9500 } as never
        const { id, result: created } = await repo.create(userId, "A", productInput, result)
        expect(created).toEqual(result)

        await repo.updateDraft(id, "A", productInput, { ...(result as object), fairValue: 9400 } as never)
        expect((await repo.getById(id))?.result).toMatchObject({ fairValue: 9400 })

        await repo.updateDraft(id, "A", productInput, null)
        expect((await repo.getById(id))?.result).toBeNull()
    })

    test("issue : DRAFT → ISSUED une seule fois, date d'émission conservée", async () => {
        const { id } = await repo.create(userId, "A", productInput, null)

        expect(await repo.issue(id, new Date("2026-11-27"))).toBe(true)
        expect(await repo.issue(id, new Date("2026-12-01"))).toBe(false)

        const record = await repo.getById(id)
        expect(record?.status).toBe("ISSUED")
        expect(record?.issueDate?.toISOString().slice(0, 10)).toBe("2026-11-27")
    })

    test("rename et remove", async () => {
        const { id } = await repo.create(userId, "A", productInput, null)
        await repo.issue(id, new Date("2026-11-27"))

        await repo.rename(id, "Renommé")
        expect((await repo.getById(id))?.name).toBe("Renommé")

        await repo.remove(id)
        expect(await repo.getById(id)).toBeNull()
    })
})
