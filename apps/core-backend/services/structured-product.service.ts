import type { AutocallableResult, PricingInput, PricingResult, PricingView, StructuredEvent, StructuredInput, StructuredProductDto, StructuredResult, StructuredSnapshot, TermSheet } from "@azimut/contracts"
import { API_ERROR_CODES } from "@azimut/contracts"
import { BadRequestError, ConflictError, NotFoundError } from "@azimut/http"
import { isDeepStrictEqual } from "node:util"
import { DAY_MS, Logger } from "@azimut/utils"
import { STRUCTURED_MATURITY_NEAR_DAYS } from "../constants/structured.constants"
import { env } from "../env"
import type { StructuredEventsOutcome, StructuredProductRecord } from "../interfaces/structured-product.interface"
import PricingRepository, { type IPricingRepository } from "../repositories/pricing.repository"
import { publishNotification } from "./notification.publisher"
import { buildTermSheet } from "./structured-term-sheet.service"
import PricingService from "./pricing.service"
import StructuredProductRepository, { type IStructuredProductRepository } from "../repositories/structured-product.repository"

const logger = Logger.here()

class StructuredProductService {
    repo: IStructuredProductRepository = new StructuredProductRepository()
    pricingRepo: IPricingRepository = new PricingRepository()
    pricing = new PricingService()
    // Horloge injectable pour tester la date d'émission
    now: () => Date = () => new Date()
    // Publication de `notification.requested` (substituable en test)
    notify = publishNotification

    /** Enregistre un brouillon ; avec `pricingId`, le résultat de ce calcul lui est rattaché (voir `resolveResult`). */
    async create(userId: string, name: string, input: StructuredInput, pricingId?: string): Promise<StructuredProductDto> {
        const record = await this.repo.create(userId, name, input, await this.resolveResult(userId, input, pricingId))
        logger.info("Structured product created", { productId: record.id })
        return this.toDto(record)
    }

    /** Produits de l'utilisateur, du plus récent au plus ancien. */
    async list(userId: string): Promise<StructuredProductDto[]> {
        return (await this.repo.listByUser(userId)).map((record) => this.toDto(record))
    }

    /** Produit de l'utilisateur ; `NotFoundError` s'il n'existe pas ou appartient à un autre. */
    async get(id: string, userId: string): Promise<StructuredProductDto> {
        return this.toDto(await this.assertOwner(id, userId))
    }

    /** Term sheet d'un produit de l'utilisateur (22, D5) ; `ConflictError` `STRUCTURED_PRODUCT_NOT_PRICED` sans résultat rattaché, `NotFoundError` s'il n'existe pas ou appartient à un autre. */
    async termSheet(id: string, userId: string): Promise<TermSheet> {
        const product = await this.get(id, userId)
        if (product.result === null) throw new ConflictError(API_ERROR_CODES.STRUCTURED_PRODUCT_NOT_PRICED)
        return buildTermSheet(product, product.result)
    }

    /**
     * Modifie le nom et les termes d'un brouillon (le résultat calculé sur les anciens termes est effacé).
     * `ConflictError` si le produit n'est plus un brouillon, y compris s'il vient d'être émis (D23).
     */
    async updateDraft(id: string, userId: string, name: string, input: StructuredInput, pricingId?: string): Promise<StructuredProductDto> {
        const record = await this.assertOwner(id, userId)
        const result = await this.resolveResult(userId, input, pricingId)
        if (record.status !== "DRAFT" || !(await this.repo.updateDraft(id, name, input, result))) {
            throw new ConflictError(API_ERROR_CODES.STRUCTURED_PRODUCT_NOT_DRAFT)
        }
        return this.get(id, userId)
    }

    /** Renomme à tout statut : le nom n'est pas un terme du contrat (D22). */
    async rename(id: string, userId: string, name: string): Promise<StructuredProductDto> {
        await this.assertOwner(id, userId)
        await this.repo.rename(id, name)
        return this.get(id, userId)
    }

    /** Émet un brouillon : fige les termes et fixe la date d'émission au jour UTC. `ConflictError` si déjà émis (D23). */
    async issue(id: string, userId: string): Promise<StructuredProductDto> {
        const record = await this.assertOwner(id, userId)
        const issueDate = new Date(this.now().toISOString().slice(0, 10))
        if (record.status !== "DRAFT" || !(await this.repo.issue(id, issueDate))) {
            throw new ConflictError(API_ERROR_CODES.STRUCTURED_PRODUCT_NOT_DRAFT)
        }
        logger.info("Structured product issued", { productId: id })
        return this.get(id, userId)
    }

