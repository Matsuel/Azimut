# V2-04 · Monnaie de base de l'utilisateur — User stories

> Sources : demande du PO du 2026-11-29, `roadmap/v2-03-fx-service/`, `roadmap/v1-11-dividendes-splits-devise/` (conversion EUR actuelle), `roadmap/v1-fix-10-parametres-profil/` (page Paramètres), maquettes de la section « F29-F30 · Monnaie ».

## Point de départ

> Écrit avant V2-01 à V2-03 : à relire au démarrage, le portefeuille réel et `FxClient` existeront alors.

| Couche | Existant | Manque |
| --- | --- | --- |
| `packages/utils/src/fx.ts` | `REFERENCE_CURRENCY = "EUR"` (monnaie de calcul), `rateOn` | Monnaie de calcul passée en paramètre |
| `apps/backtest-engine` | `engine/backtest.fx.ts` (`toReferenceCurrency`), `services/pricing.service.ts`, `engine/options.ts` | Conversion vers une monnaie quelconque, taux croisés de fx-service |
| `apps/risk-engine` | `engine/risk.utils.ts`, `services/risk.service.ts` (mêmes constantes EUR) | Idem |
| `packages/contracts` | `backtest.ts`, `pricing.ts`, `structured.ts`, `market.ts` (devise par symbole) | Champ `currency` (unité : code ISO) dans les demandes et résultats |
| `apps/core-backend` | Modèle `User` (better-auth), `Backtest`, `BacktestResult`, `PricingRequest`, `StructuredProduct`, `interfaces/backtest.interface.ts` | `User.baseCurrency`, colonnes `currency` nullables, route de réglage, recalcul en lot, événement `user.currency.changed` |
| `apps/market-service` | `utils/currency.ts` (sous-unités), routes de cours | Paramètre `currency`, conversion par `FxClient`, `null` + raison |
| `apps/notification-service` | Catégories `BACKTESTS`, `RISK` | Types de recalcul terminé / échoué |
| `apps/web` | `BACKTEST_CURRENCY`, `PRICING_CURRENCY`, `STRUCTURED_CURRENCY`, `OPTION_DEFAULT_CURRENCY`, `lib/format.ts` (`currencySymbol`, `formatWholePrice`), onglet Paramètres > Apparence | Sélecteur, badges, bandeaux de recalcul, états « non couverte » |

## Maquettes

Section Figma `Features 29–30 · fx-service et monnaie de base (F29–F32)` (node `741:26537`, page `0:1`, sous les sections existantes). Convention : copie `<écran> · à modifier (F<NN>)` cumulative ; l'original (colonne « Source ») est modifié au codage seulement.

