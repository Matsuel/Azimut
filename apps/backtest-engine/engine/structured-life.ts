import type { AutocallableInput, AutocallableResult } from "@azimut/contracts";
import { DAY_MS, round } from "@azimut/utils";
import { aggregate, resolveUnderlyings } from "./basket";
import { levelOf } from "./structured";
import { priceAutocallable } from "./structured-mc";
import { STRUCTURED_OBSERVATIONS_PER_YEAR } from "@azimut/contracts";

// Types locaux : le contrat du produit enregistré (T-20) les remplacera, sans changer la forme des fonctions.

/** Cours de clôture d'un sous-jacent, dans l'ordre du panier ; `date` YYYY-MM-DD, `close` en devise du sous-jacent. */
export interface LifeSeries {
    symbol: string;
    closes: { date: string; close: number }[];
}

/**
 * Sort d'une observation : `PENDING` (date après `asOf`), `RECALLED` (rappel déclenché), `NOT_RECALLED` (observée, sans rappel : sous le seuil
 * ou période de non-rappel), `CANCELLED` (après un rappel). À l'échéance : `RECALLED` (≥ seuil de rappel), `PROTECTED` (entre barrière et
 * seuil, capital rendu), `LOSS` (sous la barrière, capital × niveau).
 */
export type LifeObservationStatus = "PENDING" | "RECALLED" | "NOT_RECALLED" | "CANCELLED" | "PROTECTED" | "LOSS";

export interface LifeObservation {
    /** Rang depuis l'émission (1 = première) ; l'échéance porte le rang suivant la dernière observation. */
    index: number;
    /** YYYY-MM-DD */
    date: string;
    maturity: boolean;
    /** Ratio du niveau initial : agrégat observé ; `null` tant que l'observation est à venir ou sans cours. */
    level: number | null;
    /** Ratio du niveau initial : seuil de rappel. */
    recallLevel: number;
    status: LifeObservationStatus;
}

export interface LifeFlow {
    /** YYYY-MM-DD */
    date: string;
    /** Devise du nominal : montant reçu (capital et coupons). */
    amount: number;
}

export interface ProductLife {
    /** `ONGOING` : en vie à `asOf` ; `REDEEMED` : rappelé avant l'échéance (D26) ; `MATURED` : échéance passée. */
    status: "ONGOING" | "REDEEMED" | "MATURED";
    observations: LifeObservation[];
    /** Date YYYY-MM-DD du rappel ; `null` sans rappel. */
    redeemedOn: string | null;
    /** Vrai si l'agrégat est passé sous la barrière un jour de cotation, même s'il est remonté depuis. */
    barrierTouched: boolean;
    /** Date YYYY-MM-DD du premier passage sous la barrière ; `null` sinon. */
    barrierTouchedOn: string | null;
    /** Ratio du niveau initial : dernier agrégat connu à `asOf` (ou à la fin de vie) ; `null` sans cours. */
    lastLevel: number | null;
    /** Flux déjà reçus à `asOf` : le remboursement (rappel ou échéance), au plus un. */
    paidFlows: LifeFlow[];
}

/** Dernier cours à la date ou avant ; `closes` trié par date croissante. */
function closeOn(closes: LifeSeries["closes"], date: string): number | null {
    let found: number | null = null;
    for (const entry of closes) {
        if (entry.date > date) break;
        found = entry.close;
    }
    return found;
}

/**
 * Clôture de départ de chaque sous-jacent : la dernière à la date de valeur ou avant, lue dans la même série que les cours suivants. Le `spot` saisi
 * ne sert pas ici : le fournisseur réajuste tout l'historique après un split, pas lui. Lève si l'une manque.
 */
function startCloses({ valueDate }: AutocallableInput, series: LifeSeries[]): number[] {
    return series.map(({ symbol, closes }) => {
        const start = closeOn(closes, valueDate);
        if (start === null) throw new Error(`No close for ${symbol} on or before the value date`);
        return start;
    });
}

