import { beforeEach, expect, test } from "bun:test"
import type { BacktestCompletedPayload, NotificationRequestedPayload, Projection, Risk } from "@azimut/contracts"
import { prisma } from "../prisma"
import BacktestRepository from "../repositories/backtest.repository"
import BacktestService from "../services/backtest.service"
import ProjectionService from "../services/projection.service"
import RiskService from "../services/risk.service"
import { createUser, describeWithDb, resetDatabase } from "./database"

// `risk.completed` et `projection.completed` viennent d'autres topics que `backtest.completed` : ces tests jouent les ordres d'arrivée
// possibles avec les vrais repositories, y compris deux instances qui traitent les messages en même temps

const risk: Risk = {
    commonDays: 300,
    volatility: 0.12,
    var95: -0.02,
    cvar95: -0.03,
    assets: [{ symbol: "AAPL", weight: 1, volatility: 0.12, riskContribution: 1 }],
    correlations: [[1]],
    hhi: 1,
    effectiveAssets: 1,
    maxWeight: 1,
}
const point = { day: 0, p5: 1000, p10: 1000, p25: 1000, p50: 1000, p75: 1000, p90: 1000, p95: 1000 }
const projection: Projection = {
    seed: 42,
    paths: 10000,
    blockDays: 21,
    capital: 1000,
    historyStart: "2023-01-02",
    historyEnd: "2024-12-31",
    historyDays: 500,
    points: [point],
    years: [{ ...point, day: 252, years: 1, lossProbability: 0.2 }],
}
const finishedAt = "2026-12-22T10:00:00.000Z"

const completed = (executionId: string) =>
    ({
        executionId,
        finishedAt,
        request: { allocations: [{ symbol: "AAPL", weight: 1 }], startDate: "2023-01-01T00:00:00.000Z", endDate: "2024-12-31T00:00:00.000Z" },
        finalValue: 1100,
        totalInvested: 1000,
        maxDrawdown: -0.1,
        maxDrawdownDate: null,
        maxDrawdownPeakDate: null,
        maxDrawdownRecoveryDate: null,
        cagr: 0.1,
        sharpeRatio: null,
        totalTrades: 1,
        equityCurve: [],
        trades: [],
        holdings: [],
        lumpSumComparison: null,
        benchmark: null,
    }) as unknown as BacktestCompletedPayload

const backtests = new BacktestRepository()
const pause = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

