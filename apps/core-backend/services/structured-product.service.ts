import type { PricingInput, PricingResult, PricingView, StructuredEvent, StructuredInput, StructuredProductDto, StructuredResult, StructuredSnapshot } from "@azimut/contracts"
import { API_ERROR_CODES } from "@azimut/contracts"
import { BadRequestError, ConflictError, NotFoundError } from "@azimut/http"
import { isDeepStrictEqual } from "node:util"
import { Logger } from "@azimut/utils"
import type { StructuredProductRecord } from "../interfaces/structured-product.interface"
import PricingRepository, { type IPricingRepository } from "../repositories/pricing.repository"
import PricingService from "./pricing.service"
import StructuredProductRepository, { type IStructuredProductRepository } from "../repositories/structured-product.repository"

const logger = Logger.here()

class StructuredProductService {
    repo: IStructuredProductRepository = new StructuredProductRepository()
    pricingRepo: IPricingRepository = new PricingRepository()
    pricing = new PricingService()
    // Horloge injectable pour tester la date d'émission
    now: () => Date = () => new Date()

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
        const record = await this.assertOwner(id, userId)
        const { input, result } = this.toDto(record)
        if (record.status !== "ISSUED" || input.product !== "AUTOCALLABLE" || result?.product !== "AUTOCALLABLE") {
            throw new ConflictError(API_ERROR_CODES.STRUCTURED_PRODUCT_NOT_REVALUABLE)
        }
        return this.pricing.createRevaluation(userId, input, { productId: id, result })
    }

    /**
     * `pricing.completed` : attache l'instantané d'une revalorisation (rien pour un calcul ordinaire). Idempotent : un instantané de la même date
     * remplace le précédent, et un produit plus `ISSUED` (rejeu tardif, rappel déjà traité, supprimé) est ignoré. Un rappel passe le produit en `REDEEMED`.
     */
    async applyRevaluation(result: PricingResult): Promise<void> {
        if (result.kind !== "STRUCTURED" || !result.revaluation) return
        const { productId, redeemedOn } = result.revaluation
        const applied = await this.repo.attachRevaluation(result.revaluation)
        logger.info(applied ? "Structured product revalued" : "Structured product revaluation ignored", { productId, redeemed: redeemedOn !== null })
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