/**
 * Rejoue un autocallable depuis son émission (`input.valueDate`) jusqu'à `asOf` (YYYY-MM-DD, fourni par l'appelant : pas d'horloge ici) avec les
 * cours reçus (D24). Le niveau d'un jour est l'agrégat du panier (`aggregate`) des clôtures rapportées à celle de la date de valeur (`startCloses`),
 * dans la même série : un split ne le change pas. Un jour sans cours reprend le dernier connu. Un seuil saisi en prix reste rapporté au `spot` de
 * l'émission. Les dates d'observation, le coupon cumulé et la date d'échéance sont ceux de `result` : le rejeu ne recalcule ni prix ni coupon.
 * La vie s'arrête au premier rappel (après la période de non-rappel) ; la barrière se surveille chaque jour de cotation jusqu'à cette fin, pas
 * seulement à l'échéance.
 * Lève si un sous-jacent n'a aucun cours à la date de valeur ou avant.
 */
export function replayProduct(input: AutocallableInput, result: AutocallableResult, series: LifeSeries[], asOf: string): ProductLife {
    const { nominal, valueDate } = input;
    const { mode, weights } = resolveUnderlyings(input);
    const recallLevel = levelOf(input.recallLevel, input.recallPrice, input.spot);
    const protectionBarrier = levelOf(input.protectionBarrier, input.protectionBarrierPrice, input.spot);
    const nonCall = input.nonCallObservations ?? 0;
    const starts = startCloses(input, series);

    // Agrégat à une date : tous les sous-jacents ont un cours à la date ou avant, sinon `null`
    const levelAt = (date: string): number | null => {
        const closes = series.map((entry) => closeOn(entry.closes, date));
        if (closes.some((close) => close === null)) return null;
        return aggregate(mode, closes.map((close, i) => close! / starts[i]!), weights);
    };

    const schedule = [
        ...result.observations.map(({ index, year, date }) => ({ index: index ?? year, date, maturity: false })),
        { index: result.observations.length + 1, date: result.maturityDate, maturity: true },
    ];

    const observations: LifeObservation[] = [];
    let redeemedOn: string | null = null;
    let outcome: LifeFlow | null = null;
    for (const { index, date, maturity } of schedule) {
        if (redeemedOn !== null) {
            observations.push({ index, date, maturity, level: null, recallLevel, status: "CANCELLED" });
            continue;
        }
        const level = date > asOf ? null : levelAt(date);
        if (level === null) {
            observations.push({ index, date, maturity, level: null, recallLevel, status: "PENDING" });
            continue;
        }
        const recalled = level >= recallLevel && (maturity || index > nonCall);
        const coupon = maturity ? result.maturityCumulativeCoupon : (result.observations.find((row) => (row.index ?? row.year) === index)?.cumulativeCoupon ?? 0);
        let status: LifeObservationStatus = recalled ? "RECALLED" : "NOT_RECALLED";
        if (maturity && !recalled) status = level >= protectionBarrier ? "PROTECTED" : "LOSS";
        if (recalled) {
            redeemedOn = date;
            outcome = { date, amount: round(nominal * (1 + coupon), 2) };
        } else if (maturity) {
            outcome = { date, amount: round(nominal * (status === "PROTECTED" ? 1 : level), 2) };
        }
        observations.push({ index, date, maturity, level: round(level, 4), recallLevel, status });
    }

    // Barrière et dernier niveau : chaque jour de cotation de l'émission à la fin de vie
    const end = redeemedOn ?? (result.maturityDate < asOf ? result.maturityDate : asOf);
    const days = [...new Set(series.flatMap(({ closes }) => closes.map(({ date }) => date)))].filter((date) => date >= valueDate && date <= end).sort();
    let barrierTouchedOn: string | null = null;
    let lastLevel: number | null = null;
    for (const day of days) {
        const level = levelAt(day);
        if (level === null) continue;
        lastLevel = level;
        if (barrierTouchedOn === null && level < protectionBarrier) barrierTouchedOn = day;
    }

    const matured = observations.at(-1)!.status !== "PENDING" && redeemedOn === null;
    return {
        status: redeemedOn !== null ? "REDEEMED" : matured ? "MATURED" : "ONGOING",
        observations,
        redeemedOn,
        barrierTouched: barrierTouchedOn !== null,
        barrierTouchedOn,
        lastLevel: lastLevel === null ? null : round(lastLevel, 4),
        paidFlows: outcome ? [outcome] : [],
    };
}

