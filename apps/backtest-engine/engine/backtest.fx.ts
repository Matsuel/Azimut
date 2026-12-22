import type { Dividend } from "@azimut/contracts";
import { REFERENCE_CURRENCY, fxPairSymbol, rateOn } from "@azimut/utils";
import BacktestError from "../errors/backtest.error";
import type { Currencies, MarketInput, PricePoint, PriceSeries } from "../interfaces/backtest.interface";

/** Devises à convertir, sans doublon : celles des symboles qui ne cotent pas en euros. */
export const foreignCurrencies = (symbols: string[], currencies: Currencies) => [
    ...new Set(symbols.map((symbol) => currencies[symbol]).filter((currency): currency is string => !!currency && currency !== REFERENCE_CURRENCY)),
];

/** Applique `convert` à chaque point avec le taux de sa date ; un point sans taux connu est écarté. */
const convertSeries = <T extends { date: string }>(series: T[], rates: PricePoint[], convert: (point: T, rate: number) => T) =>
    series.flatMap((point) => {
        const rate = rateOn(rates, point.date);
        return rate === null ? [] : [convert(point, rate)];
    });

/**
 * Convertit en euros les cours et dividendes des symboles cotés dans une autre devise, au taux du jour (D3) :
 * `montant en euros = montant local / taux`, `taux` = unités de la devise pour 1 € (`fxRates`, une paire `EURxxx=X` par devise).
 * Les symboles cotés en euros, ou sans devise connue, restent inchangés. Un cours ou un dividende antérieur au premier taux connu
 * (au-delà de la tolérance de `rateOn`) est écarté : l'historique du symbole commence plus tard, vide si aucune date n'a de taux.
 *
 * Lève `BacktestError` « No market data for EURxxx=X » si le taux d'une devise manque.
 */
export function toReferenceCurrency({ prices, dividends }: MarketInput, currencies: Currencies, fxRates: PriceSeries): MarketInput {
    const ratesFor = (symbol: string): PricePoint[] | null => {
        const currency = currencies[symbol];
        if (!currency || currency === REFERENCE_CURRENCY) return null;
        const rates = fxRates[fxPairSymbol(currency)];
        if (!rates?.length) throw new BacktestError("NO_MARKET_DATA", `No market data for ${fxPairSymbol(currency)}`);
        return rates;
    };

    const convertedPrices: PriceSeries = {};
    for (const [symbol, series] of Object.entries(prices)) {
        const rates = ratesFor(symbol);
        convertedPrices[symbol] = rates ? convertSeries(series, rates, ({ date, close }, rate) => ({ date, close: close / rate })) : series;
    }

    const convertedDividends: Record<string, Dividend[]> = {};
    for (const [symbol, series] of Object.entries(dividends)) {
        const rates = ratesFor(symbol);
        convertedDividends[symbol] = rates ? convertSeries(series, rates, ({ date, amount }, rate) => ({ date, amount: amount / rate })) : series;
    }

    return { prices: convertedPrices, dividends: convertedDividends };
}
