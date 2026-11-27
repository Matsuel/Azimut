import type { StructuredEvent, StructuredInput, StructuredResult, StructuredRevaluation, StructuredSnapshot } from "@azimut/contracts"
import { STRUCTURED_MAX_SNAPSHOTS } from "../constants/structured.constants"
import { Prisma } from "../generated/prisma/client"
import { prisma } from "../prisma"
import type { StructuredProductRecord } from "../interfaces/structured-product.interface"

export interface IStructuredProductRepository {
    create(userId: string, name: string, input: StructuredInput, result: StructuredResult | null): Promise<StructuredProductRecord>
    listByUser(userId: string): Promise<StructuredProductRecord[]>
    getById(id: string): Promise<StructuredProductRecord | null>
    updateDraft(id: string, name: string, input: StructuredInput, result: StructuredResult | null): Promise<boolean>
    rename(id: string, name: string): Promise<void>
    issue(id: string, issueDate: Date): Promise<boolean>
    attachRevaluation(revaluation: StructuredRevaluation): Promise<boolean>
    remove(id: string): Promise<void>
}

// Lectures-écritures tentées avant de rendre la main à Kafka, qui rejoue le message
const ATTACH_ATTEMPTS = 3

class StructuredProductRepository implements IStructuredProductRepository {
    async create(userId: string, name: string, input: StructuredInput, result: StructuredResult | null): Promise<StructuredProductRecord> {
        return prisma.structuredProduct.create({ data: { userId, name, input, result: result ?? Prisma.JsonNull } })
    }

    // Du plus récent au plus ancien ; `id` (cuid croissant) départage deux créations de la même milliseconde
    async listByUser(userId: string): Promise<StructuredProductRecord[]> {
        return prisma.structuredProduct.findMany({ where: { userId }, orderBy: [{ createdAt: "desc" }, { id: "desc" }] })
    }

    async getById(id: string): Promise<StructuredProductRecord | null> {
        return prisma.structuredProduct.findUnique({ where: { id } })
    }

    // Transition gardée : seul un DRAFT change ; le résultat, calculé sur d'anciens termes, est remplacé (ou effacé sans nouveau calcul). 0 ligne = produit émis entre-temps
    async updateDraft(id: string, name: string, input: StructuredInput, result: StructuredResult | null): Promise<boolean> {
        const { count } = await prisma.structuredProduct.updateMany({
            where: { id, status: "DRAFT" },
            data: { name, input, result: result ?? Prisma.JsonNull },
        })
        return count > 0
    }

    async rename(id: string, name: string): Promise<void> {
        await prisma.structuredProduct.update({ where: { id }, data: { name } })
    }

    // Transition gardée : DRAFT → ISSUED, une seule fois. 0 ligne = déjà émis (rejeu ou double clic)
    async issue(id: string, issueDate: Date): Promise<boolean> {
        const { count } = await prisma.structuredProduct.updateMany({
            where: { id, status: "DRAFT" },
            data: { status: "ISSUED", issueDate },
        })
        return count > 0
    }

    // Transition gardée : seul un ISSUED reçoit un instantané. Lecture puis écriture gardée par `updatedAt` (une revalorisation concurrente
    // relance la lecture) ; 0 ligne = produit inconnu, brouillon, remboursé ou supprimé : rejeu ou message tardif
    async attachRevaluation({ productId, snapshot, redeemedOn, barrierTouchedOn }: StructuredRevaluation): Promise<boolean> {
        for (let attempt = 0; attempt < ATTACH_ATTEMPTS; attempt++) {
            const row = await prisma.structuredProduct.findUnique({ where: { id: productId } })
            if (!row || row.status !== "ISSUED") return false

            // Un instantané du même jour est remplacé (rejeu) ; les plus anciens au-delà du plafond sont purgés (D26)
            const snapshots = [...(row.snapshots as StructuredSnapshot[]).filter(({ date }) => date !== snapshot.date), snapshot]
                .sort((a, b) => a.date.localeCompare(b.date))
                .slice(-STRUCTURED_MAX_SNAPSHOTS)
            const events = [...(row.events as StructuredEvent[])]
            for (const event of [
                ...(barrierTouchedOn ? [{ type: "BARRIER_TOUCHED", date: barrierTouchedOn } as const] : []),
                ...(redeemedOn ? [{ type: "RECALLED", date: redeemedOn } as const] : []),
            ]) {
                if (!events.some(({ type, date }) => type === event.type && date === event.date)) events.push(event)
            }

            const { count } = await prisma.structuredProduct.updateMany({
                where: { id: productId, status: "ISSUED", updatedAt: row.updatedAt },
                // Un rappel arrête le produit (D26) : REDEEMED, suivi automatique coupé
                data: { snapshots, events, ...(redeemedOn ? { status: "REDEEMED", autoTracking: false } : {}) },
            })
            if (count > 0) return true
        }
        throw new Error(`Structured product ${productId} changed concurrently`)
    }

    async remove(id: string): Promise<void> {
        await prisma.structuredProduct.deleteMany({ where: { id } })
    }
}

export default StructuredProductRepository
