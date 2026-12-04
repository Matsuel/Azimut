import MarketController from "../../controller/market.controller";
import type { RouteDescriptor } from "@azimut/http";
import asyncHandler from "../../utils/handler";

const createMarketRoutes = (): RouteDescriptor[] => {

    const controller = new MarketController();

    const prefix = "/api/market";

    return [
        {
            method: "get",
            path: `${prefix}/search`,
            handler: asyncHandler(controller.searchMarket)
        },
        {
            method: "get",
            path: `${prefix}/details/:id`,
            handler: asyncHandler(controller.getMarketDetails)
        },
        {
            method: "get",
            path: `${prefix}/profile/:id`,
            handler: asyncHandler(controller.getMarketProfile)
        },
        {
            method: "get",
            path: `${prefix}/closes`,
            handler: asyncHandler(controller.getDailyCloses)
        },
        {
            method: "get",
            path: `${prefix}/dividends`,
            handler: asyncHandler(controller.getDividends)
        },
        {
            method: "get",
            path: `${prefix}/rates`,
            handler: asyncHandler(controller.getRateCurve)
        },
        {
            method: "get",
            path: `${prefix}/option-inputs`,
            handler: asyncHandler(controller.getOptionInputs)
        },
        {
            method: "get",
            path: `${prefix}/basket-inputs`,
            handler: asyncHandler(controller.getBasketInputs)
        },
        {
            method: "get",
            path: `${prefix}/options`,
            handler: asyncHandler(controller.getOptionChain)
        },
        {
            method: "get",
            path: `${prefix}/defaults`,
            handler: asyncHandler(controller.getDefaultsAssets)
        },
    ];
}

export default createMarketRoutes;