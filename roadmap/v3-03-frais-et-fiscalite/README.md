# V3-03 · Frais et fiscalité (France) : résultats après impôt

- **Statut** : Planifiée
- **Roadmap** : hors « Roadmap annuelle » — idée du 2026-12-09 (différenciation pour le public français), n° 7 de `roadmap/IDEES.md`
- **Période** : à fixer au démarrage
- **Branche / PR** : `feat/v3-03-frais-et-fiscalite`
- **Points** : 60 (MUST 48, SHOULD 12) — prévus
- **Maquettes** : section Figma `782:29242` : `54 · Paramètres · Fiscalité` (`782:29243`), `54.4 · Paramètres · Fiscalité · sans réglages` (`782:29613`), `54.5 · Nouveau backtest · enveloppe fiscale` (`782:29977`), `54.1 · Résultat · après impôt` (`782:30405`), `54.2 · Résultat · comparateur PEA / compte-titres` (`782:31034`), `54.3 · Portefeuille · plus-value latente` (`782:31673`) — proposées, à valider. Les chiffres sont des valeurs d'exemple.
- **Écrans modifiés** : `06 · Paramètres` : onglet « Fiscalité » (`54`, `54.4`) ; `12 · Nouveau backtest` (dernier état `738:24823`) : bloc « Enveloppe fiscale » (`54.5`) ; `13 · Résultat d'un backtest` (dernier état `738:24960`) : sections « Après impôt » (`54.1`) et « Comparer les enveloppes » (`54.2`) ; `47.1 · Portefeuille · positions` (`761:28049`, feature V2-01) : bloc « Fiscalité estimée » (`54.3`) — copies dessinées, à valider
- **Dépend de** : V1-08 (frais du backtest), V1-11 (dividendes), V1-fix-10 (page Paramètres). V2-01 (portefeuille réel) pour la plus-value latente (SHOULD).

## Objectif

Un investisseur français voit ce que sa stratégie lui rapporte **après impôt** et sait si elle serait plus avantageuse dans un PEA ou dans un compte-titres. Il n'a rien à recalculer : il déclare une fois ses réglages fiscaux dans Paramètres, Azimut applique le barème en vigueur à ses simulations et lui montre l'écart entre le brut et le net. C'est la simulation d'un impôt marginal sur des placements, pas une déclaration fiscale ni un conseil.

## Parcours métier (à valider avant la maquette)

1. L'investisseur déclare ses enveloppes dans **Paramètres > Fiscalité** : PEA (date d'ouverture) et compte-titres (régime : prélèvement forfaitaire ou barème progressif avec sa tranche).
2. Il choisit l'enveloppe d'un backtest ; la simulation brute ne change pas.
3. À l'horizon, on suppose une vente totale : l'impôt se calcule sur la plus-value, et, au compte-titres, sur les dividendes année par année ; dans un PEA, l'imposition dépend de l'ancienneté de l'enveloppe.
4. L'écran montre la valeur nette, l'impôt payé et la « traînée fiscale » (écart brut moins net), et compare PEA et compte-titres sur la même stratégie.
5. Sur un portefeuille réel : plus-value latente, impôt estimé si tout était vendu aujourd'hui, temps restant avant les cinq ans du PEA.

*Saisi par l'utilisateur* : enveloppe, date d'ouverture du PEA, régime et tranche. *Calculé par Azimut* : impôt, valeur nette, traînée, comparaison. *Lu sur une source de référence* : le barème fiscal (taux, plafonds), versionné et daté.

## Comment

Un **engine pur** calcule l'impôt (règles fiscales, valeurs de référence testées) et enrichit le résultat du backtest de champs **nullables** : un résultat antérieur montre `—`, jamais une valeur recalculée. Le profil fiscal est stocké par utilisateur dans core-backend ; le barème est un jeu de données **versionné et daté** (contrat partagé), validé par un spécialiste, jamais écrit en dur dans la logique. Le web affiche ; il ne calcule aucun impôt.

