import { beforeEach, expect, mock, test } from "bun:test"
import { register } from "prom-client"
import { Prisma, type BacktestStatus } from "../generated/prisma/client"
import type { IBacktestRepository } from "../repositories/backtest.repository"

// Producteur Kafka factice : aucune connexion ; `published` liste les messages envoyés, `failPublish` simule un broker en panne
const published: { topic: string; key?: string }[] = []
let failPublish = false
mock.module("../lib/kafka", () => ({
    producer: {
        publish: async (topic: string, message: { key?: string }) => {
            if (failPublish) throw new Error("broker down")
            published.push({ topic, key: message.key })
        },
    },
    kafkaClient: {},
    consumer: {},
}))

const { default: BacktestService } = await import("../services/backtest.service")

type Notified = Parameters<typeof BacktestService.prototype.notify>[0]

// Service avec repository factice et notifications enregistrées dans `notified`
function serviceWith(repo: IBacktestRepository) {
    const notified: Notified[] = []
    const service = new BacktestService()
    service.repo = repo
    service.notify = async (payload) => void notified.push(payload)
    return { service, notified }
}

type Update = { id: string; from: BacktestStatus[]; data: Record<string, unknown> }

// Repository en mémoire : enregistre chaque écriture ; seules les méthodes utilisées par ces tests sont renseignées
function fakeRepo(overrides: Partial<IBacktestRepository> = {}) {
    const updates: Update[] = []
    const stale: { from: BacktestStatus[]; before: Date; data: Record<string, unknown> }[] = []
    const repo = {
        updateExecution: async (id: string, from: BacktestStatus[], data: Record<string, unknown>) => {
            updates.push({ id, from, data })
            return true
        },
        failStaleExecutions: async (from: BacktestStatus[], before: Date, data: Record<string, unknown>) => {
            stale.push({ from, before, data })
            return [
                { executionId: "e1", backtest: { id: "b1", userId: "u1", name: "Un" } },
                { executionId: "e2", backtest: { id: "b2", userId: "u2", name: "Deux" } },
            ]
        },
        getExecutionBacktest: async () => ({ id: "b1", userId: "u1", name: "Un" }),
        ...overrides,
    } as unknown as IBacktestRepository
    return { repo, updates, stale }
}

// Backtest minimal renvoyé par getById : propriétaire, allocation et dernière exécution
const backtestOf = (userId: string, latest?: { id: string; status: BacktestStatus; attempt: number }) =>
    ({
        id: "b1",
        userId,
        allocations: [{ symbol: "AAPL", weight: { toNumber: () => 1 } }],
        startDate: new Date("2024-01-01"),
        endDate: new Date("2024-12-31"),
        investmentMode: "LUMP_SUM",
        initialAmount: { toNumber: () => 1000 },
        recurringAmount: null,
        investmentFrequency: null,
        rebalanceFrequency: "NONE",
        feeRate: { toNumber: () => 0.001 },
        benchmarkSymbol: null,
        executions: latest ? [latest] : [],
    }) as never

beforeEach(() => {
    published.length = 0
    failPublish = false
})

test("relancer pendant une exécution active lève EXECUTION_IN_PROGRESS avec l'id de l'exécution", async () => {
    const { repo } = fakeRepo({ getById: async () => backtestOf("u1", { id: "e1", status: "RUNNING", attempt: 1 }) })
    const service = new BacktestService()
    service.repo = repo

    const error = await service.rerun("b1", "u1").catch((e) => e)

    expect(error).toMatchObject({ code: "EXECUTION_IN_PROGRESS", statusCode: 409, data: { executionId: "e1" } })
    expect(published).toHaveLength(0)
})

test("relancer après un échec crée l'exécution suivante et publie backtest.requested", async () => {
    const created: number[] = []
    const { repo } = fakeRepo({
        getById: async () => backtestOf("u1", { id: "e1", status: "FAILED", attempt: 3 }),
        createExecution: async (_id: string, attempt: number) => {
            created.push(attempt)
            return { id: "e2" } as never
        },
    })
    const service = new BacktestService()
    service.repo = repo

    await service.rerun("b1", "u1")

    expect(created).toEqual([4])
    expect(published).toEqual([{ topic: "backtest.requested", key: "e2" }])
})

