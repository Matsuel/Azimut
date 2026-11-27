import type { StructuredInput, StructuredResult } from "@azimut/contracts"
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
    remove(id: string): Promise<void>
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

    async remove(id: string): Promise<void> {
        await prisma.structuredProduct.deleteMany({ where: { id } })
    }
}

export default StructuredProductRepository
