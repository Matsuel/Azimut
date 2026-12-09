# fix-11 · Honnêteté de l'interface : menu, connexion et devise des prix

- **Statut** : Planifiée
- **Roadmap** : hors « Roadmap annuelle » — revue « client » du 2026-12-08 (premier lot de la V2)
- **Période** : à fixer au démarrage
- **Branche / PR** : `fix/11-honnetete-interface`
- **Points** : 9 (MUST 9) — prévus
- **Maquettes** : `05.4 · Sidebar · à modifier (fix-11)` (node `756:27497`, section Figma `756:26914`) — **validées le 2026-12-09** (nom de marque : Azimut) ; le code peut commencer
- **Écrans modifiés** : sidebar de tous les écrans (`constants/sidebar.tsx`) : entrées Optimisation, Paper trading, Rapports et section « Trading virtuel » retirées — à mettre à jour (copie `05.4`)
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

Aucun (planification).

## Bilan

Clôture seulement.

## Fichiers

- [`US.md`](US.md) — user stories et critères d'acceptation
- [`TASKS.md`](TASKS.md) — tâches, points, dépendances
