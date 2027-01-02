import { Kafka, logLevel, Partitioners } from "kafkajs";
import { kafkaConfig } from "./config/kafka.config";
import { kafkaLogCreator } from "./kafka.logger";

/** Topic des messages mis de côté après trop d'échecs (ADR 0014). */
export const deadLetterTopic = (topic: string) => `${topic}.dlq`;

export class KafkaClient {
    private readonly kafka: Kafka;

    constructor() {
        this.kafka = new Kafka({
            clientId: kafkaConfig.clientId,
            brokers: kafkaConfig.brokers,
            sasl: kafkaConfig.sasl,
            logLevel: logLevel.INFO,
            logCreator: kafkaLogCreator,
            retry: {
                initialRetryTime: 300,
                retries: 8,
            },
        });
    }

    createProducer() {
        // Partitionneur par défaut de kafkajs 2, nommé pour ne pas déclencher son avertissement de migration
        return this.kafka.producer({ createPartitioner: Partitioners.DefaultPartitioner });
    }

    createConsumer(groupId: string) {
        return this.kafka.consumer({ groupId });
    }

    /** Crée les topics absents, chacun avec sa file des messages en échec (`<topic>.dlq`). */
    async ensureTopics(topics: string[]): Promise<void> {
        const admin = this.kafka.admin();
        await admin.connect();
        try {
            const existing = await admin.listTopics();
            const missing = topics.flatMap((topic) => [topic, deadLetterTopic(topic)]).filter((topic) => !existing.includes(topic));
            if (missing.length === 0) return;
            await admin.createTopics({
                topics: missing.map((topic) => ({ topic })),
                waitForLeaders: true,
            });
        } finally {
            await admin.disconnect();
        }
    }
}