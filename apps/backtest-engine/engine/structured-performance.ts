import { STRUCTURED_OBSERVATIONS_PER_YEAR, STRUCTURED_PERFORMANCE_IDS, type StructuredInput, type StructuredPerformanceRow, type StructuredResult } from "@azimut/contracts";
import { round } from "@azimut/utils";
import { STRUCTURED_PERFORMANCE_CHANGES } from "../constants/pricing.constants";
import { levelOf } from "./structured";

/**
 * Remboursement (devise du nominal, non actualisé) et durée en années pour un niveau final `level` de chaque sous-jacent, en ratio du
 * niveau initial. Un panier porte le même niveau sur chaque sous-jacent : tout agrégat vaut alors `level`. Un autocallable est rejoué sur une
 * trajectoire plate à ce niveau (D4) : rappelé dès la première observation permise (après la période de non-rappel) si `level` atteint le seuil,
 * sinon remboursé à l'échéance, capital protégé au-dessus de la barrière.
 */
function redemptionAt(input: StructuredInput, result: StructuredResult, level: number): { redemption: number; years: number } {
    const { nominal, maturityYears } = input;
    if (input.product === "CAPITAL_GUARANTEED" && result.product === "CAPITAL_GUARANTEED") {
        const strike = levelOf(input.callStrike, input.callStrikePrice, input.spot);
        return { redemption: nominal * (input.guarantee + result.participation * Math.max(level - strike, 0)), years: maturityYears };
    }
    if (input.product === "REVERSE_CONVERTIBLE" && result.product === "REVERSE_CONVERTIBLE") {
        const strike = levelOf(input.putStrike, input.putStrikePrice, input.spot);
        return { redemption: nominal * (1 + (result.couponRate ?? 0) * maturityYears - Math.max(strike - level, 0)), years: maturityYears };
    }
    if (input.product === "AUTOCALLABLE" && result.product === "AUTOCALLABLE") {
        const recall = levelOf(input.recallLevel, input.recallPrice, input.spot);
        const protection = levelOf(input.protectionBarrier, input.protectionBarrierPrice, input.spot);
        const step = 1 / STRUCTURED_OBSERVATIONS_PER_YEAR[input.observationFrequency ?? "ANNUAL"];
        const coupon = result.couponRate ?? 0;
        // Coupon de la période du rappel : toutes les périodes écoulées avec mémoire (défaut), la seule période courante sans
        const couponYears = (years: number) => ((input.memoryCoupon ?? true) ? years : step);
        if (level >= recall) {
            const years = ((input.nonCallObservations ?? 0) + 1) * step;
            return { redemption: nominal * (1 + coupon * couponYears(years)), years };
        }
        return { redemption: nominal * (level >= protection ? 1 : level), years: maturityYears };
    }
    throw new Error("Result does not match the product of the input");
}

/**
 * Scénarios de performance à l'échéance (22, D4), du plus défavorable au plus favorable : sous-jacent final −20 %, +10 %, +40 %. Chaque ligne
 * donne le remboursement et le rendement annuel composé du nominal sur la durée détenue. Déterministe, sans simulation ; ce ne sont pas des
 * prévisions.
 */
export function structuredPerformance(input: StructuredInput, result: StructuredResult): StructuredPerformanceRow[] {
    return STRUCTURED_PERFORMANCE_IDS.map((id) => {
        const underlyingChange = STRUCTURED_PERFORMANCE_CHANGES[id];
        const { redemption, years } = redemptionAt(input, result, 1 + underlyingChange);
        const annualReturn = redemption > 0 ? (redemption / input.nominal) ** (1 / years) - 1 : -1;
        return { id, underlyingChange, years, redemption: round(redemption, 2), annualReturn: round(annualReturn, 4) };
    });
}
