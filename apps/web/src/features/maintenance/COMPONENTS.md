# Catalogue web : `features/maintenance`

Écran de maintenance automatique (correctif, sans maquette Figma : retouche demandée par l'utilisateur). Le web sonde `GET /health` (route du web, `src/app/health/route.ts`, relais de `GET /readiness` de core-backend, `200` ou `503`, verdict mémorisé 10 s côté serveur : une sonde backend par instance et par période, quel que soit le nombre de clients) et recouvre la page tant que le serveur ne répond pas. Gabarits d'entrée : [`COMPONENTS.md`](../../../COMPONENTS.md#gabarits).

### MaintenanceGuard

- **Import** : `import { MaintenanceGuard } from "@/features/maintenance/maintenance-guard"`.
- **Rôle** : enveloppe du `RootLayout` (sous `QueryProvider`) : affiche `children` et, si le serveur est down, un écran plein page (`role="alert"`, titre « Maintenance en cours ») par-dessus ; les enfants restent montés. L'écran disparaît seul au retour du serveur.
- **Props** :
  - `children` : l'app.
- **Source** : `src/features/maintenance/maintenance-guard.tsx`.

### `features/maintenance/api.ts`

- **Import** : `import { checkHealth } from "@/features/maintenance/api"`.

| Export | Rôle (et unité) |
| --- | --- |
| `checkHealth` | `GET /health` du web ; renvoie `true`, lève si le web ou core-backend ne répond pas en `200`. |

### `features/maintenance/hook.ts`

- **Import** : `import { useServerDown } from "@/features/maintenance/hook"`.

| Export | Rôle (et unité) |
| --- | --- |
| `useServerDown` | `true` après deux échecs de sonde de suite (une relance à 3 s) ; sonde relue toutes les `HEALTH_REFRESH_MS`, ou `HEALTH_DOWN_REFRESH_MS` en panne. |

### `features/maintenance/constants.ts`

- **Import** : `import { HEALTH_REFRESH_MS, HEALTH_DOWN_REFRESH_MS } from "@/features/maintenance/constants"`.

| Export | Rôle (et unité) |
| --- | --- |
| `HEALTH_REFRESH_MS` | Intervalle de sonde quand l'app répond, ms (30 000). |
| `HEALTH_DOWN_REFRESH_MS` | Intervalle de sonde pendant la maintenance, ms (5 000). |

### `features/maintenance/backend-health.ts`

- **Import** : `import { isBackendReady, HEALTH_CACHE_MS } from "@/features/maintenance/backend-health"` (serveur Next seulement).

| Export | Rôle (et unité) |
| --- | --- |
| `isBackendReady` | `true` si `GET /readiness` de core-backend répond `200` ; verdict mémorisé `HEALTH_CACHE_MS` (prêt) ou `HEALTH_DOWN_CACHE_MS` (indisponible), sondes simultanées fusionnées. Appelé par la route `/health`. |
| `HEALTH_CACHE_MS` | Validité d'un verdict « prêt », ms (10 000). |
| `HEALTH_DOWN_CACHE_MS` | Validité d'un verdict « indisponible », ms (2 000) : un démarrage ne garde pas la maintenance. |
| `resetBackendHealth` | Vide le verdict (tests). |
