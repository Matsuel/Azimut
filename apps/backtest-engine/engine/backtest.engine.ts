import type { EquityPoint } from "@azimut/contracts";
import { periodKey, round } from "@azimut/utils";
import { foreignCurrencies, toReferenceCurrency } from "./backtest.fx";
import { createPortfolio } from "./backtest.portfolio";
import { rollingSummary } from "./backtest.rolling";
import BacktestError from "../errors/backtest.error";
import type { BacktestOutcome, BacktestParams, MarketExtras, MarketInput, PriceSeries, TwrPoint } from "../interfaces/backtest.interface";
import { annualizedReturn, annualizedVolatility, createDrawdownTracker, RISK_FREE_RATE, sharpeRatio, TWR_BASE } from "./backtest.utils";

// Une simulation, avec l'indice TWR dont `fullOutcome` tire les fenêtres glissantes (publiées pour la seule stratégie)
type Simulation = Omit<
    BacktestOutcome,
    "lumpSumComparison" | "benchmark" | "executionRule" | "riskFreeRate" | "returnBreakdown" | "priceReturn" | "dividendGain" | "rollingSummary"
> & { twr: TwrPoint[] };

const roundOrNull = (ratio: number | null) => (ratio === null ? null : round(ratio, 6));

/** Écart stratégie − benchmark arrondi comme un ratio ; null si l'une des deux métriques est null. */
const excess = (strategy: number | null, benchmark: number | null) =>
    strategy === null || benchmark === null ? null : round(strategy - benchmark, 6);

/**
 * Calendrier partagé par les simulations d'un backtest : jours de cotation des symboles de l'allocation (`YYYY-MM-DD`,
 * triés), à partir du premier jour où l'allocation et `alignedSymbols` (le benchmark) ont tous un cours. Les jours où seul
 * le benchmark cote n'en font pas partie : ils ajouteraient à la stratégie des points plats qui baisseraient sa volatilité.
 * Le benchmark peut donc retarder le départ de la stratégie (premier cours du benchmark postérieur au sien).
 *
 * Lève `BacktestError` « No market data for <symbol> » si un symbole n'a aucun cours.
 */
function buildCalendar(prices: PriceSeries, strategySymbols: string[], alignedSymbols: string[]): string[] {
    const firstDates = [...strategySymbols, ...alignedSymbols].map((symbol) => {
        const first = prices[symbol]?.[0];
        if (!first) throw new BacktestError("NO_MARKET_DATA", `No market data for ${symbol}`);
        return first.date;
    });
    const start = firstDates.sort().at(-1)!;
    return [...new Set(strategySymbols.flatMap((symbol) => prices[symbol]!.map((point) => point.date)))].filter((date) => date >= start).sort();
}

/**
 * Simule un portefeuille aux poids cibles de `allocations`, jour de cotation par jour de cotation.
 *
 * - Calendrier : `dates` (`buildCalendar`) ; deux simulations au même calendrier ont exactement les mêmes dates.
 *   Un cours manquant un jour du calendrier est reporté du dernier jour connu.
 * - Versements : `initialAmount` le premier jour, puis `recurringAmount` au premier jour de chaque période (DCA).
 * - Exécution : achat au cours de clôture du jour du versement, réparti selon `weight` (ratio, somme = 1),
 *   frais prélevés sur chaque ordre : 10 000 € en 60/40 ⇒ ordres de 6 000 € et 4 000 €, frais compris.
 * - Rebalancement (D7) : au premier jour de cotation de chaque période de `rebalanceFrequency`, hors premier jour,
 *   après le versement du jour. Écarts mesurés au cours du jour sur la valeur V : chaque ligne au-dessus de
 *   `weight × V` est vendue jusqu'à sa cible ; le produit net des ventes est réparti entre les lignes sous leur cible,
 *   au prorata de leur écart. Autofinancé : aucun apport, `totalInvested` inchangé ; les frais de vente et d'achat
 *   réduisent la valeur, donc les lignes achetées finissent sous leur cible d'environ 2 × `feeRate` de leur écart.
 *   `NONE` : aucune vente.
 * - Frais (D8) : `amount × feeRate` sur chaque ordre. Achat : `amount` payé frais compris, titres = (amount − fee) / cours.
 *   Vente : `amount` = produit brut (titres × cours), encaissé net de `fee`.
 * - Dividendes (D1) : crédités à l'ex-date sur les titres détenus, réinvestis au cours de l'ex-date sans frais (ex-date hors calendrier :
 *   créditée au premier jour de cotation suivant, à son cours) ;
 *   le total perçu est publié (`dividendTotal`), la valeur du portefeuille et `totalReturn` les incluent.
 * - Métriques de risque (D3 à D6) et `drawdown` de chaque point : sur l'indice TWR chaîné jour après jour, net de frais et
 *   hors apports. Facteur du jour = (valeur avant ordres / valeur de la veille) × (valeur après ordres / (valeur avant ordres
 *   + versement)). L'indice vaut `TWR_BASE` avant le premier achat : son premier point porte déjà les frais d'entrée, et sans
 *   versement ultérieur (indice final − 1) = `totalReturn`.
 *
 * Lève `BacktestError` si rien n'a été investi (calendrier vide).
 */
