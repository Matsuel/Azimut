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

interface KafkaAccount {
    name: string
    produces?: string[]
    consumes?: string[]
    groups?: string[]
}

const values = Bun.YAML.parse(await Bun.file(join(import.meta.dir, "../../../deploy/charts/kafka/values.yaml")).text()) as {
    topics: string[]
    users: KafkaAccount[]
}
const contractTopics = [ACCOUNT_TOPICS, BACKTEST_TOPICS, NOTIFICATION_TOPICS, PRICING_TOPICS, PROJECTION_TOPICS, RISK_TOPICS].flatMap(
    (topics): string[] => Object.values(topics),
)

// Le chart Kafka (deploy/charts/kafka) déclare chaque topic par un KafkaTopic : un topic de contrat oublié n'existerait que par la création automatique des services
test("le chart Kafka déclare exactement les topics des contrats et leurs files d'échec", () => {
    expect([...values.topics].sort()).toEqual(contractTopics.flatMap((topic) => [topic, `${topic}.dlq`]).sort())
})

// Une ACL oubliée bloquerait le service au démarrage ou à la première publication, sur le cluster seulement
test("la matrice des ACL donne un producteur et un consommateur à chaque topic des contrats, et rien d'autre", () => {
    const granted = (right: "produces" | "consumes") => [...new Set(values.users.flatMap((user) => user[right] ?? []))].sort()

    expect(granted("produces")).toEqual([...contractTopics].sort())
    expect(granted("consumes")).toEqual([...contractTopics].sort())
})

test("un compte qui consomme a un groupe, et aucun groupe n'est partagé entre deux comptes", () => {
    const groups = values.users.flatMap((user) => user.groups ?? [])

    expect(values.users.filter((user) => user.consumes?.length && !user.groups?.length)).toEqual([])
    expect(new Set(groups).size).toBe(groups.length)
})
