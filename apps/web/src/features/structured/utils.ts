import type { OptionInputs, RateCurve } from "@azimut/contracts"
import type { Formatters } from "@/lib/format"
import { toPercent } from "../pricing/utils"
import { DEFAULT_STRUCTURED, PRODUCT_NAME_LENGTH, STRUCTURED_CURRENCY, STRUCTURED_RATE_SYMBOL } from "./constants"
import type { StructuredFormValues } from "./schema"
import type {
    PricingView,
    StructuredBrickType,
    StructuredInput,
    StructuredPayoffPoint,
    StructuredResult,
    StructuredStressRow,
} from "./types"

/** Saisie initiale du parcours : une copie, le formulaire modifie ses tableaux. */
export function structuredDefaults(): StructuredFormValues {
    return structuredClone(DEFAULT_STRUCTURED)
}

/** Devise du produit : celle de cotation des sous-jacents (le nominal et les prix y sont exprimés), l'euro sans sous-jacent lu. */
export function currencyOf(values: Pick<StructuredFormValues, "underlyings"> | StructuredInput): string {
    if ("underlyings" in values) return values.underlyings[0]?.currency ?? STRUCTURED_CURRENCY
    return values.basket?.underlyings[0]?.currency ?? STRUCTURED_CURRENCY
}

/** Poids égaux en points, le dernier absorbe l'arrondi pour que la somme fasse 100 (ex. 33,33 · 33,33 · 33,34). */
export function equalWeights(count: number): number[] {
    const each = Math.floor((100 / count) * 100) / 100
    return Array.from({ length: count }, (_, index) =>
        index === count - 1 ? Math.round((100 - each * (count - 1)) * 100) / 100 : each,
    )
}

/** Matrice d'identité n × n : corrélations de départ d'un panier dont l'historique n'est pas encore lu. */
export const identityCorrelations = (size: number): number[][] =>
    Array.from({ length: size }, (_, row) => Array.from({ length: size }, (_, column) => (row === column ? 1 : 0)))

/** Corrélations à 2 décimales, comme elles se saisissent : le marché en donne davantage, et l'écart « modifiée » se juge sur la valeur arrondie. */
export const roundCorrelations = (matrix: number[][]): number[][] =>
    matrix.map((row) => row.map((value) => Math.round(value * 100) / 100))

/** Demande `STRUCTURED` d'une vue : son entrée, et son résultat une fois `COMPLETED` ; `null` pour une vue d'un autre kind. */
export function structuredOf(
    view: PricingView | undefined,
): { input: StructuredInput; result: StructuredResult | null } | null {
    if (view?.input.kind !== "STRUCTURED") return null
    const result = view.status === "COMPLETED" && view.result?.kind === "STRUCTURED" ? view.result.structured : null
    return { input: view.input.structured, result }
}

// Point du graphique de payoff : le produit, et le sous-jacent détenu en direct pour le même nominal (droite de référence, affichage seul)
export type PayoffRow = StructuredPayoffPoint & { underlying: number }

/** Lignes du graphique : la diagonale du sous-jacent est `nominal × (1 + variation)`, tracée pour situer le produit, jamais affichée comme valeur de l'API. */
export function payoffRows(payoff: StructuredPayoffPoint[], nominal: number): PayoffRow[] {
    return payoff.map((point) => ({ ...point, underlying: nominal * (1 + point.underlyingChange) }))
}

// Segment de la barre de décomposition : une part du prix client, `key` choisit sa couleur (`SEGMENT_COLORS`) et son libellé de légende
export type BarSegment = { key: StructuredBrickType | "FAIR_VALUE" | "MARGIN"; ratio: number }

/**
 * Segments de la barre, lus dans le résultat : les briques positives, la marge si elle est positive. Une brique négative (put vendu) ne se
 * dessine pas dans une barre : le produit se montre alors en un seul bloc, sa juste valeur.
 */
export function barSegments(result: StructuredResult): BarSegment[] {
    const base: BarSegment[] = result.bricks.some((brick) => brick.value < 0)
        ? [{ key: "FAIR_VALUE", ratio: result.fairValueRatio }]
        : result.bricks.map((brick) => ({ key: brick.type, ratio: brick.ratio }))
    return result.marginRatio > 0 ? [...base, { key: "MARGIN", ratio: result.marginRatio }] : base
}

// Pourcentage saisi à 2 décimales : une volatilité lue sur le marché (0,162495) n'a pas à s'afficher à 4 décimales
export const toInputPercent = (ratio: number) => Math.round(toPercent(ratio) * 100) / 100

/**
 * Paramètres de marché d'un sous-jacent, en pourcentages saisis : cours et devise, volatilité implicite (D16) ou, en repli, historique 1 an,
 * dividende des 12 derniers mois (`GET /api/market/option-inputs`). La volatilité est omise sans aucune des deux : la saisie reste en l'état.
 */
export function underlyingDefaults(
    inputs: OptionInputs,
): Pick<StructuredFormValues["underlyings"][number], "spot" | "currency" | "dividendYield"> &
    Partial<Pick<StructuredFormValues["underlyings"][number], "volatility" | "volatilitySource">> {
    const implied = inputs.impliedVolatility ?? null
    const volatility = implied ?? inputs.volatility
    return {
        spot: inputs.spot,
        currency: inputs.currency,
        dividendYield: toInputPercent(inputs.dividendYield),
        ...(volatility != null && {
            volatility: toInputPercent(volatility),
            volatilitySource: implied != null ? ("IMPLIED" as const) : ("HISTORICAL" as const),
        }),
    }
}

/** Taux d'actualisation de départ en pourcentage saisi : taux à 5 ans de la courbe US ; `undefined` si la courbe ne le donne pas. */
export function rateDefault(curve: RateCurve | undefined): number | undefined {
    const rate = curve?.points.find((point) => point.symbol === STRUCTURED_RATE_SYMBOL)?.rate
    return rate == null ? undefined : toInputPercent(rate)
}

/** Symboles du sous-jacent ou du panier d'un produit, dans l'ordre saisi. */
export function symbolsOf(input: StructuredInput): string[] {
    return input.basket ? input.basket.underlyings.map(({ symbol }) => symbol) : [input.underlying]
}

/** Nom d'une copie : le nom suivi de `suffix`, le nom raccourci pour que le tout tienne dans `PRODUCT_NAME_LENGTH.max` caractères. */
export function copyName(name: string, suffix: string): string {
    return `${name.slice(0, PRODUCT_NAME_LENGTH.max - suffix.length)}${suffix}`
}

/**
 * Valeurs des textes d'un scénario de stress (`pages.structured.stress.label.*` et `definition.*`) : le choc est converti d'unité (ratio →
 * pourcentage ou points), les niveaux avant et après viennent de l'API ; aucun calcul.
 */
export function stressValues(f: Formatters, { shock, from, to }: StructuredStressRow) {
    return {
        shock: f.formatRate(shock),
        points: f.formatDecimal1(shock * 100),
        years: shock,
        from: from === undefined ? "" : f.formatPercent(from),
        to: to === undefined ? "" : f.formatPercent(to),
    }
}
