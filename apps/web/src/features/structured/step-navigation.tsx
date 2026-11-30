"use client"

import { useTranslations } from "next-intl"
import type { ReactNode } from "react"
import { FilterTabs } from "@/components/filter-tabs"
import { Button } from "@/components/ui/button"
import { STRUCTURED_STEPS, type StructuredStep } from "./constants"

type StepProps = { step: StructuredStep; onChange: (step: StructuredStep) => void }

/** Barre des six étapes « 1 · Besoin … 6 · Résultat » : navigation libre, l'étape courante est surlignée (D19). */
export function StepTabs({ step, onChange }: StepProps) {
    const t = useTranslations("pages.structured.steps")
    const options = STRUCTURED_STEPS.map((value, index) => ({ value, label: `${index + 1} · ${t(value)}` }))

    // Six onglets dépassent la largeur d'un mobile : la barre défile dans son conteneur au lieu d'élargir la page
    return (
        <div className="max-w-full self-start overflow-x-auto">
            <FilterTabs value={step} onChange={onChange} options={options} />
        </div>
    )
}

/**
 * Boutons « Précédent · étape » et « Suivant · étape » sous l'étape ; chacun nomme l'étape où il mène, absent à la première ou à la dernière.
 * `actions` prend la place de « Suivant » à la dernière étape (enregistrer, émettre).
 */
export function StepButtons({ step, onChange, actions }: StepProps & { actions?: ReactNode }) {
    const t = useTranslations("pages.structured.steps")
    const index = STRUCTURED_STEPS.indexOf(step)
    const previous = STRUCTURED_STEPS[index - 1]
    const next = STRUCTURED_STEPS[index + 1]

    return (
        <div className="flex items-center justify-between gap-4">
            {previous ? (
                <Button variant="outline" onClick={() => onChange(previous)}>
                    {t("previous", { step: t(previous) })}
                </Button>
            ) : (
                <span />
            )}
            {next ? <Button onClick={() => onChange(next)}>{t("next", { step: t(next) })}</Button> : actions}
        </div>
    )
}
