import { afterAll, beforeAll, beforeEach, expect, test } from "bun:test";
import express from "express";
import type { Server } from "node:http";
import { SpanStatusCode, trace } from "@opentelemetry/api";
import { InMemorySpanExporter, SimpleSpanProcessor } from "@opentelemetry/sdk-trace-base";
import { NodeTracerProvider } from "@opentelemetry/sdk-trace-node";
import { registerProbes, startTelemetry, traceRequests } from "../src";

const exporter = new InMemorySpanExporter();
const provider = new NodeTracerProvider({ spanProcessors: [new SimpleSpanProcessor(exporter)] });
let server: Server;
let url: string;
let activeSpanId: string | undefined;

beforeAll(async () => {
    provider.register();
    const app = express();
    registerProbes(app, []);
    app.use(traceRequests);
    app.use(express.json());
    app.post("/items/:id", async (_req, res) => {
        await Bun.sleep(1);
        activeSpanId = trace.getActiveSpan()?.spanContext().spanId;
        res.json({});
    });
    app.get("/boom", (_req, res) => {
        res.status(500).json({});
    });
    server = await new Promise((resolve) => {
        const listening = app.listen(0, () => resolve(listening));
    });
    url = `http://localhost:${(server.address() as { port: number }).port}`;
});

beforeEach(() => exporter.reset());

afterAll(async () => {
    server.close();
    await provider.shutdown();
    trace.disable();
});

test("une requête produit un span nommé par sa route, actif dans le handler après lecture du corps", async () => {
    await fetch(`${url}/items/42`, { method: "POST", headers: { "content-type": "application/json" }, body: "{}" });
    const [span] = exporter.getFinishedSpans();
    expect(span?.name).toBe("POST /items/:id");
    expect(span?.attributes).toEqual({ "http.request.method": "POST", "http.route": "/items/:id", "http.response.status_code": 200 });
    expect(activeSpanId).toBe(span!.spanContext().spanId);
});

test("une réponse 500 marque le span en erreur", async () => {
    await fetch(`${url}/boom`);
    expect(exporter.getFinishedSpans()[0]?.status.code).toBe(SpanStatusCode.ERROR);
});

test("le contexte reçu en header `traceparent` est repris", async () => {
    const traceId = "0af7651916cd43dd8448eb211c80319c";
    await fetch(`${url}/boom`, { headers: { traceparent: `00-${traceId}-b7ad6b7169203331-01` } });
    expect(exporter.getFinishedSpans()[0]?.spanContext().traceId).toBe(traceId);
});

test("les sondes ne produisent aucun span", async () => {
    await fetch(`${url}/liveness`);
    await fetch(`${url}/readiness`);
    expect(exporter.getFinishedSpans()).toEqual([]);
});

test("sans adresse de collecteur, startTelemetry ne fait rien et l'arrêt se résout", async () => {
    await startTelemetry("test", undefined)();
});
