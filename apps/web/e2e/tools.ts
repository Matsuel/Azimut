// Lectures et contrôles sur la stack jetable, communs au test de reprise (`resilience.ts`) et aux pannes (`load.ts`).
import { compose } from "./services"

/** Commande dans un conteneur de la stack ; rend sa sortie, lève si elle échoue. */
async function inContainer(service: "postgres" | "kafka", cmd: string[], input = "") {
    const proc = Bun.spawn([...compose, "exec", "-T", service, ...cmd], {
        stdin: new Blob([input]),
        stdout: "pipe",
        stderr: "pipe",
    })
    const [out, err, exitCode] = await Promise.all([
        new Response(proc.stdout).text(),
        new Response(proc.stderr).text(),
        proc.exited,
    ])
    if (exitCode !== 0) throw new Error(`${cmd[0]} : ${err}`)
    return out.trim()
}

/** Requête de contrôle sur une base de la stack ; rend la sortie brute de `psql`. */
export const sql = (query: string, database = "trading_e2e") =>
    inContainer("postgres", ["psql", "-U", "trading", "-d", database, "-tAc", query])

/** Outil en ligne de commande de Kafka (`kafka-<nom>.sh`), exécuté dans le conteneur du broker. */
export const kafkaTool = (tool: string, args: string[], input?: string) =>
    inContainer("kafka", [`/opt/kafka/bin/${tool}.sh`, "--bootstrap-server", "localhost:9092", ...args], input)

/** Nombre de messages publiés sur `topic` depuis le démarrage du broker (`topic:partition:offset` par ligne). */
export async function published(topic: string) {
    const offsets = await kafkaTool("kafka-get-offsets", ["--topic", topic])
    return offsets.split("\n").reduce((total, line) => total + Number(line.split(":")[2] ?? 0), 0)
}

/** Attend que `read` rende `expected` ; rend la durée en ms, lève avec la dernière valeur lue au-delà de `timeoutMs`. */
export async function until(label: string, read: () => Promise<string>, expected: string, timeoutMs: number) {
    const startedAt = Date.now()
    let last = await read()
    while (last !== expected) {
        if (Date.now() - startedAt > timeoutMs)
            throw new Error(`${label} : attendu « ${expected} », lu « ${last} » après ${timeoutMs / 1000} s`)
        await Bun.sleep(500)
        last = await read()
    }
    return Date.now() - startedAt
}

/** Affiche la valeur lue ; lève si elle diffère de `expected`. */
export function check(label: string, actual: unknown, expected: unknown) {
    if (actual !== expected) throw new Error(`${label} : attendu ${expected}, lu ${actual}`)
    console.log(`✓ ${label} : ${actual}`)
}