test("le backtest d'un autre utilisateur est refusé (403), un backtest inconnu est introuvable (404)", async () => {
    const service = new BacktestService()
    service.repo = fakeRepo({ getById: async () => backtestOf("autre") }).repo
    expect(await service.rerun("b1", "u1").catch((e) => e)).toMatchObject({ code: "ACCESS_DENIED", statusCode: 403 })

    service.repo = fakeRepo({ getById: async () => null }).repo
    expect(await service.rerun("b1", "u1").catch((e) => e)).toMatchObject({ code: "BACKTEST_NOT_FOUND", statusCode: 404 })
})

test("publication impossible : l'exécution PENDING passe FAILED et l'appel lève BACKTEST_QUEUE_FAILED", async () => {
    failPublish = true
    const { repo, updates } = fakeRepo({
        getById: async () => backtestOf("u1", { id: "e1", status: "COMPLETED", attempt: 1 }),
        createExecution: async () => ({ id: "e2" }) as never,
    })
    const service = new BacktestService()
    service.repo = repo

    const error = await service.rerun("b1", "u1").catch((e) => e)

    expect(error).toMatchObject({ code: "BACKTEST_QUEUE_FAILED", statusCode: 500 })
    expect(updates).toHaveLength(1)
    expect(updates[0]).toMatchObject({ id: "e2", from: ["PENDING"], data: { status: "FAILED" } })
})

test("backtest.started ne fait avancer qu'une exécution PENDING (rejeu sans effet)", async () => {
    const { repo, updates } = fakeRepo()
    const service = new BacktestService()
    service.repo = repo

    await service.markRunning({ executionId: "e1", startedAt: "2024-01-01T00:00:00.000Z" })

    expect(updates[0]).toMatchObject({ id: "e1", from: ["PENDING"], data: { status: "RUNNING" } })
})

test("backtest.failed ne touche que les exécutions actives et garde errorCode", async () => {
    const { repo, updates } = fakeRepo()
    const service = new BacktestService()
    service.repo = repo

    await service.fail({ executionId: "e1", finishedAt: "2024-01-01T00:00:00.000Z", error: "boom", errorCode: "NO_MARKET_DATA" })

    expect(updates[0]).toMatchObject({
        id: "e1",
        from: ["PENDING", "RUNNING"],
        data: { status: "FAILED", error: "boom", errorCode: "NO_MARKET_DATA" },
    })
})

test("une exécution active trop ancienne passe FAILED avec EXECUTION_TIMEOUT", async () => {
    const { repo, stale } = fakeRepo()
    const { service, notified } = serviceWith(repo)

    const before = Date.now()
    const count = await service.failStaleExecutions()

    expect(count).toBe(2)
    expect(stale[0]!.from).toEqual(["PENDING", "RUNNING"])
    // Seuil = maintenant − 15 min
    expect(before - stale[0]!.before.getTime()).toBeGreaterThanOrEqual(15 * 60_000 - 1000)
    expect(stale[0]!.data).toMatchObject({ status: "FAILED", errorCode: "EXECUTION_TIMEOUT" })
    // Une notification par exécution expirée, adressée à son propriétaire
    expect(notified.map(({ type, userId, dedupKey }) => ({ type, userId, dedupKey }))).toEqual([
        { type: "BACKTEST_FAILED", userId: "u1", dedupKey: "BACKTEST_FAILED:e1" },
        { type: "BACKTEST_FAILED", userId: "u2", dedupKey: "BACKTEST_FAILED:e2" },
    ])
    expect(notified[0]!.params).toMatchObject({ errorCode: "EXECUTION_TIMEOUT" })
})

