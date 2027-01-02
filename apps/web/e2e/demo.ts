// Vidéo de secours de la démonstration (docs/demo.md) : `bun run demo:video` (Docker requis). Joue le parcours sur la stack jetable, avec
// le jeu de données de `bun run seed` et les cours fictifs du faux market-service, et l'enregistre dans `e2e/.demo/`.
import { mkdirSync, rmSync } from "node:fs"
import { join } from "node:path"
import { chromium, expect, type Page } from "@playwright/test"
import { URLS } from "./env"
import { pickDate } from "./helpers"
import { type Running, runStack, services, start, startInfra, step, web, webEnv } from "./services"
import { sql, until } from "./tools"

const SIZE = { width: 1440, height: 900 }
const ACCOUNT = { email: "demo@azimut.test", password: "demo-video-123" }
const CALCUL = { timeout: 90_000 }
const output = join(import.meta.dir, ".demo")

/** Affiche le titre de l'étape en bas de l'écran, puis laisse `seconds` secondes pour lire. */
async function caption(page: Page, text: string, seconds = 4) {
    await page.evaluate((content) => {
        const id = "demo-caption"
        const bar = document.getElementById(id) ?? document.body.appendChild(document.createElement("div"))
        bar.id = id
        bar.textContent = content
        bar.style.cssText =
            "position:fixed;inset:auto 0 0 0;pointer-events:none;z-index:9999;padding:14px 24px;background:#0f172a;color:#fff;font:600 20px system-ui;text-align:center"
    }, text)
    await page.waitForTimeout(seconds * 1_000)
}

/** Fait défiler la page jusqu'en bas, à vitesse de lecture. */
async function scroll(page: Page) {
    const height = await page.evaluate(() => document.documentElement.scrollHeight - window.innerHeight)
    for (let y = 0; y <= height; y += 300) {
        await page.evaluate((top) => window.scrollTo({ top, behavior: "smooth" }), y)
        await page.waitForTimeout(700)
    }
}

const idOf = async (name: string) =>
    sql(`SELECT id FROM "Backtest" WHERE name = '${name}' ORDER BY "createdAt" LIMIT 1`)

async function play(page: Page, engine: Running) {
    await page.goto(`${URLS.web}/login`)
    await page.getByLabel("Email").fill(ACCOUNT.email)
    await page.getByLabel("Mot de passe").fill(ACCOUNT.password)
    await page.getByRole("button", { name: "Se connecter" }).click()
    await page.waitForURL(/\/app$/)

    await page.goto(`${URLS.web}/app/backtest/new`)
    await caption(page, "1. Composer un portefeuille et lancer le backtest (cours fictifs)")
    await page.getByLabel("Nom du backtest").fill("Ma stratégie")
    await page.getByRole("button", { name: "Ajouter un actif" }).click()
    await page.getByRole("combobox").fill("Apple")
    await page.getByRole("option", { name: /AAPL/ }).click()
    await pickDate(page, "Début", "2018-01-02")
    await pickDate(page, "Fin", "2024-01-02")
    await page.getByRole("button", { name: "Lancer le backtest" }).click()
    await page.waitForURL(/\/app\/backtest\/(?!new)[^/]+$/)
    await expect(page.getByText("Terminé", { exact: true }).first()).toBeVisible(CALCUL)
    await caption(page, "2. Le calcul passe par Kafka, le résultat arrive seul : valeur, pertes, métriques")
    await scroll(page)

    const [first, second] = [
        await idOf("Démo · 60 % Apple, 40 % Microsoft"),
        await idOf("Démo · 20 % Apple, 80 % Microsoft"),
    ]
    await page.goto(`${URLS.web}/app/backtest/compare?ids=${first},${second}`)
    await expect(page.getByText("20 % Apple").first()).toBeVisible()
    await caption(page, "3. Comparer deux allocations : rendement contre risque")
    await scroll(page)

    await page.goto(`${URLS.web}/app/projection?backtest=${first}`)
    await expect(page.getByText("Probabilité de perte").first()).toBeVisible(CALCUL)
    await caption(page, "4. Projeter : une fourchette de futurs possibles, pas une promesse")
    await scroll(page)

    const product = await sql(`SELECT id FROM "StructuredProduct" LIMIT 1`)
    await page.goto(`${URLS.web}/app/structured/${product}/term-sheet`)
    await expect(page.getByText("Caractéristiques", { exact: true })).toBeVisible(CALCUL)
    await caption(page, "5. Un produit à capital garanti : prix, marge, scénarios de crise")
    await scroll(page)

    await page.goto(`${URLS.web}/app/backtest`)
    await caption(page, "6. Suivre la demande dans sa trace : voir Grafana, hors de cette vidéo", 3)

    engine.proc.kill("SIGKILL")
    await engine.proc.exited
    await caption(page, "7. Le moteur de calcul est coupé ; trois simulations sont demandées")
    const response = await page.request.post(`${URLS.api}/backtest/batch`, {
        headers: { Origin: URLS.web },
        data: {
            name: "Pendant la panne",
            investmentMode: "LUMP_SUM",
            allocations: [{ symbol: "AAPL", weight: 100 }],
            startDates: ["2018-01-02", "2019-01-02", "2020-01-02"],
            end: "2024-01-02",
            initialAmount: 10_000,
            fee: 0.1,
        },
    })
    expect(response.status(), await response.text()).toBe(202)
    await page.reload()
    await expect(page.getByText("En attente", { exact: true }).first()).toBeVisible()
    await caption(page, "7. Elles attendent dans Kafka : rien n'est perdu", 5)

    const engineService = services.find(({ name }) => name === "backtest-engine")!
    await start({ ...engineService, name: "backtest-engine-relance" })
    const finished = () =>
        sql(
            `SELECT count(*) FROM "BacktestResult" r JOIN "BacktestExecution" e ON e.id = r."executionId" JOIN "Backtest" b ON b.id = e."backtestId" WHERE b.name = 'Pendant la panne'`,
        )
    await until("rattrapage", finished, "3", CALCUL.timeout)
    await page.reload()
    await expect(page.getByText("Pendant la panne").first()).toBeVisible()
    await caption(page, "7. Moteur relancé : trois demandes, trois résultats, aucun doublon", 6)
}

await runStack(async () => {
    await startInfra()
    await step(["bunx", "next", "build"], web, webEnv)
    let engine: Running | undefined
    for (const service of services) {
        const running = await start(service)
        if (service.name === "backtest-engine") engine = running
    }
    const core = services.find(({ name }) => name === "core-backend")!
    await step(["bun", "run", "seed"], core.cwd, {
        ...core.env,
        DEMO_EMAIL: ACCOUNT.email,
        DEMO_PASSWORD: ACCOUNT.password,
    })

    rmSync(output, { recursive: true, force: true })
    mkdirSync(output, { recursive: true })
    const browser = await chromium.launch()
    const context = await browser.newContext({
        locale: "fr-FR",
        viewport: SIZE,
        recordVideo: { dir: output, size: SIZE },
    })
    const page = await context.newPage()
    try {
        await play(page, engine!)
    } catch (error) {
        await page.screenshot({ path: join(output, "echec.png") })
        throw error
    } finally {
        await context.close()
        await page.video()?.saveAs(join(output, "azimut-demo.webm"))
        await page.video()?.delete()
        await browser.close()
    }
    console.log(`\n✓ ${join(output, "azimut-demo.webm")}`)
})
