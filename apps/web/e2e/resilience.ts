// Test de reprise (V1-26, T-01), lancé à la demande : `bun run resilience` (Docker requis, environ 2 min). Sur la stack jetable :
// 1. backtest-engine est tué (SIGKILL) au milieu de 20 simulations ; 2. worker arrêté, une exécution expire et un message
// empoisonné arrive ; 3. worker relancé : tout est rattrapé, sans doublon. Sort en 1 au premier écart.
import { BACKTEST_TOPICS, type BacktestFailedPayload } from "@azimut/contracts"
import { URLS } from "./env"
import { runStack, services, start, startInfra } from "./services"
import { check, kafkaTool, published, sql, until } from "./tools"

const BATCH_SIZE = 10
const BATCHES = 2
const SIMULATIONS = BATCH_SIZE * BATCHES
// Simulations terminées avant l'arrêt brutal : le worker est alors en plein travail
const DONE_BEFORE_KILL = 3
// Plus que les 15 min d'EXECUTION_TIMEOUT_MS (core-backend)
const AGED_MINUTES = 16

const CATCH_UP_TIMEOUT_MS = 120_000
// Le balayage des exécutions expirées passe toutes les 60 s
const SWEEP_TIMEOUT_MS = 90_000

async function post<T>(path: string, body: unknown, cookie = ""): Promise<{ data: T; cookie: string }> {
    const response = await fetch(`${URLS.api}${path}`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Origin: URLS.web, cookie },
        body: JSON.stringify(body),
    })
    if (!response.ok) throw new Error(`POST ${path} : ${response.status} ${await response.text()}`)
    const cookies = response.headers.getSetCookie().map((value) => value.split(";")[0])
    return { data: (await response.json()) as T, cookie: cookies.join("; ") }
}

const STRATEGY = {
    investmentMode: "RECURRING",
    allocations: [
        { symbol: "AAPL", weight: 60 },
        { symbol: "GLD", weight: 40 },
    ],
    end: "2024-01-01",
    initialAmount: 10_000,
    recurringAmount: 500,
    rebalanceFrequency: "MONTHLY",
    fee: 0.1,
    benchmarkSymbol: "URTH",
}

const statusOf = (backtestId: string) =>
    sql(
        `SELECT status || ':' || coalesce("errorCode", '') FROM "BacktestExecution" WHERE "backtestId" = '${backtestId}'`,
    )
const resultsOf = (ids: string[]) =>
    sql(
        `SELECT count(*) FROM "BacktestResult" r JOIN "BacktestExecution" e ON e.id = r."executionId" WHERE e."backtestId" IN (${ids.map((id) => `'${id}'`).join(",")})`,
    ).then(Number)

const failedEvent = (payload: Omit<BacktestFailedPayload, "finishedAt">) => {
    const now = new Date().toISOString()
    return JSON.stringify({
        eventId: crypto.randomUUID(),
        eventType: BACKTEST_TOPICS.failed,
        occurredAt: now,
        version: 1,
        payload: { ...payload, finishedAt: now },
    })
}

