import { Logger } from "@azimut/utils"
import { API_ERROR_CODES, type NotificationRequestedPayload, type Projection, type ProjectionCompletedPayload, type ProjectionRun, type ProjectionState, type ProjectionView } from "@azimut/contracts"
import { ForbiddenError, NotFoundError } from "@azimut/http"
import { ACTIVE_STATUSES, COMPARABLE_STATUSES } from "../constants/backtest.constants"
import { PROJECTION_TIMEOUT_MS } from "../constants/projection.constants"
import type { NotifiedBacktest } from "../interfaces/notification.interface"
import type { ProjectionRecord, ProjectionStatus } from "../interfaces/projection.interface"
import { publishNotification } from "./notification.publisher"
import { attachOrHold, type AnalysisOutcome } from "./pending-analysis.service"
import ProjectionRepository, { type IProjectionRepository } from "../repositories/projection.repository"

const logger = Logger.here()

const STORE_LOGS: Record<AnalysisOutcome, string> = {
    ATTACHED: "Projection stored",
    HELD: "Projection held until the backtest result",
    IGNORED: "Projection completed event ignored",
}

/** `PROJECTION_COMPLETED` (D5) d'une projection rattachée à son résultat ; `null` si elle n'a aucun horizon (historique insuffisant). `occurredAt` : ISO 8601. */
export function projectionNotification(executionId: string, backtest: NotifiedBacktest, projection: Projection | null, occurredAt: string): NotificationRequestedPayload | null {
    const horizon = projection?.years.at(-1)
    if (!projection || !horizon) return null
    return {
        userId: backtest.userId,
        type: "PROJECTION_COMPLETED",
        dedupKey: `PROJECTION_COMPLETED:${executionId}`,
        occurredAt,
        params: { backtestId: backtest.id, name: backtest.name, scenarios: projection.paths, lossProbability: horizon.lossProbability },
    }
}

class ProjectionService {
    repo: IProjectionRepository = new ProjectionRepository()
    // Horloge injectable pour tester l'expiration
    now: () => Date = () => new Date()
    // Publication de `notification.requested` (substituable en test)
    notify = publishNotification

    /**
     * `projection.completed` : enregistre la projection du résultat de l'exécution (`null` : historique insuffisant, moins de 2 jours communs), ou la
     * garde en attente si elle arrive avant ce résultat. Rejeu, exécution en échec ou absente : ignoré.
     * Publie `PROJECTION_COMPLETED` à la première réception d'une projection non nulle (D5) ; gardée en attente, elle n'est pas encore visible :
     * `BacktestService.complete` la notifie avec le résultat.
     */
    async store({ executionId, finishedAt, projection, durationMs }: ProjectionCompletedPayload) {
        const receivedAt = new Date()
        const outcome = await attachOrHold(
            () => this.repo.setProjection(executionId, projection, receivedAt, durationMs ?? null),
            () => this.repo.holdProjection(executionId, ACTIVE_STATUSES, projection, receivedAt, durationMs ?? null),
        )
        logger.info(STORE_LOGS[outcome], { executionId })
        if (outcome !== "ATTACHED" || !projection) return
        const backtest = await this.repo.getExecutionBacktest(executionId)
        const notification = backtest && projectionNotification(executionId, backtest, projection, finishedAt)
        if (notification) await this.notify(notification)
    }

    /** Projection du dernier résultat terminé d'un backtest ; état `PENDING` tant que `projection.completed` attendu n'est pas reçu, `UNAVAILABLE` pour un ancien résultat, sans résultat terminé, ou si l'attente dépasse `PROJECTION_TIMEOUT_MS`. */
    async get(backtestId: string, userId: string): Promise<ProjectionView> {
        const record = await this.repo.getByBacktestId(backtestId, COMPARABLE_STATUSES)
        if (!record) throw new NotFoundError(API_ERROR_CODES.BACKTEST_NOT_FOUND)
        if (record.userId !== userId) throw new ForbiddenError()
        return this.toView(record)
    }

    /** État de la projection d'un résultat : reçue, reçue sans projection (historique insuffisant), attendue (PENDING) ou absente (ancien résultat, ou attente expirée : risk-engine n'a jamais répondu). */
    private stateOf({ createdAt, projectionComputedAt, projectionExpected, hasProjection }: Pick<ProjectionStatus, "createdAt" | "projectionComputedAt" | "projectionExpected" | "hasProjection">): ProjectionState {
        if (!projectionComputedAt) {
            if (!projectionExpected) return "UNAVAILABLE"
            return this.now().getTime() - createdAt.getTime() > PROJECTION_TIMEOUT_MS ? "UNAVAILABLE" : "PENDING"
        }
        return hasProjection ? "COMPUTED" : "INSUFFICIENT_DATA"
    }

    private toView({ result, runs }: ProjectionRecord): ProjectionView {
        // Colonne Json : écrite par `projection.completed` sous la forme `Projection`
        const projection = (result?.projection ?? null) as Projection | null
        const state = result ? this.stateOf({ ...result, hasProjection: projection !== null }) : "UNAVAILABLE"
        // Sans résultat, l'exécution tourne encore : son calcul est attendu
        const history = runs.map(({ id, attempt, result: run }): ProjectionRun => ({
            executionId: id,
            attempt,
            computedAt: run?.projectionComputedAt?.toISOString() ?? null,
            durationMs: run?.projectionDurationMs ?? null,
            state: run ? this.stateOf(run) : "PENDING",
        }))
        return { state, projection: state === "COMPUTED" ? projection : null, history }
    }
}

export default ProjectionService
