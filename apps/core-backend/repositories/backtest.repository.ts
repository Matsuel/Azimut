import type { PaginationQuery, Projection, RollingWindow } from "@azimut/contracts"
import { prisma } from "../prisma"
import { Prisma, type BacktestStatus } from "../generated/prisma/client"
import { notifiedBacktestSelect, type NotifiedBacktest } from "../interfaces/notification.interface"
import type { BacktestDetailsRecord, BacktestExecutionCount, BacktestExecutionRecord, BacktestListFilters, BacktestStatusCounts, BacktestWithExecutions, BatchRecords, ComparedBacktestRecord, CompletedExecution, CompleteExecutionDTO, CreateBacktestDTO } from "../interfaces/backtest.interface"

export interface IBacktestRepository {
    create(data: CreateBacktestDTO): Promise<BacktestWithExecutions>
    createMany(data: CreateBacktestDTO[]): Promise<BacktestWithExecutions[]>
    getById(id: string): Promise<BacktestWithExecutions | null>
    getDetailsById(id: string, statuses: BacktestStatus[]): Promise<BacktestDetailsRecord | null>
    getAllByUserId(userId: string, pagination: PaginationQuery, filters: BacktestListFilters): Promise<{ data: BacktestWithExecutions[], count: number }>
    countByLatestStatus(userId: string): Promise<BacktestStatusCounts>
    countExecutionsByIds(ids: string[], userId: string, statuses: BacktestStatus[]): Promise<BacktestExecutionCount[]>
    getComparedByIds(ids: string[], statuses: BacktestStatus[]): Promise<ComparedBacktestRecord[]>
    getBatch(batchId: string, statuses: BacktestStatus[]): Promise<BatchRecords>
    createExecution(backtestId: string, attempt: number): Promise<BacktestExecutionRecord>
    updateExecution(id: string, from: BacktestStatus[], data: Prisma.BacktestExecutionUpdateManyMutationInput): Promise<boolean>
    completeExecution(id: string, from: BacktestStatus[], data: CompleteExecutionDTO): Promise<CompletedExecution | null>
    failStaleExecutions(from: BacktestStatus[], createdBefore: Date, data: Prisma.BacktestExecutionUpdateManyMutationInput): Promise<StaleExecution[]>
    getExecutionBacktest(executionId: string): Promise<NotifiedBacktest | null>
}

// Exécution passée en échec par le balayage, avec le backtest à notifier
export type StaleExecution = { executionId: string; backtest: NotifiedBacktest }

// Risque et projection reçus avant le résultat : colonnes internes et lourdes, omises de toute exécution renvoyée
export const pendingAnalysis = {
    pendingRisk: true,
    pendingRiskAt: true,
    pendingProjection: true,
    pendingProjectionAt: true,
    pendingProjectionDurationMs: true,
} as const satisfies Prisma.BacktestExecutionOmit

const executionSummary = {
    omit: pendingAnalysis,
    // Dernière exécution en premier ; attempt départage deux createdAt identiques
    orderBy: [{ createdAt: "desc" }, { attempt: "desc" }],
    include: { result: { omit: { equityCurve: true, trades: true, holdings: true, dividendEvents: true, lumpSumComparison: true, benchmark: true, rollingSummary: true, risk: true, projection: true, projectionComputedAt: true, projectionExpected: true, projectionDurationMs: true } } },
} satisfies Prisma.Backtest$executionsArgs

// Allocation persistée : relue pour republier `backtest.requested` et renvoyée au web
const allocations = {
    allocations: true,
} satisfies Prisma.BacktestInclude

const latestExecution = {
    ...allocations,
    executions: { ...executionSummary, take: 1 },
} satisfies Prisma.BacktestInclude

// Paramètres, allocation, métriques et courbe d'un backtest comparé ; ni ordres, ni positions
export const comparedBacktest = {
    id: true,
    name: true,
    startDate: true,
    endDate: true,
    investmentMode: true,
    rebalanceFrequency: true,
    feeRate: true,
    benchmarkSymbol: true,
    allocations: { select: { symbol: true, weight: true } },
} satisfies Prisma.BacktestSelect

export const comparedResult = {
    finalValue: true,
    totalInvested: true,
    totalReturn: true,
    cagr: true,
    volatility: true,
    sharpeRatio: true,
    maxDrawdown: true,
    maxDrawdownPeakDate: true,
    recoveryDays: true,
    benchmark: true,
    equityCurve: true,
} satisfies Prisma.BacktestResultSelect

