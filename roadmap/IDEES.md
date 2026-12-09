# Idées de features après la V2

Réservoir d'idées, **pas des features planifiées** : chacune devient un dossier `roadmap/<NN>-<slug>/` (skill `feature-roadmap`) quand le propriétaire la retient. Classées par rapport valeur / effort, en s'appuyant sur ce qui existe déjà. Écrit le 2026-12-09.

| # | Idée | Ce que ça apporte | S'appuie sur | Effort estimé | Remarque |
| --- | --- | --- | --- | --- | --- |
| 1 | **Bibliothèque de stratégies** : portefeuilles modèles (60/40, tous temps, monde en ETF…) à cloner et tester en un clic | Acquisition (pages indexables, partage), activation (premier backtest sans rien saisir) | Backtest, partage (38) | Faible | Le plus rapide pour faire entrer un nouvel utilisateur. |
| 2 | **Alertes** : dérive d'allocation, drawdown franchi, rebalancement dû, produit proche de sa barrière | Rétention : une raison de revenir ; argument Pro | Notifications (15), risque (13), produits (21) | Moyen | L'entrée « Alertes » existait dans la maquette d'origine. |
| 3 | **Suivi de performance réel** : photo quotidienne d'un portefeuille synchronisé, rendement dans le temps, comparaison à un indice et au backtest | Donne un sens au portefeuille réel : « où j'en suis vraiment » | 27, 33 | Moyen | Demande de stocker des instantanés quotidiens. |
| 4 | **Rebalancement assisté** : écart à la cible, montants à rééquilibrer (sans passer d'ordre), effet sur le risque | Cas d'usage concret d'un investisseur régulier | 27, risque (13) | Moyen | Calcul dans un engine, jamais dans le web. |
| 5 | **Objectifs et taux de retrait** : « combien épargner pour 500 000 € à 55 ans », durée d'un capital en retrait | Très demandé des particuliers ; réutilise Monte Carlo | Projection (14) | Moyen | Déjà noté COULD après la 14. |
| 6 | **Stress historiques prédéfinis** : 2008, 2020, 2022 appliqués au portefeuille | Pédagogique, partageable, facile | Risque (13), stress du 22 | Faible | Écran « Risque » à compléter. |
| 7 | **Frais et fiscalité (France)** — *planifiée : feature 39* : impact des frais d'ETF et de courtier sur 20 ans ; PEA contre compte-titres | Différenciation forte pour un public français | Backtest (frais déjà modélisés) | Moyen à élevé | La fiscalité est un domaine à risque : à faire valider, présenter comme simulation. |
| 8 | **Optimisation minimale** (variance minimale, Sharpe maximal) | Remplit la page Optimisation vide ; suite naturelle du risque | Risque (13) | Moyen | Déjà noté COULD après la 13. |
| 9 | **Rapport PDF** d'un backtest ou d'un portefeuille | Partage hors application ; remplit la page Rapports vide | Résultats existants | Faible à moyen | Utile aux étudiants et aux conseillers. |
| 10 | **Import de relevé étendu** : CSV des principaux courtiers français, voire lecture d'un PDF assistée | Voie de secours si Powens ne couvre pas les PEA | Import CSV (27) | Moyen | La lecture de PDF par l'IA demande un contrôle strict de l'exactitude. |
| 11 | **Parcours pédagogique** : leçons courtes et quiz appuyés sur de vrais calculs | Acquisition par le contenu et fidélisation des étudiants | Démo (38), glossaire | Moyen | Contenu à produire, plus que du code. |
| 12 | **Mode conseiller (B2B)** : un professionnel suit plusieurs portefeuilles clients en lecture seule | Autre marché, revenus par siège | 27, 28 | Élevé | Change le modèle d'offre et le cadre légal ; à étudier à part. |
| 13 | **Application mobile ou PWA** avec notifications | Usage quotidien des alertes | Notifications (15), alertes (2) | Moyen | Après les alertes. |
| 14 | **Autres actifs synchronisés** : assurance-vie, crypto | Vue complète du patrimoine | Powens (33) | Moyen à élevé | Dépend de la couverture de Powens. |

## Ordre que je recommande

1. **Bibliothèque de stratégies** (1) et **stress historiques** (6) : peu de code, effet immédiat sur l'acquisition et la page Risque.
2. **Alertes** (2) : première vraie raison de revenir.
3. **Suivi de performance** (3) puis **rebalancement assisté** (4) : exploitent le portefeuille réel et la synchronisation.
4. **Objectifs** (5) et **frais et fiscalité** (7) : différenciation pour le public français.
5. Le reste selon ce que disent la bêta et l'entonnoir (38).
