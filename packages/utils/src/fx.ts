import { DAY_MS } from "./period";

/** Devise de référence : les versements, valeurs et rendements sont en euros. */
export const REFERENCE_CURRENCY = "EUR";

/** Symbole yahoo de la paire qui cote 1 € en `currency` (`EURUSD=X` = dollars par euro). */
export const fxPairSymbol = (currency: string) => `${REFERENCE_CURRENCY}${currency}=X`;

// Jours calendaires que le premier taux couvre avant sa date : un départ un week-end ou un jour férié n'a pas encore de taux
const FIRST_RATE_LOOKBACK_DAYS = 7;

/**
 * Taux du jour `date` : dernier taux connu à cette date, ou le premier de la série si `date` le précède de 7 jours au plus.
 * `null` plus tôt : aucun taux n'est connu, l'appelant écarte la date. `rates` triés par date, non vide.
 */
export function rateOn(rates: { date: string; close: number }[], date: string): number | null {
    let low = 0;
    let high = rates.length;
    while (low < high) {
        const middle = (low + high) >> 1;
        if (rates[middle]!.date <= date) low = middle + 1;
        else high = middle;
    }
    if (low > 0) return rates[low - 1]!.close;
    const first = rates[0]!;
    return Date.parse(first.date) - Date.parse(date) <= FIRST_RATE_LOOKBACK_DAYS * DAY_MS ? first.close : null;
}
