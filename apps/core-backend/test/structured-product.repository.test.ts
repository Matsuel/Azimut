import { beforeEach, describe, expect, test } from "bun:test"
import { STRUCTURED_MAX_SNAPSHOTS } from "../constants/structured.constants"
import { prisma } from "../prisma"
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

    describe("attachRevaluation (D24, D26)", () => {
        const snapshot = (date: string, fairValue = 1000) => ({ date, fairValue, fairValueRatio: fairValue / 1000, margin: 1000 - fairValue, barrierTouched: false })
        const revaluation = (date: string, over: object = {}) => ({ productId: "", snapshot: snapshot(date), redeemedOn: null, barrierTouchedOn: null, ...over })
        const issued = async () => {
            const { id } = await repo.create(userId, "A", productInput, null)
            await repo.issue(id, new Date("2026-11-27"))
            return id
        }

        test("ISSUED : instantanés triés, un même jour remplacé, événements dédoublonnés ; brouillon, inconnu : ignorés", async () => {
            const id = await issued()
            expect(await repo.attachRevaluation({ ...revaluation("2026-12-02"), productId: id, barrierTouchedOn: "2026-12-01" })).toMatchObject({ userId, name: "A", added: [{ type: "BARRIER_TOUCHED", date: "2026-12-01" }] })
            await repo.attachRevaluation({ ...revaluation("2026-12-01"), productId: id })
            const replay = await repo.attachRevaluation({ ...revaluation("2026-12-02"), productId: id, snapshot: snapshot("2026-12-02", 900), barrierTouchedOn: "2026-12-01" })
            expect(replay?.added).toEqual([])

            const row = await repo.getById(id)
            expect((row?.snapshots as { date: string; fairValue: number }[]).map(({ date, fairValue }) => [date, fairValue])).toEqual([["2026-12-01", 1000], ["2026-12-02", 900]])
            expect(row?.events).toEqual([{ type: "BARRIER_TOUCHED", date: "2026-12-01" }])
            expect(row).toMatchObject({ status: "ISSUED" })

            const draft = await repo.create(userId, "B", productInput, null)
            expect(await repo.attachRevaluation({ ...revaluation("2026-12-02"), productId: draft.id })).toBeNull()
            expect(await repo.attachRevaluation({ ...revaluation("2026-12-02"), productId: "inconnu" })).toBeNull()
            expect((await repo.getById(draft.id))?.snapshots).toEqual([])
        })

        test("plafond : au plus 90 instantanés, les plus anciens purgés", async () => {
            const id = await issued()
            for (let day = 0; day < STRUCTURED_MAX_SNAPSHOTS + 3; day++) {
                const date = new Date(Date.UTC(2027, 0, 1 + day)).toISOString().slice(0, 10)
                await repo.attachRevaluation({ ...revaluation(date), productId: id })
            }

            const snapshots = (await repo.getById(id))?.snapshots as { date: string }[]
            expect(snapshots).toHaveLength(STRUCTURED_MAX_SNAPSHOTS)
            expect(snapshots[0]!.date).toBe("2027-01-04")
        })

        test("rappel : ISSUED → REDEEMED, suivi coupé, événement RECALLED une fois ; un rejeu ou une revalorisation suivante est ignoré", async () => {
            const id = await issued()
            await prisma.structuredProduct.update({ where: { id }, data: { autoTracking: true } })

            expect(await repo.attachRevaluation({ ...revaluation("2027-06-01"), productId: id, redeemedOn: "2027-01-15" })).toMatchObject({ added: [{ type: "RECALLED", date: "2027-01-15" }] })
            expect(await repo.attachRevaluation({ ...revaluation("2027-06-01"), productId: id, redeemedOn: "2027-01-15" })).toBeNull()
            expect(await repo.attachRevaluation({ ...revaluation("2027-06-02"), productId: id })).toBeNull()

            const row = await repo.getById(id)
            expect(row).toMatchObject({ status: "REDEEMED", autoTracking: false })
            expect(row?.events).toEqual([{ type: "RECALLED", date: "2027-01-15" }])
            expect(row?.snapshots).toHaveLength(1)
        })
    })

    describe("suivi automatique (D25)", () => {
        const issued = async (name = "A") => {
            const { id } = await repo.create(userId, name, productInput, null)
            await repo.issue(id, new Date("2026-11-27"))
            return id
        }

        test("addEvent : l'événement est posé une fois (rejeu : rien d'ajouté), un produit non émis est ignoré", async () => {
            const id = await issued()
            const event = { type: "MATURITY_NEAR", date: "2031-11-27" } as const

            expect((await repo.addEvent(id, event))?.added).toEqual([event])
            expect((await repo.addEvent(id, event))?.added).toEqual([])
            expect((await repo.getById(id))?.events).toEqual([event])

            const draft = await repo.create(userId, "B", productInput, null)
            expect(await repo.addEvent(draft.id, event)).toBeNull()
        })

        test("enableTracking : plafond par utilisateur (autres produits comptés, pas le même), produit non émis refusé ; listTracked ne rend que les suivis ISSUED", async () => {
            const [a, b, c] = [await issued("A"), await issued("B"), await issued("C")]
            const draft = await repo.create(userId, "D", productInput, null)
            const other = await createUser("u2@test.dev")
            const foreign = await repo.create(other, "E", productInput, null)
            await repo.issue(foreign.id, new Date("2026-11-27"))

            expect(await repo.enableTracking(a, userId, 2)).toBe("ENABLED")
            expect(await repo.enableTracking(a, userId, 2)).toBe("ENABLED")
            expect(await repo.enableTracking(b, userId, 2)).toBe("ENABLED")
            expect(await repo.enableTracking(c, userId, 2)).toBe("LIMIT")
            expect(await repo.enableTracking(draft.id, userId, 5)).toBe("NOT_ISSUED")
            expect(await repo.enableTracking(foreign.id, other, 1)).toBe("ENABLED")

            await repo.disableTracking(b)
            expect((await repo.listTracked()).map(({ id }) => id).sort()).toEqual([a, foreign.id].sort())
        })

        test("claimTracking : une seule réservation par produit et par jour, le jour suivant en rouvre une", async () => {
            const id = await issued()
            await repo.enableTracking(id, userId, 5)

            expect(await repo.claimTracking(id, new Date("2026-12-01"))).toBe(true)
            expect(await repo.claimTracking(id, new Date("2026-12-01"))).toBe(false)
            expect(await repo.claimTracking(id, new Date("2026-12-02"))).toBe(true)

            await repo.disableTracking(id)
            expect(await repo.claimTracking(id, new Date("2026-12-03"))).toBe(false)
        })
    })
})
