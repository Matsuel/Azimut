import type { Consumer, EachMessagePayload } from "kafkajs";
import { Logger } from "@azimut/utils";
import { kafkaConfig } from "./config/kafka.config";
import { deadLetterTopic } from "./kafka.client";
import type { KafkaProducer } from "./kafka.producer";
import { traceMessage } from "./kafka.tracing";

const logger = Logger.here();

export type MessageHandler<T> = (
    message: T,
    context: EachMessagePayload
) => Promise<void>;

/** Échecs d'un même message, hors pannes passagères, avant sa mise de côté dans `<topic>.dlq`. Avec les délais de kafkajs (300 ms doublés à chaque essai), environ 5 s. */
export const MAX_HANDLER_ATTEMPTS = 5;

// Une cause Prisma peut être longue : tronquée pour ne pas dépasser la limite du broker
const MAX_ERROR_HEADER_LENGTH = 1_000;

export interface FailurePolicy {
    /** Producteur de la file des messages en échec ; l'app le connecte. */
    deadLetters: Pick<KafkaProducer, "publish">;
    /** Vrai si l'échec vient d'une dépendance en panne (base éteinte…) : le message est rejoué sans user ses tentatives. */
    isTransient: (error: unknown) => boolean | Promise<boolean>;
}

const origin = ({ topic, partition, message }: EachMessagePayload) => ({ topic, partition, offset: message.offset });

const partitionKey = ({ topic, partition }: EachMessagePayload) => `${topic}:${partition}`;

const errorMessage = (error: unknown) => (error instanceof Error ? error.message : String(error));

export class KafkaConsumer {
    private ready = false;
    private listening = false;
    // Échecs du message en cours de chaque partition ; en mémoire, un redémarrage repart de zéro
    private readonly failures = new Map<string, { offset: string; attempts: number }>();

    constructor(private readonly consumer: Consumer, private readonly policy: FailurePolicy) { }

    /**
     * Vrai une fois le groupe rejoint (`GROUP_JOIN`), faux avant et après `CRASH`, `STOP` ou `DISCONNECT`.
     * La jointure peut prendre des dizaines de secondes après un redémarrage : connecté ne veut pas dire prêt.
     * Sert aux sondes `/readiness`.
     */
    isReady(): boolean {
        return this.ready;
    }

    async subscribe(
        topic: string,
        fromBeginning = false
    ): Promise<void> {
        await this.consumer.subscribe({
            topic,
            fromBeginning,
        });
    }

    async consume<T>(
        handler: MessageHandler<T>
    ): Promise<void> {
        await this.consumer.run({
            eachMessage: async (context) => {
                const raw = context.message.value?.toString();

                // Message illisible : rejouer ne le réparera pas, on l'écarte sans bloquer la partition
                let message: T;
                try {
                    message = JSON.parse(raw ?? "") as T;
                } catch {
                    logger.warn("Unreadable Kafka message skipped", { topic: context.topic, offset: context.message.offset });
                    return;
                }

                // Rejouer est la politique at-least-once : l'exception repart à kafkajs (reprise avec délai), après un log qui situe le message.
                // Un message qui échoue toujours finit dans sa file d'échec pour ne pas bloquer les suivants (ADR 0014)
                try {
                    await traceMessage(context, message, () => handler(message, context));
                    this.failures.delete(partitionKey(context));
                } catch (error) {
                    const transient = await this.policy.isTransient(error);
                    const attempts = transient ? 0 : this.countFailure(context);
                    logger.error("Kafka handler failed", { ...origin(context), error: errorMessage(error), transient, attempts });
                    if (attempts < MAX_HANDLER_ATTEMPTS) throw error;
                    await this.setAside(context, message, error);
                }
            },
        });
    }

    private countFailure(context: EachMessagePayload): number {
        const key = partitionKey(context);
        const { offset } = context.message;
        const previous = this.failures.get(key);
        const attempts = previous?.offset === offset ? previous.attempts + 1 : 1;
        this.failures.set(key, { offset, attempts });
        return attempts;
    }

    /** Publie le message, intact, dans `<topic>.dlq` avec son origine et sa cause en en-têtes. Lève si la publication échoue : kafkajs le rejoue, rien n'est perdu. */
    private async setAside(context: EachMessagePayload, message: unknown, error: unknown): Promise<void> {
        const { topic, partition, offset } = origin(context);
        const headers = Object.entries(context.message.headers ?? {}).flatMap(([key, value]) => (value === undefined ? [] : [[key, value.toString()]]));
        await this.policy.deadLetters.publish(deadLetterTopic(topic), {
            key: context.message.key?.toString(),
            value: message,
            headers: {
                ...Object.fromEntries(headers),
                "dlq-topic": topic,
                "dlq-partition": String(partition),
                "dlq-offset": offset,
                "dlq-service": kafkaConfig.clientId,
                "dlq-error": errorMessage(error).slice(0, MAX_ERROR_HEADER_LENGTH),
            },
        });
        this.failures.delete(partitionKey(context));
        logger.error("Kafka message set aside", { topic, partition, offset, deadLetterTopic: deadLetterTopic(topic), error: errorMessage(error) });
    }

    async connect(): Promise<void> {
        // Un `connect()` rappelé (nouvelle tentative au démarrage) ne doit pas doubler les écouteurs
        if (!this.listening) {
            const { GROUP_JOIN, CRASH, STOP, DISCONNECT } = this.consumer.events;
            this.consumer.on(GROUP_JOIN, () => { this.ready = true; });
            for (const event of [CRASH, STOP, DISCONNECT] as const) {
                this.consumer.on(event, () => { this.ready = false; });
            }
            this.listening = true;
        }
        await this.consumer.connect();
    }

    async disconnect(): Promise<void> {
        await this.consumer.disconnect();
    }
}