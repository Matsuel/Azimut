import { context, propagation, SpanKind, SpanStatusCode, trace, type TextMapGetter } from "@opentelemetry/api";
import type { EachMessagePayload, IHeaders } from "kafkajs";

// kafkajs rend les en-têtes en Buffer
const headerGetter: TextMapGetter<IHeaders> = {
    keys: (headers) => Object.keys(headers),
    get: (headers, key) => headers[key]?.toString(),
};

/**
 * Exécute le handler d'un message dans un span consommateur rattaché à la trace du producteur (`traceparent`).
 * Sans en-tête, ou illisible : une nouvelle trace. `payload.executionId` devient un attribut du span.
 * Une exception marque le span en erreur puis repart à l'appelant.
 */
export async function traceMessage({ topic, message }: EachMessagePayload, value: unknown, handle: () => Promise<void>): Promise<void> {
    const parent = propagation.extract(context.active(), message.headers ?? {}, headerGetter);
    const executionId = (value as { payload?: { executionId?: unknown } } | null)?.payload?.executionId;
    const span = trace
        .getTracer("@azimut/kafka")
        .startSpan(`${topic} process`, { kind: SpanKind.CONSUMER, attributes: typeof executionId === "string" ? { executionId } : {} }, parent);

    try {
        await context.with(trace.setSpan(parent, span), handle);
    } catch (error) {
        span.setStatus({ code: SpanStatusCode.ERROR });
        throw error;
    } finally {
        span.end();
    }
}
