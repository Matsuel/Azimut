// Charge et pannes (V1-26, T-02 et T-04) sur la stack jetable, Docker et k6 requis : `bun run load` (charge seule),
// `bun run chaos` (même charge, Kafka puis PostgreSQL tués pendant 15 s). Affiche les mesures ; sort en 1 si une simulation
// acceptée n'a pas de résultat, si un message valide part dans une file d'échec ou si un service s'arrête.
import { tmpdir } from "node:os"
import { join } from "node:path"
import { parentEnv, URLS } from "./env"
import { compose, type Running, runStack, services, start, startInfra, step, web } from "./services"
import { check, kafkaTool, sql, until } from "./tools"

const RATE_PER_SECOND = 3
const DURATION_S = 50
// Mesures avant, pendant et après la panne
const OUTAGE_AT_S = 15
const OUTAGE_S = 15
// Le temps que k6 démarre et crée son compte
const K6_START_MS = 5_000
const RECOVERY_TIMEOUT_MS = 120_000
// Sondes lues juste avant la relance, 5 s au plus
const PROBE_BEFORE_END_MS = 6_000

const outages = Bun.argv.slice(2) as ("kafka" | "postgres")[]

type Metrics = Record<string, { values: Record<string, number> } | undefined>

const PROBES = {
    "core-backend": URLS.core,
    "notification-service": URLS.notification,
    "backtest-engine": URLS.backtestProbes,
    "risk-engine": URLS.riskProbes,
}
/** Services dont `/readiness` ne répond pas `200`. */
const notReady = async () => {
    const probes = Object.entries(PROBES).map(async ([name, url]) => {
        const response = await fetch(`${url}/readiness`, { signal: AbortSignal.timeout(5_000) }).catch(() => null)
        return response?.ok ? [] : [name]
    })
    return (await Promise.all(probes)).flat().join(", ")
}

/** Messages présents dans les files d'échec, tous topics confondus (`topic:partition:offset` par ligne). */
const setAside = async () =>
    (await kafkaTool("kafka-get-offsets", []))
        .split("\n")
        .filter((line) => line.split(":")[0].endsWith(".dlq"))
        .reduce((total, line) => total + Number(line.split(":")[2]), 0)

/** Tue le conteneur à `startAt`, le relance à `endAt` (ms epoch) ; affiche les délais de reprise, comptés depuis la relance. */
async function breakDown(container: "kafka" | "postgres", startAt: number, endAt: number) {
    await Bun.sleep(startAt - Date.now())
    await step([...compose, "kill", container], web)
    await Bun.sleep(endAt - PROBE_BEFORE_END_MS - Date.now())
    console.log(`  /readiness en échec pendant la panne : ${(await notReady()) || "aucun service"}`)
    await Bun.sleep(endAt - Date.now())
    await step([...compose, "start", container], web)
    // Avant toute lecture en base : PostgreSQL refuse les connexions tant qu'il rejoue son journal
    const readyMs = await until("services prêts", notReady, "", RECOVERY_TIMEOUT_MS)
    console.log(`  services prêts ${(readyMs / 1000).toFixed(1)} s après la relance`)
    const finished = () =>
        sql(
            `SELECT coalesce(round(extract(epoch FROM min("finishedAt" AT TIME ZONE 'UTC')) * 1000)::text, '') FROM "BacktestExecution" WHERE status = 'COMPLETED' AND "finishedAt" AT TIME ZONE 'UTC' > to_timestamp(${endAt / 1000})`,
        )
    let first = await finished()
    while (!first && Date.now() - endAt < RECOVERY_TIMEOUT_MS) {
        await Bun.sleep(500)
        first = await finished()
    }
    if (!first) throw new Error(`Aucun résultat ${RECOVERY_TIMEOUT_MS / 1000} s après la relance de ${container}`)
    console.log(`  premier résultat ${((Number(first) - endAt) / 1000).toFixed(1)} s après la relance`)
}

function report(metrics: Metrics, withOutage: boolean) {
    const ms = (value?: number) => (value === undefined ? "—" : `${Math.round(value)} ms`)
    const rows = (withOutage ? ["avant", "pendant", "apres"] : ["avant"]).map((phase) => {
        const create = metrics[`create_ms{phase:${phase}}`]?.values
        const result = metrics[`result_ms{phase:${phase}}`]?.values
        const count = (name: string) => metrics[`${name}{phase:${phase}}`]?.values.count ?? 0
        return {
            phase,
            acceptées: count("accepted"),
            refusées: count("refused"),
            "demande p50": ms(create?.med),
            "demande p95": ms(create?.["p(95)"]),
            "résultat p50": ms(result?.med),
            "résultat p95": ms(result?.["p(95)"]),
            "résultat max": ms(result?.max),
        }
    })
    console.table(rows)
    console.log(`  non lancées par k6 : ${metrics.dropped_iterations?.values.count ?? 0}`)
}

async function run(outage?: "kafka" | "postgres") {
    console.log(
        `\n▶ ${RATE_PER_SECOND} simulations par seconde pendant ${DURATION_S} s${outage ? `, ${outage} tué ${OUTAGE_S} s` : ""}`,
    )
    const before = Number(await sql(`SELECT count(*) FROM "BacktestResult"`))
    const summary = join(tmpdir(), `azimut-k6-${outage ?? "charge"}.json`)
    const startAt = Date.now() + K6_START_MS + OUTAGE_AT_S * 1_000
    const endAt = startAt + OUTAGE_S * 1_000
    const k6 = Bun.spawn(["k6", "run", "--quiet", "--no-usage-report", join(web, "../../deploy/load/simulations.js")], {
        cwd: web,
        env: {
            ...parentEnv,
            API_URL: URLS.api,
            ORIGIN: URLS.web,
            RATE: String(RATE_PER_SECOND),
            DURATION: String(DURATION_S),
            SUMMARY: summary,
            ...(outage ? { OUTAGE_START: String(startAt), OUTAGE_END: String(endAt) } : {}),
        },
        stdout: "inherit",
        stderr: "inherit",
    })
    if (outage) await breakDown(outage, startAt, endAt)
    if ((await k6.exited) !== 0) throw new Error("k6 a échoué")

    const metrics = (await Bun.file(summary).json()) as Metrics
    report(metrics, Boolean(outage))
    const active = () => sql(`SELECT count(*) FROM "BacktestExecution" WHERE status IN ('PENDING', 'RUNNING')`)
    await until("plus aucune exécution en cours", active, "0", RECOVERY_TIMEOUT_MS)
    console.log(
        `  statuts : ${(await sql(`SELECT status || ' ' || count(*) FROM "BacktestExecution" GROUP BY status`)).replaceAll("\n", ", ")}`,
    )
    const results = Number(await sql(`SELECT count(*) FROM "BacktestResult"`)) - before
    check("un résultat par simulation acceptée", results, metrics.accepted?.values.count ?? 0)
    check("messages mis de côté", await setAside(), 0)
}

await runStack(async () => {
    await startInfra()
    const running = new Map<string, Running>()
    for (const service of services) {
        if (service.name === "web") continue
        // Un proxy déclaré : core-backend lit l'adresse de chaque client simulé dans X-Forwarded-For
        const env = service.name === "core-backend" ? { ...service.env, TRUST_PROXY: "1" } : service.env
        running.set(service.name, await start({ ...service, env }))
    }
    for (const outage of outages.length ? outages : [undefined]) {
        await run(outage)
        const stopped = [...running].filter(([, { proc }]) => proc.exitCode !== null).map(([name]) => name)
        check("services arrêtés par la panne", stopped.join(", ") || "aucun", "aucun")
    }
})
