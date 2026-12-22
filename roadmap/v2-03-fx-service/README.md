# V2-03 · fx-service : catalogue des monnaies et taux de change

- **Statut** : Planifiée
- **Roadmap** : hors « Roadmap annuelle » — idée du 2026-11-29 (monnaie de base choisie par l'utilisateur) ; socle de la feature V2-04
- **Période** : à planifier
- **Branche / PR** : `feat/v2-03-fx-service`
- **Points** : 44 (MUST 41, SHOULD 3) — prévus (39 au plan initial ; révisé le 2026-12-22)
- **Maquettes** : aucune propre (service sans écran) ; la ligne `fx-service` de la page Monitoring est dessinée dans `09 · Monitoring · à modifier (F29)` (node `738:32255`, section Figma `741:26537`)
- **Écrans modifiés** : `09 · Monitoring` (node `606:14644`, dernier état `09 · Monitoring · à modifier (F16)`) : ligne `fx-service` (statut, dernière synchronisation du catalogue) — dessiné dans la copie `09 · Monitoring · à modifier (F29)` (`738:32255`, états « opérationnel » et « dégradé »)
- **Dépend de** : V1-16 (sondes et page Monitoring, livrée), V1-24 (charts et images, livrée) ; V2-01, livrée avant dans l'ordre retenu, dont la valorisation change de source de taux (T-09)

## Objectif

Un service dédié sait quelles monnaies ISO existent, depuis quelle date chacune a un historique, et donne les taux de change entre deux monnaies quelconques sur une période. Les moteurs (backtest, risque, pricing) et market-service lui demandent leurs taux au lieu des paires `EURxxx=X` de Yahoo, qui ne couvrent pas les monnaies exotiques. C'est le socle de la monnaie de base (feature V2-04).

## Comment

`apps/fx-service` : service Express 5 sur le modèle de `market-service` (couches `routes`/`controller`/`services`/`repositories`, clé interne, `registerProbes`), avec **sa propre base** `fx` (Prisma), comme `notification-service`. Deux sources de données, deux usages :

- **Catalogue** (`GET /api/fx/currencies`) : table `Currency` (code ISO, nom, symbole, `startDate`, `endDate`), alimentée par `GET https://api.frankfurter.dev/v2/currencies` filtré sur `type = currency` (pas de cryptos). Synchronisée au démarrage puis chaque jour. Lue en base : les écrans et le sélecteur de la feature V2-04 marchent même quand Frankfurter est en panne.
- **Taux** (`GET /api/fx/rates`) : appel direct à `GET https://api.frankfurter.dev/v2/rates` (base `EUR`, plage de dates, monnaies demandées), cache mémoire, une seconde tentative sur 502/503/504 ou délai. Les taux croisés (`GBP → USD`) se calculent à la lecture : `taux(a→b) = taux(EUR→b) / taux(EUR→a)` (helper dans `packages/utils/src/fx.ts`, à côté de `rateOn`).

`packages/fx-client` (`FxClient`) : lecture par les engines et market-service, sur le modèle de `packages/market-client` (clé interne, délai, seconde tentative, réponse validée par le contrat). `packages/contracts/src/fx.ts` : schémas `currencySchema`, `ratesSchema`, codes d'erreur. backtest-engine et risk-engine abandonnent les paires Yahoo `EURxxx=X` (`engine/backtest.fx.ts`, `engine/risk.utils.ts`, `services/risk.service.ts`).

## Décisions

| # | Décision | Raison | Trace |
| --- | --- | --- | --- |
| D1 | Un service dédié `fx-service` (port 8005), pas une route de market-service. | Deuxième fournisseur externe, avec ses pannes, son cache et sa sonde propres ; décision du PO le 2026-11-29. | `US.md` |
| D2 | Frankfurter est la **seule** source de change ; Yahoo ne sert plus qu'aux cours d'actions. | Une seule source de vérité ; Yahoo ne couvre pas toutes les monnaies. | `US.md` |
| D3 | La base ne contient que le catalogue des monnaies ; les taux ne sont pas stockés. | Demande du PO : écrans servis par la base, calculs servis par l'API. Les taux de la BCE ne se révisent pas après publication : un recalcul retrouve les mêmes chiffres. | `US.md` |
| D4 | Seules les monnaies de `type = currency` entrent dans le catalogue (aucune crypto). | « Monnaies » = monnaies ISO ; décision du PO. | `US.md` |
| D5 | Taux demandés en base `EUR`, taux croisés calculés par nous. | Un seul jeu de séries en cache, partagé par toutes les paires. | `US.md` |
| D6 | Une période que l'historique d'une monnaie ne couvre pas est refusée (`CURRENCY_NOT_COVERED` avec `since`), jamais extrapolée. | Un taux inventé fausserait un rendement. | `US.md` |
| D7 | Readiness : `503` si la base est injoignable ou si le catalogue n'a pas été synchronisé depuis plus de 3 jours ouvrés. Frankfurter injoignable seul ne rend pas le service `503`. | Le catalogue en base suffit à servir les écrans ; la fraîcheur révèle une synchronisation cassée. | `US.md` |
| D8 | Un jour sans taux (week-end, jour férié) prend le dernier taux connu (`rateOn`). | Comportement actuel des engines, conservé. | `packages/utils/src/fx.ts` |

## Écarts au plan

Révision du 2026-12-22 : plan relu contre le code et contre l'API de Frankfurter (39 → 44 points).

- **T-12 ajoutée** (5 points) : aucune tâche ne déployait le nouveau service ni sa base, alors que la CI, les images, Argo CD et le script des tags ont des listes écrites en dur.
- **T-11** passe de US-03 (SHOULD) à US-02 (MUST) et vient après T-09. Le faux market-service cote tout en euros : aucun parcours ne convertissait, il faut y ajouter un actif en dollars.
- **T-09** couvre aussi la valorisation du portefeuille réel (V2-01), qui lit les mêmes paires Yahoo.
- **T-10** : le contrat des sondes ne sait pas porter une date de synchronisation ; elle dépend de T-04.
- Chemin critique recalculé (24 points).

## Question ouverte

- **Source des taux (D3), à trancher avant T-06.** D3 s'appuie sur « les taux de la BCE ne se révisent pas ». Or l'API v2 mélange par défaut plusieurs fournisseurs ; seul le paramètre `providers` impose une source. La BCE seule garde la reproductibilité mais ne couvre pas les monnaies exotiques, qui sont la raison d'être du service (D2). Le mélange les couvre, mais un taux passé peut changer quand une source s'ajoute. Mesuré le 2026-12-22 : pour 1 EUR en USD au 2024-01-02, le mélange (une centaine de sources) donne 1,1018 et la BCE 1,0956, soit 0,57 % d'écart.
- L'ADR 0008 est encore `proposed` : à passer `accepted` au démarrage, avec la réponse à cette question.

## Fichiers

- [`US.md`](US.md) — user stories et critères d'acceptation
- [`TASKS.md`](TASKS.md) — tâches, points, dépendances
