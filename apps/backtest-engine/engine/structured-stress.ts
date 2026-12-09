import { STRUCTURED_OBSERVATIONS_PER_YEAR, STRUCTURED_STRESS_IDS, type StructuredInput, type StructuredResult, type StructuredStress, type StructuredStressRow } from "@azimut/contracts";
import { round } from "@azimut/utils";
import { STRUCTURED_STRESS } from "../constants/pricing.constants";
import { resolveUnderlyings, type Underlyings } from "./basket";
import { offeredFairValue } from "./structured-reprice";

/** Produit vieilli de `STRUCTURED_STRESS.years` an, jamais rappelé : reste de vie raccourci, période de non-rappel entamée, observations écoulées comptées pour le coupon mémoire. `null` si l'échéance est d'un an ou moins. */
function aged(input: StructuredInput): { input: StructuredInput; elapsed: number } | null {
    const { years } = STRUCTURED_STRESS;
    if (input.maturityYears <= years) return null;
    const rest = { ...input, maturityYears: input.maturityYears - years };
    if (rest.product !== "AUTOCALLABLE") return { input: rest, elapsed: 0 };
    const perYear = STRUCTURED_OBSERVATIONS_PER_YEAR[rest.observationFrequency ?? "ANNUAL"];
    const elapsed = years * perYear;
    return { input: { ...rest, nonCallObservations: Math.max(0, (rest.nonCallObservations ?? 0) - elapsed) }, elapsed };
}

/**
 * Stress du produit (22, D1, D3) : quatre chocs, un à la fois, repricés aux conditions offertes de `result` (coupon ou participation,
 * `offeredFairValue`) sur les mêmes tirages que le risque : marché −30 % (chaque sous-jacent), volatilité +10 points, taux +1 point,
 * +1 an écoulé. Le prix est la valeur à revendre avant l'échéance ; un reverse convertible y ajoute les coupons déjà versés
 * (`couponRate × nominal` par an écoulé), que son porteur a encaissés. Variation = prix − juste valeur de `result`. Le passage du
 * temps d'un produit à échéance d'un an ou moins est `UNAVAILABLE` (prix et variations `null`), jamais une erreur. Pure ; la volatilité d'un
 * panier est publiée en moyenne simple.
 */
export function structuredStress(input: StructuredInput, result: StructuredResult, seed: number): StructuredStress {
    const reference = result.fairValue;
    const base = resolveUnderlyings(input);
    const shift = (change: (asset: Underlyings["assets"][number]) => Underlyings["assets"][number]): Underlyings => ({ ...base, assets: base.assets.map(change) });
    const averageVolatility = (underlyings: Underlyings) => underlyings.assets.reduce((sum, { volatility }) => sum + volatility, 0) / underlyings.assets.length;

    const row = (id: StructuredStressRow["id"], shock: number, value: number, extra: Pick<StructuredStressRow, "from" | "to"> = {}): StructuredStressRow => {
        const price = round(value, 2);
        return { id, status: "OK", shock, ...extra, price, change: round(price - reference, 2), changeRatio: round((price - reference) / reference, 4) };
    };

    const baseValue = offeredFairValue(input, result, seed);
    const volatile = shift((asset) => ({ ...asset, volatility: asset.volatility + STRUCTURED_STRESS.volatility }));
    const ratePriced = offeredFairValue({ ...input, rate: input.rate + STRUCTURED_STRESS.rate }, result, seed);
    const scenarios = [
        row("MARKET", STRUCTURED_STRESS.market, baseValue(shift((asset) => ({ ...asset, start: (asset.start ?? 1) * (1 + STRUCTURED_STRESS.market) })))),
        row("VOLATILITY", STRUCTURED_STRESS.volatility, baseValue(volatile), { from: round(averageVolatility(base), 4), to: round(averageVolatility(volatile), 4) }),
        row("RATE", STRUCTURED_STRESS.rate, ratePriced(base), { from: round(input.rate, 6), to: round(input.rate + STRUCTURED_STRESS.rate, 6) }),
    ];

    const later = aged(input);
    if (later === null) {
        scenarios.push({ id: "TIME", status: "UNAVAILABLE", shock: STRUCTURED_STRESS.years, price: null, change: null, changeRatio: null });
    } else {
        const paidCoupons = result.product === "REVERSE_CONVERTIBLE" ? (result.couponRate ?? 0) * input.nominal * STRUCTURED_STRESS.years : 0;
        scenarios.push(row("TIME", STRUCTURED_STRESS.years, offeredFairValue(later.input, result, seed, later.elapsed)(base) + paidCoupons));
    }
    return { reference, scenarios: STRUCTURED_STRESS_IDS.map((id) => scenarios.find((scenario) => scenario.id === id)!) };
}
