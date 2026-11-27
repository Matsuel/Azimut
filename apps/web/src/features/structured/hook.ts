import { keepPreviousData, skipToken, useQueries, useQuery } from "@tanstack/react-query"
import { useTranslations } from "next-intl"
import { useEffect, useMemo, useRef, useState } from "react"
import { type UseFormReturn, useWatch } from "react-hook-form"
import { useDebouncedValue } from "@/hooks/use-debounced-value"
import { getOptionInputs } from "../pricing/api"
import { useCreatePricing, usePricing, useRateCurve } from "../pricing/hook"
import { getBasketInputs, getSuitability } from "./api"
import { PRODUCT_NAME_LENGTH, STRUCTURED_RECALC_DELAY_MS } from "./constants"
import { toStructuredPricingInput } from "./pricing-input"
import type { createStructuredSchema, StructuredFormValues } from "./schema"
import type { StructuredSuitabilityInput } from "./types"
import { rateDefault, roundCorrelations, structuredOf, underlyingDefaults } from "./utils"

type StructuredForm = UseFormReturn<StructuredFormValues>

/** Corrélations historiques d'un panier de 2 à 5 symboles (clé `["structured", "basket-inputs", symbols]`) ; sans requête en dessous de 2 ; un échec n'est pas relancé : aucune corrélation n'est inventée. */
export function useBasketInputs(symbols: string[]) {
    return useQuery({
        queryKey: ["structured", "basket-inputs", symbols],
        queryFn: symbols.length >= 2 ? () => getBasketInputs(symbols) : skipToken,
        retry: false,
    })
}

/** Adéquation de chaque produit au besoin (clé `["structured", "suitability", besoin]`) ; la liste précédente reste affichée pendant la relecture. */
export function useSuitability(need: StructuredSuitabilityInput) {
    return useQuery({
        queryKey: ["structured", "suitability", need],
        queryFn: () => getSuitability(need),
        placeholderData: keepPreviousData,
    })
}

/**
 * Remplit le formulaire depuis le marché, une fois par symbole : cours, devise, volatilité (implicite, sinon historique) et dividende de chaque
 * sous-jacent, taux à 5 ans, corrélations historiques du panier. Une valeur préremplie reste modifiable : elle n'est jamais réécrite.
 * Retourne les corrélations historiques (pour y revenir après un stress) et l'échec de leur lecture.
 * `saved` : le formulaire reprend un produit enregistré, dont les valeurs sont déjà posées : le marché ne les réécrit pas, il ne sert qu'aux corrélations de retour.
 */
