import type { NextFunction, Request, Response } from "express";
import { API_ERROR_CODES, API_ERROR_MESSAGES } from "@azimut/contracts";
import { Logger } from "@azimut/utils";
import { AppError } from "./errors";

const logger = Logger.here();

/** Statut 4xx posé par Express sur un body illisible ou trop gros (`express.json`), sinon `null`. */
const clientErrorStatus = (err: Error): number | null => {
    const { status } = err as { status?: unknown };
    return typeof status === "number" && status >= 400 && status < 500 ? status : null;
};

/**
 * Dernier middleware d'un service : seul endroit qui formate une réponse d'erreur (`{ error, code, ...data }`).
 * Une erreur inattendue est journalisée avec sa pile ; le client ne reçoit qu'un 500 générique.
 */
export const errorMiddleware = (err: Error, req: Request, res: Response, _next: NextFunction) => {
    if (err instanceof AppError) {
        return res.status(err.statusCode).json({
            error: err.message,
            code: err.code,
            ...(err.data ?? {}),
        });
    }
    const status = clientErrorStatus(err);
    if (status) return res.status(status).json({ error: API_ERROR_MESSAGES.INVALID_BODY, code: API_ERROR_CODES.INVALID_BODY });

    // `path` sans la query string : elle peut porter une donnée personnelle
    logger.error("Unexpected error", { method: req.method, path: req.path, error: err });
    res.status(500).json({ error: API_ERROR_MESSAGES.INTERNAL_ERROR, code: API_ERROR_CODES.INTERNAL_ERROR });
};