test("backtest.failed publie BACKTEST_FAILED seulement si la transition a modifié une ligne", async () => {
    const { repo } = fakeRepo()
    const { service, notified } = serviceWith(repo)
    const event = { executionId: "e1", finishedAt: "2024-01-01T00:00:00.000Z", error: "boom", errorCode: "NO_MARKET_DATA" } as const

    await service.fail(event)
    expect(notified).toEqual([
        {
            userId: "u1",
            type: "BACKTEST_FAILED",
            dedupKey: "BACKTEST_FAILED:e1",
            occurredAt: event.finishedAt,
            params: { backtestId: "b1", name: "Un", errorCode: "NO_MARKET_DATA" },
        },
    ])

    // Rejeu : la transition ne modifie rien, rien n'est publié
    const { repo: replayRepo } = fakeRepo({ updateExecution: async () => false })
    const replay = serviceWith(replayRepo)
    await replay.service.fail(event)
    expect(replay.notified).toHaveLength(0)
})

test("createBatch crée un backtest par date, trié, du même nom, lié par le même batchId, et publie un événement chacun", async () => {
    const created: { batchId?: string; name: string; startDate: Date }[] = []
    const { repo } = fakeRepo({
        createMany: async (data: never[]) => {
            created.push(...data)
            return data.map((_, index) => ({ ...(backtestOf("u1") as object), executions: [{ id: `e${index + 1}` }] })) as never
        },
    })
    const service = new BacktestService()
    service.repo = repo

    const { batchId, backtests } = await service.createBatch("u1", {
        name: "DCA",
        investmentMode: "LUMP_SUM",
        allocations: [{ symbol: "AAPL", weight: 1 }],
        startDates: [new Date("2024-06-01"), new Date("2024-01-01")],
        end: new Date("2024-12-31"),
        initialAmount: 1000,
        rebalanceFrequency: "NONE",
        fee: 0.1,
    })

    expect(created.map((c) => c.startDate.toISOString().slice(0, 10))).toEqual(["2024-01-01", "2024-06-01"])
    expect(new Set(created.map((c) => c.batchId))).toEqual(new Set([batchId]))
    expect(backtests).toHaveLength(2)
    expect(published).toHaveLength(2)
})

test("createBatch : si l'enregistrement du lot échoue, rien n'est publié", async () => {
    const { repo } = fakeRepo({
        createMany: async () => {
            throw new Error("base indisponible")
        },
    })
    const service = new BacktestService()
    service.repo = repo
    const before = published.length

    await expect(
        service.createBatch("u1", {
            name: "DCA",
            investmentMode: "LUMP_SUM",
            allocations: [{ symbol: "AAPL", weight: 1 }],
            startDates: [new Date("2024-01-01"), new Date("2024-06-01")],
            end: new Date("2024-12-31"),
            initialAmount: 1000,
            rebalanceFrequency: "NONE",
            fee: 0.1,
        }),
    ).rejects.toThrow("base indisponible")
    expect(published).toHaveLength(before)
})

// Valeur Decimal factice : seul `toNumber` est lu par le service
const dec = (value: number) => ({ toNumber: () => value, value })

// Départ d'un lot : métriques du dernier résultat terminé (null = pas terminé)
const batchRow = (id: string, start: string, status: BacktestStatus, cagr: number | null) =>
    ({
        id,
        userId: "u1",
        name: "DCA",
        startDate: new Date(start),
        endDate: new Date("2026-06-30"),
        latestExecution: { status },
        executions: cagr === null ? [] : [{ result: { finalValue: dec(100), cagr: dec(cagr), volatility: dec(0.1), sharpeRatio: dec(1), maxDrawdown: dec(-0.2), totalReturn: dec(0.5) } }],
    })

const rolling = [
    { years: 1, count: 10, worst: -0.2, median: 0.05, best: 0.3, worstDate: "2022-01-03", negativeShare: 0.2, points: [] },
    { years: 3, count: 8, worst: -0.041, median: 0.1, best: 0.2, worstDate: "2022-01-03", negativeShare: 0.08, points: [] },
]