| Cadre | Node | Source | Feature |
| --- | --- | --- | --- |
| `06.2 · Paramètres · Apparence · à modifier (F30)` | `738:24400` | `681:16004` | V2-04 |
| `06.2 · Apparence · liste des monnaies (F30)` | `738:26933` | — | V2-04 |
| `06.4 · Changer la monnaie de base (dialog)` | `738:27663` | — | V2-04 |
| `06.5 · Apparence · recalcul en cours` | `738:30752` | — | V2-04 |
| `06.6 · Apparence · monnaie indisponible` | `738:31002` | — | V2-04 |
| `09 · Monitoring · à modifier (F29)` | `738:32255` | `606:14644` | V2-03 |
| `05 · Dashboard · à modifier (F30)` | `738:27942` | `301:6083` | non codé : remplacé par la maquette de V2-05 |
| `07 · Marché · à modifier (F30)` | `738:28346` | `13:1079` | V2-04 |
| `08 · Détail d’un symbole · à modifier (F30)` | `738:28787` | `497:16802` | V2-04 |
| `08 · Détail d’un symbole · monnaie non convertible (F30)` | `738:33991` | — | V2-04 |
| `07 · Marché · à modifier (F31)` | `738:31270` | `738:28346` | F31 |
| `08 · Détail d’un symbole · à modifier (F31)` | `738:31718` | `738:28787` | F31 |
| `11 · Liste des backtests · à modifier (F30)` | `738:24632` | `21:1558` | V2-04 |
| `12 · Nouveau backtest · à modifier (F30)` | `738:24823` | `497:16013` | V2-04 |
| `13 · Résultat d'un backtest · à modifier (F30)` | `738:24960` | `497:16476` | V2-04 |
| `13 · Résultat · recalcul en cours (F30)` | `738:32683` | `497:16476` | V2-04 |
| `13 · Résultat · monnaie non couverte (F30)` | `738:33277` | `738:24960` | V2-04 |
| `31 · Résultat avec dividendes · à modifier (F30)` | `738:25288` | `452:11711` | V2-04 |
| `13 · Résultat d'un backtest · à modifier (F31)` | `738:35001` | `738:24960` | F31 |
| `12 · Nouveau backtest · à modifier (F32)` | `738:35497` | `738:24823` | F32 |
| `11 · Liste des backtests · à modifier (F32)` | `738:35834` | `738:24632` | F32 |
| `13 · Résultat d'un backtest · à modifier (F32)` | `738:36847` | `738:35001` | F32 |
| `14 · Comparaison de backtests · à modifier (F32)` | `738:25450` | `360:7783` | F32 |
| `33 · Risque · à modifier (F30)` | `738:23043` | `454:12126` | V2-04 |
| `33 · Risque · recalcul en cours (F30)` | `738:27194` | `738:23043` | V2-04 |
| `34 · Projection Monte Carlo · à modifier (F30)` | `738:23267` | `455:12320` | V2-04 |
| `34 · Projection · recalcul en cours (F30)` | `738:29286` | `738:23267` | V2-04 |
| `34.4 · Projection · monnaie non couverte (F30)` | `738:23491` | `563:14423` | V2-04 |
| `35 · Taux et obligations · à modifier (F30)` | `738:23519` | `655:15554` | V2-04 |
| `33 · Risque · à modifier (F31)` | `738:29511` | `738:23043` | F31 |
| `34 · Projection Monte Carlo · à modifier (F31)` | `738:29736` | `738:23267` | F31 |
| `36 · Calculateur d’option · à modifier (F30)` | `738:19441` | `497:17130` | V2-04 |
| `38 · Pricing Monte Carlo · à modifier (F30)` | `738:19638` | `462:13129` | V2-04 |
| `38 · Pricing · recalcul en cours (F30)` | `738:19880` | `462:13129` | V2-04 |
| `39 · Constructeur de produit · à modifier (F30)` | `738:20122` | `497:17526` | V2-04 |
| `39 · Constructeur de produit · monnaie non couverte (F30)` | `738:20374` | `497:17526` | V2-04 |
| `39.1 · Mes produits · à modifier (F30)` | `738:20626` | `712:18645` | V2-04 |
| `39.2 · Fiche produit · à modifier (F30)` | `738:20780` | `714:19590` | V2-04 |
| `40 · Term sheet · à modifier (F30)` | `738:20961` | `467:13542` | V2-04 |
| `39.2 · Fiche produit · à modifier (F31)` | `738:21153` | `738:20780` | F31 |

### Points à valider dans les maquettes

