# V1-fix-11 · Écran de maintenance automatique — User stories

> Sources : demande de l'utilisateur du 2026-12-11, maquette `21 · fix-12 · Écran de maintenance (61)` (`870:35103` clair, `870:35111` sombre, proposées).

## Point de départ

| Couche | Existant | Manque |
| --- | --- | --- |
| `packages/http/src/probes.ts`, `apps/core-backend/index.ts` | `GET /readiness` (base, Kafka), hors `/api`, sans CORS | Rien : réutilisée telle quelle |
| `apps/web/src/app/layout.tsx` | `RootLayout` avec `QueryProvider` | Garde de maintenance |
| `apps/web/src/components/ui/empty.tsx` | Primitive `Empty` | Rien : réutilisée |
| `apps/web/messages/` | Pas de texte de maintenance | `maintenance.title`, `maintenance.description` |

## Hors périmètre

- Page statique quand le web lui-même est à l'arrêt : TD-88.
- Affichage de l'état détaillé des services : c'est la page Monitoring (feature V1-16).

## Décisions à valider

Aucune : D1 à D4 du `README.md` sont prises.

---

## User stories

### Lot 1 — Correctif

#### US-01 · Un écran de maintenance quand le serveur ne répond plus — MUST

**En tant qu'** utilisateur, **je veux** voir un écran de maintenance quand le serveur est indisponible **afin de** comprendre que le problème ne vient pas de moi et que la page reviendra seule.

Critères d'acceptation :
- [x] Après deux échecs de sonde de suite, un écran plein page « Maintenance en cours » recouvre l'application, en français et en anglais.
- [x] L'écran disparaît seul au retour du serveur, sans recharger la page.
- [x] Aucun écran de maintenance tant que la première sonde n'a pas échoué.
- [x] Le rendu correspond à la maquette à 393, 768, 1024, 1280 et 1440 px, en clair et en sombre.

Tâches : T-01, T-02.

#### US-02 · Une sonde qui ne charge pas core-backend — MUST

**En tant qu'** exploitant, **je veux** que le nombre de clients connectés ne multiplie pas les sondes de core-backend **afin de** ne pas le charger pour rien.

Critères d'acceptation :
- [x] Des requêtes `/health` simultanées ou rapprochées déclenchent un seul appel à `/readiness`.
- [x] Un test le vérifie.

Tâches : T-03.

#### US-03 · Pas de maintenance sans raison au démarrage — MUST

**En tant qu'** utilisateur, **je veux** que l'écran ne s'affiche pas quand le serveur est déjà revenu **afin de ne pas** voir une panne qui n'existe plus.

Critères d'acceptation :
- [x] Un verdict « indisponible » est relu après 2 s, un verdict « prêt » reste mémorisé 10 s (test).
- [x] Vérifié par l'utilisateur au démarrage de `bun run dev`.

Tâches : T-04.
