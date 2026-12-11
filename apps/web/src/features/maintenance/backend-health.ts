import { apiUrl } from "@/lib/env"

/** Délai de la sonde de core-backend, en ms : au-delà, le backend est tenu pour indisponible. */
const READINESS_TIMEOUT_MS = 3_000

/**
 * Durée de validité du dernier verdict, en ms : tous les clients lisent le même, donc core-backend reçoit au plus
 * une sonde (base et Kafka contrôlées) par instance du web et par période, quel que soit le nombre d'onglets ouverts.
 * Une panne ou un retour se voit au plus ce délai plus l'intervalle de sonde du client (`constants.ts`).
 */
export const HEALTH_CACHE_MS = 10_000

let verdict: { ready: boolean; at: number } | null = null
// Sonde en cours : des requêtes simultanées à cache périmé partagent le même appel
let inflight: Promise<boolean> | null = null

function probeBackend(): Promise<boolean> {
    return fetch(new URL("/readiness", apiUrl), {
        cache: "no-store",
        signal: AbortSignal.timeout(READINESS_TIMEOUT_MS),
    })
        .then((response) => response.ok)
        .catch(() => false)
}

/**
 * `true` si `GET /readiness` de core-backend (hors `/api`, sans auth) répond `200` ; `false` sur `503`, injoignable ou
 * trop lent. Verdict mémorisé `HEALTH_CACHE_MS` côté serveur Next.
 */
export async function isBackendReady(): Promise<boolean> {
    if (!verdict || Date.now() - verdict.at >= HEALTH_CACHE_MS) {
        inflight ??= probeBackend().finally(() => {
            inflight = null
        })
        verdict = { ready: await inflight, at: Date.now() }
    }
    return verdict.ready
}

/** Vide le verdict mémorisé (tests). */
export function resetBackendHealth() {
    verdict = null
    inflight = null
}