    /**
     * Lance la revalorisation d'un produit émis aux cours du jour (D24) : publie la demande de calcul, dont l'instantané s'attache à l'arrivée du
     * résultat (`applyRevaluation`). Rend la demande à suivre par `GET /api/pricing/:id`. `ConflictError` si le produit n'est pas un autocallable
     * `ISSUED` avec un résultat : un brouillon n'a pas de vie, un remboursé ne se revalorise plus (D26), les autres produits n'ont pas de moteur de vie.
     */
    async revalue(id: string, userId: string): Promise<PricingView> {
        const live = this.revaluable(await this.assertOwner(id, userId))
        if (!live) throw new ConflictError(API_ERROR_CODES.STRUCTURED_PRODUCT_NOT_REVALUABLE)
        return this.pricing.createRevaluation(userId, live.input, { productId: id, result: live.result })
    }

    /**
     * Active ou coupe le suivi automatique d'un produit (D25). Activer exige un autocallable `ISSUED` avec résultat (`ConflictError`
     * `STRUCTURED_PRODUCT_NOT_REVALUABLE`) et moins de `STRUCTURED_TRACKING_MAX_PER_USER` autres produits suivis (`ConflictError`
     * `STRUCTURED_TRACKING_LIMIT_REACHED`). Couper est permis à tout statut.
     */
    async setTracking(id: string, userId: string, enabled: boolean): Promise<StructuredProductDto> {
        const record = await this.assertOwner(id, userId)
        if (!enabled) {
            await this.repo.disableTracking(id)
            return this.get(id, userId)
        }
        if (!this.revaluable(record)) throw new ConflictError(API_ERROR_CODES.STRUCTURED_PRODUCT_NOT_REVALUABLE)
        const outcome = await this.repo.enableTracking(id, userId, env.STRUCTURED_TRACKING_MAX_PER_USER)
        if (outcome === "LIMIT") throw new ConflictError(API_ERROR_CODES.STRUCTURED_TRACKING_LIMIT_REACHED, { limit: env.STRUCTURED_TRACKING_MAX_PER_USER })
        if (outcome === "NOT_ISSUED") throw new ConflictError(API_ERROR_CODES.STRUCTURED_PRODUCT_NOT_REVALUABLE)
        return this.get(id, userId)
    }

    /**
     * Job quotidien (D25) : une fois l'heure de clôture `STRUCTURED_TRACKING_HOUR_UTC` passée, publie la revalorisation de chaque produit suivi,
     * au plus une fois par jour et par produit (`claimTracking`), et l'événement « échéance proche ». Un produit échu ou qui n'est plus revalorisable
     * sort du suivi. L'échec d'un produit est loggué sans arrêter les autres ; rejouer le job le même jour ne publie rien de plus.
     */
    async trackAll(): Promise<void> {
        const now = this.now()
        if (now.getUTCHours() < env.STRUCTURED_TRACKING_HOUR_UTC) return
        const today = new Date(now.toISOString().slice(0, 10))
        for (const record of await this.repo.listTracked()) {
            try {
                await this.track(record, today)
            } catch (error) {
                logger.error("Structured product tracking failed", { productId: record.id, error })
            }
        }
    }

    private async track(record: StructuredProductRecord, today: Date): Promise<void> {
        const live = this.revaluable(record)
        const { maturityDate } = live?.result ?? {}
        if (!live || !maturityDate || maturityDate < today.toISOString().slice(0, 10)) {
            await this.repo.disableTracking(record.id)
            logger.info("Structured product left tracking", { productId: record.id })
            return
        }
        if ((Date.parse(maturityDate) - today.getTime()) / DAY_MS <= STRUCTURED_MATURITY_NEAR_DAYS) {
            await this.notifyEvents(await this.repo.addEvent(record.id, { type: "MATURITY_NEAR", date: maturityDate }))
        }
        if (!(await this.repo.claimTracking(record.id, today))) return
        await this.pricing.createRevaluation(record.userId, live.input, { productId: record.id, result: live.result })
    }

