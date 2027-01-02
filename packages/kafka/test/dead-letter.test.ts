import { expect, test } from "bun:test"
import type { Consumer, EachMessagePayload, Producer } from "kafkajs"

process.env.KAFKA_BROKERS = "broker-a:9092, broker-b:9092"
process.env.KAFKA_CLIENT_ID = "kafka-test"
const { KafkaConsumer, KafkaProducer, MAX_HANDLER_ATTEMPTS } = await import("../src")

type Sent = { topic: string; messages: { key?: string; value: string; headers: Record<string, string> }[] }

/** Consumer branché sur un handler et une file d'échec factices ; `deliver` livre un message comme kafkajs et rend `true` si la partition avance. */
async function setup({ handler, isTransient = () => false, send }: { handler: () => Promise<void>; isTransient?: () => boolean; send?: () => Promise<void> }) {
    let eachMessage!: (context: EachMessagePayload) => Promise<void>
    const sent: Sent[] = []
    const deadLetters = new KafkaProducer({
        send: async (record: Sent) => {
            await send?.()
            sent.push(record)
        },
    } as unknown as Producer)
    const consumer = new KafkaConsumer({ run: async (config: { eachMessage: typeof eachMessage }) => void (eachMessage = config.eachMessage) } as unknown as Consumer, {
        deadLetters,
        isTransient,
    })
    await consumer.consume(handler)
    const deliver = (offset: string) =>
        eachMessage({
            topic: "backtest.completed",
            partition: 2,
            message: { offset, key: Buffer.from("e1"), value: Buffer.from('{"a":1}'), headers: { traceparent: Buffer.from("00-trace") } },
        } as unknown as EachMessagePayload).then(
            () => true,
            () => false,
        )
    return { deliver, sent }
}

const poison = async () => {
    throw new Error("colonne absente")
}

test("après MAX_HANDLER_ATTEMPTS échecs, le message part dans <topic>.dlq avec son origine et sa cause, et la partition avance", async () => {
    const { deliver, sent } = await setup({ handler: poison })

    for (let attempt = 1; attempt < MAX_HANDLER_ATTEMPTS; attempt++) expect(await deliver("7")).toBe(false)
    expect(sent).toEqual([])
    expect(await deliver("7")).toBe(true)

    expect(sent).toHaveLength(1)
    expect(sent[0]!.topic).toBe("backtest.completed.dlq")
    expect(sent[0]!.messages).toEqual([
        {
            key: "e1",
            value: '{"a":1}',
            headers: {
                traceparent: "00-trace",
                "dlq-topic": "backtest.completed",
                "dlq-partition": "2",
                "dlq-offset": "7",
                "dlq-service": "kafka-test",
                "dlq-error": "colonne absente",
            },
        },
    ])
})

test("le compteur repart de zéro au message suivant", async () => {
    const { deliver, sent } = await setup({ handler: poison })

    for (let attempt = 1; attempt < MAX_HANDLER_ATTEMPTS; attempt++) await deliver("7")
    expect(await deliver("8")).toBe(false)
    expect(sent).toEqual([])
})

test("une panne passagère n'use aucune tentative : le message valide reste puis passe une fois la panne finie", async () => {
    let down = true
    let handled = 0
    const { deliver, sent } = await setup({
        handler: async () => {
            if (down) throw new Error("base éteinte")
            handled++
        },
        isTransient: () => down,
    })

    for (let attempt = 0; attempt < MAX_HANDLER_ATTEMPTS * 3; attempt++) expect(await deliver("7")).toBe(false)
    down = false

    expect(await deliver("7")).toBe(true)
    expect(handled).toBe(1)
    expect(sent).toEqual([])
})

test("file d'échec injoignable (Kafka éteint) : le message n'est pas perdu, il est rejoué", async () => {
    let kafkaDown = true
    const { deliver, sent } = await setup({
        handler: poison,
        send: async () => {
            if (kafkaDown) throw new Error("broker down")
        },
    })

    for (let attempt = 0; attempt < MAX_HANDLER_ATTEMPTS + 2; attempt++) expect(await deliver("7")).toBe(false)
    kafkaDown = false

    expect(await deliver("7")).toBe(true)
    expect(sent).toHaveLength(1)
})
