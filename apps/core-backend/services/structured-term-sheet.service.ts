import type { StructuredInput, StructuredProductDto, StructuredResult, StructuredStress, StructuredStressId, TermSheet, TermSheetRisk, TermSheetRiskCode } from "@azimut/contracts"
import { TERM_SHEET_RISKS } from "../constants/structured.constants"

/** Scénario de stress à la plus forte baisse de valeur parmi les calculés ; `null` sans stress, ou si aucun ne baisse la valeur. */
export function worstStress(stress: StructuredStress | undefined): { id: StructuredStressId; changeRatio: number } | null {
    let worst: { id: StructuredStressId; changeRatio: number } | null = null
    for (const { id, status, changeRatio } of stress?.scenarios ?? []) {
        if (status === "OK" && changeRatio !== null && changeRatio < 0 && (worst === null || changeRatio < worst.changeRatio)) worst = { id, changeRatio }
    }
    return worst
}

/** Niveau en ratio du niveau initial : le prix saisi rapporté au cours s'il y en a un, sinon le ratio. */
const levelOf = (ratio: number, price: number | undefined, spot: number | undefined): number => (price === undefined || spot === undefined ? ratio : price / spot)

/** Niveau sous lequel le capital est exposé : strike du put vendu (reverse convertible) ou barrière de protection (autocallable) ; `null` pour un capital garanti. */
function lossLevel(input: StructuredInput): number | null {
    if (input.product === "REVERSE_CONVERTIBLE") return levelOf(input.putStrike, input.putStrikePrice, input.spot)
    if (input.product === "AUTOCALLABLE") return levelOf(input.protectionBarrier, input.protectionBarrierPrice, input.spot)
    return null
}

/** Valeurs chiffrées d'un risque, ou `null` quand sa condition n'est pas remplie (le risque est alors omis de la fiche). */
function riskParams(code: TermSheetRiskCode, input: StructuredInput, result: StructuredResult): TermSheetRisk["params"] | null {
    const stress = result.stress?.scenarios
    switch (code) {
        case "EARLY_EXIT": {
            const worst = worstStress(result.stress)
            return worst && { change: worst.changeRatio }
        }
        case "RATE_RISE": {
            const rate = stress?.find(({ id }) => id === "RATE")
            return rate?.status === "OK" && rate.changeRatio !== null && rate.changeRatio < 0 ? { change: rate.changeRatio } : null
        }
        case "CAPPED_PARTICIPATION":
            return result.product === "CAPITAL_GUARANTEED" && result.participation < 1 ? { participation: result.participation } : null
        case "CAPITAL_PROTECTION_AT_MATURITY":
            return input.product === "CAPITAL_GUARANTEED" ? { guarantee: input.guarantee } : null
        case "LOSS_BELOW_BARRIER": {
            const level = lossLevel(input)
            return level === null ? null : { level }
        }
        case "DIVIDENDS_NOT_RECEIVED": {
            const yields = input.basket ? input.basket.underlyings.map(({ dividendYield }) => dividendYield) : [input.dividendYield]
            return yields.some((dividendYield) => dividendYield > 0) ? {} : null
        }
        case "ISSUER_CREDIT":
        case "EARLY_RECALL":
            return {}
    }
}

/**
 * Term sheet d'un produit enregistré avec résultat (22, D5, D7) : caractéristiques, dernier résultat et risques à connaître, en codes
 * (`TERM_SHEET_RISKS`, dans l'ordre d'affichage). Rien n'est recalculé : le stress et la performance sont ceux du résultat, absents d'un
 * résultat antérieur (D6), auquel cas les risques qui en dépendent sont omis. Pur ; le web écrit les phrases.
 */
export function buildTermSheet({ id, name, status, issueDate, input }: Pick<StructuredProductDto, "id" | "name" | "status" | "issueDate" | "input">, result: StructuredResult): TermSheet {
    const risks = TERM_SHEET_RISKS[input.product].flatMap((code): TermSheetRisk[] => {
        const params = riskParams(code, input, result)
        return params === null ? [] : [{ code, params }]
    })
    return { id, name, status, issueDate, input, result, worstStress: worstStress(result.stress)?.id ?? null, risks }
}
