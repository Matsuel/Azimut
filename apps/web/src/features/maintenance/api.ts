/** Sonde `GET /health` du web (relais de `/readiness` de core-backend) ; renvoie `true` (TanStack Query refuse un `undefined`), lève si le web ou le backend ne répond pas en `200`. */
export async function checkHealth(): Promise<true> {
    const response = await fetch("/health", { cache: "no-store" })
    if (!response.ok) throw new Error(`Serveur indisponible : ${response.status}`)
    return true
}
