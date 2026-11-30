import type { StructuredProductDto } from "../types"

type StructuredEventType = StructuredProductDto["events"][number]["type"]

/** Point de la courbe des instantanés : date (`YYYY-MM-DD`) et juste valeur en base 100 à l'émission (ratio du nominal × 100, conversion d'unité). */
export type SnapshotPoint = { date: string; value: number; barrierTouched: boolean }

/** Courbe de la fiche : le résultat de l'émission (daté `issueDate`), puis un point par instantané, du plus ancien au plus récent. */
export function snapshotPoints(product: StructuredProductDto): SnapshotPoint[] {
    const points = product.snapshots.map(({ date, fairValueRatio, barrierTouched }) => ({
        date,
        value: fairValueRatio * 100,
        barrierTouched,
    }))
    if (!product.result || !product.issueDate) return points
    return [{ date: product.issueDate, value: product.result.fairValueRatio * 100, barrierTouched: false }, ...points]
}

/** Date d'un événement du contrat (`YYYY-MM-DD`), `null` s'il n'a pas eu lieu. */
export function eventDate(product: StructuredProductDto, type: StructuredEventType): string | null {
    return product.events.find((event) => event.type === type)?.date ?? null
}

/** Ligne de la chronologie : `kind` choisit le libellé, `status` le badge (`pages.structured.sheet.timeline.*`). */
export type TimelineRow = {
    key: string
    date: string
    kind: "issue" | "observation" | "maturity" | "barrier" | "redemption"
    index?: number // numéro de l'observation, à partir de 1
    status: "past" | "upcoming" | "notRecalled" | "recalled" | "barrierTouched" | "redeemed"
    recallLevel?: number // ratio du niveau initial
    cumulativeCoupon?: number // ratio du nominal
}

/**
 * Chronologie du contrat, par date : émission, observations (rappel non déclenché ou déclenché, à venir), échéance, barrière touchée et
 * remboursement. « Passé » et « à venir » se jugent à la date du dernier instantané (la dernière donnée reçue), jamais à l'horloge ; les
 * observations après un rappel n'existent plus.
 */
export function timelineRows(product: StructuredProductDto): TimelineRow[] {
    const { result, issueDate, events } = product
    if (!issueDate) return []
    const asOf = product.snapshots.at(-1)?.date ?? issueDate
    const recalledOn = eventDate(product, "RECALLED")
    const rows: TimelineRow[] = [{ key: "issue", date: issueDate, kind: "issue", status: "past" }]

    if (result?.product === "AUTOCALLABLE") {
        const observations = [
            ...result.observations.map(({ date, recallLevel, cumulativeCoupon }, index) => ({
                kind: "observation" as const,
                date,
                index: index + 1,
                recallLevel,
                cumulativeCoupon,
            })),
            {
                kind: "maturity" as const,
                date: result.maturityDate,
                index: undefined,
                recallLevel: undefined,
                cumulativeCoupon: result.maturityCumulativeCoupon,
            },
        ]
        for (const { kind, date, index, recallLevel, cumulativeCoupon } of observations) {
            if (recalledOn && date > recalledOn) continue
            const status = date === recalledOn ? "recalled" : date <= asOf ? "notRecalled" : "upcoming"
            rows.push({ key: `${kind}-${date}`, date, kind, index, status, recallLevel, cumulativeCoupon })
        }
    }
    for (const { type, date } of events) {
        if (type === "BARRIER_TOUCHED")
            rows.push({ key: `barrier-${date}`, date, kind: "barrier", status: "barrierTouched" })
    }
    if (recalledOn) rows.push({ key: "redemption", date: recalledOn, kind: "redemption", status: "redeemed" })
    return rows.sort((a, b) => a.date.localeCompare(b.date))
}