function simulate(params: BacktestParams, { prices, dividends }: MarketInput, dates: string[]): Simulation {
    const { investmentMode, initialAmount, recurringAmount, investmentFrequency, rebalanceFrequency } = params;
    const portfolio = createPortfolio(params, prices, dividends);
    const equityCurve: EquityPoint[] = [];
    const drawdown = createDrawdownTracker(dates[0]);
    const twr: TwrPoint[] = [];
    // Cumuls non arrondis : seules les valeurs publiées le sont
    let invested = 0;
    let rebalances = 0;
    let previousPeriod: string | null = null;
    let previousRebalancePeriod: string | null = null;
    let previousValue = 0;

    for (const date of dates) {
        portfolio.advance(date);
        const valueBeforeOrders = portfolio.value();
        const feesBeforeOrders = portfolio.fees;

        const period = periodKey(date, investmentFrequency);
        const isFirstDay = previousPeriod === null;
        const recurring = investmentMode === "RECURRING" && period !== previousPeriod ? recurringAmount ?? 0 : 0;
        const contribution = (isFirstDay ? initialAmount : 0) + recurring;
        previousPeriod = period;

        if (contribution > 0) {
            portfolio.invest(date, contribution);
            invested += contribution;
        }

        // Date connue à l'avance (premier jour de la période) : décision planifiée, sans look-ahead
        const rebalancePeriod = rebalanceFrequency === "NONE" ? null : periodKey(date, rebalanceFrequency);
        const isRebalanceDay = !isFirstDay && rebalancePeriod !== previousRebalancePeriod;
        previousRebalancePeriod = rebalancePeriod;

        if (isRebalanceDay && portfolio.rebalance(date)) rebalances++;

        const marketReturn = previousValue > 0 ? valueBeforeOrders / previousValue : 1;
        // Les ordres ne coûtent que leurs frais. Lus au lieu d'être déduits de deux valeurs : sans frais, le rapport vaut exactement 1
        // et l'indice ne porte pas de bruit d'arrondi (faux drawdown)
        const fundedValue = valueBeforeOrders + contribution;
        const feeReturn = fundedValue > 0 ? 1 - (portfolio.fees - feesBeforeOrders) / fundedValue : 1;
        const dailyReturn = marketReturn * feeReturn;
        const currentDrawdown = drawdown.record(dailyReturn, date);
        twr.push({ date, index: (twr.at(-1)?.index ?? TWR_BASE) * dailyReturn });

        previousValue = portfolio.value();
        equityCurve.push({ date, value: round(previousValue, 2), invested: round(invested, 2), drawdown: round(currentDrawdown, 6) });
    }

    if (invested === 0) throw new BacktestError("NOTHING_INVESTED", "Nothing was invested");

    const finalValue = equityCurve.at(-1)!.value;

    return {
        finalValue,
        totalInvested: round(invested, 2),
        totalFees: round(portfolio.fees, 2),
        profit: round(finalValue - invested, 2),
        totalReturn: round((finalValue - invested) / invested, 6),
        dividendTotal: round(portfolio.dividendTotal, 2),
        dividendEvents: portfolio.dividendEvents,
        totalTrades: portfolio.trades.length,
        rebalanceCount: rebalances,
        ...riskMetrics(drawdown, twr),
        twr,
        equityCurve,
        trades: portfolio.trades,
        holdings: portfolio.holdings(),
    };
}

