import StructuredProductController from "../../controller/structured-product.controller";
import authMiddleware from "../../middleware/auth.middleware";
import type { RouteDescriptor } from "@azimut/http";
import asyncHandler from "../../utils/handler";

const createStructuredProductRoutes = (): RouteDescriptor[] => {
    const controller = new StructuredProductController();

    const prefix = "/api/structured-products";
    const middlewares = [authMiddleware];

    return [
        { method: "post", path: prefix, middlewares, handler: asyncHandler(controller.create) },
        { method: "get", path: prefix, middlewares, handler: asyncHandler(controller.list) },
        { method: "get", path: `${prefix}/:id`, middlewares, handler: asyncHandler(controller.get) },
        { method: "get", path: `${prefix}/:id/term-sheet`, middlewares, handler: asyncHandler(controller.termSheet) },
        { method: "put", path: `${prefix}/:id`, middlewares, handler: asyncHandler(controller.update) },
        { method: "patch", path: `${prefix}/:id/name`, middlewares, handler: asyncHandler(controller.rename) },
        { method: "post", path: `${prefix}/:id/issue`, middlewares, handler: asyncHandler(controller.issue) },
        { method: "post", path: `${prefix}/:id/revalue`, middlewares, handler: asyncHandler(controller.revalue) },
        { method: "patch", path: `${prefix}/:id/tracking`, middlewares, handler: asyncHandler(controller.tracking) },
        { method: "delete", path: `${prefix}/:id`, middlewares, handler: asyncHandler(controller.remove) }
    ]
}

export default createStructuredProductRoutes