// Départ d'un lot : identité, propriétaire, nom, dates
export const batchBacktest = {
    id: true,
    userId: true,
    name: true,
    startDate: true,
    endDate: true,
} satisfies Prisma.BacktestSelect

export const batchResult = {
    finalValue: true,
    cagr: true,
    volatility: true,
    sharpeRatio: true,
    maxDrawdown: true,
    totalReturn: true,
} satisfies Prisma.BacktestResultSelect

class BacktestRepository implements IBacktestRepository {
    async create(data: CreateBacktestDTO): Promise<BacktestWithExecutions> {
        return prisma.$transaction((tx) => this.createIn(tx, data))
    }

    /** Crée tous les backtests dans une seule transaction : tous existent ou aucun (lot atomique). */
    async createMany(data: CreateBacktestDTO[]): Promise<BacktestWithExecutions[]> {
        return prisma.$transaction(async (tx) => {
            const created: BacktestWithExecutions[] = []
            for (const item of data) created.push(await this.createIn(tx, item))
            return created
        })
    }

    private async createIn(tx: Prisma.TransactionClient, data: CreateBacktestDTO): Promise<BacktestWithExecutions> {
        const { id, executions: [execution] } = await tx.backtest.create({
            data: { ...data, executions: { create: {} } },
            include: { executions: true },
        })
        return tx.backtest.update({
            where: { id },
            data: { latestExecutionId: execution!.id },
            include: latestExecution,
        })
    }

    async getById(id: string): Promise<BacktestWithExecutions | null> {
        return prisma.backtest.findUnique({
            where: { id },
            include: latestExecution,
        })
    }

    async getDetailsById(id: string, statuses: BacktestStatus[]): Promise<BacktestDetailsRecord | null> {
        const [backtest, result] = await prisma.$transaction([
            prisma.backtest.findUnique({
                where: { id },
                include: { ...allocations, executions: executionSummary },
            }),
            prisma.backtestResult.findFirst({
                where: { execution: { backtestId: id, status: { in: statuses } } },
                orderBy: [{ execution: { createdAt: "desc" } }, { execution: { attempt: "desc" } }],
                omit: { risk: true, projection: true, projectionComputedAt: true, projectionExpected: true, projectionDurationMs: true },
            }),
        ])
        return backtest && { ...backtest, result }
    }

    async getAllByUserId(userId: string, { page, pageSize }: PaginationQuery, { status, executionStatus }: BacktestListFilters): Promise<{ data: BacktestWithExecutions[], count: number }> {
        const where = {
            userId,
            ...(status && { latestExecution: { is: { status: { in: status } } } }),
            ...(executionStatus && { executions: { some: { status: { in: executionStatus } } } }),
        } satisfies Prisma.BacktestWhereInput
        const [data, count] = await prisma.$transaction([
            prisma.backtest.findMany({
                where,
                orderBy: [{ createdAt: "desc" }, { id: "desc" }],
                skip: (page - 1) * pageSize,
                take: pageSize,
                include: latestExecution,
            }),
            prisma.backtest.count({ where }),
        ])
        return { data, count }
    }

    async countByLatestStatus(userId: string): Promise<BacktestStatusCounts> {
        const [total, groups] = await Promise.all([
            prisma.backtest.count({ where: { userId } }),
            prisma.backtestExecution.groupBy({
                by: ["status"],
                where: { latestOf: { is: { userId } } },
                _count: { _all: true },
            }),
        ])
        return { total, byStatus: groups.map(({ status, _count }) => ({ status, count: _count._all })) }
    }

    async countExecutionsByIds(ids: string[], userId: string, statuses: BacktestStatus[]): Promise<BacktestExecutionCount[]> {
        return prisma.backtest.findMany({
            where: { id: { in: ids }, userId },
            select: { id: true, _count: { select: { executions: { where: { status: { in: statuses } } } } } },
        })
    }

    async getComparedByIds(ids: string[], statuses: BacktestStatus[]): Promise<ComparedBacktestRecord[]> {
        return prisma.backtest.findMany({
            where: { id: { in: ids } },
            select: {
                ...comparedBacktest,
                executions: {
                    where: { status: { in: statuses } },
                    orderBy: executionSummary.orderBy,
                    take: 1,
                    select: { result: { select: comparedResult } },
                },
            },
        })
    }

