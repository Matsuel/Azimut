// Envoi des alertes (V1-25, T-10), lancé à la demande : `bun run alerts` (Docker requis). Les vrais fichiers de `deploy/alerts/`, seules
// les durées sont raccourcies ; les messages arrivent à un faux Discord.
import { existsSync, mkdirSync } from "node:fs"
import { join } from "node:path"
import { PORTS, URLS } from "./env"
import { compose, type Running, runStack, services, start, startInfra, step, web } from "./services"
import { check, until } from "./tools"

const TIMEOUT_MS = 90_000
const GRAFANA = "http://localhost:13002"
const generated = join(import.meta.dir, ".alerts")
const deploy = join(web, "../../deploy")

type Message = { content?: string; embeds?: { title?: string; description?: string }[] }
const received: string[] = []
const textOf = ({ content, embeds }: Message) =>
    [content, ...(embeds ?? []).flatMap(({ title, description }) => [title, description])].filter(Boolean).join("\n")

/** Copie un fichier d'alertes en remplaçant ses durées ; lève si l'une d'elles n'y est plus, pour ne pas tester autre chose que l'original. */
async function shorten(source: string, target: string, durations: [string, string][]) {
    let text = await Bun.file(join(deploy, "alerts", source)).text()
    for (const [from, to] of durations) {
        if (!text.includes(from)) throw new Error(`${source} : « ${from} » introuvable`)
        text = text.replaceAll(from, to)
    }
    await Bun.write(join(generated, target), text)
    return text
}

/** Attend un message reçu après `since` qui contient chaque texte de `expected`, l'affiche et le rend. */
async function message(label: string, since: number, expected: string[]) {
    const match = () => received.slice(since).find((text) => expected.every((part) => text.includes(part)))
    const ms = await until(
        label,
        async () => (match() ? "reçu" : received.slice(since).join("\n") || "rien"),
        "reçu",
        TIMEOUT_MS,
    )
    console.log(`✓ ${label} en ${(ms / 1000).toFixed(0)} s\n${match()?.replace(/^/gm, "    │ ")}`)
    return match() as string
}

await runStack(async () => {
    mkdirSync(generated, { recursive: true })
    const rules = await shorten("azimut.rules.yml", "rules.yml", [
        ["interval: 30s", "interval: 10s"],
        ["for: 2m", "for: 10s"],
        ["for: 5m", "for: 10s"],
        ["[5m]", "[30s]"],
    ])
    await shorten("discord.yml", "discord.yml", [
        ["group_wait: 30s", "group_wait: 5s"],
        ["group_interval: 5m", "group_interval: 10s"],
    ])
    const runbooks = [...rules.matchAll(/blob\/develop\/(\S+\.md)/g)].map(([, path]) => path as string)
    check("règles sans runbook", runbooks.filter((path) => !existsSync(join(web, "../..", path))).join(", "), "")
    check("un runbook par règle", runbooks.length, rules.match(/- uid:/g)?.length)

    const targets = {
        "core-backend": PORTS.core,
        "notification-service": PORTS.notification,
        "backtest-engine": PORTS.backtestProbes,
        "risk-engine": PORTS.riskProbes,
    }
    const jobs = Object.entries(targets).map(
        ([job, port]) => `  - job_name: ${job}\n    static_configs: [{ targets: ["host.docker.internal:${port}"] }]\n`,
    )
    await Bun.write(
        join(generated, "prometheus.yml"),
        `global: { scrape_interval: 5s }\nscrape_configs:\n${jobs.join("")}`,
    )

    const discord = Bun.serve({
        port: 18105,
        async fetch(request) {
            const type = request.headers.get("content-type") ?? ""
            const payload = type.includes("json")
                ? await request.json()
                : JSON.parse(String((await request.formData()).get("payload_json")))
            received.push(textOf(payload as Message))
            return new Response(null, { status: 204 })
        },
    })
    try {
        await startInfra()
        const running = new Map<string, Running>()
        for (const service of services) if (service.name !== "web") running.set(service.name, await start(service))
        await step([...compose, "up", "-d", "prometheus", "grafana"], web)
        const states = async () => {
            const response = await fetch(`${GRAFANA}/api/prometheus/grafana/api/v1/rules`).catch(() => null)
            if (!response?.ok) return "Grafana pas prêt"
            type Rules = { data: { groups: { rules: { name: string; health: string; lastError?: string }[] }[] } }
            const all = ((await response.json()) as Rules).data.groups.flatMap((group) => group.rules)
            const bad = all.filter(({ health }) => health === "error" || health === "unknown")
            return `${all.length} règles, en défaut : ${bad.map((rule) => `${rule.name} ${rule.lastError ?? rule.health}`).join(", ") || "aucune"}`
        }
        await until("règles évaluées", states, `${runbooks.length} règles, en défaut : aucune`, TIMEOUT_MS)
        await Bun.sleep(20_000)
        check("messages sans panne", received.length, 0)

        const risk = services.find(({ name }) => name === "risk-engine")!
        running.get("risk-engine")?.proc.kill("SIGKILL")
        const down = await message("panne reçue", 0, ["ServiceIndisponible", "risk-engine", "critique", "runbooks/"])
        check("une seule alerte dans le message", down.match(/🔴 \*\*/g)?.length, 1)
        const sent = received.length
        await Bun.sleep(25_000)
        check("messages de plus pendant la panne", received.length - sent, 0)
        await start({ ...risk, name: "risk-engine-relance" })
        await message("retour à la normale reçu", sent, ["retour à la normale", "risk-engine", "Rétabli"])

        // Cours injoignables : la simulation échoue et le proxy répond 502
        const before = received.length
        running.get("market")?.proc.kill("SIGKILL")
        const headers = { Origin: URLS.web, "content-type": "application/json" }
        const account = { name: "Alertes", email: "alertes@azimut.test", password: "e2e-password-123" }
        const signUp = await fetch(`${URLS.api}/auth/sign-up/email`, {
            method: "POST",
            headers,
            body: JSON.stringify(account),
        })
        const cookie = signUp.headers
            .getSetCookie()
            .map((value) => value.split(";")[0])
            .join("; ")
        const backtest = await fetch(`${URLS.api}/backtest`, {
            method: "POST",
            headers: { ...headers, cookie },
            body: JSON.stringify({
                name: "Alerte",
                investmentMode: "LUMP_SUM",
                allocations: [{ symbol: "AAPL", weight: 100 }],
                start: "2020-01-02",
                end: "2024-01-02",
                initialAmount: 10_000,
                fee: 0.1,
            }),
        })
        check("backtest demandé", backtest.status, 202)
        const calls = setInterval(() => void fetch(`${URLS.api}/market/rates`, { headers: { cookie } }), 2_000)
        try {
            const errors = await message("échec et erreurs HTTP reçus", before, ["SimulationsEnEchec", "ErreursHttp"])
            check("donnée d'utilisateur dans les messages", /alertes@|AAPL|"Alerte"/.test(errors), false)
        } finally {
            clearInterval(calls)
        }
        console.log(`\n✓ Alertes vérifiées, ${received.length} messages`)
    } finally {
        const journal = Bun.file(join(import.meta.dir, ".logs/grafana.log"))
        await Bun.spawn([...compose, "logs", "--no-color", "grafana", "prometheus"], {
            stdout: journal,
            stderr: "ignore",
        }).exited
        await discord.stop(true)
    }
})
