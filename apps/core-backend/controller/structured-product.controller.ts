import type { Request, Response } from "express"
import { API_ERROR_CODES, structuredProductRenameSchema, structuredProductTrackingSchema, structuredProductWriteSchema } from "@azimut/contracts"
import { BadRequestError } from "@azimut/http"
import type { z } from "zod"
import StructuredProductService from "../services/structured-product.service"

class StructuredProductController {
    private service = new StructuredProductService()

    create = async (req: Request, res: Response) => {
        const { name, input, pricingId } = this.parse(structuredProductWriteSchema, req.body)
        res.status(201).json(await this.service.create(req.userId!, name, input, pricingId))
    }

    list = async (req: Request, res: Response) => {
        res.json(await this.service.list(req.userId!))
    }

    get = async (req: Request, res: Response) => {
        res.json(await this.service.get(req.params.id as string, req.userId!))
    }

    termSheet = async (req: Request, res: Response) => {
        res.json(await this.service.termSheet(req.params.id as string, req.userId!))
    }

    update = async (req: Request, res: Response) => {
        const { name, input, pricingId } = this.parse(structuredProductWriteSchema, req.body)
        res.json(await this.service.updateDraft(req.params.id as string, req.userId!, name, input, pricingId))
    }

    rename = async (req: Request, res: Response) => {
        const { name } = this.parse(structuredProductRenameSchema, req.body)
        res.json(await this.service.rename(req.params.id as string, req.userId!, name))
    }

    issue = async (req: Request, res: Response) => {
        res.json(await this.service.issue(req.params.id as string, req.userId!))
    }

    revalue = async (req: Request, res: Response) => {
        res.status(202).json(await this.service.revalue(req.params.id as string, req.userId!))
    }

    tracking = async (req: Request, res: Response) => {
        const { autoTracking } = this.parse(structuredProductTrackingSchema, req.body)
        res.json(await this.service.setTracking(req.params.id as string, req.userId!, autoTracking))
    }

    remove = async (req: Request, res: Response) => {
        await this.service.remove(req.params.id as string, req.userId!)
        res.status(204).end()
    }

    private parse<S extends z.ZodType>(schema: S, body: unknown): z.infer<S> {
        const parsed = schema.safeParse(body)
        if (!parsed.success) throw new BadRequestError(API_ERROR_CODES.INVALID_STRUCTURED_PRODUCT, { issues: parsed.error.issues })
        return parsed.data
    }
}

export default StructuredProductController