    async getBatch(batchId: string, statuses: BacktestStatus[]): Promise<BatchRecords> {
        const [backtests, earliest] = await prisma.$transaction([
            prisma.backtest.findMany({
                where: { batchId },
                orderBy: { startDate: "asc" },
                select: {
                    ...batchBacktest,
                    latestExecution: { select: { status: true } },
                    executions: {
                        where: { status: { in: statuses } },
                        orderBy: executionSummary.orderBy,
                        take: 1,
                        select: { result: { select: batchResult } },
                    },
                },
            }),
            // Les fenêtres glissantes (courbe comprise) pèsent lourd : lues une seule fois, pour le départ le plus ancien
            prisma.backtestResult.findFirst({
                where: { execution: { status: { in: statuses }, backtest: { batchId } } },
                orderBy: [{ execution: { backtest: { startDate: "asc" } } }, { execution: { createdAt: "desc" } }],
                select: { rollingSummary: true },
            }),
        ])
        // Colonne Json : écrite par `backtest.completed` sous la forme `RollingWindow[]`
        return { backtests, rollingSummary: (earliest?.rollingSummary ?? null) as RollingWindow[] | null }
    }

    async createExecution(backtestId: string, attempt: number): Promise<BacktestExecutionRecord> {
        return prisma.$transaction(async (tx) => {
            const execution = await tx.backtestExecution.create({ data: { backtestId, attempt }, omit: pendingAnalysis })
            await tx.backtest.update({ where: { id: backtestId }, data: { latestExecutionId: execution.id } })
            return execution
        })
    }

    async updateExecution(id: string, from: BacktestStatus[], data: Prisma.BacktestExecutionUpdateManyMutationInput): Promise<boolean> {
        const { count } = await prisma.backtestExecution.updateMany({
            where: { id, status: { in: from } },
            data,
        })
        return count > 0
    }

    async failStaleExecutions(from: BacktestStatus[], createdBefore: Date, data: Prisma.BacktestExecutionUpdateManyMutationInput): Promise<StaleExecution[]> {
        const stale = await prisma.backtestExecution.updateManyAndReturn({
            where: { status: { in: from }, createdAt: { lt: createdBefore } },
            data,
            select: { id: true, backtest: { select: notifiedBacktestSelect } },
        })
        return stale.map(({ id, backtest }) => ({ executionId: id, backtest }))
    }

    async getExecutionBacktest(executionId: string): Promise<NotifiedBacktest | null> {
        const execution = await prisma.backtestExecution.findUnique({ where: { id: executionId }, select: { backtest: { select: notifiedBacktestSelect } } })
        return execution?.backtest ?? null
    }

    /**
     * Passe l'exécution à `COMPLETED` et écrit son résultat, avec le risque et la projection qui l'attendaient (effacés de l'exécution).
     * `null` si l'exécution n'existe pas ou n'est plus dans `from` : rien n'est écrit.
     */
    async completeExecution(id: string, from: BacktestStatus[], { finishedAt, ...result }: CompleteExecutionDTO): Promise<CompletedExecution | null> {
        return prisma.$transaction(async (tx) => {
            // L'écriture du statut verrouille la ligne et rend son attente à jour : une mise en attente simultanée est soit lue ici, soit refusée
            // par le nouveau statut une fois la transaction commitée (`attachOrHold` écrit alors sur le résultat)
            const [pending] = await tx.backtestExecution.updateManyAndReturn({
                where: { id, status: { in: from } },
                data: { status: "COMPLETED", finishedAt },
                select: pendingAnalysis,
            })
            if (!pending) return null
            const { pendingRiskAt, pendingProjectionAt } = pending
            await tx.backtestResult.create({
                // Une colonne Json n'accepte pas null : DbNull écrit NULL en base
                data: {
                    executionId: id,
                    ...result,
                    projectionExpected: true,
                    lumpSumComparison: result.lumpSumComparison ?? Prisma.DbNull,
                    benchmark: result.benchmark ?? Prisma.DbNull,
                    risk: pending.pendingRisk ?? Prisma.DbNull,
                    riskComputedAt: pendingRiskAt,
                    projection: pending.pendingProjection ?? Prisma.DbNull,
                    projectionComputedAt: pendingProjectionAt,
                    projectionDurationMs: pending.pendingProjectionDurationMs,
                },
            })
            if (pendingRiskAt || pendingProjectionAt) {
                await tx.backtestExecution.update({
                    where: { id },
                    data: { pendingRisk: Prisma.DbNull, pendingRiskAt: null, pendingProjection: Prisma.DbNull, pendingProjectionAt: null, pendingProjectionDurationMs: null },
                })
            }
            // Colonne Json : écrite par `projection.completed` sous la forme `Projection`
            return { projection: pendingProjectionAt && { value: pending.pendingProjection as Projection | null, receivedAt: pendingProjectionAt } }
        })
    }
}

export default BacktestRepository
