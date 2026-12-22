import { afterEach, expect, setSystemTime, test } from "bun:test"
import type { ZodSafeParseResult } from "zod"
import { BACKTEST_MAX_AMOUNT, MAX_CLOSES_SYMBOLS } from "@azimut/contracts"
import { backtestCompareQuerySchema, batchStartDatesSchema, createBacktestSchema, createBatchSchema } from "../interfaces/backtest.interface"

afterEach(() => {
    setSystemTime()
})

const valid = {
    name: "Test",
    investmentMode: "LUMP_SUM",
    allocations: [{ symbol: "AAPL", weight: 60 }, { symbol: "MSFT", weight: 40 }],
    start: "2024-01-01",
    end: "2024-12-31",
    initialAmount: 1000,
    fee: 0.1,
}

// Codes des issues personnalisées : le web les traduit, il ne lit jamais le message anglais
const codeOf = (issue: object) => (issue as { params?: { code?: string } }).params?.code
const issueCodes = (result: ZodSafeParseResult<unknown>) => result.error?.issues.map(codeOf)

test("un backtest valide convertit les poids en ratios et les frais en fraction", () => {
    const parsed = createBacktestSchema.parse(valid)

    expect(parsed.allocations).toEqual([{ symbol: "AAPL", weight: 0.6 }, { symbol: "MSFT", weight: 0.4 }])
    expect(parsed.rebalanceFrequency).toBe("NONE")
})

test("poids ne totalisant pas 100 → WEIGHTS_NOT_100", () => {
    const result = createBacktestSchema.safeParse({ ...valid, allocations: [{ symbol: "AAPL", weight: 60 }] })

    expect(issueCodes(result)).toContain("WEIGHTS_NOT_100")
})

test("symbole en double → SYMBOLS_NOT_UNIQUE", () => {
    const result = createBacktestSchema.safeParse({ ...valid, allocations: [{ symbol: "AAPL", weight: 50 }, { symbol: "AAPL", weight: 50 }] })

    expect(issueCodes(result)).toContain("SYMBOLS_NOT_UNIQUE")
})

test("fin avant début → END_BEFORE_START, sur le chemin end", () => {
    const result = createBacktestSchema.safeParse({ ...valid, start: "2024-12-31", end: "2024-01-01" })

    expect(issueCodes(result)).toContain("END_BEFORE_START")
    expect(result.error?.issues.find((issue) => codeOf(issue) === "END_BEFORE_START")?.path).toEqual(["end"])
})

test("règles du versement récurrent", () => {
    expect(issueCodes(createBacktestSchema.safeParse({ ...valid, investmentMode: "RECURRING" }))).toContain("RECURRING_AMOUNT_REQUIRED")
    expect(issueCodes(createBacktestSchema.safeParse({ ...valid, recurringAmount: 100 }))).toContain("RECURRING_AMOUNT_NOT_ALLOWED")
    expect(issueCodes(createBacktestSchema.safeParse({ ...valid, initialAmount: 0 }))).toContain("INITIAL_AMOUNT_NOT_POSITIVE")
})

test("comparaison : deux ids distincts exigés", () => {
    expect(backtestCompareQuerySchema.safeParse({ ids: "a,b" }).success).toBe(true)
    expect(issueCodes(backtestCompareQuerySchema.safeParse({ ids: "a,a" }))).toContain("IDS_NOT_DISTINCT")
    expect(backtestCompareQuerySchema.safeParse({ ids: "a" }).success).toBe(false)
    expect(backtestCompareQuerySchema.safeParse({ ids: "a,b,c" }).success).toBe(false)
})

test("plus d'allocations que market-service n'accepte de symboles (benchmark compris) : refusé", () => {
    const allocations = (count: number) => Array.from({ length: count }, (_, i) => ({ symbol: `S${i}`, weight: 1 }))

    expect(createBacktestSchema.safeParse({ ...valid, allocations: allocations(MAX_CLOSES_SYMBOLS) }).success).toBe(false)
})

const { start, ...batchBase } = valid
const validBatch = { ...batchBase, end: "2026-06-30", startDates: ["2024-01-01", "2024-03-01"] }

test("un lot valide accepte 2 à 10 dates de départ", () => {
    expect(createBatchSchema.parse(validBatch).startDates).toHaveLength(2)
    expect(createBatchSchema.safeParse({ ...validBatch, startDates: ["2024-01-01"] }).success).toBe(false)
    const eleven = Array.from({ length: 11 }, (_, i) => `2024-${String(i + 1).padStart(2, "0")}-01`)
    expect(createBatchSchema.safeParse({ ...validBatch, startDates: eleven }).success).toBe(false)
})

test("lot : dates en double → START_DATES_NOT_UNIQUE", () => {
    const result = createBatchSchema.safeParse({ ...validBatch, startDates: ["2024-01-01", "2024-01-01"] })

    expect(issueCodes(result)).toContain("START_DATES_NOT_UNIQUE")
})

