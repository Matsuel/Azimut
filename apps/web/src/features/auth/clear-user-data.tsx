"use client"

import { useQueryClient } from "@tanstack/react-query"
import { useEffect } from "react"
import { toast } from "sonner"

/**
 * Efface les données de l'utilisateur précédent gardées dans l'onglet (cache TanStack Query, toasts). Monté par le layout
 * `(auth)`, passage obligé de tout changement d'utilisateur (déconnexion, session expirée) : l'écran connecté est alors
 * démonté, aucune requête n'est relancée sans session.
 */
export function ClearUserData() {
    const queryClient = useQueryClient()

    useEffect(() => {
        queryClient.clear()
        toast.dismiss()
    }, [queryClient])

    return null
}
