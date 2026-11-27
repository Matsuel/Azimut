import type { UseFormReturn } from "react-hook-form"
import { BASKET_SIZE } from "./constants"
import type { StructuredFormValues } from "./schema"
import { equalWeights, identityCorrelations } from "./utils"

type Underlying = StructuredFormValues["underlyings"][number]

// Sous-jacent ajouté : le marché lu par `useMarketPrefill` remplace aussitôt ces valeurs d'attente (cours 0 : le produit ne se calcule pas encore)
const pending = (symbol: string, currency: string): Underlying => ({
    symbol,
    currency,
    spot: 0,
    weight: 0,
    volatility: 18,
    dividendYield: 0,
    volatilitySource: "HISTORICAL",
})

/**
 * Actions sur la liste des sous-jacents (étape 2) : ajouter, remplacer et retirer. Chaque changement de composition remet des poids égaux et une
 * corrélation nulle entre titres le temps que l'historique du nouveau panier soit lu (`useMarketPrefill`) ; une corrélation modifiée à la main est perdue.
 */
export function useBasketActions(form: UseFormReturn<StructuredFormValues>) {
    const { getValues, setValue } = form
    const write = (underlyings: Underlying[]) => {
        const weights = equalWeights(underlyings.length)
        setValue(
            "underlyings",
            underlyings.map((underlying, index) => ({ ...underlying, weight: weights[index]! })),
            { shouldValidate: true },
        )
        setValue("correlations", identityCorrelations(underlyings.length))
    }
    return {
        canAdd: getValues("underlyings").length < BASKET_SIZE.max,
        add: (symbol: string) => {
            const current = getValues("underlyings")
            write([...current, pending(symbol, current[0]!.currency)])
        },
        replace: (index: number, symbol: string) => {
            const current = getValues("underlyings")
            write(current.map((underlying, i) => (i === index ? pending(symbol, underlying.currency) : underlying)))
        },
        remove: (index: number) => write(getValues("underlyings").filter((_, i) => i !== index)),
    }
}