await runStack(async () => {
    await startInfra()
    const engineService = services.find(({ name }) => name === "backtest-engine")!
    let engine: Awaited<ReturnType<typeof start>> | undefined
    for (const service of services) {
        if (service.name === "web") continue
        const running = await start(service)
        if (service === engineService) engine = running
    }

    const { cookie } = await post("/auth/sign-up/email", {
        name: "Reprise",
        email: "reprise@azimut.test",
        password: "e2e-password-123",
    })
    const create = async (name: string) =>
        (await post<{ id: string }>("/backtest", { ...STRATEGY, name, start: "2015-01-01" }, cookie)).data.id

    console.log(`\n▶ 1. Worker tué au milieu de ${SIMULATIONS} simulations`)
    const startDates = Array.from({ length: BATCH_SIZE }, (_, i) => `${2005 + i}-01-03`)
    const batches = Promise.all(
        Array.from({ length: BATCHES }, (_, i) =>
            post<{ backtests: { id: string }[] }>(
                "/backtest/batch",
                { ...STRATEGY, name: `Lot ${i}`, startDates },
                cookie,
            ),
        ),
    )
    while (engine!.count("Backtest completed") < DONE_BEFORE_KILL) await Bun.sleep(5)
    engine!.proc.kill("SIGKILL")
    await engine!.proc.exited
    const ids = (await batches).flatMap(({ data }) => data.backtests.map(({ id }) => id))
    // Laisse core-backend finir les résultats publiés avant l'arrêt
    await Bun.sleep(2_000)
    const beforeRestart = await resultsOf(ids)
    console.log(`  ${beforeRestart} résultats sur ${SIMULATIONS} au moment de l'arrêt`)
    if (beforeRestart >= SIMULATIONS)
        throw new Error("Le worker avait tout fini avant l'arrêt : le test ne prouve rien")

    console.log("\n▶ 2. Worker arrêté : message empoisonné et exécution expirée")
    const [victim, late] = [await create("Message suivant"), await create("En retard")]
    const executionId = await sql(`SELECT id FROM "BacktestExecution" WHERE "backtestId" = '${victim}'`)
    // PostgreSQL refuse le caractère nul dans un texte : le message respecte le contrat mais son écriture échoue toujours
    const poison = failedEvent({ executionId, error: "\u0000", errorCode: "ENGINE_FAILED" })
    const next = failedEvent({ executionId, error: "Message suivant", errorCode: "ENGINE_FAILED" })
    await kafkaTool("kafka-console-producer", ["--topic", BACKTEST_TOPICS.failed], `${poison}\n${next}\n`)
    const unblockedMs = await until(
        "message suivant traité",
        () => statusOf(victim),
        "FAILED:ENGINE_FAILED",
        CATCH_UP_TIMEOUT_MS,
    )
    console.log(`✓ partition débloquée en ${(unblockedMs / 1000).toFixed(1)} s`)
    check("messages dans backtest.failed.dlq", await published(`${BACKTEST_TOPICS.failed}.dlq`), 1)
    const setAside = await kafkaTool("kafka-console-consumer", [
        "--topic",
        `${BACKTEST_TOPICS.failed}.dlq`,
        "--from-beginning",
        "--max-messages",
        "1",
        "--timeout-ms",
        "20000",
        "--property",
        "print.headers=true",
    ])
    check("le message mis de côté est intact", setAside.includes(poison), true)
    check(
        "son origine est notée",
        setAside.includes(`dlq-topic:${BACKTEST_TOPICS.failed}`) && setAside.includes("dlq-service:core-backend"),
        true,
    )

    // Vieillie en base plutôt que d'attendre 15 min : le balayage ne lit que `createdAt`
    await sql(
        `UPDATE "BacktestExecution" SET "createdAt" = now() - interval '${AGED_MINUTES} minutes' WHERE "backtestId" = '${late}'`,
    )
    await until("exécution expirée", () => statusOf(late), "FAILED:EXECUTION_TIMEOUT", SWEEP_TIMEOUT_MS)
    console.log("✓ exécution de plus de 15 min en échec (EXECUTION_TIMEOUT)")

    console.log("\n▶ 3. Worker relancé")
    const restartedAt = Date.now()
    const restarted = await start({ ...engineService, name: "backtest-engine-relance" })
    await until("rattrapage", async () => String(await resultsOf(ids)), String(SIMULATIONS), CATCH_UP_TIMEOUT_MS)
    console.log(
        `✓ retard rattrapé en ${((Date.now() - restartedAt) / 1000).toFixed(1)} s, entrée dans le groupe comprise`,
    )
    // Une seule partition : ce backtest passe après tous les autres, donc après les résultats tardifs
    const last = await create("Dernier")
    await until("dernier backtest", () => statusOf(last), "COMPLETED:", CATCH_UP_TIMEOUT_MS)

    check("résultats enregistrés", await resultsOf(ids), SIMULATIONS)
    check("exécution expirée, résultat tardif ignoré", await statusOf(late), "FAILED:EXECUTION_TIMEOUT")
    check("aucun résultat pour les exécutions en échec", await resultsOf([late, victim]), 0)
    // Le worker relancé les a bien calculées : c'est core-backend qui les écarte
    const completed = await published(BACKTEST_TOPICS.completed)
    console.log(
        `  ${completed} « completed » publiés pour ${SIMULATIONS + 3} exécutions (${completed - SIMULATIONS - 3} rejoués), ${restarted.count("Backtest completed")} par le worker relancé`,
    )
    if (completed < SIMULATIONS + 3) throw new Error("Une exécution n'a jamais été calculée")
    const notified = () =>
        sql(`SELECT count(*) FROM "Notification" WHERE type = 'BACKTEST_COMPLETED'`, "notifications_e2e")
    await until("une notification par résultat", notified, String(SIMULATIONS + 1), CATCH_UP_TIMEOUT_MS)
    check("notifications de résultat", Number(await notified()), SIMULATIONS + 1)
    console.log("\n✓ Reprise vérifiée")
})
