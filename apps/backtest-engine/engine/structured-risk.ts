import type { StructuredInput, StructuredResult, StructuredRisk } from "@azimut/contracts";
import { round } from "@azimut/utils";
import { AUTOCALL_PATHS } from "../constants/pricing.constants";
import { resolveUnderlyings, type Underlyings } from "./basket";
import { levelOf, vanillaOptions } from "./structured";
import { priceAutocallable } from "./structured-mc";

/** Hausse du sous-jacent du delta (0,01 = +1 %), du vega (0,01 = +1 point de volatilité) et de la corrélation (0,1 = +10 points). */
const SPOT_BUMP = 0.01;
const VOLATILITY_BUMP = 0.01;
const CORRELATION_BUMP = 0.1;

/** Valeur du produit pour des sous-jacents donnés, aux conditions offertes de `result` (coupon ou participation) : la marge cible n'est pas résolue à nouveau. */
function fairValueFn(input: StructuredInput, result: StructuredResult, seed: number): (underlyings: Underlyings) => number {
    if (input.product === "CAPITAL_GUARANTEED" && result.product === "CAPITAL_GUARANTEED") {
        const strike = levelOf(input.callStrike, input.callStrikePrice, input.spot);
        const zeroCoupon = result.bricks.find(({ type }) => type === "ZERO_COUPON")!.value;
        return (underlyings) => zeroCoupon + result.participation * vanillaOptions(input, strike, seed, underlyings).call;
    }
    if (input.product === "REVERSE_CONVERTIBLE" && result.product === "REVERSE_CONVERTIBLE") {
        const strike = levelOf(input.putStrike, input.putStrikePrice, input.spot);
        const bond = result.bricks.find(({ type }) => type === "BOND")!.value;
        return (underlyings) => bond - vanillaOptions(input, strike, seed, underlyings).put;
    }
    if (input.product === "AUTOCALLABLE" && result.product === "AUTOCALLABLE") {
        const fixed = { ...input, targetMargin: undefined, couponRate: result.couponRate ?? input.couponRate };
        return (underlyings) => priceAutocallable(fixed, seed, AUTOCALL_PATHS, underlyings).fairValue;
    }
    throw new Error("Result does not match the product of the input");
}

/**
 * Corrélations augmentées de `CORRELATION_BUMP` en moyenne hors diagonale : mélange `(1 − t)·ρ + t·1` avec la matrice de corrélation 1, où `t`
 * vaut le bump divisé par l'écart moyen à 1 (plafonné à 1). Un mélange de deux matrices semi-définies positives l'est aussi : ajouter
 * 0,1 à chaque coefficient peut, lui, produire une matrice invalide que `cholesky` accepterait à tort.
 */
function correlationBumped(correlations: number[][]): number[][] {
    const size = correlations.length;
    let sum = 0;
    for (let i = 0; i < size; i++) for (let j = 0; j < size; j++) if (i !== j) sum += correlations[i]![j]!;
    const t = Math.min(CORRELATION_BUMP / (1 - sum / (size * (size - 1))), 1);
    return correlations.map((row, i) => row.map((value, j) => (i === j ? value : value + t * (1 - value))));
}

/**
 * Risque du produit (D20) par bump and reprice : delta (+1 % d'un sous-jacent), vega (+1 point de sa volatilité) et sensibilité à la
 * corrélation (+10 points en moyenne entre sous-jacents), chacun en EUR, le reste inchangé. Les conditions offertes sont celles de `result`
 * (une marge cible ne se résout pas à nouveau, sinon la valeur resterait constante) et chaque reprice rejoue les mêmes tirages (même
 * `seed`, même nombre de trajectoires) : l'écart ne mesure que le bump. Marge nette = marge − coût de couverture saisi. Pure ;
 * `correlationSensitivity` vaut `null` pour un sous-jacent unique (D31).
 */
export function structuredRisk(input: StructuredInput, result: StructuredResult, seed: number): StructuredRisk {
    const base = resolveUnderlyings(input);
    const fairValueAt = fairValueFn(input, result, seed);
    const baseValue = fairValueAt(base);
    const bumpAsset = (index: number, change: (asset: Underlyings["assets"][number]) => Underlyings["assets"][number]): number =>
        fairValueAt({ ...base, assets: base.assets.map((asset, i) => (i === index ? change(asset) : asset)) }) - baseValue;

    const symbols = input.basket ? input.basket.underlyings.map(({ symbol }) => symbol) : [input.underlying];
    const underlyings = base.assets.map((_, index) => ({
        symbol: symbols[index]!,
        delta: round(bumpAsset(index, (asset) => ({ ...asset, start: (asset.start ?? 1) * (1 + SPOT_BUMP) })), 2),
        vega: round(bumpAsset(index, (asset) => ({ ...asset, volatility: asset.volatility + VOLATILITY_BUMP })), 2),
    }));
    const bumped = base.assets.length > 1 ? fairValueAt({ ...base, correlations: correlationBumped(base.correlations) }) : null;

    const hedgingCost = round((input.hedgingCost ?? 0) * input.nominal, 2);
    const netMargin = round(result.margin - hedgingCost, 2);
    return {
        underlyings,
        correlationSensitivity: bumped === null ? null : round(bumped - baseValue, 2),
        hedgingCost,
        netMargin,
        netMarginRatio: round(netMargin / result.clientPrice, 4),
    };
}
