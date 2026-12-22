# V2-fix-01 · Honnêteté de l'interface : menu, connexion et devise des prix

- **Statut** : Livrée
- **Roadmap** : hors « Roadmap annuelle » — revue « client » du 2026-12-08 (premier lot de la V2)
- **Période** : 2026-12-09
- **Branche / PR** : `fix/11-honnetete-interface` — PR #28 (fusionnée le 2026-12-09)
- **Points** : 9 (MUST 9) — réels 9 + retouche de la sidebar
- **Maquettes** : `05.4 · Sidebar · à modifier (fix-11)` (node `756:27497`, section Figma `756:26914`) — **validées le 2026-12-09** (nom de marque : Azimut) ; le code peut commencer
- **Écrans modifiés** : sidebar de tous les écrans (`constants/sidebar.tsx`) : entrées Optimisation, Paper trading, Rapports et section « Trading virtuel » retirées — mise à jour faite (copie `05.4`)
- **Dépend de** : aucune

## Objectif

Un client qui ouvre l'application ne tombe plus sur des pages vides, ne voit plus une erreur muette à la connexion et lit ses prix dans la bonne devise. Ce sont trois défauts de confiance relevés en se mettant à la place d'un client le 2026-12-08, tous petits et indépendants.

## Comment

- Menu : `sidebarSections` de `apps/web/src/constants/sidebar.tsx` perd les entrées dont la page n'est qu'un titre (Optimisation, Paper trading, Rapports). Les routes et leurs pages restent (COULD, 19 à 21 des maquettes) : elles reviennent dans le menu avec leur feature.
- Connexion : `LoginForm` et `RegisterForm` attrapent le rejet de `mutateAsync` (TD-45) comme les formulaires de backtest.
- Devise : `MARKET_CURRENCY = "USD"` est remplacé par la devise de cotation de chaque actif (TD-56). La devise est déjà portée par le contrat `market.ts` (ISO 4217) : à vérifier en T-03 avant de toucher à market-service.

## Décisions

| # | Décision | Raison | Trace |
| --- | --- | --- | --- |
| D1 | Masquer dans le menu, pas supprimer les pages | Les maquettes et les routes existent ; seul le lien trompe. | `US.md` |
| D2 | La section « Trading virtuel » disparaît avec son seul onglet | Un titre de groupe sans entrée est du bruit. | `US.md` |

## Écarts au plan

- T-03 change le contrat de `GET /api/market/details/:id` : la réponse devient `{ currency, points }` (`MarketHistory`), `MarketAsset` gagne `currency` ; market-service convertit les sous-unités (`GBp` → `GBP`). Le web n'avait aucune autre source de devise.
- La sidebar a aussi été remise au gabarit de la maquette `05.4` (pas de 34 px entre entrées, écart de 4 px entre groupes, sous-titre `navigation.tagline` sous « Azimut »), mesuré aux cinq largeurs : demande du 2026-12-09.

Révision du 2026-12-22 : clôture relue contre le code. Tous les critères prouvés sont cochés ; deux restent ouverts et partiels, sans effet visible dans le menu (fil d'Ariane absent sur les trois pages masquées, trois descriptions `navigation.descriptions` devenues inutiles). Ils se règlent quand ces pages reviennent dans le menu ou sont supprimées. Chemin critique et graphe corrigés (T-04 dépend de T-01 et T-02).

## Bilan

Menu sans page vide, rejet de connexion et d'inscription affiché, prix dans la devise de cotation. TD-45 et TD-56 fermées. E2E : 38/38 ; `bun run verify` à 0 échec. Redémarrer market-service et le web (contrat modifié).
Non repris : le logo de la maquette (`trending-up`) diffère de l'icône actuelle de la marque ; à trancher avec la marque V2.

## Fichiers

- [`US.md`](US.md) — user stories et critères d'acceptation
- [`TASKS.md`](TASKS.md) — tâches, points, dépendances
