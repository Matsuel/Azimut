# V3-08 · Favoris de symboles

- **Statut** : Planifiée
- **Roadmap** : hors « Roadmap annuelle » — demande du 2026-12-11 : retrouver ses symboles suivis dans la page Marché
- **Période** : à placer (aucune dépendance bloquante)
- **Branche / PR** : `feat/v3-08-favoris-symboles`
- **Points** : 27 (MUST 26, SHOULD 1) — prévus
- **Maquettes** : section Figma `867:34511` (proposées, à valider, dessinées le 2026-12-11) : `59 · Marché · onglet Favoris (F44)` (`867:34512`), `59.1 · Marché · onglet Favoris vide (F44)` (`867:34943`)
- **Écrans modifiés** : `07 · Marché` (node `13:1079`) : onglets réduits à Tous et Favoris, colonne étoile visible — copie `867:35368` « à modifier (F44) », à mettre à jour au codage ; `08 · Détail d’un symbole` (node `13:1466`) : bouton étoile déjà dessiné, à coder — copie `867:35813` « à modifier (F44) » (copie de la F18) — à mettre à jour
- **Dépend de** : aucune (lit `features/market` et le proxy de core-backend existants)

## Objectif

L'utilisateur marque des symboles d'une étoile, depuis la liste du Marché ou la fiche d'un symbole, et les retrouve dans un onglet « Favoris » de la page Marché, avec les mêmes colonnes que la liste. Une seule liste par utilisateur.

## Comment

Core-backend est propriétaire des favoris : modèle `FavoriteSymbol` dans la base `trading`, routes `GET /api/favorites`, `PUT` et `DELETE /api/favorites/:symbol`. Market-service gagne une route `GET /api/market/assets?symbols=A,B` qui renvoie des `MarketAsset[]` (même forme que `defaults`), relayée par la liste blanche du proxy. Le web lit la liste des favoris, puis demande les cotes de ces symboles ; l'étoile bascule avec une mise à jour optimiste. Aucun événement Kafka, aucun calcul métier côté web.

## Décisions

| # | Décision | Raison | Où |
| --- | --- | --- | --- |
| D1 | Une seule liste de favoris par utilisateur, pas de listes nommées | Suffit au besoin ; des listes nommées ajouteraient un modèle et des écrans. | `US.md` |
| D2 | Les favoris vivent dans core-backend (`FavoriteSymbol`, `@@unique([userId, symbol])`, suppression en cascade avec l'utilisateur) | Core-backend est seul écrivain de la base `trading` ; le symbole est une donnée de l'utilisateur, pas du marché. | `T-02` |
| D3 | `PUT` et `DELETE` idempotents ; plafond de 50 favoris (`MAX_FAVORITES`, `packages/contracts`) | Un double clic ou un rejeu ne crée pas de doublon ; le plafond borne les appels à yahoo-finance2. Au-delà : `409`. | `T-01`, `T-03` |
| D4 | Cotes des favoris par une route market-service `assets?symbols=`, pas par core-backend | Market-service reste seul à appeler yahoo-finance2 ; core-backend ne fait que relayer. Le web enchaîne deux appels (favoris puis cotes) et n'appelle pas la seconde si la liste est vide. | `T-04` |
| D5 | Le symbole n'est pas vérifié auprès de Yahoo à l'ajout ; un favori sans cote est omis de l'onglet (loggué côté market-service) | Évite un appel réseau dans l'écriture ; même comportement que `defaults`. | `T-04` |
| D6 | Onglets `Tous` et `Favoris` seulement ; `Actions` et `ETF`, présents dans la maquette `07` d'origine, ne sont pas livrés | Non codés aujourd'hui et hors de la demande. | `T-07` |
| D7 | Onglet Favoris non paginé | 50 symboles au plus ; un seul appel. | `T-04`, `T-07` |

## Écarts au plan

Révision du 2026-12-22 : plan conforme au code, points inchangés (chemin critique : 20 points et non 18). Ajouté à T-02 : la réinitialisation des données garde l'utilisateur, la cascade de D2 ne suffit donc pas à effacer les favoris.

## Bilan

Clôture seulement.

## Fichiers

- [`US.md`](US.md) — user stories et critères d'acceptation
- [`TASKS.md`](TASKS.md) — tâches, points, dépendances
