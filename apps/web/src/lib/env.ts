import { z } from "zod"

// Lue littéralement : Next ne remplace dans le bundle client que `process.env.NEXT_PUBLIC_*` écrit en entier
const parsed = z.object({ NEXT_PUBLIC_API_URL: z.url(), API_INTERNAL_URL: z.url().optional() }).safeParse({
    NEXT_PUBLIC_API_URL: process.env.NEXT_PUBLIC_API_URL,
    // Pas de préfixe NEXT_PUBLIC_ : absente du bundle client, lue seulement par le serveur Next
    API_INTERNAL_URL: process.env.API_INTERNAL_URL || undefined,
})

if (!parsed.success) {
    throw new Error(`Variables d'environnement invalides : ${z.prettifyError(parsed.error)}`)
}

/**
 * Variables d'environnement du web, validées au chargement. `NEXT_PUBLIC_API_URL` : base des routes de core-backend (`…/api`),
 * adresse publique vue du navigateur. `API_INTERNAL_URL` (facultative) : la même base vue du serveur Next.
 */
export const env = parsed.data

/**
 * Base des routes de core-backend pour le code qui s'exécute ici : le navigateur utilise toujours l'adresse publique ;
 * le serveur Next préfère `API_INTERNAL_URL` (sur un cluster, l'adresse publique peut ne pas répondre depuis un pod,
 * `localtest.me` y vise le pod lui-même), à défaut l'adresse publique.
 */
export function resolveApiUrl(
    isServer: boolean,
    vars: { NEXT_PUBLIC_API_URL: string; API_INTERNAL_URL?: string },
): string {
    return isServer ? (vars.API_INTERNAL_URL ?? vars.NEXT_PUBLIC_API_URL) : vars.NEXT_PUBLIC_API_URL
}

/** Base des routes de core-backend pour le code en cours d'exécution (serveur ou navigateur). */
export const apiUrl = resolveApiUrl(typeof window === "undefined", env)
