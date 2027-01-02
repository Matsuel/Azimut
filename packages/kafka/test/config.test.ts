import { expect, test } from "bun:test"
import { parseKafkaConfig } from "../src/config/kafka.config"

const base = { KAFKA_BROKERS: "broker:9092", KAFKA_CLIENT_ID: "kafka-test" }

test("sans identifiants : aucune authentification (dev, E2E)", () => {
    expect(parseKafkaConfig(base)).toEqual({ brokers: ["broker:9092"], clientId: "kafka-test" })
})

test("utilisateur et mot de passe : SASL SCRAM-SHA-512", () => {
    expect(parseKafkaConfig({ ...base, KAFKA_USERNAME: "kafka-core-backend", KAFKA_PASSWORD: "secret" }).sasl).toEqual({
        mechanism: "scram-sha-512",
        username: "kafka-core-backend",
        password: "secret",
    })
})

test.each([
    ["utilisateur seul", { KAFKA_USERNAME: "kafka-core-backend" }],
    ["mot de passe seul", { KAFKA_PASSWORD: "secret" }],
    ["mot de passe vide", { KAFKA_USERNAME: "kafka-core-backend", KAFKA_PASSWORD: "" }],
])("%s : refusé au démarrage", (_, credentials) => {
    expect(() => parseKafkaConfig({ ...base, ...credentials })).toThrow("KAFKA_USERNAME")
})
