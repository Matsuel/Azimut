import type { SASLOptions } from "kafkajs";
import { z } from "zod";

const schema = z
    .object({
        KAFKA_BROKERS: z.string().min(1),
        KAFKA_CLIENT_ID: z.string().min(1),
        // Compte SCRAM du service sur le cluster ; absents en dev et en E2E, où le broker n'authentifie pas
        KAFKA_USERNAME: z.string().min(1).optional(),
        KAFKA_PASSWORD: z.string().optional(),
    })
    .refine((env) => Boolean(env.KAFKA_USERNAME) === Boolean(env.KAFKA_PASSWORD), {
        error: "KAFKA_USERNAME et KAFKA_PASSWORD vont ensemble : définir les deux ou aucun",
    });

export interface KafkaConfig {
    brokers: string[];
    clientId: string;
    sasl?: SASLOptions;
}

/** Lit la configuration Kafka ; lève si une variable manque ou si un seul des deux identifiants est donné. */
export function parseKafkaConfig(variables: Record<string, string | undefined>): KafkaConfig {
    const env = schema.parse(variables);
    return {
        brokers: env.KAFKA_BROKERS.split(",").map((broker) => broker.trim()),
        clientId: env.KAFKA_CLIENT_ID,
        ...(env.KAFKA_USERNAME && env.KAFKA_PASSWORD
            ? { sasl: { mechanism: "scram-sha-512", username: env.KAFKA_USERNAME, password: env.KAFKA_PASSWORD } }
            : {}),
    };
}

export const kafkaConfig = parseKafkaConfig(process.env);