export function useMarketPrefill(form: StructuredForm, saved = false) {
    const { control, setValue } = form
    const underlyings = useWatch({ control, name: "underlyings" })
    const symbols = underlyings.map(({ symbol }) => symbol)
    const key = symbols.join(",")
    // Un cours à 0 : sous-jacent sans marché (ajout, remise à zéro du formulaire), à remplir même si son symbole a déjà été lu
    const missing = underlyings.some(({ spot }) => spot === 0)
    const inputs = useQueries({
        queries: symbols.map((symbol) => ({
            queryKey: ["pricing", "option-inputs", symbol],
            queryFn: () => getOptionInputs(symbol),
            retry: false,
        })),
        combine: (results) => results.map((result) => result.data),
    })
    const curve = useRateCurve()
    const basket = useBasketInputs(symbols)
    const applied = useRef(new Set<string>(saved ? symbols : []))
    const rateApplied = useRef(saved)
    const correlationsKept = useRef(saved)

    useEffect(() => {
        for (const symbol of applied.current) if (!symbols.includes(symbol)) applied.current.delete(symbol)
        symbols.forEach((symbol, index) => {
            const data = inputs[index]
            if (!data || (applied.current.has(symbol) && underlyings[index]!.spot !== 0)) return
            applied.current.add(symbol)
            for (const [field, value] of Object.entries(underlyingDefaults(data))) {
                setValue(`underlyings.${index}.${field}` as `underlyings.${number}.spot`, value as never)
            }
        })
        // biome-ignore lint/correctness/useExhaustiveDependencies: `symbols` et `underlyings` se lisent par `key` et `missing`
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [key, inputs, missing, setValue])

    useEffect(() => {
        const rate = rateDefault(curve.data)
        if (rate === undefined || rateApplied.current) return
        rateApplied.current = true
        setValue("rate", rate)
    }, [curve.data, setValue])

    const historical = useMemo(() => (basket.data ? roundCorrelations(basket.data.correlations) : null), [basket.data])
    useEffect(() => {
        if (!historical) return
        if (correlationsKept.current) correlationsKept.current = false
        else setValue("correlations", historical)
    }, [historical, setValue])

    return { historicalCorrelations: historical, correlationsFailed: basket.isError }
}

/**
 * Calcul du produit affiché : relance `POST /api/pricing` (kind STRUCTURED) quand la saisie, posée depuis `STRUCTURED_RECALC_DELAY_MS`, change
 * et reste valide (seul le nom peut manquer : il ne change pas le prix) ; lit la demande, rafraîchie tant qu'elle est `PENDING`. Le dernier
 * résultat reste affiché pendant le nouveau calcul. `reset` oublie la demande.
 */
export function useStructuredPricing(form: StructuredForm, schema: ReturnType<typeof createStructuredSchema>) {
    const settled = useDebouncedValue(
        useWatch({ control: form.control }) as StructuredFormValues,
        STRUCTURED_RECALC_DELAY_MS,
    )
    const [id, setId] = useState<string | null>(null)
    const [kept, setKept] = useState<ReturnType<typeof structuredOf>>(null)
    const create = useCreatePricing()
    const query = usePricing(id)
    const lastSent = useRef<string | null>(null)
    const { mutate } = create
    const status = id ? query.data?.status : undefined

    useEffect(() => {
        const parsed = schema.safeParse(settled)
        if (!parsed.success && parsed.error.issues.some((issue) => issue.path[0] !== "name")) return
        const body = toStructuredPricingInput(settled)
        const serialized = JSON.stringify(body)
        if (serialized === lastSent.current) return
        lastSent.current = serialized
        mutate(body, { onSuccess: (created) => setId(created.id) })
    }, [settled, schema, mutate])

    const view = query.data
    const shown = structuredOf(view)
    if (shown?.result && kept?.result !== shown.result) setKept(shown)
    const current = shown?.result ? shown : kept

    return {
        view,
        input: current?.input ?? null,
        result: current?.result ?? null,
        readFailed: query.isError,
        createError: create.isError ? create.error : null,
        pending: create.isPending || view?.status === "PENDING",
        /** Identifiant de la demande terminée sur ces valeurs, `null` si le calcul n'a pas fini ou si la saisie a changé depuis : l'enregistrement y rattache le résultat. */
        pricingIdOf: (values: StructuredFormValues) =>
            id && status === "COMPLETED" && JSON.stringify(toStructuredPricingInput(values)) === lastSent.current
                ? id
                : null,
        reset: () => {
            setId(null)
            setKept(null)
            lastSent.current = null
        },
    }
}

/** Nom du produit préremplie « type · sous-jacents » (D22) tant que l'utilisateur ne l'a pas saisi ; vidé, il reprend le nom proposé. Un produit enregistré (`saved`) garde le sien. */
export function useProductName(form: StructuredForm, saved = false) {
    const t = useTranslations("pages.structured")
    const { control, setValue, formState } = form
    const product = useWatch({ control, name: "product" })
    const symbols = useWatch({ control, name: "underlyings" })
        .map(({ symbol }) => symbol)
        .join(" · ")
    const touched = saved || formState.dirtyFields.name

    useEffect(() => {
        if (!touched) setValue("name", `${t(`products.${product}`)} · ${symbols}`.slice(0, PRODUCT_NAME_LENGTH.max))
    }, [touched, product, symbols, setValue, t])
}
