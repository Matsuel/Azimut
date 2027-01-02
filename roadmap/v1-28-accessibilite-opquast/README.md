# V1-28 · Accessibilité : audit OPQUAST et corrections

- **Statut** : Planifiée
- **Roadmap** : hors « Roadmap annuelle » — demande du 2026-12-22 (compétence éliminatoire C2.2.3 du titre RNCP39583)
- **Période** : après V1-26, avant V1-27 ; second passage au gel du 2027-06-15
- **Branche / PR** : `feat/v1-28-accessibilite-opquast` — PR à ouvrir
- **Points** : 21 (MUST 18, SHOULD 3) — prévus
- **Maquettes** : aucune
- **Écrans modifiés** : lien « Aller au contenu », visible au focus, sur toutes les pages — à dessiner. Les autres écrans touchés se listent ici après l'audit (T-03).
- **Dépend de** : TD-105 (lignes de tableau au clavier) corrigée. Aucune feature.

## Objectif

Cinq écrans clés s'utilisent au clavier, au lecteur d'écran et avec un zoom, et le résultat est mesuré avec un référentiel reconnu. L'audit vient avant la V2 : les écrans suivants naissent conformes au lieu d'être repris.

## Comment

Une grille tirée d'OPQUAST, un contrôle automatique dans les E2E pour ce qu'une machine sait voir, un passage à la main pour le reste, puis des corrections dans les composants partagés plutôt que dans chaque écran.

## Décisions

| # | Décision | Raison | Trace |
| --- | --- | --- | --- |
| D1 | **Référentiel** : OPQUAST version 5 (245 règles, 2025-2030), limité aux règles qui servent l'accessibilité | Déjà travaillé par le candidat en certification, et cité par la grille du titre. Il couvre toute la qualité web : la grille dit ce qu'il ne couvre pas face au RGAA et aux WCAG. | Décision de l'utilisateur du 2026-12-22 |
| D2 | **Contrôle automatique** : `@axe-core/playwright` dans les E2E (nouvelle dépendance de développement) | Les E2E ouvrent déjà les écrans avec de vraies données ; un défaut corrigé ne revient pas. | À valider |
| D3 | **Écrans audités** : connexion, liste des backtests, nouveau backtest, résultat d'un backtest, risque | Le parcours de démonstration : formulaire, tableau, graphiques et navigation y sont tous. Le Dashboard s'ajoute quand V2-05 l'aura rempli. | À valider |

## Écarts au plan

Aucun. L'audit et les corrections viennent de V3-01 (T-08), qui garde la déclaration publique.

## Bilan

À écrire à la clôture de la feature.

## Fichiers

- [`US.md`](US.md) — user stories et critères d'acceptation
- [`TASKS.md`](TASKS.md) — tâches, points, dépendances
