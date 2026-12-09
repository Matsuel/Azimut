import type { Request, Response } from "express";
import MarketService from "../services/market.service";
import { BadRequestError } from "@azimut/http";
import { basketInputsQuerySchema, dailyClosesQuerySchema, marketIdSchema, optionChainQuerySchema, optionInputsQuerySchema, searchMarketSchema } from "../interfaces/market.interface";
import { API_ERROR_CODES, paginationQuerySchema, periodSchema } from "@azimut/contracts";
import { Logger } from "@azimut/utils";

const logger = Logger.here();

class MarketController {

    private marketService = new MarketService();

    searchMarket = async(req: Request, res: Response) => {
        logger.info(`Handling search market request ${req.method} ${req.originalUrl}`)

        const parsed = searchMarketSchema.safeParse(req.query)
        if (!parsed.success) throw new BadRequestError(API_ERROR_CODES.INVALID_QUERY, { issues: parsed.error.issues })

        const result = await this.marketService.searchMarket(parsed.data.query)
        res.json(result)
    }

    getMarketDetails = async(req: Request, res: Response) => {
        const { id } = req.params
        const { period } = req.query

        logger.info(`Handling market details request ${req.method} ${req.originalUrl} ${id} for period ${period}`)

        const parsedId = marketIdSchema.safeParse(id)
        if (!parsedId.success) throw new BadRequestError(API_ERROR_CODES.INVALID_QUERY, { issues: parsedId.error.issues })
        const parsedPeriod = periodSchema.safeParse(period)
        if (!parsedPeriod.success) throw new BadRequestError(API_ERROR_CODES.INVALID_QUERY, { issues: parsedPeriod.error.issues })

        const result = await this.marketService.getMarketDetails(parsedId.data, parsedPeriod.data)
        res.json(result)
    }

    getMarketProfile = async(req: Request, res: Response) => {
        logger.info(`Handling market profile request ${req.method} ${req.originalUrl}`)

        const parsedId = marketIdSchema.safeParse(req.params.id)
        if (!parsedId.success) throw new BadRequestError(API_ERROR_CODES.INVALID_QUERY, { issues: parsedId.error.issues })

        res.json(await this.marketService.getMarketProfile(parsedId.data))
    }

    getDailyCloses = async(req: Request, res: Response) => {
        logger.info(`Handling daily closes request ${req.method} ${req.originalUrl}`)

        const parsed = dailyClosesQuerySchema.safeParse(req.query)
        if (!parsed.success) throw new BadRequestError(API_ERROR_CODES.INVALID_QUERY, { issues: parsed.error.issues })

        const { symbols, start, end } = parsed.data
        res.json(await this.marketService.getDailyCloses(symbols, start, end))
    }

    getDividends = async(req: Request, res: Response) => {
        logger.info(`Handling dividends request ${req.method} ${req.originalUrl}`)

        const parsed = dailyClosesQuerySchema.safeParse(req.query)
        if (!parsed.success) throw new BadRequestError(API_ERROR_CODES.INVALID_QUERY, { issues: parsed.error.issues })

        const { symbols, start, end } = parsed.data
        res.json(await this.marketService.getDividends(symbols, start, end))
    }

    getRateCurve = async(req: Request, res: Response) => {
        logger.info(`Handling rate curve request ${req.method} ${req.originalUrl}`)

        res.json(await this.marketService.getRateCurve())
    }

    getOptionInputs = async(req: Request, res: Response) => {
        logger.info(`Handling option inputs request ${req.method} ${req.originalUrl}`)

        const parsed = optionInputsQuerySchema.safeParse(req.query)
        if (!parsed.success) throw new BadRequestError(API_ERROR_CODES.INVALID_QUERY, { issues: parsed.error.issues })

        res.json(await this.marketService.getOptionInputs(parsed.data.symbol))
    }

    getBasketInputs = async(req: Request, res: Response) => {
        logger.info(`Handling basket inputs request ${req.method} ${req.originalUrl}`)

        const parsed = basketInputsQuerySchema.safeParse(req.query)
        if (!parsed.success) throw new BadRequestError(API_ERROR_CODES.INVALID_QUERY, { issues: parsed.error.issues })

        res.json(await this.marketService.getBasketInputs(parsed.data.symbols))
    }

    getOptionChain = async(req: Request, res: Response) => {
        logger.info(`Handling option chain request ${req.method} ${req.originalUrl}`)

        const parsed = optionChainQuerySchema.safeParse(req.query)
        if (!parsed.success) throw new BadRequestError(API_ERROR_CODES.INVALID_QUERY, { issues: parsed.error.issues })

        res.json(await this.marketService.getOptionChain(parsed.data.symbol, parsed.data.expiration))
    }

    getDefaultsAssets = async(req: Request, res: Response) => {
        logger.info(`Handling defaults market request ${req.method} ${req.originalUrl}`)

        const parsed = paginationQuerySchema.safeParse(req.query)
        if (!parsed.success) throw new BadRequestError(API_ERROR_CODES.INVALID_QUERY, { issues: parsed.error.issues })

        const result = await this.marketService.getDefaultsMarketAssets(parsed.data)
        res.json(result)
    }

}

export default MarketController;
