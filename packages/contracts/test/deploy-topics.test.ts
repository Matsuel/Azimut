import { expect, test } from "bun:test"
import { join } from "node:path"
import {
    ACCOUNT_TOPICS,
    BACKTEST_TOPICS,
    NOTIFICATION_TOPICS,
    PRICING_TOPICS,
    PROJECTION_TOPICS,
    RISK_TOPICS,
} from "../src"

// Le chart Kafka (deploy/charts/kafka) déclare chaque topic par un KafkaTopic : un topic de contrat oublié n'existerait que par la création automatique des services
test("le chart Kafka déclare exactement les topics des contrats et leurs files d'échec", async () => {
    const values = Bun.YAML.parse(
        await Bun.file(join(import.meta.dir, "../../../deploy/charts/kafka/values.yaml")).text(),
    ) as { topics: string[] }
    const contractTopics = [ACCOUNT_TOPICS, BACKTEST_TOPICS, NOTIFICATION_TOPICS, PRICING_TOPICS, PROJECTION_TOPICS, RISK_TOPICS].flatMap(
        (topics) => Object.values(topics),
    )

    expect([...values.topics].sort()).toEqual(contractTopics.flatMap((topic) => [topic, `${topic}.dlq`]).sort())
})
