import { createHash } from "node:crypto";
import { DAY_MS, TRADING_DAYS_PER_YEAR } from "@azimut/utils";
import type { BacktestParams, DividendSeries, PriceSeries, TwrPoint } from "../interfaces/backtest.interface";

// Année calendaire moyenne (années bissextiles comprises), base d'annualisation du CAGR
const DAYS_PER_YEAR = 365.25;
// Taux sans risque du Sharpe : ratio annuel, hypothèse fixe publiée avec le résultat (riskFreeRate)
export const RISK_FREE_RATE = 0;
// Indice TWR avant le premier achat ; le premier point de la série vaut TWR_BASE moins les frais d'entrée
export const TWR_BASE = 1;

const calendarDaysBetween = (from: string, to: string) => Math.round((Date.parse(to) - Date.parse(from)) / DAY_MS);

/**
 * Suit la perte maximale depuis un plus haut (max drawdown) sur un indice de performance
 * chaîné jour après jour : les versements du DCA ne masquent donc pas les baisses.
 *
 * `startDate` (`YYYY-MM-DD`) : premier jour de la série, date du plus haut initial (`TWR_BASE`, avant le premier achat).
 * Sans elle, une pire baisse partie du premier jour a un `maxDrawdownPeakDate` null.
 *
 * Usage : `record(rendementDuJour, date)` chaque jour, premier compris (frais d'entrée), puis lire :
 * - `maxDrawdown` : ratio ≤ 0 (`-0.2` = -20 %), `maxDrawdownDate` : creux (`YYYY-MM-DD`, null sans baisse) ;
 * - `maxDrawdownPeakDate` : plus haut précédant ce creux (null sans baisse) ;
 * - `maxDrawdownRecoveryDate` : premier jour où l'indice retrouve ce plus haut (null si non récupéré ou sans baisse) ;
 * - `recoveryDays` : jours calendaires du plus haut à la récupération (null si non récupéré ou sans baisse).
 */
export function createDrawdownTracker(startDate: string | null = null) {
    let index = TWR_BASE;
    let peak = TWR_BASE;
    let peakDate = startDate;
    let maxDrawdown = 0;
    let maxDrawdownDate: string | null = null;
    // Plus haut à retrouver pour la pire baisse en cours ; null une fois récupéré
    let maxDrawdownPeak: number | null = null;
    let maxDrawdownPeakDate: string | null = null;
    let maxDrawdownRecoveryDate: string | null = null;

    return {
        /**
         * `dailyReturn` : facteur du jour de l'indice TWR, net de frais et hors apports (1.02 = +2 %).
         * Renvoie le drawdown du jour (ratio ≤ 0, 0 sur un plus haut), pour la courbe.
         */
        record(dailyReturn: number, date: string) {
            index *= dailyReturn;
            if (maxDrawdownPeak !== null && index >= maxDrawdownPeak) {
                maxDrawdownPeak = null;
                maxDrawdownRecoveryDate = date;
            }
            // Strict : un jour plat au plus haut ne déplace pas sa date
            if (index > peak) {
                peak = index;
                peakDate = date;
            }
            const current = index / peak - 1;
            if (current < maxDrawdown) {
                // Une baisse plus profonde remplace la précédente, récupérée ou non
                maxDrawdownRecoveryDate = null;
                maxDrawdown = current;
                maxDrawdownDate = date;
                maxDrawdownPeak = peak;
                maxDrawdownPeakDate = peakDate;
            }
            return current;
        },
        get maxDrawdown() {
            return maxDrawdown;
        },
        get maxDrawdownDate() {
            return maxDrawdownDate;
        },
        get maxDrawdownPeakDate() {
            return maxDrawdownPeakDate;
        },
        get maxDrawdownRecoveryDate() {
            return maxDrawdownRecoveryDate;
        },
        get recoveryDays() {
            return maxDrawdownPeakDate !== null && maxDrawdownRecoveryDate !== null
                ? calendarDaysBetween(maxDrawdownPeakDate, maxDrawdownRecoveryDate)
                : null;
        },
    };
}

