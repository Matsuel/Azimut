// Test de charge (k6) : un débit constant de simulations, de la demande au résultat. Lancé par `bun run load` et `bun run chaos`
// (apps/web/e2e/load.ts) sur la stack jetable, dont les cours viennent du faux market-service : Yahoo n'est jamais appelé.
// Variables : API_URL, ORIGIN, RATE (simulations par seconde), DURATION (secondes), OUTAGE_START et OUTAGE_END (ms epoch, facultatifs), SUMMARY (fichier JSON).
import { check, sleep } from "k6"
import exec from "k6/execution"
import http from "k6/http"
import { Counter, Trend } from "k6/metrics"

const { API_URL, ORIGIN, SUMMARY } = __ENV
const OUTAGE_START = Number(__ENV.OUTAGE_START || Infinity)
const OUTAGE_END = Number(__ENV.OUTAGE_END || Infinity)
const PHASES = ["avant", "pendant", "apres"]
// Au-delà, la simulation compte comme jamais terminée
const RESULT_TIMEOUT_MS = 120_000

const createMs = new Trend("create_ms", true)
const resultMs = new Trend("result_ms", true)
const accepted = new Counter("accepted")
const refused = new Counter("refused")
const completed = new Counter("completed")
const unfinished = new Counter("unfinished")

// Une sous-métrique n'apparaît dans le résumé que si un seuil la cite : seuils toujours vrais
const perPhase = Object.fromEntries(
    PHASES.flatMap((phase) => [
        [`create_ms{phase:${phase}}`, ["max>=0"]],
        [`result_ms{phase:${phase}}`, ["max>=0"]],
        [`accepted{phase:${phase}}`, ["count>=0"]],
        [`refused{phase:${phase}}`, ["count>=0"]],
    ]),
)

export const options = {
    scenarios: {
        simulations: {
            executor: "constant-arrival-rate",
            rate: Number(__ENV.RATE),
            timeUnit: "1s",
            duration: `${__ENV.DURATION}s`,
            // Une panne garde chaque simulation ouverte : sans cette réserve, k6 en abandonnerait
            preAllocatedVUs: 200,
            maxVUs: 500,
            gracefulStop: `${RESULT_TIMEOUT_MS / 1000}s`,
        },
    },
    thresholds: perPhase,
    summaryTrendStats: ["med", "p(95)", "max"],
}

const phaseAt = (now) => (now < OUTAGE_START ? "avant" : now < OUTAGE_END ? "pendant" : "apres")

// Une adresse par simulation : sinon le test mesure la limite de débit par IP (20 créations par minute) et non le système
const clientIp = (n) => `10.${(n >> 16) & 255}.${(n >> 8) & 255}.${n & 255}`

export function setup() {
    const response = http.post(
        `${API_URL}/auth/sign-up/email`,
        JSON.stringify({ name: "Charge", email: `charge-${Date.now()}@azimut.test`, password: "e2e-password-123" }),
        { headers: { "Content-Type": "application/json", Origin: ORIGIN } },
    )
    if (response.status !== 200) throw new Error(`inscription : ${response.status} ${response.body}`)
    return Object.entries(response.cookies)
        .map(([name, [cookie]]) => `${name}=${cookie.value}`)
        .join("; ")
}

export default function (cookie) {
    const iteration = exec.scenario.iterationInTest
    const startedAt = Date.now()
    const tags = { phase: phaseAt(startedAt) }
    const params = {
        headers: { "Content-Type": "application/json", Origin: ORIGIN, Cookie: cookie, "X-Forwarded-For": clientIp(iteration + 1) },
        timeout: "60s",
    }
    const created = http.post(
        `${API_URL}/backtest`,
        JSON.stringify({
            name: `Charge ${iteration}`,
            investmentMode: "RECURRING",
            allocations: [
                { symbol: "AAPL", weight: 60 },
                { symbol: "GLD", weight: 40 },
            ],
            start: "2015-01-01",
            end: "2024-01-01",
            initialAmount: 10_000,
            recurringAmount: 500,
            rebalanceFrequency: "MONTHLY",
            fee: 0.1,
            benchmarkSymbol: "URTH",
        }),
        params,
    )
    createMs.add(created.timings.duration, tags)
    if (!check(created, { "demande acceptée (202)": ({ status }) => status === 202 })) {
        refused.add(1, tags)
        return
    }
    accepted.add(1, tags)

    const { id } = created.json()
    while (Date.now() - startedAt < RESULT_TIMEOUT_MS) {
        sleep(0.25)
        const details = http.get(`${API_URL}/backtest/${id}`, params)
        const status = details.status === 200 ? details.json("executions.0.status") : null
        if (status === "COMPLETED") {
            resultMs.add(Date.now() - startedAt, tags)
            completed.add(1)
            return
        }
        if (status === "FAILED") break
    }
    unfinished.add(1)
}

export function handleSummary(data) {
    return { [SUMMARY]: JSON.stringify(data.metrics) }
}
