import type { StructuredEvent, StructuredInput, StructuredResult, StructuredRevaluation, StructuredSnapshot } from "@azimut/contracts"
import { STRUCTURED_MAX_SNAPSHOTS } from "../constants/structured.constants"
import { Prisma } from "../generated/prisma/client"
import { prisma } from "../prisma"
import type { EnableTrackingOutcome, StructuredEventsOutcome, StructuredProductRecord } from "../interfaces/structured-product.interface"

export interface IStructuredProductRepository {
    create(userId: string, name: string, input: StructuredInput, result: StructuredResult | null): Promise<StructuredProductRecord>
    listByUser(userId: string): Promise<StructuredProductRecord[]>
    getById(id: string): Promise<StructuredProductRecord | null>
    updateDraft(id: string, name: string, input: StructuredInput, result: StructuredResult | null): Promise<boolean>
    rename(id: string, name: string): Promise<void>
    issue(id: string, issueDate: Date): Promise<boolean>
    attachRevaluation(revaluation: StructuredRevaluation): Promise<StructuredEventsOutcome | null>
    addEvent(id: string, event: StructuredEvent): Promise<StructuredEventsOutcome | null>
    listTracked(): Promise<StructuredProductRecord[]>
    enableTracking(id: string, userId: string, limit: number): Promise<EnableTrackingOutcome>
    disableTracking(id: string): Promise<void>
    claimTracking(id: string, day: Date): Promise<boolean>
    remove(id: string): Promise<void>
}

// Lectures-écritures tentées avant de rendre la main à Kafka, qui rejoue le message
const ATTACH_ATTEMPTS = 3

// Événements existants plus les nouveaux (un événement de même type et date n'est jamais doublé) ; `added` : ceux réellement ajoutés
function mergeEvents(existing: StructuredEvent[], candidates: StructuredEvent[]) {
    const events = [...existing]
    const added: StructuredEvent[] = []
    for (const event of candidates) {
        if (events.some(({ type, date }) => type === event.type && date === event.date)) continue
        events.push(event)
        added.push(event)
    }
    return { events, added }
}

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

    // Transition gardée : seul un ISSUED reçoit un instantané. `null` = produit inconnu, brouillon, remboursé ou supprimé : rejeu ou message tardif
    async attachRevaluation({ productId, snapshot, redeemedOn, barrierTouchedOn }: StructuredRevaluation): Promise<StructuredEventsOutcome | null> {
        return this.updateIssued(productId, (row) => {
            // Un instantané du même jour est remplacé (rejeu) ; les plus anciens au-delà du plafond sont purgés (D26)
            const snapshots = [...(row.snapshots as StructuredSnapshot[]).filter(({ date }) => date !== snapshot.date), snapshot]
                .sort((a, b) => a.date.localeCompare(b.date))
                .slice(-STRUCTURED_MAX_SNAPSHOTS)
            const { events, added } = mergeEvents(row.events as StructuredEvent[], [
                ...(barrierTouchedOn ? [{ type: "BARRIER_TOUCHED", date: barrierTouchedOn } as const] : []),
                ...(redeemedOn ? [{ type: "RECALLED", date: redeemedOn } as const] : []),
            ])
            // Un rappel arrête le produit (D26) : REDEEMED, suivi automatique coupé
            return { data: { snapshots, events, ...(redeemedOn ? { status: "REDEEMED", autoTracking: false } : {}) }, added }
        })
    }

    // Événement posé hors revalorisation (échéance proche) ; même garde que `attachRevaluation`, `added` vide s'il existe déjà
    async addEvent(id: string, event: StructuredEvent): Promise<StructuredEventsOutcome | null> {
        return this.updateIssued(id, (row) => {
            const { events, added } = mergeEvents(row.events as StructuredEvent[], [event])
            return { data: { events }, added }
        })
    }

    async listTracked(): Promise<StructuredProductRecord[]> {
        return prisma.structuredProduct.findMany({ where: { status: "ISSUED", autoTracking: true }, orderBy: { id: "asc" } })
    }

    // Transition gardée : seul un ISSUED se suit, et au plus `limit` produits par utilisateur. Le compte et l'écriture partagent une transaction
    // sérialisable : deux activations simultanées ne dépassent pas le plafond (l'une échoue, le client réessaie)
    async enableTracking(id: string, userId: string, limit: number): Promise<EnableTrackingOutcome> {
        return prisma.$transaction(
            async (tx) => {
                const others = await tx.structuredProduct.count({ where: { userId, autoTracking: true, id: { not: id } } })
                if (others >= limit) return "LIMIT"
                const { count } = await tx.structuredProduct.updateMany({ where: { id, status: "ISSUED" }, data: { autoTracking: true } })
                return count > 0 ? "ENABLED" : "NOT_ISSUED"
            },
            { isolationLevel: Prisma.TransactionIsolationLevel.Serializable },
        )
    }

    async disableTracking(id: string): Promise<void> {
        await prisma.structuredProduct.updateMany({ where: { id }, data: { autoTracking: false } })
    }

    // Réserve la revalorisation du jour : une seule ligne modifiée par produit et par jour, même avec plusieurs instances ou un rejeu du job
    async claimTracking(id: string, day: Date): Promise<boolean> {
        const { count } = await prisma.structuredProduct.updateMany({
            where: { id, status: "ISSUED", autoTracking: true, OR: [{ lastTrackedOn: null }, { lastTrackedOn: { lt: day } }] },
            data: { lastTrackedOn: day },
        })
        return count > 0
    }

    // Lecture puis écriture d'un produit ISSUED gardée par `updatedAt` (une écriture concurrente relance la lecture) ; `null` si le produit n'est
    // plus ISSUED. `change` rend les colonnes à écrire et les événements réellement ajoutés
    private async updateIssued(
        id: string,
        change: (row: StructuredProductRecord) => { data: Prisma.StructuredProductUncheckedUpdateManyInput; added: StructuredEvent[] },
    ): Promise<StructuredEventsOutcome | null> {
        for (let attempt = 0; attempt < ATTACH_ATTEMPTS; attempt++) {
            const row = await prisma.structuredProduct.findUnique({ where: { id } })
            if (!row || row.status !== "ISSUED") return null
            const { data, added } = change(row)
            const { count } = await prisma.structuredProduct.updateMany({ where: { id, status: "ISSUED", updatedAt: row.updatedAt }, data })
            if (count > 0) return { productId: id, userId: row.userId, name: row.name, added }
        }
        throw new Error(`Structured product ${id} changed concurrently`)
    }

    async remove(id: string): Promise<void> {
        await prisma.structuredProduct.deleteMany({ where: { id } })
    }
}

export default StructuredProductRepository
