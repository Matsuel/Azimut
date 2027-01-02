import { afterAll, beforeEach, expect, test } from "bun:test"
import { createBacktestSchema, createBatchSchema } from "../interfaces/backtest.interface"
import { structuredInputSchema } from "@azimut/contracts"
import { seedDemo } from "../prisma/demo"

// Faux core-backend : garde ce qui lui est demandé, comme la base, et termine chaque calcul aussitôt
const users = new Map<string, string>()
const backtests: { id: string; name: string; executions: { status: string }[] }[] = []
const products: { name: string }[] = []
let relaunched: string[] = []

interface Body {
    email: string
    password: string
    name: string
    structured: unknown
}

const server = Bun.serve({
    port: 0,
    async fetch(req) {
        const { pathname } = new URL(req.url)
        const route = `${req.method} ${pathname}`
        const body = (req.method === "POST" ? await req.json().catch(() => ({})) : {}) as Body
        const add = (name: string) => {
            const backtest = { id: `b${backtests.length}`, name, executions: [{ status: "COMPLETED" }] }
            backtests.push(backtest)
            return backtest
        }
        if (route === "POST /api/auth/sign-in/email")
            return users.get(body.email) === body.password ? signedIn() : new Response("{}", { status: 401 })
        if (route === "POST /api/auth/sign-up/email") {
            if (users.has(body.email)) return new Response("{}", { status: 422 })
            users.set(body.email, body.password)
            return signedIn()
        }
        if (req.headers.get("cookie") !== "session=ok") return new Response("{}", { status: 401 })
        if (route === "GET /api/backtest") return Response.json({ data: backtests })
        if (route === "POST /api/backtest") return Response.json(add(createBacktestSchema.parse(body).name), { status: 202 })
        if (route === "POST /api/backtest/batch") {
            const { name, startDates } = createBatchSchema.parse(body)
            return Response.json({ backtests: startDates.map(() => add(name)) }, { status: 202 })
        }
        if (pathname.endsWith("/executions")) {
            relaunched.push(pathname)
            for (const { executions } of backtests) executions[0]!.status = "COMPLETED"
            return Response.json({}, { status: 202 })
        }
        if (route === "POST /api/pricing") {
            structuredInputSchema.parse(body.structured)
            return Response.json({ id: "p1", status: "PENDING" }, { status: 202 })
        }
        if (route === "GET /api/pricing/p1") return Response.json({ id: "p1", status: "COMPLETED" })
        if (route === "GET /api/structured-products") return Response.json(products)
        if (route === "POST /api/structured-products") {
            products.push({ name: body.name })
            return Response.json({}, { status: 201 })
        }
        return new Response("{}", { status: 404 })
    },
})
const signedIn = () => new Response("{}", { headers: { "Set-Cookie": "session=ok; Path=/; HttpOnly" } })
const account = { apiUrl: `http://localhost:${server.port}`, webUrl: "http://localhost:3000", email: "demo@azimut.test", password: "mot-de-passe" }

beforeEach(() => {
    users.clear()
    backtests.length = 0
    products.length = 0
    relaunched = []
})
afterAll(() => server.stop(true))

test("premier passage : compte, backtests et produit créés ; second passage : rien de plus", async () => {
    await seedDemo(account)
    const first = { backtests: backtests.length, products: products.length }
    expect(first).toEqual({ backtests: 4, products: 1 })

    await seedDemo(account)
    expect({ backtests: backtests.length, products: products.length }).toEqual(first)
    expect(users.size).toBe(1)
})

test("un backtest resté en échec est relancé, pas recréé", async () => {
    await seedDemo(account)
    backtests[0]!.executions[0]!.status = "FAILED"

    await seedDemo(account)

    expect(relaunched).toEqual(["/api/backtest/b0/executions"])
    expect(backtests).toHaveLength(4)
})

test("compte existant avec un autre mot de passe : erreur claire, rien n'est créé", async () => {
    users.set(account.email, "autre")
    await expect(seedDemo(account)).rejects.toThrow("DEMO_PASSWORD")
    expect(backtests).toHaveLength(0)
})
