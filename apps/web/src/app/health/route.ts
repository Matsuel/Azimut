import { isBackendReady } from "@/features/maintenance/backend-health"

// Jamais mis en cache par Next : le verdict mémorisé est géré par `isBackendReady`
export const dynamic = "force-dynamic"

/**
 * Santé vue du web : relaie `GET /readiness` de core-backend depuis le serveur Next, car le navigateur ne peut pas
 * lire cette route (pas d'en-têtes CORS). `200` si core-backend est prêt, `503` sinon.
 */
export async function GET() {
    const ready = await isBackendReady()
    return Response.json({ status: ready ? "ok" : "unavailable" }, { status: ready ? 200 : 503 })
}
