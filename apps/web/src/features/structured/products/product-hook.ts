import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { useRouter } from "next/navigation"
import { useState } from "react"
import type { UseFormReturn } from "react-hook-form"
import { routes } from "@/lib/routes"
import {
    createProduct,
    deleteProduct,
    getProduct,
    getTermSheet,
    issueProduct,
    listProducts,
    updateProduct,
} from "../api"
import { toStructuredPricingInput } from "../pricing-input"
import type { StructuredFormValues } from "../schema"
import type { StructuredProductDto, StructuredProductWrite } from "../types"

export const PRODUCTS_KEY = ["structured", "products"] as const

/** Produits enregistrés de l'utilisateur (clé `["structured", "products", "list"]`), du plus récent au plus ancien. */
export function useStructuredProducts() {
    return useQuery({ queryKey: [...PRODUCTS_KEY, "list"], queryFn: listProducts })
}

/** Un produit enregistré (clé `["structured", "products", "detail", id]`) ; un `404` n'est pas relancé. */
export function useStructuredProduct(id: string) {
    return useQuery({ queryKey: [...PRODUCTS_KEY, "detail", id], queryFn: () => getProduct(id), retry: false })
}

/** Term sheet d'un produit (clé `["structured", "products", "term-sheet", id]`) ; un `404` ou un `409` n'est pas relancé. */
export function useTermSheet(id: string) {
    return useQuery({ queryKey: [...PRODUCTS_KEY, "term-sheet", id], queryFn: () => getTermSheet(id), retry: false })
}

// Mutation d'un produit : la réponse entre dans le cache de sa fiche, la liste est relue
function useProductMutation<V>(mutationFn: (variables: V) => Promise<StructuredProductDto>) {
    const queryClient = useQueryClient()
    return useMutation({
        mutationFn,
        onSuccess: (product) => {
            queryClient.setQueryData([...PRODUCTS_KEY, "detail", product.id], product)
            return queryClient.invalidateQueries({ queryKey: [...PRODUCTS_KEY, "list"] })
        },
    })
}

/** Crée un brouillon, ou en duplique un (même corps, `name` modifié). */
export function useCreateProduct() {
    return useProductMutation(createProduct)
}

/** Supprime un produit à tout statut : la liste et la fiche sont relues. */
export function useDeleteProduct() {
    const queryClient = useQueryClient()
    return useMutation({
        mutationFn: deleteProduct,
        onSuccess: () => queryClient.invalidateQueries({ queryKey: PRODUCTS_KEY }),
    })
}

type SaveOptions = {
    form: UseFormReturn<StructuredFormValues>
    product?: StructuredProductDto // brouillon rouvert : « Enregistrer » le met à jour au lieu d'en créer un
    // Identifiant de la demande de calcul terminée sur ces valeurs, `null` si le calcul n'est pas à jour : son résultat est alors rattaché au produit
    pricingIdOf: (values: StructuredFormValues) => string | null
}

/**
 * « Enregistrer en brouillon » et « Émettre le produit » de l'étape Résultat. Enregistrer crée le brouillon puis ouvre sa page, ou met à jour
 * celui qui est ouvert ; émettre enregistre d'abord les valeurs affichées, émet (les termes se figent) puis revient à la liste. Une saisie
 * invalide n'envoie rien (`invalid`). `error` est la dernière erreur de l'API ; `saved` vaut `true` après la mise à jour d'un brouillon ouvert.
 */
export function useSaveProduct({ form, product, pricingIdOf }: SaveOptions) {
    const router = useRouter()
    const [invalid, setInvalid] = useState(false)
    const create = useProductMutation(createProduct)
    const update = useProductMutation((variables: { id: string; body: StructuredProductWrite }) =>
        updateProduct(variables.id, variables.body),
    )
    const issue = useProductMutation(issueProduct)

    const persist = (values: StructuredFormValues) => {
        const body: StructuredProductWrite = {
            name: values.name.trim(),
            input: toStructuredPricingInput(values).structured,
            pricingId: pricingIdOf(values) ?? undefined,
        }
        return product ? update.mutateAsync({ id: product.id, body }) : create.mutateAsync(body)
    }
    // Une erreur de l'API reste dans l'état de sa mutation (`error`) : la promesse rejetée n'a rien de plus à dire
    const submit = (action: (values: StructuredFormValues) => Promise<void>) =>
        form.handleSubmit(
            (values) => {
                setInvalid(false)
                return action(values).catch(() => undefined)
            },
            () => setInvalid(true),
        )

    return {
        invalid,
        error: create.error ?? update.error ?? issue.error,
        saved: update.isSuccess && !update.isPending,
        pending: create.isPending || update.isPending || issue.isPending,
        save: submit(async (values) => {
            const saved = await persist(values)
            if (!product) router.replace(routes.structuredProduct(saved.id))
        }),
        issue: submit(async (values) => {
            await issue.mutateAsync((await persist(values)).id)
            router.push(routes.structured)
        }),
    }
}