test("getBatch d'un autre utilisateur lève ForbiddenError, d'un lot vide NotFoundError", async () => {
    const service = new BacktestService()
    service.repo = fakeRepo({ getBatch: async () => ({ backtests: [{ userId: "u2" }] as never, rollingSummary: null }) }).repo
    expect(await service.getBatch("l1", "u1").catch((e) => e)).toMatchObject({ statusCode: 403 })

    service.repo = fakeRepo({ getBatch: async () => ({ backtests: [], rollingSummary: null }) }).repo
    expect(await service.getBatch("l1", "u1").catch((e) => e)).toMatchObject({ statusCode: 404 })
})

test("getBatch d'un lot terminé : synthèse, meilleur et pire départ, fenêtre de 3 ans", async () => {
    const service = new BacktestService()
    service.repo = fakeRepo({
        getBatch: async () => ({
            backtests: [
                batchRow("b1", "2016-01-01", "COMPLETED", 0.112),
                batchRow("b2", "2019-01-01", "COMPLETED", 0.123),
                batchRow("b3", "2022-01-01", "COMPLETED", 0.061),
            ] as never,
            rollingSummary: rolling as never,
        }),
    }).repo

    const batch = await service.getBatch("l1", "u1")

    expect(batch).toMatchObject({ name: "DCA", status: "COMPLETED" })
    expect(batch.rows.map((row) => row.rank)).toEqual([null, "BEST", "WORST"])
    expect(batch.summary).toEqual({
        medianCagr: 0.112,
        cagrSpread: expect.closeTo(0.062, 6),
        worstStart: { startDate: "2022-01-01T00:00:00.000Z", cagr: 0.061 },
        window: { years: 3, worst: -0.041, worstDate: "2022-01-03", negativeShare: 0.08, count: 8 },
    })
    expect(batch.rollingSummary).toEqual(rolling as never)
})

test("getBatch d'un lot en cours : pas de rang, départ non terminé sans résultat, fenêtres masquées si le plus ancien n'est pas terminé", async () => {
    const service = new BacktestService()
    service.repo = fakeRepo({
        getBatch: async () => ({
            backtests: [batchRow("b1", "2016-01-01", "RUNNING", null), batchRow("b2", "2019-01-01", "COMPLETED", 0.1)] as never,
            rollingSummary: rolling as never,
        }),
    }).repo

    const batch = await service.getBatch("l1", "u1")

    expect(batch.status).toBe("RUNNING")
    expect(batch.rows.map((row) => [row.status, row.result === null, row.rank])).toEqual([["RUNNING", true, null], ["COMPLETED", false, null]])
    expect(batch.rollingSummary).toBeNull()
    expect(batch.summary?.window).toBeNull()
})

test("rerunBatch relance chaque départ, et refuse tout le lot si l'un est actif", async () => {
    const created: string[] = []
    const rows = [batchRow("b1", "2016-01-01", "COMPLETED", 0.1), batchRow("b2", "2019-01-01", "COMPLETED", 0.1)]
    const service = new BacktestService()
    service.repo = fakeRepo({
        getBatch: async () => ({ backtests: rows as never, rollingSummary: null }),
        getById: async () => backtestOf("u1", { id: "e1", status: "COMPLETED", attempt: 1 }),
        createExecution: async (id: string, attempt: number) => {
            created.push(`${id}:${attempt}`)
            return { id: "e2" } as never
        },
    }).repo

    await service.rerunBatch("l1", "u1")
    expect(published).toHaveLength(2)

    rows[1]!.latestExecution.status = "RUNNING"
    expect(await service.rerunBatch("l1", "u1").catch((e) => e)).toMatchObject({ statusCode: 409 })
    expect(published).toHaveLength(2)
})

