import type { Request, Response } from "express"
import { API_ERROR_CODES, structuredSuitabilityInputSchema } from "@azimut/contracts"
import { BadRequestError } from "@azimut/http"
import { assessSuitability } from "../services/structured-suitability.service"

class StructuredController {
    suitability = async (req: Request, res: Response) => {
        const parsed = structuredSuitabilityInputSchema.safeParse(req.body)
        if (!parsed.success) throw new BadRequestError(API_ERROR_CODES.INVALID_STRUCTURED_SUITABILITY, { issues: parsed.error.issues })
        res.json(assessSuitability(parsed.data))
    }
}

export default StructuredController