describeWithDb("Risque et projection reçus avant le résultat (base de test)", () => {
    let backtestId: string
    let executionId: string
    let userId: string
    let notified: NotificationRequestedPayload[]
    const backtestService = new BacktestService()
    const riskService = new RiskService()
    const projectionService = new ProjectionService()
    for (const service of [backtestService, riskService, projectionService]) service.notify = async (payload) => void notified.push(payload)

    beforeEach(async () => {
        await resetDatabase()
        notified = []
        userId = await createUser()
        const backtest = await backtests.create({
            userId,
            name: "Test",
            startDate: new Date("2023-01-01"),
            endDate: new Date("2024-12-31"),
            investmentMode: "LUMP_SUM",
            initialAmount: 1000,
            allocations: { create: [{ symbol: "AAPL", weight: 1 }] },
        })
        backtestId = backtest.id
        executionId = backtest.executions[0]!.id
    })

    const storeRisk = (value: Risk | null = risk) => riskService.store({ executionId, finishedAt, risk: value })
    const storeProjection = (value: Projection | null = projection) => projectionService.store({ executionId, finishedAt, projection: value, durationMs: 700 })
    const complete = () => backtestService.complete(completed(executionId))
    const result = () => prisma.backtestResult.findUnique({ where: { executionId } })
    const pending = () =>
        prisma.backtestExecution.findUniqueOrThrow({
            where: { id: executionId },
            select: { pendingRisk: true, pendingRiskAt: true, pendingProjection: true, pendingProjectionAt: true, pendingProjectionDurationMs: true },
        })
    const nothingPending = { pendingRisk: null, pendingRiskAt: null, pendingProjection: null, pendingProjectionAt: null, pendingProjectionDurationMs: null }
    const types = () => notified.map(({ type }) => type)

    test("reçus avant le résultat : gardés sans notifier, puis rattachés avec lui et notifiés une fois", async () => {
        await storeRisk()
        await storeProjection()
        expect(await result()).toBeNull()
        const held = await pending()
        expect(held).toMatchObject({ pendingRisk: risk, pendingProjection: projection, pendingProjectionDurationMs: 700 })
        expect(types()).toEqual([])

        await complete()

        expect(await result()).toMatchObject({
            risk,
            riskComputedAt: held.pendingRiskAt,
            projection,
            projectionComputedAt: held.pendingProjectionAt,
            projectionDurationMs: 700,
            projectionExpected: true,
        })
        expect(await pending()).toEqual(nothingPending)
        expect(notified).toEqual([
            expect.objectContaining({ type: "BACKTEST_COMPLETED" }),
            {
                userId,
                type: "PROJECTION_COMPLETED",
                dedupKey: `PROJECTION_COMPLETED:${executionId}`,
                occurredAt: held.pendingProjectionAt!.toISOString(),
                params: { backtestId, name: "Test", scenarios: 10000, lossProbability: 0.2 },
            },
        ])
    })

    test("données insuffisantes (null) reçues avant le résultat : rattachées comme telles, sans notification de projection", async () => {
        await storeRisk(null)
        await storeProjection(null)
        await complete()

        const stored = await result()
        expect(stored).toMatchObject({ risk: null, projection: null })
        expect(stored?.riskComputedAt).not.toBeNull()
        expect(stored?.projectionComputedAt).not.toBeNull()
        expect(types()).toEqual(["BACKTEST_COMPLETED"])
    })

    test("première réception gagne, un rejeu est sans effet, avant comme après le résultat", async () => {
        await storeRisk(null)
        await storeProjection()
        const held = await pending()
        await storeRisk()
        await storeProjection(null)
        expect(await pending()).toEqual(held)

        await complete()
        const stored = await result()
        await storeRisk()
        await storeProjection(null)
        await complete()

        expect(await result()).toEqual(stored)
        expect(stored).toMatchObject({ risk: null, projection })
        expect(await pending()).toEqual(nothingPending)
        expect(types()).toEqual(["BACKTEST_COMPLETED", "PROJECTION_COMPLETED"])
    })

    test("ordre normal : écrits sur le résultat, rien en attente, projection notifiée à sa réception", async () => {
        await complete()
        expect(types()).toEqual(["BACKTEST_COMPLETED"])

        await storeRisk()
        await storeProjection()

        expect(await result()).toMatchObject({ risk, projection, projectionDurationMs: 700 })
        expect(await pending()).toEqual(nothingPending)
        expect(types()).toEqual(["BACKTEST_COMPLETED", "PROJECTION_COMPLETED"])
        expect(notified[1]!.occurredAt).toBe(finishedAt)
    })

    test("exécution en échec ou supprimée : ignorés, rien en attente, aucune notification", async () => {
        await backtests.updateExecution(executionId, ["PENDING"], { status: "FAILED" })
        await storeRisk()
        await storeProjection()
        expect(await pending()).toEqual(nothingPending)

        await resetDatabase()
        await storeRisk()
        await storeProjection()
        expect(await prisma.backtestExecution.count()).toBe(0)
        expect(types()).toEqual([])
    })

    test("deux instances : une attente non commitée quand le résultat arrive n'est pas perdue", async () => {
        let completing: Promise<void> | undefined
        await prisma.$transaction(async (tx) => {
            await tx.backtestExecution.update({ where: { id: executionId }, data: { pendingRisk: risk, pendingRiskAt: new Date() } })
            completing = complete()
            // La fin de l'exécution attend le verrou de la ligne : elle ne doit pas avoir lu une attente vide
            await pause(200)
        })
        await completing

        expect(await result()).toMatchObject({ risk })
        expect(await pending()).toEqual(nothingPending)
    })

    test("deux instances : un résultat non commité quand le risque et la projection arrivent les reçoit ensuite", async () => {
        let storing: Promise<unknown> | undefined
        await prisma.$transaction(async (tx) => {
            await tx.backtestExecution.update({ where: { id: executionId }, data: { status: "COMPLETED" } })
            await tx.backtestResult.create({ data: { executionId, projectionExpected: true } })
            storing = Promise.all([storeRisk(), storeProjection()])
            await pause(200)
        })
        await storing

        expect(await result()).toMatchObject({ risk, projection })
        expect(await pending()).toEqual(nothingPending)
        expect(types()).toEqual(["PROJECTION_COMPLETED"])
    })

    test("les trois messages traités en même temps, plusieurs fois : rien de perdu, une seule notification chacun", async () => {
        for (let round = 0; round < 25; round++) {
            executionId = (await backtests.createExecution(backtestId, round + 2)).id
            notified = []

            await Promise.all([storeRisk(), complete(), storeProjection()])

            expect(await result()).toMatchObject({ risk, projection })
            expect(await pending()).toEqual(nothingPending)
            expect(types().sort()).toEqual(["BACKTEST_COMPLETED", "PROJECTION_COMPLETED"])
        }
    })

    test("les colonnes en attente ne sortent ni dans le détail, ni dans la liste, ni dans une relance", async () => {
        await storeRisk()
        const created = await backtests.createExecution(backtestId, 2)
        const details = await backtests.getDetailsById(backtestId, ["COMPLETED"])
        const { data } = await backtests.getAllByUserId(userId, { page: 1, pageSize: 20 }, {})

        const executions = [created, ...details!.executions, ...data[0]!.executions, ...(await backtests.getById(backtestId))!.executions]
        expect(executions).toHaveLength(5)
        for (const execution of executions) {
            for (const column of Object.keys(nothingPending)) expect(execution).not.toHaveProperty(column)
        }
    })
})
