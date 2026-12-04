import type { StructuredInput, StructuredResult } from "@azimut/contracts";
import { AUTOCALL_PATHS } from "../constants/pricing.constants";
import type { Underlyings } from "./basket";
import { discountFactor, fundingRate, levelOf, vanillaOptions } from "./structured";
import { priceAutocallable } from "./structured-mc";

/**
 * Valeur du produit (devise du nominal) pour des sous-jacents donnés, aux conditions offertes de `result` (coupon ou participation) : la
 * marge cible n'est pas résolue à nouveau, sinon la valeur resterait constante. Le zéro-coupon et l'obligation sont recalculés depuis `input`
 * (un taux ou une échéance décalés les déplacent), pas lus dans les briques arrondies de `result`. Chaque appel rejoue les mêmes tirages
 * (même `seed`, mêmes trajectoires) : l'écart entre deux appels ne mesure que ce qui a changé. `elapsed` : observations déjà passées
 * d'un autocallable dont `input` est le reste de vie (coupon mémoire). Lève si `result` n'est pas celui du produit de `input`.
 */
export function offeredFairValue(input: StructuredInput, result: StructuredResult, seed: number, elapsed = 0): (underlyings: Underlyings) => number {
    if (input.product === "CAPITAL_GUARANTEED" && result.product === "CAPITAL_GUARANTEED") {
        const strike = levelOf(input.callStrike, input.callStrikePrice, input.spot);
        const zeroCoupon = input.guarantee * input.nominal * discountFactor(fundingRate(input), input.maturityYears);
        return (underlyings) => zeroCoupon + result.participation * vanillaOptions(input, strike, seed, underlyings).call;
    }
    if (input.product === "REVERSE_CONVERTIBLE" && result.product === "REVERSE_CONVERTIBLE") {
        const strike = levelOf(input.putStrike, input.putStrikePrice, input.spot);
        const funding = fundingRate(input);
        let annuity = 0;
        for (let year = 1; year <= input.maturityYears; year++) annuity += discountFactor(funding, year);
        const bond = input.nominal * (discountFactor(funding, input.maturityYears) + (result.couponRate ?? input.couponRate ?? 0) * annuity);
        return (underlyings) => bond - vanillaOptions(input, strike, seed, underlyings).put;
    }
    if (input.product === "AUTOCALLABLE" && result.product === "AUTOCALLABLE") {
        const fixed = { ...input, targetMargin: undefined, couponRate: result.couponRate ?? input.couponRate };
        return (underlyings) => priceAutocallable(fixed, seed, AUTOCALL_PATHS, underlyings, elapsed).fairValue;
    }
    throw new Error("Result does not match the product of the input");
}
