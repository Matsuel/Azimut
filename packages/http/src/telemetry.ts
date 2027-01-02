import { context, propagation, SpanKind, SpanStatusCode, trace } from "@opentelemetry/api";
import { OTLPTraceExporter } from "@opentelemetry/exporter-trace-otlp-http";
import { resourceFromAttributes } from "@opentelemetry/resources";
import { BatchSpanProcessor } from "@opentelemetry/sdk-trace-base";
import { NodeTracerProvider } from "@opentelemetry/sdk-trace-node";
import type { NextFunction, Request, Response } from "express";
import { httpRequests } from "./metrics";

/**
 * Initialise l'export des traces en OTLP/HTTP. `endpoint` est la base du collecteur (`http://localhost:4318`) :
 * absent, rien n'est initialisé ni exporté. Un collecteur injoignable ne fait perdre que les spans.
 * Renvoie l'arrêt (envoi des spans en attente), à enregistrer avec `onShutdown` après les autres fermetures.
 */
export function startTelemetry(serviceName: string, endpoint: string | undefined): () => Promise<void> {
    if (!endpoint) return async () => {};
    const provider = new NodeTracerProvider({
        resource: resourceFromAttributes({ "service.name": serviceName }),
        spanProcessors: [new BatchSpanProcessor(new OTLPTraceExporter({ url: `${endpoint.replace(/\/$/, "")}/v1/traces` }))],
    });
    provider.register();
    return () => provider.shutdown();
}

/**
 * Span serveur et compteur `http_requests_total` par requête, posés à la main : sous Bun, l'instrumentation automatique
 * d'Express ne prend pas. À monter après `registerProbes` (sondes et `/metrics` ni tracés ni comptés). L'URL n'est pas enregistrée : elle peut porter un jeton.
 */
export function observeRequests(req: Request, res: Response, next: NextFunction): void {
    const parent = propagation.extract(context.active(), req.headers);
    const span = trace
        .getTracer("@azimut/http")
        .startSpan(req.method, { kind: SpanKind.SERVER, attributes: { "http.request.method": req.method } }, parent);

    res.once("close", () => {
        // La route n'est connue qu'après le routage
        if (req.route) {
            const route = String(req.route.path);
            span.updateName(`${req.method} ${route}`);
            span.setAttribute("http.route", route);
        }
        span.setAttribute("http.response.status_code", res.statusCode);
        if (res.statusCode >= 500) span.setStatus({ code: SpanStatusCode.ERROR });
        span.end();
        httpRequests.inc({ method: req.method, route: req.route ? String(req.route.path) : "unmatched", status: res.statusCode });
    });

    context.with(trace.setSpan(parent, span), next);
}
