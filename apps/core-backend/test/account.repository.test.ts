import { beforeEach, expect, test } from "bun:test"
import AccountRepository from "../repositories/account.repository"
import BacktestRepository from "../repositories/backtest.repository"
import PortfolioRepository from "../repositories/portfolio.repository"
import PricingRepository from "../repositories/pricing.repository"
import ProjectionRepository from "../repositories/projection.repository"
import RiskRepository from "../repositories/risk.repository"
import StructuredProductRepository from "../repositories/structured-product.repository"
import { prisma } from "../prisma"
import { createUser, describeWithDb, resetDatabase } from "./database"
import { pricingInput } from "./pricing.fixture"
import { productInput } from "./structured-product.fixture"

const repo = new AccountRepository()
const backtests = new BacktestRepository()
const products = new StructuredProductRepository()

// Un utilisateur avec un backtest terminé (exécution + résultat), un portefeuille, une demande de pricing et un produit structuré émis et suivi
async function seed(userId: string) {
    const backtest = await backtests.create({
        userId,
        name: "Test",
        startDate: new Date("2023-01-01"),
        endDate: new Date("2024-12-31"),
        investmentMode: "LUMP_SUM",
        initialAmount: 1000,
        rebalanceFrequency: "NONE",
        feeRate: 0.001,
        allocations: { create: [{ symbol: "AAPL", weight: 1 }] },
    })
    const executionId = backtest.executions[0]!.id
    await prisma.backtestResult.create({ data: { executionId, maxDrawdown: -0.1 } })
    await new PortfolioRepository().create({ userId, name: "Principal" })
    await new PricingRepository().create(userId, pricingInput)
    const { id: productId } = await products.create(userId, "Mon produit", productInput, null)
    await products.issue(productId, new Date("2026-11-27"))
    await products.enableTracking(productId, userId, 5)
    return { backtestId: backtest.id, executionId, productId }
}

const counts = async (userId: string) => ({
    backtests: await prisma.backtest.count({ where: { userId } }),
    allocations: await prisma.backtestAllocation.count({ where: { backtest: { userId } } }),
    executions: await prisma.backtestExecution.count({ where: { backtest: { userId } } }),
    results: await prisma.backtestResult.count({ where: { execution: { backtest: { userId } } } }),
    portfolios: await prisma.portfolio.count({ where: { userId } }),
    pricing: await prisma.pricingRequest.count({ where: { userId } }),
    structuredProducts: await prisma.structuredProduct.count({ where: { userId } }),
})

describeWithDb("AccountRepository (base de test)", () => {
    let userId: string
    let otherId: string
    beforeEach(async () => {
        await resetDatabase()
        userId = await createUser()
        otherId = await createUser("autre@test.dev")
    })

    test("deleteUserData supprime les seules données de l'utilisateur et garde son compte", async () => {
        await seed(userId)
        await seed(otherId)

        await repo.deleteUserData(userId)

        expect(await counts(userId)).toEqual({ backtests: 0, allocations: 0, executions: 0, results: 0, portfolios: 0, pricing: 0, structuredProducts: 0 })
        expect(await counts(otherId)).toEqual({ backtests: 1, allocations: 1, executions: 1, results: 1, portfolios: 1, pricing: 1, structuredProducts: 1 })
        expect(await prisma.user.count({ where: { id: { in: [userId, otherId] } } })).toBe(2)
    })

    test("un résultat qui arrive après la suppression est ignoré sans erreur", async () => {
        const { executionId } = await seed(userId)
        await repo.deleteUserData(userId)

        expect(await backtests.completeExecution(executionId, ["PENDING", "RUNNING"], { finishedAt: new Date(), maxDrawdown: -0.1 } as never)).toBeNull()
        expect(await new RiskRepository().setRisk(executionId, null, new Date())).toBe(false)
        expect(await new RiskRepository().holdRisk(executionId, ["PENDING", "RUNNING"], null, new Date())).toBe(false)
        expect(await new ProjectionRepository().setProjection(executionId, null, new Date(), 1)).toBe(false)
        expect(await new ProjectionRepository().holdProjection(executionId, ["PENDING", "RUNNING"], null, new Date(), 1)).toBe(false)
    })

    test("ni le suivi quotidien ni une revalorisation tardive ne recréent un produit supprimé, et rien n'est à notifier", async () => {
        const { productId } = await seed(userId)
        await repo.deleteUserData(userId)

        expect(await products.listTracked()).toEqual([])
        // Produit lu par le job juste avant la suppression : ni événement ajouté, ni revalorisation réservée
        expect(await products.addEvent(productId, { type: "MATURITY_NEAR", date: "2026-12-22" })).toBeNull()
        expect(await products.claimTracking(productId, new Date("2026-12-22"))).toBe(false)
        // `pricing.completed` d'une revalorisation demandée avant la suppression
        const snapshot = { date: "2026-12-22" } as never
        expect(await products.attachRevaluation({ productId, snapshot, redeemedOn: "2026-12-22", barrierTouchedOn: null })).toBeNull()
        expect(await prisma.structuredProduct.count({ where: { userId } })).toBe(0)
    })
})

// Garde : un nouveau modèle porteur d'un `userId` doit être vidé par `deleteUserData`, ou gardé volontairement (identité, session)
test("chaque modèle appartenant à l'utilisateur est connu de la réinitialisation", async () => {
    const schema = await Bun.file(`${import.meta.dir}/../prisma/schema.prisma`).text()
    const owned = schema.split(/^model /m).slice(1).filter((model) => /^\s+userId\s/m.test(model)).map((model) => model.split(" ")[0]!)

    const kept = ["Account", "Session"]
    const deleted = ["Backtest", "Portfolio", "PricingRequest", "StructuredProduct"]
    expect(owned.sort()).toEqual([...kept, ...deleted].sort())
})