- `11` : pour loger « Valeur finale » et « Monnaie », la colonne « Durée » est retirée et les largeurs resserrées ; alternative : retirer « CAGR ».
- `35` : la ligne « Change CHF/USD » est inventée pour montrer le cas non convertible ; le texte d'aide n'est pas dessiné.
- `36` : le calculateur source n'a ni delta ni vega ; ils prennent la place de « Valeur temps · intrinsèque » dans les sous-lignes des cartes de prix. À trancher : les garder ici ou renvoyer à l'onglet Grecques.
- `33` / `34` / `13` en recalcul : on grise les **anciens** chiffres en EUR avec le badge « Calculé en EUR » (D4).
- `05` : cette copie part de l'ancien dashboard, que V2-05 remplace entièrement (maquette `756:26915`, validée) ; elle ne sert plus.
- `33` : VaR et CVaR passent d'un pourcentage à un montant, le pourcentage en légende. Un calcul de montant par le backend est nécessaire (contrat T-03/T-05).
- Fichier Figma : pas de composants `InfoHint` ni `Progress` (icône `icon/info` et barre clonée en attendant) ; variantes `destructive`, `warning`, `info` du composant `Alert` cassées (aplats pleins), bandeaux dessinés en `default` détaché.
- `39.2` / `40` : le nominal contractuel reste dans la monnaie d'émission (D7), converti à côté. Le nominal de la source est 100 000 €.

---

## Hors périmètre

