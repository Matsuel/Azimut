// Stack jetable partagée par les E2E (`stack.ts`) et le test de reprise (`resilience.ts`) : conteneurs, services, démarrage et arrêt.
import { mkdirSync, openSync } from "node:fs"
import { join } from "node:path"
import { BETTER_AUTH_SECRET, databaseUrl, INTERNAL_API_KEY, KAFKA_BROKERS, PORTS, parentEnv, URLS } from "./env"

export const web = join(import.meta.dir, "..")
const apps = join(web, "..")
/** Préfixe des commandes `docker compose` de la stack (PostgreSQL et Kafka jetables). */
export const compose = ["docker", "compose", "-f", join(import.meta.dir, "docker-compose.yml")]
const logs = join(import.meta.dir, ".logs")
// Délai maximal d'un service pour être prêt (entrée dans le groupe Kafka comprise)
const READY_TIMEOUT_MS = 180_000
const JOINED = "Consumer has joined the group"

const base = { ...parentEnv, LOG_LEVEL: "info", INTERNAL_API_KEY }
const kafka = (clientId: string) => ({ KAFKA_BROKERS, KAFKA_CLIENT_ID: clientId })
const coreEnv = {
    ...base,
    ...kafka("core-backend"),
    DATABASE_URL: databaseUrl("trading_e2e"),
    BETTER_AUTH_URL: URLS.core,
    BETTER_AUTH_SECRET,
    PORT: String(PORTS.core),
    TRUST_PROXY: "0",
    WEB_URL: URLS.web,
    MARKET_SERVICE_URL: URLS.market,
    NOTIFICATION_SERVICE_URL: URLS.notification,
    BACKTEST_ENGINE_HEALTH_URL: URLS.backtestProbes,
    RISK_ENGINE_HEALTH_URL: URLS.riskProbes,
}
const notificationEnv = {
    ...base,
    ...kafka("notification-service"),
    DATABASE_URL: databaseUrl("notifications_e2e"),
    PORT: String(PORTS.notification),
}
const engineEnv = (clientId: string, healthPort: number) => ({
    ...base,
    ...kafka(clientId),
    MARKET_SERVICE_URL: URLS.market,
    HEALTH_PORT: String(healthPort),
})
export const webEnv = { ...parentEnv, NEXT_PUBLIC_API_URL: URLS.api }

export type Service = {
    name: string
    cwd: string
    cmd: string[]
    env: Record<string, string | undefined>
    ready: string
}
/** Services de la stack, dans leur ordre de démarrage. */
export const services: Service[] = [
    { name: "market", cwd: web, cmd: ["bun", "e2e/fake-market.ts"], env: base, ready: "listening" },
    { name: "core-backend", cwd: join(apps, "core-backend"), cmd: ["bun", "index.ts"], env: coreEnv, ready: JOINED },
    {
        name: "notification-service",
        cwd: join(apps, "notification-service"),
        cmd: ["bun", "index.ts"],
        env: notificationEnv,
        ready: JOINED,
    },
    {
        name: "backtest-engine",
        cwd: join(apps, "backtest-engine"),
        cmd: ["bun", "index.ts"],
        env: engineEnv("backtest-engine", PORTS.backtestProbes),
        ready: JOINED,
    },
    {
        name: "risk-engine",
        cwd: join(apps, "risk-engine"),
        cmd: ["bun", "index.ts"],
        env: engineEnv("risk-engine", PORTS.riskProbes),
        ready: JOINED,
    },
    {
        name: "web",
        cwd: web,
        cmd: ["bunx", "next", "start", "-p", String(PORTS.web)],
        env: webEnv,
        ready: "Ready",
    },
]

const running: Bun.Subprocess[] = []

/** Lance une commande jusqu'au bout, sortie affichée ; lève si elle échoue. */
export async function step(cmd: string[], cwd: string, env: Record<string, string | undefined> = parentEnv) {
    console.log(`\n▶ ${cmd.join(" ")}  (${cwd.replace(`${apps}/`, "")})`)
    const exitCode = await Bun.spawn(cmd, { cwd, env, stdout: "inherit", stderr: "inherit" }).exited
    if (exitCode !== 0) throw new Error(`${cmd.join(" ")} : code ${exitCode}`)
}

export type Running = {
    proc: Bun.Subprocess
    /** Nombre de lignes du journal (sortie standard) qui contiennent `text`. */
    count: (text: string) => number
}

/** Démarre un service, journal dans `.logs/<nom>.log`, et attend sa ligne `ready` ; lève s'il s'arrête avant. */
export async function start({ name, cwd, cmd, env, ready }: Service): Promise<Running> {
    const file = join(logs, `${name}.log`)
    const proc = Bun.spawn(cmd, { cwd, env, stdout: "pipe", stderr: openSync(file, "a") })
    running.push(proc)
    const sink = Bun.file(file).writer()
    const decoder = new TextDecoder()
    let output = ""
    const reader = proc.stdout.getReader()
    let timer: ReturnType<typeof setTimeout> | undefined
    const timeout = new Promise<"timeout">((resolve) => {
        timer = setTimeout(() => resolve("timeout"), READY_TIMEOUT_MS)
    })
    while (!output.includes(ready)) {
        const chunk = await Promise.race([reader.read(), timeout])
        if (chunk === "timeout") throw new Error(`${name} pas prêt après ${READY_TIMEOUT_MS / 1000} s : voir ${file}`)
        if (chunk.done) throw new Error(`${name} s'est arrêté au démarrage : voir ${file}`)
        const text = decoder.decode(chunk.value)
        output += text
        sink.write(text)
    }
    // Un minuteur oublié garderait le script en vie jusqu'à son terme
    clearTimeout(timer)
    console.log(`✓ ${name} prêt`)
    // Le reste du journal continue d'aller dans le fichier, sans bloquer le process
    void (async () => {
        for (let chunk = await reader.read(); !chunk.done; chunk = await reader.read()) {
            output += decoder.decode(chunk.value)
            sink.write(chunk.value)
        }
        await sink.end()
    })()
    return { proc, count: (text) => output.split("\n").filter((line) => line.includes(text)).length }
}

async function stop() {
    for (const proc of running) proc.kill("SIGTERM")
    await Promise.all(running.map((proc) => proc.exited))
    // Tous les profils : `down` laisserait tourner Prometheus et Grafana (`alerts.ts`)
    const down = [...compose, "--profile", "*", "down", "-v", "--remove-orphans"]
    await Bun.spawn(down, { stdout: "ignore", stderr: "inherit" }).exited
}

/** Démarre PostgreSQL et Kafka vides, puis applique les migrations des deux bases. */
export async function startInfra() {
    mkdirSync(logs, { recursive: true })
    await step([...compose, "up", "-d", "--wait"], web)
    for (const [app, env] of [
        ["core-backend", coreEnv],
        ["notification-service", notificationEnv],
    ] as const) {
        await step(["bun", "run", "db:generate"], join(apps, app), env)
        await step(["bunx", "prisma", "migrate", "deploy"], join(apps, app), env)
    }
}

/** Exécute `main` puis arrête services et conteneurs, même en échec ou sur Ctrl+C ; code de sortie 1 si `main` lève. */
export async function runStack(main: () => Promise<void>) {
    process.once("SIGINT", () => void stop().then(() => process.exit(130)))
    try {
        await main()
    } catch (error) {
        console.error(`\n✗ ${error instanceof Error ? error.message : error}`)
        process.exitCode = 1
    } finally {
        await stop()
    }
}
