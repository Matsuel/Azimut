import type { StructuredEvent, StructuredInput, StructuredProductDto, StructuredResult, StructuredSnapshot } from "@azimut/contracts"
import { API_ERROR_CODES } from "@azimut/contracts"
import { ConflictError, NotFoundError } from "@azimut/http"
import { Logger } from "@azimut/utils"
import type { StructuredProductRecord } from "../interfaces/structured-product.interface"
import StructuredProductRepository, { type IStructuredProductRepository } from "../repositories/structured-product.repository"

const logger = Logger.here()

class StructuredProductService {
    repo: IStructuredProductRepository = new StructuredProductRepository()
    // Horloge injectable pour tester la date d'émission
    now: () => Date = () => new Date()

    /** Enregistre un brouillon, sans résultat : le calcul se rattache ensuite. */
    async create(userId: string, name: string, input: StructuredInput): Promise<StructuredProductDto> {
        const record = await this.repo.create(userId, name, input)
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
    async updateDraft(id: string, userId: string, name: string, input: StructuredInput): Promise<StructuredProductDto> {
        const record = await this.assertOwner(id, userId)
        if (record.status !== "DRAFT" || !(await this.repo.updateDraft(id, name, input))) {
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

    /** Supprime le produit, quel que soit son statut. */
    async remove(id: string, userId: string): Promise<void> {
        await this.assertOwner(id, userId)
        await this.repo.remove(id)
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
