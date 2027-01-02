import { afterAll, beforeAll, beforeEach, expect, test } from "bun:test"
import { SpanStatusCode, trace } from "@opentelemetry/api"
import { InMemorySpanExporter, SimpleSpanProcessor } from "@opentelemetry/sdk-trace-base"
import { NodeTracerProvider } from "@opentelemetry/sdk-trace-node"
import type { Consumer, EachMessagePayload, Producer } from "kafkajs"
import { register } from "prom-client"

process.env.KAFKA_BROKERS = "broker-a:9092, broker-b:9092"
process.env.KAFKA_CLIENT_ID = "kafka-test"
const { KafkaConsumer, KafkaProducer } = await import("../src")

const exporter = new InMemorySpanExporter()
const provider = new NodeTracerProvider({ spanProcessors: [new SimpleSpanProcessor(exporter)] })

beforeAll(() => provider.register())
beforeEach(() => exporter.reset())
afterAll(async () => {
    await provider.shutdown()
    trace.disable()
})

const producerStub = { publish: async () => {} }

/** Passe un message à `KafkaConsumer.consume` comme le ferait kafkajs (en-têtes en Buffer). */
async function deliver(headers: Record<string, string>, handler: () => Promise<void>) {
    let eachMessage!: (context: EachMessagePayload) => Promise<void>
    const consumer = new KafkaConsumer({ run: async (config: { eachMessage: typeof eachMessage }) => void (eachMessage = config.eachMessage) } as unknown as Consumer, { deadLetters: producerStub, isTransient: () => false })
    await consumer.consume(handler)
    await eachMessage({
        topic: "backtest.requested",
        partition: 0,
        message: {
            offset: "1",
            value: Buffer.from(JSON.stringify({ payload: { executionId: "e1" } })),
            headers: Object.fromEntries(Object.entries(headers).map(([key, value]) => [key, Buffer.from(value)])),
        },
    } as unknown as EachMessagePayload)
}

test("la trace suit le message du producteur au handler", async () => {
    let headers: Record<string, string> = {}
    const producer = new KafkaProducer({ send: async (record: { messages: { headers: Record<string, string> }[] }) => void (headers = record.messages[0]!.headers) } as unknown as Producer)

    await trace.getTracer("test").startActiveSpan("requête", async (span) => {
        await producer.publish("backtest.requested", { value: {} })
        span.end()
    })
    await deliver(headers, async () => {})

    const [request, processing] = exporter.getFinishedSpans()
    expect(processing?.name).toBe("backtest.requested process")
    expect(processing?.spanContext().traceId).toBe(request!.spanContext().traceId)
    expect(processing?.parentSpanContext?.spanId).toBe(request!.spanContext().spanId)
    expect(processing?.attributes).toEqual({ executionId: "e1" })
})

test("sans en-tête ou avec un en-tête illisible, le message est traité dans une nouvelle trace", async () => {
    let handled = 0
    await deliver({}, async () => void handled++)
    await deliver({ traceparent: "n'importe quoi" }, async () => void handled++)

    expect(handled).toBe(2)
    expect(exporter.getFinishedSpans().map((span) => span.parentSpanContext)).toEqual([undefined, undefined])
})

test("un handler qui lève marque le span en erreur et l'exception repart", async () => {
    await expect(
        deliver({}, async () => {
            throw new Error("base indisponible")
        }),
    ).rejects.toThrow("base indisponible")
    expect(exporter.getFinishedSpans()[0]?.status.code).toBe(SpanStatusCode.ERROR)
    expect(await register.metrics()).toContain('kafka_message_duration_seconds_count{topic="backtest.requested",outcome="error"}')
})
