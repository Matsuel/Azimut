# V3-08 · Favoris de symboles — User stories

> Sources : demande du 2026-12-11 ; maquettes `59`, `59.1`, copies `07` et `08` « à modifier (F44) » ; `apps/market-service/API.md` (`defaults`), `apps/web/src/features/market/COMPONENTS.md`.

## Point de départ

| Couche | Existant | Manque |
| --- | --- | --- |
| `packages/contracts` | `MarketAsset`, `paginationQuerySchema` | Schémas favoris, `MAX_FAVORITES`, query `symbols` |
| `apps/core-backend` | Modèles `User`, `Portfolio` ; proxy `marketRouter` (liste blanche de 7 routes) | Modèle `FavoriteSymbol`, repository, service, routes `favorites`, huitième route relayée |
| `apps/market-service` | `GET /api/market/defaults` (15 `DEFAULT_TICKERS`, pagination), `getDefaultsMarketAssets` | Route `assets?symbols=` |
| `apps/web` | `MarketList` (`useDefaultAssets`, `DataTable`), `SymbolDetail`, `FilterTabs` | Bouton étoile, hooks favoris, onglets Tous / Favoris, état vide |

## Hors périmètre

- Plusieurs listes nommées (watchlists), tri manuel des favoris, partage.
- Onglets `Actions` et `ETF` de la maquette `07` d'origine.
- Alertes de prix sur un favori (feature des alertes, hors roadmap annuelle).
- Favoris dans la recherche `07.1` (peut suivre sans changer le contrat).

## Décisions à valider

Voir le tableau des décisions du `README.md` (D1 à D7).

---

## Lot 1. Marquer et retrouver

#### US-01 · Marquer un symbole en favori — MUST

**En tant qu'**utilisateur, **je veux** cliquer sur une étoile à côté d'un symbole **afin de** le garder dans mes favoris.

Critères d'acceptation :
- [ ] Étoile dans la première colonne de la liste du Marché et dans l'en-tête de la fiche d'un symbole (maquettes `07` et `08` modifiées) ; pleine si le symbole est favori, creuse sinon.
- [ ] Un clic ajoute ou retire le favori ; l'étoile change tout de suite (mise à jour optimiste) et revient à l'état précédent si l'appel échoue.
- [ ] Ajouter deux fois le même symbole ne crée pas de doublon ; retirer un symbole absent ne renvoie pas d'erreur (D3).
- [ ] Les favoris d'un utilisateur ne sont jamais visibles d'un autre.
- [ ] L'étoile est un bouton accessible (nom, état pressé).

Tâches : T-01, T-02, T-03, T-05, T-06.

#### US-02 · Voir mes favoris dans la page Marché — MUST

**En tant qu'**utilisateur, **je veux** un onglet « Favoris » dans le Marché **afin de** suivre mes symboles sans les chercher.

Critères d'acceptation :
- [ ] Onglets `Tous` (écran actuel) et `Favoris` (maquette `59`) ; mêmes colonnes (prix, variation 24 h, volume 24 h, tendance) et clic sur une ligne vers la fiche.
- [ ] Retirer un favori depuis l'onglet Favoris retire sa ligne.
- [ ] Sans favori, l'onglet affiche l'état vide `59.1` avec un bouton qui ramène à l'onglet `Tous` ; aucun appel de cotes n'est fait.
- [ ] Un favori sans cote disponible est omis sans faire échouer l'onglet (D5).

Tâches : T-04, T-07, T-08.

#### US-03 · Être prévenu à la limite — SHOULD

**En tant qu'**utilisateur, **je veux** un message clair quand j'atteins 50 favoris **afin de** savoir pourquoi l'ajout est refusé.

Critères d'acceptation :
- [ ] Au 51e ajout : `409`, l'étoile revient creuse et un toaster explique la limite (texte dans `messages/fr.json` et `en.json`).

Tâches : T-09.

---

## Récapitulatif

| US | Titre | Priorité | Lot | Couches |
| --- | --- | --- | --- | --- |
| US-01 | Marquer un symbole en favori | MUST | 1 | contracts, core-backend, web |
| US-02 | Voir mes favoris dans la page Marché | MUST | 1 | market-service, web |
| US-03 | Être prévenu à la limite | SHOULD | 1 | web |
