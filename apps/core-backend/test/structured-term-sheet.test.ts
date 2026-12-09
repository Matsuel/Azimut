import { expect, test } from "bun:test"
import type { StructuredInput, StructuredResult, StructuredStress } from "@azimut/contracts"
import { buildTermSheet, worstStress } from "../services/structured-term-sheet.service"

const product = (input: StructuredInput) => ({ id: "s1", name: "Produit", status: "ISSUED" as const, issueDate: "2026-11-27", input })
const common = { underlying: "AIR.PA", nominal: 1000, maturityYears: 5, rate: 0.03, volatility: 0.2, dividendYield: 0.02, valueDate: "2026-11-27" }
const guaranteed: StructuredInput = { product: "CAPITAL_GUARANTEED", ...common, guarantee: 1, callStrike: 1 }
const convertible: StructuredInput = { product: "REVERSE_CONVERTIBLE", ...common, couponRate: 0.06, putStrike: 1 }
const autocall: StructuredInput = { product: "AUTOCALLABLE", ...common, couponRate: 0.06, recallLevel: 1, protectionBarrier: 0.6 }

const row = (id: "MARKET" | "VOLATILITY" | "RATE" | "TIME", changeRatio: number | null, status: "OK" | "UNAVAILABLE" = "OK") => ({ id, status, shock: 0, price: changeRatio === null ? null : 900, change: changeRatio === null ? null : -10, changeRatio })
const stress = (market: number, rate: number, time: number | null = 0.01): StructuredStress => ({
    reference: 960,
    scenarios: [row("MARKET", market), row("VOLATILITY", 0.02), row("RATE", rate), row("TIME", time, time === null ? "UNAVAILABLE" : "OK")],
})
const result = (over: object): StructuredResult => ({ product: "CAPITAL_GUARANTEED", participation: 0.72, fairValue: 960, ...over }) as never
const codes = (input: StructuredInput, over: object) => buildTermSheet(product(input), result(over)).risks.map(({ code }) => code)

test("pire stress : la plus forte baisse parmi les scénarios calculés, null si aucun ne baisse la valeur", () => {
    expect(worstStress(stress(-0.096, -0.048))).toEqual({ id: "MARKET", changeRatio: -0.096 })
    expect(worstStress(stress(-0.01, -0.048))?.id).toBe("RATE")
    expect(worstStress({ reference: 960, scenarios: [row("MARKET", 0.03), row("TIME", null, "UNAVAILABLE")] })).toBeNull()
    expect(worstStress(undefined)).toBeNull()
})

test("capital garanti : risques dans l'ordre d'affichage, avec leurs valeurs chiffrées", () => {
    const sheet = buildTermSheet(product(guaranteed), result({ stress: stress(-0.096, -0.048) }))

    expect(sheet.worstStress).toBe("MARKET")
    expect(sheet.risks).toEqual([
        { code: "EARLY_EXIT", params: { change: -0.096 } },
        { code: "ISSUER_CREDIT", params: {} },
        { code: "CAPPED_PARTICIPATION", params: { participation: 0.72 } },
        { code: "DIVIDENDS_NOT_RECEIVED", params: {} },
        { code: "RATE_RISE", params: { change: -0.048 } },
        { code: "CAPITAL_PROTECTION_AT_MATURITY", params: { guarantee: 1 } },
    ])
})

test("la fiche reprend le produit et le résultat tels quels, sans rien recalculer", () => {
    const stored = result({ stress: stress(-0.1, -0.05) })
    const sheet = buildTermSheet(product(guaranteed), stored)

    expect(sheet).toMatchObject({ id: "s1", name: "Produit", status: "ISSUED", issueDate: "2026-11-27", input: guaranteed })
    expect(sheet.result).toBe(stored)
})

test("résultat antérieur sans stress : pas de pire stress, EARLY_EXIT et RATE_RISE omis, le reste demeure", () => {
    const sheet = buildTermSheet(product(guaranteed), result({}))

    expect(sheet.worstStress).toBeNull()
    expect(sheet.risks.map(({ code }) => code)).toEqual(["ISSUER_CREDIT", "CAPPED_PARTICIPATION", "DIVIDENDS_NOT_RECEIVED", "CAPITAL_PROTECTION_AT_MATURITY"])
})

test("conditions : participation pleine, taux sans effet négatif, sous-jacent sans dividende", () => {
    const noDividend = { ...guaranteed, dividendYield: 0 } as StructuredInput
    expect(codes(noDividend, { participation: 1, stress: stress(-0.1, 0.02) })).toEqual(["EARLY_EXIT", "ISSUER_CREDIT", "CAPITAL_PROTECTION_AT_MATURITY"])
})

test("panier : un seul sous-jacent à dividende suffit", () => {
    const asset = (dividendYield: number) => ({ symbol: "A", spot: 100, volatility: 0.2, dividendYield })
    const basket = (yields: number[]) => ({ ...guaranteed, dividendYield: 0, basket: { mode: "WORST_OF" as const, underlyings: yields.map(asset), correlations: [[1, 0.5], [0.5, 1]] } }) as StructuredInput

    expect(codes(basket([0, 0.02]), { participation: 1 })).toContain("DIVIDENDS_NOT_RECEIVED")
    expect(codes(basket([0, 0]), { participation: 1 })).not.toContain("DIVIDENDS_NOT_RECEIVED")
})

test("reverse convertible et autocallable : perte sous le strike ou la barrière, rappel anticipé pour l'autocallable seul", () => {
    const withPrice = { ...autocall, spot: 5000, protectionBarrierPrice: 3000 } as StructuredInput

    expect(buildTermSheet(product(convertible), result({ product: "REVERSE_CONVERTIBLE" })).risks).toContainEqual({ code: "LOSS_BELOW_BARRIER", params: { level: 1 } })
    expect(codes(convertible, { product: "REVERSE_CONVERTIBLE" })).not.toContain("EARLY_RECALL")
    expect(buildTermSheet(product(autocall), result({ product: "AUTOCALLABLE" })).risks).toContainEqual({ code: "LOSS_BELOW_BARRIER", params: { level: 0.6 } })
    expect(codes(autocall, { product: "AUTOCALLABLE" })).toContain("EARLY_RECALL")
    // Niveau saisi en prix : rapporté au cours
    expect(buildTermSheet(product(withPrice), result({ product: "AUTOCALLABLE" })).risks).toContainEqual({ code: "LOSS_BELOW_BARRIER", params: { level: 0.6 } })
})