test("restartBatch recrée la stratégie du lot à de nouvelles dates dans un nouveau lot, et refuse un départ à moins d'un an de la fin", async () => {
    const created: { batchId?: string; startDate: Date; feeRate: number }[] = []
    const dec = (value: number) => ({ toNumber: () => value, times: (n: number) => ({ toNumber: () => value * n }) })
    const source = {
        ...(backtestOf("u1") as object),
        name: "DCA",
        endDate: new Date("2026-06-30"),
        allocations: [{ symbol: "AAPL", weight: dec(1) }],
        initialAmount: dec(1000),
        feeRate: dec(0.001),
    }
    const service = new BacktestService()
    service.repo = fakeRepo({
        getBatch: async () => ({ backtests: [{ id: "b1", userId: "u1" }] as never, rollingSummary: null }),
        getById: async () => source as never,
        createMany: async (data: never[]) => {
            created.push(...data)
            return data.map((_, index) => ({ ...source, executions: [{ id: `e${index + 1}` }] })) as never
        },
    }).repo

    const { batchId } = await service.restartBatch("l1", "u1", { startDates: [new Date("2018-01-01"), new Date("2020-01-01")] })

    expect(created.map((c) => c.startDate.getUTCFullYear())).toEqual([2018, 2020])
    expect(created.every((c) => c.batchId === batchId)).toBe(true)
    expect(published).toHaveLength(2)

    const error = await service.restartBatch("l1", "u1", { startDates: [new Date("2018-01-01"), new Date("2025-12-31")] }).catch((e) => e)
    expect(error).toMatchObject({ code: "START_TOO_CLOSE_TO_END", statusCode: 400 })
})

test("backtest.completed : la recopie `request` destinée à risk-engine n'est pas écrite dans le résultat", async () => {
    const completed: Record<string, unknown>[] = []
    const { repo } = fakeRepo({
        completeExecution: async (_id: string, _from: BacktestStatus[], data: Record<string, unknown>) => {
            completed.push(data)
            return { projection: null }
        },
    })
    const service = new BacktestService()
    service.repo = repo

    await service.complete({
        executionId: "e1",
        finishedAt: "2024-01-01T00:00:00.000Z",
        request: { allocations: [{ symbol: "AAPL", weight: 1 }], startDate: "2023-01-01T00:00:00.000Z", endDate: "2024-01-01T00:00:00.000Z" },
        maxDrawdownDate: null,
        maxDrawdownPeakDate: null,
        maxDrawdownRecoveryDate: null,
        finalValue: 1100,
    } as never)

    expect(completed[0]).toMatchObject({ finalValue: 1100 })
    expect(completed[0]).not.toHaveProperty("request")
})

test("backtest.completed publie BACKTEST_COMPLETED (drawdown en valeur absolue), rien sur un rejeu", async () => {
    const event = {
        executionId: "e1",
        finishedAt: "2024-01-01T00:00:00.000Z",
        request: { allocations: [], startDate: "2023-01-01T00:00:00.000Z", endDate: "2024-01-01T00:00:00.000Z" },
        maxDrawdownDate: null,
        maxDrawdownPeakDate: null,
        maxDrawdownRecoveryDate: null,
        cagr: 0.12,
        sharpeRatio: null,
        maxDrawdown: -0.2,
    } as never
    const { repo } = fakeRepo({ completeExecution: async () => ({ projection: null }) })
    const { service, notified } = serviceWith(repo)

    const completed = async () => (await register.getSingleMetric("simulations_total")!.get()).values.find(({ labels }) => labels.status === "completed")?.value ?? 0
    const before = await completed()
    await service.complete(event)
    expect(notified).toEqual([
        {
            userId: "u1",
            type: "BACKTEST_COMPLETED",
            dedupKey: "BACKTEST_COMPLETED:e1",
            occurredAt: "2024-01-01T00:00:00.000Z",
            params: { backtestId: "b1", name: "Un", cagr: 0.12, sharpe: null, maxDrawdown: 0.2 },
        },
    ])

    const { repo: replayRepo } = fakeRepo({ completeExecution: async () => null })
    const replay = serviceWith(replayRepo)
    await replay.service.complete(event)
    // Une transition comptée une fois, le rejeu ignoré
    expect(await completed()).toBe(before + 1)
    expect(replay.notified).toHaveLength(0)
})