- Vue deux monnaies (suite F31 de cette feature) et backtest multi-monnaies (suite F32), étiquettes des copies Figma sans lien avec V2-05 ni V2-06, dessinées mais non codées ici.
- Cryptos.
- Conversion à un taux autre que celui du jour (taux d'achat, couverture de change).
- Comptes en plusieurs monnaies, paper trading.

## Décisions à valider

Voir le tableau « Décisions » du `README.md` (D1 à D9). Validées par le PO en conversation : D2, D3. Proposées : les autres.

---

## User stories

### Lot 1 — Réglage

#### US-01 · Choisir ma monnaie de base — MUST

**En tant qu'** utilisateur, **je veux** choisir ma monnaie dans Paramètres **afin que** mes calculs et mes écrans l'utilisent.

Critères d'acceptation :
- [ ] L'onglet Apparence propose une liste recherchable des monnaies du catalogue de fx-service, chacune avec sa date de début d'historique (maquettes `06.2 · … (F30)` et `06.2 · Apparence · liste des monnaies (F30)`).
- [ ] La monnaie par défaut d'un compte est `EUR`.
- [ ] Un code absent du catalogue est refusé par core-backend (`INVALID_CURRENCY`).
- [ ] Un dialog annonce ce qui sera recalculé avant d'enregistrer (`06.4`).
- [ ] Catalogue indisponible : le sélecteur est désactivé et montre l'état d'erreur (`06.6`).

Tâches : T-01, T-02, T-11, T-14.

### Lot 2 — Calculs dans ma monnaie

#### US-02 · Mes backtests sont dans ma monnaie — MUST

**En tant qu'** utilisateur, **je veux** que mes backtests soient calculés et affichés dans ma monnaie **afin de** lire des montants qui ont du sens pour moi.

Critères d'acceptation :
- [ ] Un backtest lancé après réglage est calculé dans la monnaie de base ; son résultat porte `currency` et un badge « Calculé en USD ».
- [ ] La liste, le résultat, la page « Dividendes et change » et le formulaire de création affichent la monnaie de base (`11`, `12`, `13`, `31`).
- [ ] L'effet de change se décompose par rapport à la monnaie de base, pas à l'euro.
- [ ] Un résultat antérieur à la feature s'affiche comme calculé en EUR.

Tâches : T-03, T-04, T-07, T-12, T-14, T-15.

#### US-03 · Risque, projection, pricing et produits dans ma monnaie — MUST

**En tant qu'** utilisateur, **je veux** que risque, projection, pricing et produits structurés suivent ma monnaie **afin de** comparer des chiffres cohérents partout.

Critères d'acceptation :
- [ ] VaR, CVaR, contributions, projection, primes, juste valeur et marge sont en monnaie de base, avec badge (`33`, `34`, `35`, `36`, `38`, `39`, `39.1`, `39.2`, `40`).
- [ ] Un produit émis garde son nominal contractuel dans sa monnaie d'émission, affiché aussi converti (D7).
- [ ] Le spot d'un sous-jacent s'affiche dans sa monnaie d'origine avec sa conversion.

Tâches : T-03, T-05, T-06, T-07, T-17, T-18.

### Lot 3 — Recalcul et consultation

#### US-04 · Mes anciens résultats sont recalculés — MUST

**En tant qu'** utilisateur, **je veux** que mes résultats existants passent dans ma nouvelle monnaie **afin que** mon historique reste cohérent.

Critères d'acceptation :
- [ ] Un changement de monnaie recalcule tous les résultats de l'utilisateur (backtests, risque, projections, pricings, produits) en lot.
- [ ] Pendant le recalcul, l'ancien résultat reste visible, grisé, avec « Recalcul en cours » ; la liste le signale (`11`, `13`, `33`, `34`, `38`, `39.1`).
- [ ] Un deuxième changement est refusé tant que le recalcul dure (`409 CURRENCY_RECALCULATION_IN_PROGRESS`) ; le sélecteur est désactivé avec la progression (`06.5`).
- [ ] Un message Kafka rejoué ne crée pas de seconde exécution (transition gardée par statut).

Tâches : T-02, T-08, T-11, T-12, T-14, T-16, T-17, T-18.

#### US-05 · Les cours sont affichés dans ma monnaie — MUST

**En tant qu'** utilisateur, **je veux** voir les cours d'actions dans ma monnaie **afin de** juger un titre sans convertir de tête.

Critères d'acceptation :
- [ ] Marché et détail d'un symbole montrent les cours convertis, la monnaie de cotation en gris (`07`, `08`).
- [ ] Le portefeuille réel (V2-01) est valorisé dans ma monnaie.
- [ ] La conversion est faite par market-service ; le web ne calcule rien.
- [ ] Une conversion impossible affiche `<Dash />` et une aide (`08 · Détail d'un symbole · monnaie non convertible (F30)`).

Tâches : T-10, T-13, T-19.

#### US-06 · Une monnaie non couverte est expliquée — MUST

**En tant qu'** utilisateur, **je veux** un message clair quand ma monnaie n'a pas d'historique sur ma période **afin de** savoir quoi changer.

Critères d'acceptation :
- [ ] Un calcul sur une période antérieure à la `startDate` de la monnaie échoue avec `CURRENCY_NOT_COVERED` ; le message dit depuis quand la monnaie est disponible (`13 · Résultat · monnaie non couverte (F30)`, `34.4`, `39 · … monnaie non couverte (F30)`).
- [ ] Aucun taux n'est extrapolé.
- [ ] Un résultat recalculé qui échoue pour cette raison garde son ancien résultat et le signale.

Tâches : T-03, T-04, T-05, T-06, T-08, T-12, T-14, T-16, T-17, T-18.

#### US-07 · Je suis prévenu à la fin du recalcul — SHOULD

**En tant qu'** utilisateur, **je veux** une notification quand le recalcul se termine **afin de** ne pas rester sur la page.

Critères d'acceptation :
- [ ] Une notification « recalcul terminé » (ou « terminé avec N échecs ») est enregistrée une seule fois par changement de monnaie (`dedupKey` métier).
- [ ] Elle porte des valeurs chiffrées et pas de texte rendu ; le texte est dans `messages/`.

Tâches : T-09.

---

## Récapitulatif

| US | Titre | Priorité | Lot | Couches |
| --- | --- | --- | --- | --- |
| US-01 | Choisir ma monnaie de base | MUST | 1 | core-backend, web |
| US-02 | Mes backtests sont dans ma monnaie | MUST | 2 | contracts, backtest-engine, core-backend, web |
| US-03 | Risque, projection, pricing et produits dans ma monnaie | MUST | 2 | contracts, engines, core-backend, web |
| US-04 | Mes anciens résultats sont recalculés | MUST | 3 | core-backend, web |
| US-05 | Les cours sont affichés dans ma monnaie | MUST | 3 | market-service, core-backend, web |
| US-06 | Une monnaie non couverte est expliquée | MUST | 3 | engines, web |
| US-07 | Je suis prévenu à la fin du recalcul | SHOULD | 3 | core-backend, notification-service |
