# V1-fix-12 · Dettes hautes de l'audit du 2026-12-22

- **Statut** : En cours (code et contrôles terminés en local ; PR et réglages GitHub à faire)
- **Roadmap** : hors « Roadmap annuelle » — demande de l'utilisateur du 2026-12-22 (corriger les neuf dettes hautes avant V1-25)
- **Période** : 2026-12-22
- **Branche / PR** : `fix/dettes-hautes` · PR à ouvrir
- **Points** : 28 (MUST 28) — estimés a posteriori
- **Maquettes** : aucune nouvelle. Cadres de référence : `06.3 · Réinitialiser mes données (dialog)` (`681:16073`), `06 · Profil` (`681:15866`), `32 · Robustesse` (`453:11911`)
- **Écrans modifiés** : dialog `06.3` (une cinquième ligne, « Produits structurés et leur suivi », absente de la maquette) et texte d'avertissement de la carte « Données » ; tableaux des backtests, du marché et d'un lot (la première cellule devient un lien, sans changement visuel) ; calendriers et messages d'erreur du nouveau backtest, du test rapide et des départs d'un lot ; textes d'aide CAGR, volatilité, max drawdown, courbe de drawdown et fenêtres glissantes
- **Dépend de** : V1-08, V1-10, V1-11, V1-13, V1-14, V1-21, V1-23, V1-fix-10

## Objectif

Les neuf défauts classés « haute » par l'audit ne faussent plus un chiffre, ne perdent plus une donnée et ne montrent plus celles d'un autre compte : un autocallable suit le marché, les métriques comptent les frais, aucun taux de change n'est inventé, les saisies sont bornées et la CI teste tout le dépôt.

## Parcours métier

Sans objet : aucun nouveau métier. Les règles corrigées sont celles de V1-08 (D3, D4), V1-11 (D3) et V1-21 (D24).

## Comment

- **Autocallable (TD-89)** : `startCloses` lit la clôture d'émission dans la même série que les clôtures suivantes, donc un split ne change plus le niveau ; `valueProduct` reprice toujours un produit en vie aux cours du jour, avec les observations et la fraction de période restantes.
- **Frais (TD-90)** : l'indice TWR vaut 1 avant le premier achat et chaque jour est multiplié par le rendement du marché puis par la part laissée après frais.
- **Change (TD-91)** : `rateOn` rend `null` plus de 7 jours avant le premier taux ; les cours correspondants sont écartés et le backtest commence plus tard.
- **Changement de compte (TD-93)** : `ClearUserData`, monté par le layout de connexion, vide le cache des requêtes.
- **Bornes (TD-94)** : dates de 1900-01-01 à demain (UTC), montants jusqu'à 1 000 000 000, vérifiés par core-backend et signalés dans le formulaire.
- **Réinitialisation (TD-95)** : les produits structurés sont supprimés ; un test échoue si un futur modèle lié à l'utilisateur est oublié.
- **Risque et projection en avance (TD-96)** : gardés sur l'exécution active, puis rattachés au résultat dans la transaction qui l'écrit.
- **CI (TD-98, en partie)** : packages testés, PR vers `main` couvertes, check unique `ci-ok`.
- **Clavier (TD-105)** : `DataTable` place un vrai lien dans la première cellule (`rowHref`).

## Décisions

| # | Décision | Raison | Trace |
| --- | --- | --- | --- |
| D1 | Les frais d'entrée comptent dans le CAGR, le Sharpe et le drawdown, pas dans la volatilité | Une seule baisse le premier jour n'est pas une agitation du portefeuille | `6f249e7` |
| D2 | Les résultats antérieurs ne sont pas recalculés | Aucune version de moteur n'est stockée ; suite dans TD-116 | `6f249e7` |
| D3 | Un cours sans taux de change connu est écarté, avec 7 jours de tolérance | Un départ un week-end ou un jour férié n'a pas encore de taux ; au-delà, un taux inventé efface l'effet du change | `0e5bf2a` |
| D4 | Un calcul en avance est gardé en base, sans lever d'erreur | Un seul consommateur lit tous les topics : rejouer le message bloquerait l'événement attendu | `66ce9c9` |
| D5 | Bornes écrites dans les contrats et recopiées dans le web, égalité testée | Le web n'importe pas les valeurs des contrats à l'exécution | `2731c15` |

## Écarts au plan

- TD-98 n'est fermée qu'en partie : la protection de `develop` et `main` et la clé de déploiement de `bump-dev` se règlent sur GitHub, après la fusion.
- TD-96 proposait de lever une erreur pour rejouer le message ; écarté (D4).

## Bilan

Contrôles passés en local le 2026-12-22, sur la branche fusionnée :

- `verify` contre `8445be8` : 0 échec ; tests sur une vraie base : core-backend 273, notification-service 55, aucun ignoré.
- E2E : 38 sur 38 sur la stack jetable.
- Écrans mesurés à 393, 768, 1024, 1280 et 1440 px (Chromium) : listes des backtests, du marché, d'un lot, de Risque et de Projection, nouveau backtest, test rapide, carte « Données » et dialog, quatre panneaux d'aide. Lignes de tableau identiques avec et sans le lien (0 px d'écart) ; ligne ajoutée au dialog au pas de 28 px de la maquette. Seul débordement : le test rapide à 393 px, antérieur (TD-121).
- Non vérifié : exécution sur GitHub Actions, vraies séries Yahoo, risque reçu avant le résultat avec un vrai Kafka (simulé sur base), autres navigateurs, thème sombre.

Reste à faire : PR, réglages GitHub (T-10). Dettes ouvertes par ce correctif : TD-114 à TD-120 ; TD-121 relève des écarts antérieurs.

## Fichiers

- [`US.md`](US.md) — user stories et critères d'acceptation
- [`TASKS.md`](TASKS.md) — tâches, points, dépendances
