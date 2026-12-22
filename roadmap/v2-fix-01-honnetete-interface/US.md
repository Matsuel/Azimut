# V2-fix-01 · Honnêteté de l'interface — User stories

> Sources : revue « client » du 2026-12-08, `TECH-DEBT.md` (TD-45, TD-56), maquette `05.4 · Sidebar · à modifier (fix-11)` (`756:27497`, validée le 2026-12-09).

## Point de départ

| Couche | Existant | Manque |
| --- | --- | --- |
| `apps/web/src/constants/sidebar.tsx` | `sidebarSections` avec Optimisation, Paper trading, Rapports | Retrait des entrées dont la page est vide |
| `apps/web/src/app/app/{optimization,paper-trading,reports}/page.tsx` | Pages réduites à `PageHeader` | Rien : elles restent (COULD) |
| `apps/web/src/features/auth/` | `LoginForm`, `RegisterForm` sans `try/catch` | Gestion du rejet (TD-45) |
| `apps/web/src/features/market/` | `MARKET_CURRENCY = "USD"` | Devise de cotation de l'actif (TD-56) |

## Hors périmètre

- Construire les pages Optimisation, Paper trading et Rapports : COULD, hors V2.
- Alertes de prix : jamais livrées, jamais dans le menu du code.

## Décisions à valider

| # | Sujet | Proposition | Raison |
| --- | --- | --- | --- |
| D1 | Pages vides | Masquées du menu, routes conservées | Zéro perte de travail |
| D2 | Section « Trading virtuel » | Supprimée avec son onglet | Groupe vide |

---

## User stories

### Lot 1 — Correctifs

#### US-01 · Un menu qui ne mène qu'à du contenu — MUST

**En tant qu'** utilisateur, **je veux** que chaque entrée du menu ouvre une page utile **afin de** ne pas croire l'application inachevée.

Critères d'acceptation :
- [x] Optimisation, Paper trading et Rapports ne figurent plus dans la sidebar ; la section « Trading virtuel » non plus.
- [x] Les URLs directes répondent toujours (pas de 404).
- [ ] Le fil d'Ariane et les messages `navigation.*` restent cohérents en FR et EN. — *Partiel : les trois pages masquées, ouvertes par leur URL, n'ont plus de fil d'Ariane (`AppHeader` ne connaît que les onglets du menu) ; les clés FR et EN sont à parité.*

Tâches : T-01.

#### US-02 · Un échec de connexion se lit — MUST

**En tant qu'** utilisateur, **je veux** voir pourquoi ma connexion ou mon inscription échoue **afin de** corriger ma saisie.

Critères d'acceptation :
- [x] Des identifiants refusés affichent le message traduit du formulaire, sans erreur non gérée dans la console.
- [x] Un test couvre le rejet de `mutateAsync` pour `LoginForm` et `RegisterForm`.

Tâches : T-02.

#### US-03 · Des prix dans leur devise — MUST

**En tant qu'** utilisateur, **je veux** voir le prix d'un actif dans sa devise de cotation **afin de** ne pas lire un `$` faux.

Critères d'acceptation :
- [x] La liste et le graphique de Marché affichent EUR, USD, GBP ou JPY selon l'actif ; une sous-unité (GBp) est convertie par market-service.
- [x] `MARKET_CURRENCY` est supprimé (grep).
- [x] Un test de `lib/format` couvre une devise non USD.

Tâches : T-03.

---

## Récapitulatif

| US | Titre | Priorité | Lot | Couches |
| --- | --- | --- | --- | --- |
| US-01 | Un menu qui ne mène qu'à du contenu | MUST | 1 | web |
| US-02 | Un échec de connexion se lit | MUST | 1 | web |
| US-03 | Des prix dans leur devise | MUST | 1 | web, market-service |