test("lot : un départ à moins d'un an de la fin → START_TOO_CLOSE_TO_END", () => {
    const result = createBatchSchema.safeParse({ ...validBatch, end: "2025-06-30", startDates: ["2024-01-01", "2024-07-01"] })

    expect(issueCodes(result)).toContain("START_TOO_CLOSE_TO_END")
    expect(createBatchSchema.safeParse({ ...validBatch, end: "2025-06-30", startDates: ["2024-01-01", "2024-06-30"] }).success).toBe(true)
})

test("lot : les règles du mode d'investissement s'appliquent", () => {
    const result = createBatchSchema.safeParse({ ...validBatch, investmentMode: "RECURRING" })

    expect(issueCodes(result)).toContain("RECURRING_AMOUNT_REQUIRED")
})

test("date avant le 1900-01-01 → DATE_TOO_EARLY : backtest, lot et nouvelles dates d'un lot", () => {
    expect(issueCodes(createBacktestSchema.safeParse({ ...valid, start: "1899-12-31" }))).toContain("DATE_TOO_EARLY")
    expect(issueCodes(createBacktestSchema.safeParse({ ...valid, start: "0001-01-01" }))).toContain("DATE_TOO_EARLY")
    expect(createBacktestSchema.safeParse({ ...valid, start: "1900-01-01" }).success).toBe(true)
    // Minuit local du 1er janvier 1900 à Paris (UTC+0:09:21 à l'époque), tel que le web l'envoie
    expect(createBacktestSchema.safeParse({ ...valid, start: "1899-12-31T23:50:39.000Z" }).success).toBe(true)

    const startDates = ["1850-01-01", "2020-01-01"]
    expect(issueCodes(createBatchSchema.safeParse({ ...validBatch, startDates }))).toContain("DATE_TOO_EARLY")
    expect(issueCodes(batchStartDatesSchema.safeParse({ startDates }))).toContain("DATE_TOO_EARLY")
})

test("fin après demain (UTC) → END_TOO_LATE, sur le chemin end ; aujourd'hui et demain admis", () => {
    setSystemTime(new Date("2026-12-22T21:30:00.000Z"))

    // Minuit local de demain vu de New York (UTC−5), de Paris (UTC+1) et d'Auckland (UTC+13), puis maintenant (test rapide)
    for (const end of ["2026-12-23", "2026-12-23T05:00:00.000Z", "2026-12-22T23:00:00.000Z", "2026-12-22T11:00:00.000Z", "2026-12-22T21:30:00.000Z"]) {
        expect(createBacktestSchema.safeParse({ ...valid, end }).success).toBe(true)
        expect(createBatchSchema.safeParse({ ...validBatch, end }).success).toBe(true)
    }

    for (const end of ["2026-12-24", "2026-12-23T23:00:00.000Z", "9999-12-31"]) {
        const result = createBacktestSchema.safeParse({ ...valid, end })
        expect(result.error?.issues.find((issue) => codeOf(issue) === "END_TOO_LATE")?.path).toEqual(["end"])
        expect(issueCodes(createBatchSchema.safeParse({ ...validBatch, end }))).toContain("END_TOO_LATE")
    }
})

test("montant au-delà du maximum → AMOUNT_TOO_HIGH : capital initial et versement mensuel", () => {
    const recurring = { ...valid, investmentMode: "RECURRING" }

    expect(createBacktestSchema.safeParse({ ...recurring, initialAmount: BACKTEST_MAX_AMOUNT, recurringAmount: BACKTEST_MAX_AMOUNT }).success).toBe(true)
    const result = createBacktestSchema.safeParse({ ...recurring, initialAmount: BACKTEST_MAX_AMOUNT + 0.01, recurringAmount: 1e17 })
    expect(result.error?.issues.map((issue) => [issue.path[0], codeOf(issue)])).toEqual([["initialAmount", "AMOUNT_TOO_HIGH"], ["recurringAmount", "AMOUNT_TOO_HIGH"]])
    expect(issueCodes(createBatchSchema.safeParse({ ...validBatch, initialAmount: 1e17 }))).toContain("AMOUNT_TOO_HIGH")
})

test("date invalide refusée : absente, null, nombre, jour inexistant ou texte libre", () => {
    for (const date of [undefined, null, 0, "", "abc", "2024", "2024-02-31", "+012026-01-01T00:00:00.000Z"]) {
        expect(createBacktestSchema.safeParse({ ...valid, start: date }).success).toBe(false)
        expect(createBacktestSchema.safeParse({ ...valid, end: date }).success).toBe(false)
        expect(batchStartDatesSchema.safeParse({ startDates: ["2020-01-01", date] }).success).toBe(false)
    }
})
