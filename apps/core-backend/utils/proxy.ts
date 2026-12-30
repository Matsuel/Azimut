import type { NextFunction, Request, RequestHandler, Response } from "express";
import { context, propagation } from "@opentelemetry/api";
import { createProxyMiddleware } from "http-proxy-middleware";
import { Logger } from "@azimut/utils";
import { INTERNAL_KEY_HEADER } from "@azimut/contracts";
import { BadGatewayError } from "@azimut/http";
import { env } from "../env";

const logger = Logger.here();

/**
 * Relaie la requête vers un microservice. À monter avant express.json() pour garder le body intact.
 * `stream: true` pour un flux SSE : aucun délai de réponse (le flux reste ouvert), sinon 10 s.
 */
const proxyTo = (target: string, { stream = false }: { stream?: boolean } = {}): RequestHandler => {
    // Les erreurs réseau arrivent par l'événement `error`, hors chaîne Express :
    // on garde le `next` de chaque requête pour y renvoyer l'erreur.
    const nextByRequest = new WeakMap<Request, NextFunction>();

    const proxy = createProxyMiddleware<Request, Response>({
        target,
        changeOrigin: true,
        proxyTimeout: stream ? 0 : 10_000,
        on: {
            proxyReq: (proxyReq, req) => {
                // Anti-spoofing : seule l'identité vérifiée par authMiddleware est transmise.
                proxyReq.removeHeader("x-user-id");
                // Preuve d'origine : market-service refuse tout appel qui ne la porte pas
                proxyReq.setHeader(INTERNAL_KEY_HEADER, env.INTERNAL_API_KEY);
                if (req.userId) proxyReq.setHeader("x-user-id", req.userId);

                // Le service relayé poursuit la trace de la requête en cours, pas celle annoncée par le client
                const trace: Record<string, string> = {};
                propagation.inject(context.active(), trace);
                for (const [name, value] of Object.entries(trace)) proxyReq.setHeader(name, value);

                logger.info(`Proxying ${req.method} ${req.originalUrl} to ${target}`, { userId: req.userId });
            },
            proxyRes: (proxyRes, req) => {
                logger.info(`Service responded ${proxyRes.statusCode} for ${req.method} ${req.originalUrl}`);
            },
            // Fournir ce handler désactive aussi la réponse texte par défaut de la lib.
            error: (err, req) => {
                logger.error(`Service unreachable ${req.method} ${req.originalUrl} (${target})`, { code: (err as NodeJS.ErrnoException).code, error: err.message });

                const next = nextByRequest.get(req);
                nextByRequest.delete(req);
                next?.(new BadGatewayError());
            },
        },
    });

    return (req, res, next) => {
        nextByRequest.set(req, next);
        return proxy(req, res, next);
    };
};

export default proxyTo;