/**
 * Métriques de risque et de rendement annualisé, calculées sur l'indice TWR (D3 à D6) et le suivi de drawdown.
 * CAGR et Sharpe partent de `TWR_BASE`, pas du premier point : les frais d'entrée en font partie.
 */
function riskMetrics(drawdown: ReturnType<typeof createDrawdownTracker>, twr: TwrPoint[]) {
    return {
        maxDrawdown: round(drawdown.maxDrawdown, 6),
        maxDrawdownDate: drawdown.maxDrawdownDate,
        maxDrawdownPeakDate: drawdown.maxDrawdownPeakDate,
        maxDrawdownRecoveryDate: drawdown.maxDrawdownRecoveryDate,
        recoveryDays: drawdown.recoveryDays,
        cagr: roundOrNull(annualizedReturn(twr, TWR_BASE)),
        volatility: roundOrNull(annualizedVolatility(twr)),
        sharpeRatio: roundOrNull(sharpeRatio(twr, TWR_BASE)),
    };
}

/**
 * Résultat publié de la stratégie sur un marché déjà en euros, au `calendar` partagé : sa simulation, comparée en DCA
 * à un investissement unique et, si `benchmarkSymbol` est renseigné, au benchmark. Les fenêtres glissantes (`rollingSummary`)
 * ne sont calculées que sur la stratégie.
 *
 * La comparaison rejoue le même total versé en un seul achat au premier jour : même capital, même période,
 * mêmes frais, seule la répartition dans le temps change. Sa valeur quotidienne est ajoutée à chaque point
 * de la courbe (`lumpSumValue`) ; ses métriques finales vont dans `lumpSumComparison`.
 * Hors DCA, `lumpSumComparison` vaut null et la courbe n'a pas de `lumpSumValue`.
 *
 * Le benchmark (D9) rejoue les mêmes versements, dates et frais à 100 % sur `benchmarkSymbol`, sans rebalancement.
 * Toutes les simulations partagent le calendrier de la stratégie (`buildCalendar`) : même départ, mêmes dates, courbes
 * alignées par indice ; un jour sans cotation du benchmark reporte son dernier cours. Sa valeur quotidienne va dans `benchmarkValue`, ses métriques et les écarts stratégie − benchmark
 * dans `benchmark`. Sans benchmark, `benchmark` vaut null et la courbe n'a pas de `benchmarkValue`.
 */
function fullOutcome(params: BacktestParams, market: MarketInput, calendar: string[]): Omit<BacktestOutcome, "returnBreakdown" | "priceReturn" | "dividendGain"> {
    const { benchmarkSymbol } = params;
    const { twr, ...outcome } = simulate(params, market, calendar);
    // Seule règle du MVP : chaque versement est planifié, donc exécuté à la clôture du jour de l'échéance (README, look-ahead bias)
    const executionRule = "CLOSE_ON_SCHEDULED_DAY";

    const lumpSum =
        params.investmentMode === "RECURRING"
            ? simulate(
                  {
                      ...params,
                      investmentMode: "LUMP_SUM",
                      initialAmount: outcome.totalInvested,
                      recurringAmount: null,
                      investmentFrequency: null,
                  },
                  market,
                  calendar,
              )
            : null;

    const benchmark = benchmarkSymbol
        ? simulate({ ...params, allocations: [{ symbol: benchmarkSymbol, weight: 1 }], rebalanceFrequency: "NONE" }, market, calendar)
        : null;

    return {
        ...outcome,
        rollingSummary: rollingSummary(twr),
        executionRule,
        riskFreeRate: RISK_FREE_RATE,
        // Même calendrier, même départ : les courbes ont exactement les mêmes dates, alignées par indice
        equityCurve: outcome.equityCurve.map((point, i) => ({
            ...point,
            ...(lumpSum && { lumpSumValue: lumpSum.equityCurve[i]!.value }),
            ...(benchmark && { benchmarkValue: benchmark.equityCurve[i]!.value }),
        })),
        lumpSumComparison: lumpSum && {
            finalValue: lumpSum.finalValue,
            totalReturn: lumpSum.totalReturn,
            maxDrawdown: lumpSum.maxDrawdown,
            dcaAdvantage: round(outcome.finalValue - lumpSum.finalValue, 2),
        },
        benchmark: benchmark && {
            symbol: benchmarkSymbol!,
            finalValue: benchmark.finalValue,
            totalReturn: benchmark.totalReturn,
            cagr: benchmark.cagr,
            volatility: benchmark.volatility,
            sharpeRatio: benchmark.sharpeRatio,
            maxDrawdown: benchmark.maxDrawdown,
            recoveryDays: benchmark.recoveryDays,
            excessCagr: excess(outcome.cagr, benchmark.cagr),
            excessVolatility: excess(outcome.volatility, benchmark.volatility),
            excessMaxDrawdown: round(outcome.maxDrawdown - benchmark.maxDrawdown, 6),
            excessSharpe: excess(outcome.sharpeRatio, benchmark.sharpeRatio),
        },
    };
}

