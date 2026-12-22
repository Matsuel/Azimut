import { afterEach, expect, setSystemTime, test } from "bun:test"
import { BACKTEST_MAX_AMOUNT, BACKTEST_MAX_DAYS_AHEAD, BACKTEST_MIN_DATE } from "@azimut/contracts"
import { createTranslator } from "next-intl"
import en from "../messages/en.json"
import { MAX_ALLOCATIONS, MAX_AMOUNT, MAX_DAYS_AHEAD, MIN_DATE } from "../src/features/backtest/constants"
import { createBacktestFormSchema, createQuickBacktestFormSchema } from "../src/features/backtest/schema"
import type { BacktestTranslator } from "../src/features/backtest/utils"

afterEach(() => {
    setSystemTime()
})

const t = createTranslator({ locale: "en", messages: en, namespace: "backtest" }) as unknown as BacktestTranslator

// Allocation de `count` actifs dont les poids totalisent 100
const form = (count: number) => ({
    name: "Test",
    investmentMode: "LUMP_SUM",
    allocations: Array.from({ length: count }, (_, i) => ({
        symbol: `S${i}`,
        weight: i === 0 ? 100 - (count - 1) : 1,
    })),
    start: new Date("2024-01-01"),
    end: new Date("2024-12-31"),
    initialAmount: 1000,
    rebalanceFrequency: "NONE",
    fee: 0.1,
    multipleStarts: false,
    extraStartDates: [],
})

test("le formulaire accepte jusqu'à MAX_ALLOCATIONS actifs et refuse au-delà avec un message traduit", () => {
    const schema = createBacktestFormSchema(t)

    expect(schema.safeParse(form(MAX_ALLOCATIONS)).success).toBe(true)
    const result = schema.safeParse(form(MAX_ALLOCATIONS + 1))
    expect(result.success).toBe(false)
    expect(result.error?.issues.map((issue) => issue.message)).toContain(`At most ${MAX_ALLOCATIONS} assets`)
})

const batchForm = (extra: string[], multipleStarts = true) => ({
    ...form(1),
    multipleStarts,
    extraStartDates: extra.map((date) => ({ date: new Date(date) })),
})

test("lot de départs : accepte 2 à 10 dates distinctes avant la fin, refuse sinon", () => {
    const schema = createBacktestFormSchema(t)

    expect(schema.safeParse(batchForm(["2024-03-01"])).success).toBe(true)
    expect(schema.safeParse(batchForm([])).success).toBe(false)
    expect(schema.safeParse(batchForm(["2024-01-01"])).success).toBe(false)
    expect(schema.safeParse(batchForm(["2025-03-01"])).success).toBe(false)
    const tooMany = Array.from({ length: 10 }, (_, i) => `2024-02-${String(i + 1).padStart(2, "0")}`)
    expect(schema.safeParse(batchForm(tooMany)).success).toBe(false)
})

test("hors lot, les dates supplémentaires saisies sont ignorées", () => {
    const parsed = createBacktestFormSchema(t).parse(batchForm(["2025-03-01"], false))

    expect(parsed.extraStartDates).toEqual([])
})

// Les bornes sont recopiées (le web n'importe pas les contrats à l'exécution) : elles restent celles que le backend impose
test("bornes de saisie identiques à celles des contrats", () => {
    expect({ MIN_DATE, MAX_DAYS_AHEAD, MAX_AMOUNT }).toEqual({
        MIN_DATE: BACKTEST_MIN_DATE,
        MAX_DAYS_AHEAD: BACKTEST_MAX_DAYS_AHEAD,
        MAX_AMOUNT: BACKTEST_MAX_AMOUNT,
    })
})

const errorsOf = (values: object, schema = createBacktestFormSchema(t)) =>
    schema.safeParse(values).error?.issues.map(({ path, message }) => [path.join("."), message]) ?? []

test("dates hors bornes : refusées sous leur champ, dans les deux formulaires", () => {
    setSystemTime(new Date(2026, 11, 22, 12))
    const early = { ...form(1), start: new Date(1899, 11, 30) }
    const late = { ...form(1), end: new Date(2026, 11, 25) }

    expect(errorsOf(early)).toEqual([["start", "Not before 01/01/1900"]])
    expect(errorsOf(late)).toEqual([["end", "Tomorrow at the latest"]])
    expect(errorsOf(early, createQuickBacktestFormSchema(t) as never)).toEqual([["start", "Not before 01/01/1900"]])
    expect(errorsOf(late, createQuickBacktestFormSchema(t) as never)).toEqual([["end", "Tomorrow at the latest"]])
    expect(errorsOf(batchForm(["1850-01-01"]))).toEqual([["extraStartDates.0.date", "Not before 01/01/1900"]])
    // Bornes comprises : 1er janvier 1900, aujourd'hui (valeur par défaut du test rapide) et demain
    expect(errorsOf({ ...form(1), start: new Date(1900, 0, 1), end: new Date() })).toEqual([])
    expect(errorsOf({ ...form(1), end: new Date(2026, 11, 23) })).toEqual([])
})

test("montant au-delà du maximum : refusé ; un versement masqué (hors RECURRING) ne bloque pas l'envoi", () => {
    const over = MAX_AMOUNT + 1
    const recurring = { ...form(1), investmentMode: "RECURRING" }

    expect(errorsOf({ ...form(1), initialAmount: over })).toEqual([["initialAmount", "At most 1,000,000,000"]])
    expect(errorsOf({ ...recurring, recurringAmount: over })).toEqual([["recurringAmount", "At most 1,000,000,000"]])
    expect(errorsOf({ ...recurring, initialAmount: MAX_AMOUNT, recurringAmount: MAX_AMOUNT })).toEqual([])
    expect(errorsOf({ ...form(1), recurringAmount: over })).toEqual([])
})
