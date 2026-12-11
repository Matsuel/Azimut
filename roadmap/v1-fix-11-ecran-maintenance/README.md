# V1-fix-11 · Écran de maintenance automatique

- **Statut** : Livrée
- **Roadmap** : hors « Roadmap annuelle » — demande de l'utilisateur du 2026-12-11 (savoir à tout instant que le serveur est up, sinon l'annoncer)
- **Période** : 2026-12-11
- **Branche / PR** : `fix/12-ecran-maintenance` · PR #38
- **Points** : 8 (MUST 8) — estimés a posteriori
- **Maquettes** : `21 · fix-12 · Écran de maintenance (61)` (section Figma `870:35102`) : cadre clair `870:35103`, cadre sombre `870:35111` — **proposées**, pas encore validées (retouche demandée explicitement, écart noté : le code est livré avant la validation)
- **Écrans modifiés** : aucun écran existant ; l'écran de maintenance recouvre n'importe quelle page quand le serveur ne répond plus
- **Dépend de** : V1-16 (sondes `/readiness` de core-backend)

## Objectif

Un utilisateur dont le serveur tombe voit un écran de maintenance au lieu d'une application qui échoue en silence, et l'écran disparaît seul au retour du serveur. Le web vérifie lui-même l'état du serveur, sans que 3000 clients ne chargent core-backend.

## Parcours métier

Sans objet : correctif d'infrastructure, aucun calcul financier ni donnée métier.

## Comment

- Route `GET /health` du web (`src/app/health/route.ts`) : relaie `GET /readiness` de core-backend depuis le serveur Next (le navigateur ne peut pas lire cette route, qui est hors `/api` et sans en-têtes CORS). `200` si prêt, `503` sinon.
- `isBackendReady` (`features/maintenance/backend-health.ts`) : verdict mémorisé côté serveur, sondes simultanées fusionnées. Un client ne déclenche jamais une sonde de core-backend à lui seul.
- `useServerDown` (`hook.ts`) : TanStack Query sur `/health`, 30 s quand tout va bien, 5 s en panne, une relance à 3 s avant de conclure.
- `MaintenanceGuard` (`maintenance-guard.tsx`) dans le `RootLayout` : écran plein page (`Empty` de shadcn) par-dessus l'app, enfants restant montés.

## Décisions

| # | Décision | Raison | Trace |
| --- | --- | --- | --- |
| D1 | Le web sonde `/health`, qui relaie `/readiness` | `/readiness` n'a pas d'en-têtes CORS (enregistrée avant `cors`) ; la relayer évite d'y toucher | `ac4b2f6` |
| D2 | Verdict « prêt » mémorisé 10 s côté serveur | 3000 clients × 30 s = 100 requêtes/s qui feraient chacune contrôler base et Kafka ; une sonde par instance et par période | `ac4b2f6` |
| D3 | Verdict « indisponible » mémorisé 2 s seulement, relance client à 3 s | Au démarrage (web prêt avant core-backend), un « indisponible » gardé 10 s déclenchait l'écran sans raison | `6d08bfc` |
| D4 | Écran en surimpression, enfants montés | Un formulaire en cours de saisie n'est pas perdu quand une sonde échoue | `ac4b2f6` |

## Écarts au plan

- Le cache et le défaut de démarrage n'étaient pas prévus : le premier est venu de la question de charge (3000 clients), le second d'un retour de l'utilisateur après essai (`6d08bfc`). La cause du second est une hypothèse (démarrage), confirmée par l'utilisateur après correction.
- Un test a trouvé un bug avant livraison : `checkHealth` renvoyait `undefined`, que TanStack Query traite comme une erreur ; la garde aurait toujours affiché la maintenance.
- La maquette a été alignée sur le rendu de la primitive `Empty` (titre 14 px / 500, rayon 10 px) après mesure à 5 largeurs, plutôt que de modifier `ui/empty`.

## Bilan

Écran de maintenance automatique livré, rendu mesuré à 393, 768, 1024, 1280 et 1440 px (clair et sombre) sans écart de plus de 1 px. `bun run verify` à 0 échec, CI verte (E2E compris). Redémarrer le web.
Non repris : TD-88 (aucun écran si le web lui-même est à l'arrêt ; page statique à l'ingress). Pas d'E2E (pas un parcours utilisateur normal) ni de test avec un vrai core-backend arrêté (503 simulé dans Playwright). La maquette reste à valider.

## Fichiers

- [`US.md`](US.md) — user stories et critères d'acceptation
- [`TASKS.md`](TASKS.md) — tâches, points, dépendances