    /**
     * `pricing.completed` : attache l'instantané d'une revalorisation (rien pour un calcul ordinaire). Idempotent : un instantané de la même date
     * remplace le précédent, et un produit plus `ISSUED` (rejeu tardif, rappel déjà traité, supprimé) est ignoré. Un rappel passe le produit en `REDEEMED`.
     */
    async applyRevaluation(result: PricingResult): Promise<void> {
        if (result.kind !== "STRUCTURED" || !result.revaluation) return
        const { productId, redeemedOn } = result.revaluation
        const outcome = await this.repo.attachRevaluation(result.revaluation)
        logger.info(outcome ? "Structured product revalued" : "Structured product revaluation ignored", { productId, redeemed: redeemedOn !== null })
        await this.notifyEvents(outcome)
    }

    // Une notification par événement réellement ajouté : un rejeu n'en ajoute pas, et le service des notifications dédoublonne par `dedupKey`
    private async notifyEvents(outcome: StructuredEventsOutcome | null): Promise<void> {
        for (const { type, date } of outcome?.added ?? []) {
            await this.notify({
                userId: outcome!.userId,
                type: "STRUCTURED_PRODUCT_EVENT",
                dedupKey: `STRUCTURED_PRODUCT_EVENT:${outcome!.productId}:${type}:${date}`,
                occurredAt: this.now().toISOString(),
                params: { productId: outcome!.productId, name: outcome!.name, event: type, date },
            })
        }
    }

    // Entrée et résultat d'un autocallable `ISSUED` avec résultat, seul produit dont le moteur rejoue la vie ; `null` sinon
    private revaluable(record: StructuredProductRecord): { input: Extract<StructuredInput, { product: "AUTOCALLABLE" }>; result: AutocallableResult } | null {
        const { input, result } = this.toDto(record)
        if (record.status !== "ISSUED" || input.product !== "AUTOCALLABLE" || result?.product !== "AUTOCALLABLE") return null
        return { input, result }
    }

    /** Supprime le produit, quel que soit son statut. */
    async remove(id: string, userId: string): Promise<void> {
        await this.assertOwner(id, userId)
        await this.repo.remove(id)
    }

    /**
     * Résultat à rattacher : celui de la demande `pricingId` de l'utilisateur, jamais une valeur envoyée par le client. `null` sans `pricingId`.
     * `BadRequestError` si la demande est inconnue, d'un autre utilisateur, non terminée, d'un autre kind ou calculée sur d'autres termes.
     */
    private async resolveResult(userId: string, input: StructuredInput, pricingId?: string): Promise<StructuredResult | null> {
        if (!pricingId) return null
        const pricing = await this.pricingRepo.getById(pricingId)
        const requested = pricing?.input as PricingInput | undefined
        const computed = pricing?.result as PricingResult | null | undefined
        if (
            !pricing ||
            pricing.userId !== userId ||
            pricing.status !== "COMPLETED" ||
            requested?.kind !== "STRUCTURED" ||
            computed?.kind !== "STRUCTURED" ||
            !isDeepStrictEqual(requested.structured, input)
        ) {
            throw new BadRequestError(API_ERROR_CODES.INVALID_STRUCTURED_PRODUCT, { pricingId })
        }
        return computed.structured
    }

    // Un produit d'un autre utilisateur est indiscernable d'un produit inexistant
    private async assertOwner(id: string, userId: string): Promise<StructuredProductRecord> {
        const record = await this.repo.getById(id)
        if (!record || record.userId !== userId) throw new NotFoundError(API_ERROR_CODES.STRUCTURED_PRODUCT_NOT_FOUND)
        return record
    }

    private toDto(record: StructuredProductRecord): StructuredProductDto {
        return {
            id: record.id,
            name: record.name,
            status: record.status,
            createdAt: record.createdAt.toISOString(),
            issueDate: record.issueDate?.toISOString().slice(0, 10) ?? null,
            // Colonnes Json écrites sous la forme du contrat
            input: record.input as StructuredInput,
            result: record.result as StructuredResult | null,
            autoTracking: record.autoTracking,
            snapshots: record.snapshots as StructuredSnapshot[],
            events: record.events as StructuredEvent[],
        }
    }
}

export default StructuredProductService