## Décisions

| # | Décision | Raison | Trace |
| --- | --- | --- | --- |
| D1 | L'utilisateur déclare ses réglages fiscaux dans Paramètres > Fiscalité (décision du 2026-12-09) | Une valeur saisie ne se demande qu'une fois ; une valeur calculée ne se demande jamais. | `US.md` |
| D2 | Calcul dans un engine pur, résultats nouveaux nullables | Règle « Responsabilités » et « Résultats stockés qui évoluent ». | `US.md` |
| D3 | Barème versionné et daté (taux, plafonds, durées), validé par un spécialiste, affiché avec sa date | Les taux changent : le code ne doit pas les contenir ; l'utilisateur voit la date de validité. | `US.md` |
| D4 | Hypothèse de v1 : vente totale à l'horizon ; dividendes imposés chaque année au compte-titres ; un seul foyer, résident en France | Le plus petit modèle utile et honnête ; tout le reste est hors périmètre. | `US.md` |
| D5 | L'enveloppe appartient au backtest (aucune, compte-titres ou PEA) avec un défaut venant du profil | Un même panier peut être testé dans deux enveloppes. | `US.md` |
| D6 | Avertissement quand un actif n'est pas éligible au PEA, sans bloquer la simulation | L'éligibilité se juge sur l'actif ; l'utilisateur garde la main. | `US.md` |
| D7 | Aucune recommandation d'optimisation fiscale, y compris par l'assistant IA (V2-08) | Simulation, pas un conseil fiscal ni en investissement ; à faire valider. | `US.md` |
| D8 | Les montants d'impôt sont des estimations arrondies et signalées comme telles | Ils ne remplacent ni la déclaration ni un professionnel. | `US.md` |
| D9 | La date d'ouverture du PEA est préremplie depuis Powens (V2-07) si le compte la fournit, sinon saisie ; l'utilisateur peut toujours la corriger | Powens ne documente pas clairement ce champ pour un PEA (recherche du 2026-12-09) : la saisie reste la voie sûre, la synchronisation un confort. | `US.md` |
| D10 | Aucun appel à une API fiscale tierce à l'exécution : le barème est un fichier versionné du dépôt, mis à jour après chaque loi de finances et recoupé avec une source ouverte | Aucune API officielle ne fournit « l'impôt du jour » prêt à l'emploi ; une dépendance externe changerait nos résultats sans prévenir. | `US.md` |

## Écarts au plan

Révision du 2026-12-22 : plan comparé au code. T-04 et T-09 (8 points) découpées : T-15 (PEA) et T-16 (choix de l'enveloppe) ; T-13 ne garde que l'E2E et passe de 4 à 3 points (4 n'est pas dans l'échelle). Total de 61 à 60 points. Trois hypothèses du plan ne tenaient pas :

- Les « frais d'ETF saisis dans le backtest » n'existent pas : un backtest n'a que `feeRate` (courtage). Le cours d'un ETF est déjà net de ses frais de gestion ; les retirer encore les compterait deux fois. US-05 mesure donc le courtage.
- Aucune donnée d'éligibilité au PEA n'existe dans le projet (`assetProfile` n'est pas appelé, TD-59) : la source de l'avertissement (D6) est à choisir en T-01.
- Un rebalancement vend des lignes avant l'horizon : au compte-titres, ces ventes sont des cessions, alors que D4 suppose une seule vente à la fin. T-01 tranche : les imposer l'année de la vente, ou les ignorer et le dire à l'écran.

Les taux et règles cités dans les critères sont des **exemples à confirmer** par T-01 ; aucun nombre fiscal n'est supposé exact ici.

## Bilan

Clôture seulement.

## Fichiers

- [`US.md`](US.md) — user stories et critères d'acceptation
- [`TASKS.md`](TASKS.md) — tâches, points, dépendances