/**
 * Point d'entrée de l'engine : simule le backtest sur des cours convertis en euros au taux du jour (D3), dividendes
 * réinvestis (D1) ; voir `fullOutcome` pour la comparaison DCA et le benchmark.
 *
 * Rejoue la stratégie seule, sur le même calendrier, sans dividendes (`priceReturn`, `priceOnlyValue` de chaque point, publié
 * seulement si un dividende a été perçu) et, hors euro, en devise locale (cours non convertis) : `returnBreakdown` passe du
 * rendement du cours seul au rendement en euros, avec `fx` = rendement en euros − rendement local (null si aucun symbole de
 * l'allocation ne cote hors euro). Un rejeu sans dividendes n'a lieu que si l'allocation en a : sinon il vaut la simulation d'origine.
 * Un cours antérieur au premier taux de change connu ne compte pas : le calendrier commence plus tard, comme pour un actif récent.
 * Lève `BacktestError` « No market data for EURxxx=X » si le taux d'une devise étrangère manque, « No market data for <symbol> »
 * si aucun cours d'un symbole n'a de taux.
 */
export default function runBacktest(params: BacktestParams, prices: PriceSeries, { dividends = {}, currencies = {}, fxRates = {} }: MarketExtras = {}): BacktestOutcome {
    const symbols = params.allocations.map((allocation) => allocation.symbol);
    const local: MarketInput = { prices, dividends };
    const foreign = foreignCurrencies(symbols, currencies).length > 0;
    const converted = toReferenceCurrency(local, currencies, fxRates);
    // Calendrier des cours convertis, écartés avant le premier taux connu : les rejeux en devise locale partent du même jour
    const calendar = buildCalendar(converted.prices, symbols, params.benchmarkSymbol ? [params.benchmarkSymbol] : []);
    const hasDividends = symbols.some((symbol) => dividends[symbol]?.length);
    const withoutDividends = (market: MarketInput): MarketInput => ({ ...market, dividends: {} });
    const replay = (market: MarketInput) => simulate(params, market, calendar);

    const outcome = fullOutcome(params, converted, calendar);
    const priceOnly = hasDividends ? replay(withoutDividends(converted)) : outcome;
    // Sans devise étrangère, le local est l'euro : pas de simulation de plus
    const localOutcome = foreign ? replay(local) : outcome;
    const localPriceOnly = !foreign ? priceOnly : hasDividends ? replay(withoutDividends(local)) : localOutcome;

    return {
        ...outcome,
        priceReturn: priceOnly.totalReturn,
        dividendGain: round(outcome.finalValue - priceOnly.finalValue, 2),
        equityCurve:
            outcome.dividendTotal > 0
                ? outcome.equityCurve.map((point, i) => ({ ...point, priceOnlyValue: priceOnly.equityCurve[i]!.value }))
                : outcome.equityCurve,
        returnBreakdown: {
            price: localPriceOnly.totalReturn,
            dividends: round(localOutcome.totalReturn - localPriceOnly.totalReturn, 6),
            local: localOutcome.totalReturn,
            fx: foreign ? round(outcome.totalReturn - localOutcome.totalReturn, 6) : null,
        },
    };
}
