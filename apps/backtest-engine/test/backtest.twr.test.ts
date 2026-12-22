import { describe, expect, test } from "bun:test";
import runBacktest from "../engine/backtest.engine";
import type { BacktestParams } from "../interfaces/backtest.interface";
import { referencePrices } from "./backtest.fixture";

const lumpSum: BacktestParams = {
    allocations: [{ symbol: "AAA", weight: 1 }],
    investmentMode: "LUMP_SUM",
    initialAmount: 1000,
    recurringAmount: null,
    investmentFrequency: null,
    rebalanceFrequency: "NONE",
    feeRate: 0.01,
    benchmarkSymbol: null,
};
const dca: BacktestParams = { ...lumpSum, investmentMode: "RECURRING", initialAmount: 0, recurringAmount: 100, investmentFrequency: "MONTHLY" };
const halves = [{ symbol: "AAA", weight: 0.5 }, { symbol: "BBB", weight: 0.5 }];

// 1 461 jours = 4 × 365,25 : un CAGR sur cette période est une racine quatrième exacte
const flat = (symbol: string) => ({ [symbol]: ["2020-01-01", "2022-01-01", "2024-01-01"].map((date) => ({ date, close: 10 })) });

// Valeurs attendues : calcul à la main quand il est écrit en commentaire, sinon modèle indépendant du moteur (valeur liquidative
// d'une part : un versement achète des parts à la valeur d'avant ordres, les frais sont supportés par toutes les parts)
describe("indice TWR net de frais (D3 à D6)", () => {
    test("frais d'entrée sur cours plats : CAGR et drawdown les comptent, pas la volatilité", () => {
        const result = runBacktest(lumpSum, flat("AAA"));

        expect(result.totalReturn).toBe(-0.01);
        // 0,99^(1/4) − 1
        expect(result.cagr).toBe(-0.002509);
        expect(result.volatility).toBe(0);
        expect(result.sharpeRatio).toBeNull();
        // L'indice part de 1 avant l'achat : il n'est jamais revenu à ce plus haut
        expect(result).toMatchObject({ maxDrawdown: -0.01, maxDrawdownDate: "2020-01-01", maxDrawdownPeakDate: "2020-01-01", maxDrawdownRecoveryDate: null, recoveryDays: null });
        expect(result.equityCurve.map((point) => point.drawdown)).toEqual([-0.01, -0.01, -0.01]);
    });

    test("les frais d'entrée n'entrent pas dans les fenêtres glissantes, mesurées d'un jour de cotation à un autre", () => {
        expect(runBacktest(lumpSum, flat("AAA")).rollingSummary[0]).toMatchObject({ years: 1, worst: 0, best: 0, negativeShare: 0 });
    });

    test("les frais de rebalancement comptent dans le CAGR, le drawdown d'entrée est récupéré", () => {
        const result = runBacktest({ ...lumpSum, allocations: halves, rebalanceFrequency: "MONTHLY", feeRate: 0.02 }, {
            AAA: [{ date: "2024-01-02", close: 10 }, { date: "2024-02-01", close: 20 }],
            BBB: [{ date: "2024-01-02", close: 10 }, { date: "2024-02-01", close: 10 }],
        });

        // 980 € investis, 1 470 € avant ordres, 1 470 − 4,90 − 4,802 = 1 460,298 € après : 1,460298^(365,25 / 30) − 1
        expect(result.cagr).toBeCloseTo(99.478963, 5);
        expect(result).toMatchObject({ maxDrawdown: -0.02, maxDrawdownDate: "2024-01-02", maxDrawdownRecoveryDate: "2024-02-01", recoveryDays: 30 });
    });

    test("DCA sur cours plats : seuls les frais de chaque versement baissent l'indice", () => {
        const result = runBacktest(dca, { AAA: ["2024-01-02", "2024-01-31", "2024-02-01"].map((date) => ({ date, close: 10 })) });

        // Indice 0,99, puis 0,99 × 198 / (99 + 100) = 0,985025 : l'apport de 100 € n'est ni un gain ni une perte
        expect(result.equityCurve.map((point) => point.drawdown)).toEqual([-0.01, -0.01, -0.014975]);
        // 0,985025^(365,25 / 30) − 1
        expect(result.cagr).toBe(-0.167813);
        // Rendements 0 et −1 / 199 : écart-type (1 / 199) / 2, × √252
        expect(result.volatility).toBe(0.039886);
        // Investissement unique : un seul achat, donc les seuls frais d'entrée
        expect(result.lumpSumComparison).toMatchObject({ totalReturn: -0.01, maxDrawdown: -0.01 });
    });

    // Capital élevé : `totalReturn` vient d'une valeur finale arrondie au centime
    test.each([
        ["NONE", 0],
        ["NONE", 0.01],
        ["MONTHLY", 0.001],
        ["MONTHLY", 0.01],
        ["QUARTERLY", 0.05],
    ] as const)("investissement unique, rebalancement %s, frais %p : indice final − 1 = totalReturn", (rebalanceFrequency, feeRate) => {
        const result = runBacktest({ ...lumpSum, allocations: halves, initialAmount: 10_000_000, rebalanceFrequency, feeRate }, referencePrices);
        const [first, last] = [result.equityCurve[0]!.date, result.equityCurve.at(-1)!.date];
        const years = (Date.parse(last) - Date.parse(first)) / 86_400_000 / 365.25;

        // Indice final déduit du CAGR publié
        expect((1 + result.cagr!) ** years - 1).toBeCloseTo(result.totalReturn, 5);
    });

    test("rebalancement mensuel à 1 % sur le jeu de référence : métriques nettes de frais", () => {
        const result = runBacktest({ ...lumpSum, allocations: halves, initialAmount: 10_000_000, rebalanceFrequency: "MONTHLY" }, referencePrices);

        expect(result).toMatchObject({ totalReturn: 0.005419, cagr: 0.002726, volatility: 0.217472, sharpeRatio: 0.012536, maxDrawdown: -0.287244 });
        expect(result.rollingSummary[0]).toMatchObject({ count: 259, worst: -0.265615, median: -0.035732, best: 0.121722, negativeShare: 0.656371 });
    });

    test("le benchmark est net de frais comme la stratégie, les écarts en découlent", () => {
        const result = runBacktest({ ...dca, allocations: halves, rebalanceFrequency: "MONTHLY", feeRate: 0.001, benchmarkSymbol: "BBB" }, referencePrices);

        expect(result).toMatchObject({ cagr: 0.011302, volatility: 0.217485, sharpeRatio: 0.051966, maxDrawdown: -0.284701 });
        expect(result.benchmark).toMatchObject({ cagr: 0.061346, volatility: 0.370894, sharpeRatio: 0.165401, maxDrawdown: -0.476446 });
        // 0,011302 − 0,061346, etc.
        expect(result.benchmark).toMatchObject({ excessCagr: -0.050044, excessVolatility: -0.153409, excessMaxDrawdown: 0.191745, excessSharpe: -0.113435 });
    });

    // Vert avant et après la prise en compte des frais : le chaînage ne change rien sans frais
    test("sans frais : mêmes chiffres qu'un indice mesuré avant les ordres", () => {
        const result = runBacktest({ ...dca, allocations: halves, rebalanceFrequency: "MONTHLY", feeRate: 0, benchmarkSymbol: "BBB" }, referencePrices);

        expect(result).toMatchObject({
            finalValue: 2500.5,
            totalReturn: 0.041875,
            cagr: 0.013782,
            volatility: 0.217488,
            sharpeRatio: 0.063369,
            maxDrawdown: -0.284054,
            maxDrawdownDate: "2023-07-07",
            maxDrawdownPeakDate: "2022-12-12",
            maxDrawdownRecoveryDate: "2023-10-23",
        });
        expect(result.rollingSummary[0]).toMatchObject({ count: 259, worst: -0.259878, median: -0.028672, best: 0.130744, negativeShare: 0.644788 });
        expect(result.benchmark).toMatchObject({ cagr: 0.063375, volatility: 0.370886, sharpeRatio: 0.170875, maxDrawdown: -0.476183 });
        expect(result.lumpSumComparison).toMatchObject({ totalReturn: 0.027542, maxDrawdown: -0.284054 });
        expect(result.equityCurve.slice(0, 3).map((point) => point.drawdown)).toEqual([0, -0.008205, 0]);
    });
});
