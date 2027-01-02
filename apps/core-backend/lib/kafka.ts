import { KafkaClient, KafkaConsumer, KafkaProducer } from "@azimut/kafka";
import { isDbConnected } from "../utils/db";

export const kafkaClient = new KafkaClient();

export const producer = new KafkaProducer(kafkaClient.createProducer());

export const consumer = new KafkaConsumer(kafkaClient.createConsumer("core-backend-events"), {
    deadLetters: producer,
    isTransient: async () => !(await isDbConnected()),
});