test("backtest.completed avec une projection arrivée avant lui : notifiée après le backtest, sauf historique insuffisant", async () => {
    const event = { executionId: "e1", finishedAt: "2024-01-01T00:00:00.000Z", cagr: 0.12, sharpeRatio: null, maxDrawdown: -0.2 } as never
    const receivedAt = new Date("2024-01-01T00:00:05.000Z")
    const value = { paths: 10000, years: [{ years: 1, lossProbability: 0.3 }, { years: 30, lossProbability: 0.05 }] } as never
    const { service, notified } = serviceWith(fakeRepo({ completeExecution: async () => ({ projection: { value, receivedAt } }) }).repo)

    await service.complete(event)
    expect(notified.map(({ type }) => type)).toEqual(["BACKTEST_COMPLETED", "PROJECTION_COMPLETED"])
    expect(notified[1]).toEqual({
        userId: "u1",
        type: "PROJECTION_COMPLETED",
        dedupKey: "PROJECTION_COMPLETED:e1",
        occurredAt: "2024-01-01T00:00:05.000Z",
        params: { backtestId: "b1", name: "Un", scenarios: 10000, lossProbability: 0.05 },
    })

    const insufficient = serviceWith(fakeRepo({ completeExecution: async () => ({ projection: { value: null, receivedAt } }) }).repo)
    await insufficient.service.complete(event)
    expect(insufficient.notified.map(({ type }) => type)).toEqual(["BACKTEST_COMPLETED"])
})

test("hasDividendDetails : dividendes ou change à détailler, jamais sans résultat ni pour un résultat antérieur", async () => {
    const { hasDividendDetails } = await import("../services/backtest.service")
    const decimal = (value: number) => ({ toNumber: () => value }) as never
    const breakdown = { price: 1.898, dividends: 0.186, local: 2.084, fx: 0.064 }

    expect(hasDividendDetails({ returnBreakdown: breakdown, dividendTotal: decimal(0) })).toBe(true)
    expect(hasDividendDetails({ returnBreakdown: { ...breakdown, fx: null }, dividendTotal: decimal(12.5) })).toBe(true)
    expect(hasDividendDetails({ returnBreakdown: { ...breakdown, fx: null }, dividendTotal: decimal(0) })).toBe(false)
    expect(hasDividendDetails({ returnBreakdown: null, dividendTotal: decimal(12.5) })).toBe(false)
    expect(hasDividendDetails(null)).toBe(false)
})

// Backtest comparé : dernière exécution COMPLETED avec ses métriques (Decimal, ratios en fraction)
const comparedOf = (id: string, overrides: Record<string, unknown> = {}, cagr: string | null = "0.08") =>
    ({
        id,
        startDate: new Date("2020-01-01"),
        endDate: new Date("2024-12-31"),
        feeRate: new Prisma.Decimal("0.001"),
        benchmarkSymbol: "SPY",
        ...overrides,
        executions: [
            {
                result: {
                    cagr: cagr === null ? null : new Prisma.Decimal(cagr),
                    volatility: new Prisma.Decimal("0.15"),
                    sharpeRatio: new Prisma.Decimal("0.5"),
                    maxDrawdown: new Prisma.Decimal("-0.2"),
                    totalReturn: new Prisma.Decimal("0.4"),
                },
            },
        ],
    }) as never

test("compare : écarts A − B des métriques, null si une valeur manque, homogène si période, frais et benchmark égaux", async () => {
    const { repo } = fakeRepo({
        countExecutionsByIds: async () => [
            { id: "a", _count: { executions: 1 } },
            { id: "b", _count: { executions: 2 } },
        ] as never,
        getComparedByIds: async () => [comparedOf("b", {}, null), comparedOf("a")],
    })
    const { service } = serviceWith(repo)

    const comparison = await service.compare("u1", { ids: ["a", "b"] })

    expect(comparison.a.id).toBe("a")
    expect(comparison.deltas).toMatchObject({ cagr: null, volatility: 0, totalReturn: 0 })
    expect(comparison.homogeneous).toBe(true)
    expect(comparison.differences).toEqual([])
})

