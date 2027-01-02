import { Counter, register } from "prom-client";

/** Requêtes HTTP traitées, par route Express connue (`unmatched` sinon) : source du taux d'erreur. */
export const httpRequests = new Counter({
    name: "http_requests_total",
    help: "Requêtes HTTP traitées",
    labelNames: ["method", "route", "status"],
});

/** Corps et type de `GET /metrics` : toutes les métriques du process au format Prometheus. */
export async function readMetrics(): Promise<{ contentType: string; body: string }> {
    return { contentType: register.contentType, body: await register.metrics() };
}
