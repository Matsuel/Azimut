import { useQuery } from "@tanstack/react-query"
import { checkHealth } from "./api"
import { HEALTH_DOWN_REFRESH_MS, HEALTH_REFRESH_MS } from "./constants"

/**
 * `true` quand le serveur ne répond plus (deux échecs de suite, pour ignorer un raté isolé) ; la sonde passe à
 * `HEALTH_DOWN_REFRESH_MS` tant qu'il est down. `false` avant la première réponse : pas d'écran de maintenance au chargement.
 */
export function useServerDown(): boolean {
    const { isError } = useQuery({
        queryKey: ["health"],
        queryFn: checkHealth,
        retry: 1,
        retryDelay: 3_000,
        refetchInterval: (query) => (query.state.status === "error" ? HEALTH_DOWN_REFRESH_MS : HEALTH_REFRESH_MS),
        refetchOnWindowFocus: true,
    })
    return isError
}
