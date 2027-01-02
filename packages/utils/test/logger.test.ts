import { afterAll, beforeAll, expect, spyOn, test } from "bun:test"
import { context, trace } from "@opentelemetry/api"
import { NodeTracerProvider } from "@opentelemetry/sdk-trace-node"
import { EXECUTION_ID_KEY, Logger } from "../src"

const provider = new NodeTracerProvider()
const nodeEnv = process.env.NODE_ENV

beforeAll(() => provider.register())
afterAll(async () => {
    process.env.NODE_ENV = nodeEnv
    await provider.shutdown()
    trace.disable()
    context.disable()
})

/** Ligne écrite par le logger sous cet environnement (muet sous `test`). */
function capture(env: string, write: () => void): string {
    const log = spyOn(console, "log").mockImplementation(() => {})
    process.env.NODE_ENV = env
    write()
    process.env.NODE_ENV = nodeEnv
    const line = String(log.mock.calls[0]?.[0])
    log.mockRestore()
    return line
}

const logger = new Logger("test", "debug")

test("hors span : ni traceId ni executionId", () => {
    expect(capture("development", () => logger.info("salut"))).toEndWith("INFO test salut")
})

test("dans un span : la ligne porte traceId et executionId", () => {
    trace.getTracer("test").startActiveSpan("s", (span) => {
        const { traceId } = span.spanContext()
        context.with(context.active().setValue(EXECUTION_ID_KEY, "e1"), () => {
            expect(capture("development", () => logger.info("salut"))).toEndWith(`salut traceId=${traceId} executionId=e1`)
            expect(JSON.parse(capture("production", () => logger.warn("salut", { a: 1 })))).toMatchObject({
                level: "warn",
                name: "test",
                message: 'salut {"a":1}',
                traceId,
                executionId: "e1",
            })
        })
        span.end()
    })
})

test("une erreur, seule ou dans un objet, garde son message et sa pile au lieu de `{}`", () => {
    const error = new Error("connexion refusée", { cause: new Error("port fermé") })

    expect(capture("development", () => logger.error("échec", error))).toContain("connexion refusée")
    const line = capture("production", () => logger.error("échec", { id: "e1", error }))
    expect(JSON.parse(line).message).toContain('"id":"e1"')
    expect(JSON.parse(line).message).toContain("connexion refusée")
    expect(JSON.parse(line).message).toContain("port fermé")
    expect(JSON.parse(line).message).toContain("logger.test.ts")
})