/** Rendements journaliers (`0.01` = +1 %) entre points consécutifs de l'indice TWR. */
const dailyReturns = (points: TwrPoint[]) => points.slice(1).map((point, i) => point.index / points[i]!.index - 1);

/**
 * Rendement annualisé (CAGR, ratio annuel : `0.07` = +7 %/an) de l'indice TWR, net de frais et hors versements :
 * `(indexFinal / baseIndex) ^ (365,25 / joursCalendaires) − 1`.
 * `baseIndex` : indice de départ, celui du premier point par défaut. Passer `TWR_BASE` sur la série complète d'une simulation,
 * dont le premier point porte déjà les frais d'entrée.
 * Annualisé sur la durée calendaire réelle, y compris sous un an (extrapolation).
 * `points` triés par date. `null` sous deux points ou si les dates extrêmes coïncident.
 */
export function annualizedReturn(points: TwrPoint[], baseIndex = points[0]?.index): number | null {
    if (points.length < 2 || baseIndex === undefined) return null;
    const first = points[0]!;
    const last = points.at(-1)!;
    const days = calendarDaysBetween(first.date, last.date);
    if (days <= 0) return null;
    return (last.index / baseIndex) ** (DAYS_PER_YEAR / days) - 1;
}

/**
 * Volatilité annualisée (ratio annuel : `0.15` = 15 %/an) : écart-type des rendements journaliers TWR × √252.
 * Écart-type de population (division par n, pas n − 1) : la série est tout l'historique simulé, pas un
 * échantillon, et un seul rendement (deux points) donne 0 au lieu d'une valeur indéfinie.
 * D'un jour de cotation à l'autre : les frais d'entrée, portés par le premier point, n'en font pas partie ; ceux des versements
 * et rebalancements suivants, si.
 * `points` triés par date. `null` sous deux points.
 */
export function annualizedVolatility(points: TwrPoint[]): number | null {
    if (points.length < 2) return null;
    const returns = dailyReturns(points);
    const mean = returns.reduce((sum, value) => sum + value, 0) / returns.length;
    const variance = returns.reduce((sum, value) => sum + (value - mean) ** 2, 0) / returns.length;
    return Math.sqrt(variance) * Math.sqrt(TRADING_DAYS_PER_YEAR);
}

/**
 * Ratio de Sharpe (sans unité) : `(annualizedReturn − RISK_FREE_RATE) / annualizedVolatility`, `baseIndex` comme `annualizedReturn`.
 * `null` sous deux points ou si la volatilité est nulle (série sans variation).
 */
export function sharpeRatio(points: TwrPoint[], baseIndex?: number): number | null {
    const annualReturn = annualizedReturn(points, baseIndex);
    const volatility = annualizedVolatility(points);
    if (annualReturn === null || volatility === null || volatility === 0) return null;
    return (annualReturn - RISK_FREE_RATE) / volatility;
}

/**
 * Empreinte SHA-256 (hexadécimal) des séries de cours : identifie exactement les données d'entrée d'une exécution.
 * Canonique : indépendante de l'ordre des symboles ; change dès qu'un cours, une date ou un symbole change.
 */
export function fingerprintPrices(prices: PriceSeries): string {
    const canonical = Object.keys(prices)
        .sort()
        .map((symbol) => [symbol, prices[symbol]!.map((point) => [point.date, point.close])]);
    return createHash("sha256").update(JSON.stringify(canonical)).digest("hex");
}

/**
 * Empreinte SHA-256 de toutes les données d'entrée d'une exécution : cours, dividendes et taux de change.
 * Même contrat que `fingerprintPrices` : change dès qu'une valeur, une date ou un symbole change.
 */
export function fingerprintMarket({ prices, dividends, fxRates }: { prices: PriceSeries; dividends: DividendSeries; fxRates: PriceSeries }): string {
    const canonicalDividends = Object.keys(dividends)
        .sort()
        .map((symbol) => [symbol, dividends[symbol]!.map((dividend) => [dividend.date, dividend.amount])]);
    return createHash("sha256")
        .update(JSON.stringify([fingerprintPrices(prices), fingerprintPrices(fxRates), canonicalDividends]))
        .digest("hex");
}