test("compare : liste les paramètres qui diffèrent dans l'ordre période, frais, benchmark", async () => {
    const { repo } = fakeRepo({
        countExecutionsByIds: async () => [
            { id: "a", _count: { executions: 1 } },
            { id: "b", _count: { executions: 1 } },
        ] as never,
        getComparedByIds: async () => [
            comparedOf("a"),
            comparedOf("b", { endDate: new Date("2023-12-31"), feeRate: new Prisma.Decimal("0.002"), benchmarkSymbol: null }, "0.05"),
        ],
    })
    const { service } = serviceWith(repo)

    const comparison = await service.compare("u1", { ids: ["a", "b"] })

    expect(comparison.deltas.cagr).toBeCloseTo(0.03)
    expect(comparison.homogeneous).toBe(false)
    expect(comparison.differences).toEqual(["period", "feeRate", "benchmarkSymbol"])
})

test("compare : backtest absent ou d'un autre utilisateur (404), sans résultat terminé (400)", async () => {
    const counts = [{ id: "a", _count: { executions: 0 } }]
    const { repo } = fakeRepo({ countExecutionsByIds: async () => counts as never })
    const { service } = serviceWith(repo)

    expect(await service.compare("u1", { ids: ["a", "b"] }).catch((e) => e)).toMatchObject({ code: "BACKTEST_NO_RESULT", statusCode: 400 })
    counts[0]!._count.executions = 1
    expect(await service.compare("u1", { ids: ["a", "b"] }).catch((e) => e)).toMatchObject({ code: "BACKTEST_NOT_FOUND", statusCode: 404 })
})

test("getStats : compteurs par statut de la dernière exécution et taux en fraction, 0 sans backtest", async () => {
    const { repo } = fakeRepo({
        countByLatestStatus: async () => ({
            total: 10,
            byStatus: [
                { status: "PENDING", count: 1 },
                { status: "RUNNING", count: 2 },
                { status: "COMPLETED", count: 5 },
                { status: "FAILED", count: 2 },
            ],
        }) as never,
    })
    const { service } = serviceWith(repo)

    expect(await service.getStats("u1")).toEqual({ total: 10, active: 3, completed: 5, failed: 2, completedRate: 0.5, failedRate: 0.2 })

    const empty = serviceWith(fakeRepo({ countByLatestStatus: async () => ({ total: 0, byStatus: [] }) as never }).repo).service
    expect(await empty.getStats("u1")).toMatchObject({ total: 0, completedRate: 0, failedRate: 0 })
})

test("getAll : « avec résultat » filtre sur les exécutions COMPLETED et renvoie la pagination demandée", async () => {
    const calls: unknown[] = []
    const { repo } = fakeRepo({
        getAllByUserId: async (...args: unknown[]) => {
            calls.push(args)
            return { data: [], count: 0 }
        },
    } as never)
    const { service } = serviceWith(repo)

    expect(await service.getAll("u1", { page: 2, pageSize: 5, hasResult: true } as never)).toEqual({ data: [], count: 0, page: 2, pageSize: 5 } as never)
    expect(calls).toEqual([["u1", { page: 2, pageSize: 5 }, { status: undefined, executionStatus: ["COMPLETED"] }]])
})

test("getById : ajoute hasDividendDetails et refuse le backtest d'un autre utilisateur", async () => {
    const details = { ...(backtestOf("u1") as object), result: null }
    const { repo } = fakeRepo({ getDetailsById: async () => details as never })
    const { service } = serviceWith(repo)

    expect(await service.getById("b1", "u1")).toMatchObject({ id: "b1", hasDividendDetails: false })
    expect(await service.getById("b1", "autre").catch((e) => e)).toMatchObject({ statusCode: 403 })
})

test("preview : versements et rebalancements estimés sur la période, sans écrire ni publier", () => {
    const { repo } = fakeRepo()
    const { service } = serviceWith(repo)

    const preview = service.preview("u1", {
        start: new Date("2024-01-01"),
        end: new Date("2024-03-31"),
        investmentMode: "RECURRING",
        rebalanceFrequency: "MONTHLY",
    } as never)

    expect(preview).toMatchObject({ contributionCount: 3, rebalanceCount: 2 })
    expect(preview.dataSource).toBeTruthy()
    expect(published).toEqual([])
})
