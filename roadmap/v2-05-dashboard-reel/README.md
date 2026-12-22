# V2-05 · Dashboard réel : vue d'ensemble, premiers pas et signaux

- **Statut** : Planifiée
- **Roadmap** : hors « Roadmap annuelle » — revue « client » du 2026-12-08 (V2, priorité 2)
- **Période** : à fixer au démarrage
- **Branche / PR** : `feat/v2-05-dashboard-reel`
- **Points** : 34 (MUST 34, SHOULD 0) — prévus (révisé le 2026-12-22)
- **Maquettes** : section Figma `756:26914` : `05 · Dashboard · à modifier (F31)` (`756:26915`), `05.2 · premiers pas, compte vide` (`756:27109`), `05.3 · chargement` (`756:27303`), `05.4 · Sidebar · à modifier (fix-11)` (`756:27497`) — **validées le 2026-12-09** (nom de marque : Azimut) ; le code peut commencer
- **Écrans modifiés** : `05 · Dashboard` (`301:6083`, mode sombre `301:7064`) : contenu entièrement remplacé (la maquette d'origine montrait des données sans source : paper trading, explorateur, alertes) — à mettre à jour (copie `· à modifier (F31)` dessinée) ; le mode sombre `05.1` est à redessiner après validation
- **Dépend de** : V1-13 (risque), V1-21 (produits), V1-15 (notifications), V1-16 (état des services), V2-04 (monnaie des montants), V2-fix-01 (sidebar)

## Objectif

Le client qui se connecte voit tout de suite l'état de son laboratoire : ses derniers backtests, ses dernières analyses de risque et de projection, ses produits structurés, ce qui demande son attention. Un compte vide est guidé en trois étapes vers son premier backtest. Aujourd'hui `/app` n'est qu'un titre : c'est la première page vue et la plus vide.

## Comment

Aucune valeur n'est calculée par le web : core-backend expose **un agrégat** `GET /api/dashboard` qui assemble ce que les repositories savent déjà (statistiques de backtests, derniers backtests, dernières exécutions de risque et de projection, produits enregistrés, compteur de notifications non lues) et dérive les signaux « À surveiller » par des règles écrites dans un service. Le web affiche. Chaque bloc de l'agrégat est indépendant : un bloc en échec renvoie `null` et le web montre l'état d'erreur de cette seule carte.

## Décisions

| # | Décision | Raison | Trace |
| --- | --- | --- | --- |
| D1 | Agrégat unique `GET /api/dashboard` | Une requête à l'ouverture, aucune valeur métier côté web (règle « Responsabilités »). | `US.md` |
| D2 | Signaux calculés par core-backend : contrainte de risque non respectée, backtest échoué, produit proche de sa barrière, service dégradé (admin seulement) | « Si deux clients montrent le même chiffre, il vient du backend. » | `US.md` |
| D3 | Compte vide = aucun backtest ; l'écran « premiers pas » remplace tout le reste sauf les cartes de chiffres (valeurs `—`) | Un seul critère simple, sans état à stocker. | `US.md` |
| D4 | Pas de graphique de valeur | La maquette d'origine en avait un sans source de données ; la comparaison reste dans Backtests. | `US.md` |
| D5 | Pas de « marge nette cumulée » | Absente de l'API (TD-75) ; hors périmètre. | `US.md` |
| D6 | Erreur partielle par carte (`null`) | Un bloc lent ne doit pas masquer les autres. | `US.md` |

## Écarts au plan

Révision du 2026-12-22 : plan relu contre le code (34 points, inchangés).

- **T-10** passe MUST : la preuve de rendu est obligatoire pour tout écran. Son titre disait 3 largeurs, son critère 5.
- Montants dans la monnaie portée par la donnée, plus en euros : V2-04 est livrée avant.
- **T-02** : le compteur de non lues vit dans notification-service, l'agrégat l'appelle par HTTP.
- **T-05** : rechargement sur notification, sans quoi « sans recharger à la main » (US-03) n'était porté par aucune tâche.
- Chemin critique corrigé : même total (23 points), mais les tâches citées n'en faisaient que 21.

## Questions ouvertes

- **« Proche de sa barrière » (D2), avant T-03** : aucun résultat stocké ne porte la distance à la barrière, seulement « barrière touchée » (oui ou non). Soit le signal devient « barrière touchée », soit backtest-engine ajoute le niveau du pire sous-jacent à chaque revalorisation (contrat, stockage et calcul à ajouter, voir TD-76).
- **Portefeuille réel, avant T-01** : V2-01 sera livrée, mais la maquette validée ne le montre pas. L'ajouter demande une maquette.

## Bilan

Clôture seulement.

## Fichiers

- [`US.md`](US.md) — user stories et critères d'acceptation
- [`TASKS.md`](TASKS.md) — tâches, points, dépendances
