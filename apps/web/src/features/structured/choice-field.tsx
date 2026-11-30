"use client"

import { FilterTabs } from "@/components/filter-tabs"
import { AppField } from "@/components/form/field"
import type { GlossaryKey } from "@/constants/glossary"
import type { StructuredFormValues } from "./schema"

type ChoiceFieldProps<V extends string> = {
    name: "view" | "riskProfile" | "need" | "basketMode" | "product" | "observationFrequency"
    label: string
    options: { value: V; label: string }[]
    hint?: GlossaryKey
    onChange?: (value: V) => void // en plus de l'écriture dans le formulaire (ex. recalcul des corrélations)
}

/** Champ de choix court en `FilterTabs` (D26), branché sur le formulaire du parcours : vue, profil, besoin, mode du panier, type de produit, fréquence. */
export function ChoiceField<V extends string>({ name, label, options, hint, onChange }: ChoiceFieldProps<V>) {
    return (
        <AppField<StructuredFormValues> name={name} label={label} hint={hint}>
            {({ field }) => (
                <FilterTabs
                    value={field.value as V}
                    options={options}
                    className="self-start"
                    onChange={(value) => {
                        field.onChange(value)
                        onChange?.(value)
                    }}
                />
            )}
        </AppField>
    )
}