export interface ProductValue {
    /** Devise du nominal : flux déjà reçus (remboursement au rappel ou à l'échéance), 0 pour un produit en vie. */
    paid: number;
    /** Devise du nominal : juste valeur du reste de vie ; 0 une fois le produit remboursé ou échu. */
    remainingFairValue: number;
    /** Devise du nominal : flux acquis + juste valeur restante ; figée au remboursement ou à l'échéance. */
    value: number;
    /** Devise du nominal : valeur à date − nominal investi. */
    gain: number;
}

/** Jours calendaires de `from` à `to` (YYYY-MM-DD). */
const daysBetween = (from: string, to: string): number => (Date.parse(to) - Date.parse(from)) / DAY_MS;

/**
 * Valeur d'un autocallable à `asOf` (D24) = flux acquis + juste valeur restante, et gain à date (valeur − nominal). Un produit rappelé ou échu
 * vaut son remboursement, figé : aucune juste valeur restante. Un produit en vie est toujours repricé, même avant sa première observation, aux
 * conditions offertes de `result` (coupon fixe, marge cible non résolue) et aux cours à `asOf` (départ de chaque sous-jacent = clôture / clôture de
 * la date de valeur), avec les observations restantes, la période de non-rappel restante et le coupon mémoire qui compte les périodes écoulées.
 * Le temps restant vient des dates du contrat : la part écoulée de la période en cours est comptée en jours, sur sa durée réelle. À la date de valeur
 * elle est nulle et, avec la graine et les trajectoires de `result` (défaut), la valeur est le prix d'émission (à l'arrondi près du coupon publié
 * quand il vient d'une marge cible).
 * Limite : taux, spread, volatilités, dividendes et corrélations restent ceux de l'émission ; seuls les cours et le temps bougent.
 * Même entrée, même valeur. Lève comme `replayProduct`.
 */
export function valueProduct(input: AutocallableInput, result: AutocallableResult, series: LifeSeries[], asOf: string, seed = result.seed, paths = result.paths): ProductValue {
    const { nominal, valueDate } = input;
    const life = replayProduct(input, result, series, asOf);
    const paid = round(life.paidFlows.reduce((sum, { amount }) => sum + amount, 0), 2);
    if (life.status !== "ONGOING") return { paid, remainingFairValue: 0, value: paid, gain: round(paid - nominal, 2) };

    const remaining = life.observations.filter(({ status }) => status === "PENDING").length;
    const elapsed = life.observations.length - remaining;
    const perYear = STRUCTURED_OBSERVATIONS_PER_YEAR[input.observationFrequency ?? "ANNUAL"];
    const periodStart = life.observations[elapsed - 1]?.date ?? valueDate;
    const periodEnd = life.observations[elapsed]!.date;
    // Date de valeur au lendemain du jour UTC (saisie depuis un fuseau en avance) : rien n'est encore écoulé
    const periodElapsed = Math.max(0, daysBetween(periodStart, asOf) / daysBetween(periodStart, periodEnd)) / perYear;

    const starts = startCloses(input, series);
    const underlyings = resolveUnderlyings(input);
    underlyings.assets = underlyings.assets.map((asset, i) => ({ ...asset, start: (closeOn(series[i]!.closes, asOf) ?? starts[i]!) / starts[i]! }));
    const rest: AutocallableInput = {
        ...input,
        targetMargin: undefined,
        couponRate: result.couponRate ?? input.couponRate,
        maturityYears: remaining / perYear,
        nonCallObservations: Math.max(0, (input.nonCallObservations ?? 0) - elapsed),
    };
    const remainingFairValue = priceAutocallable(rest, seed, paths, underlyings, elapsed, periodElapsed).fairValue;
    return { paid, remainingFairValue, value: round(paid + remainingFairValue, 2), gain: round(paid + remainingFairValue - nominal, 2) };
}
