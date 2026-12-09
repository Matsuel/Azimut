import StructuredController from "../../controller/structured.controller";
import authMiddleware from "../../middleware/auth.middleware";
import type { RouteDescriptor } from "@azimut/http";
import asyncHandler from "../../utils/handler";

const createStructuredRoutes = (): RouteDescriptor[] => {
    const controller = new StructuredController();

    const prefix = "/api/structured";

    return [
        {
            method: "post",
            path: `${prefix}/suitability`,
            middlewares: [authMiddleware],
            handler: asyncHandler(controller.suitability)
        }
    ]
}

export default createStructuredRoutes
