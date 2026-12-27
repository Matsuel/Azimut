# V2-fix-01 · Honnêteté de l'interface — Tâches

> Échelle de points, statuts et définition de terminé commune : [`roadmap/README.md`](../README.md). Points prévus.

## Synthèse

| Tâche | Titre | US | Couche | Priorité | Points | Dépend de | Commits |
| --- | --- | --- | --- | --- | --- | --- | --- |
| T-01 | Retirer les entrées vides de la sidebar | US-01 | web | MUST | 2 | — | `4fb6373` |
| T-02 | Gérer le rejet de connexion et d'inscription | US-02 | web | MUST | 2 | — | `36511c0` |
| T-03 | Prix dans la devise de cotation | US-03 | web, market-service | MUST | 3 | — | `35278c7` |
| T-04 | E2E : menu sans entrée vide, rejet de connexion et d'inscription | US-01, US-02 | web | MUST | 2 | T-01, T-02 | `64b2b19` |

**Total** : 9 points — MUST 9, SHOULD 0.

| Lot | Tâches | Points |
| --- | --- | --- |
| 1. Correctifs | T-01, T-02, T-03, T-04 | 9 |

**Chemin critique** (4 points) : T-01 → T-04 (ou T-02 → T-04). T-03 est la seule qui peut toucher market-service ; à commencer par vérifier que le contrat porte déjà la devise.

**Parallélisable** : T-01, T-02 et T-03 sont indépendantes ; T-04 vient après T-01 et T-02.

## Graphe des dépendances

```mermaid
flowchart LR
    T01[T-01 Sidebar]
    T02[T-02 Connexion]
    T03[T-03 Devise des prix]
    T04[T-04 E2E]
    T01 --> T04
    T02 --> T04
```

---

## Lot 1 — Correctifs

### T-01 · Retirer les entrées vides de la sidebar

- **US** : US-01 · **Priorité** : MUST · **Points** : 2 · **Dépend de** : — · **Commits** : `4fb6373`
- **Fichiers** : `apps/web/src/constants/sidebar.tsx`, `apps/web/messages/fr.json`, `en.json`, `apps/web/test/`

Critères d'acceptation :
- [x] `sidebarSections` sans Optimisation, Paper trading, Rapports ni section `virtualTrading`.
- [ ] Clés `navigation.*` devenues inutiles retirées de `fr.json` et `en.json`. — *Partiel : `navigation.sections.virtualTrading` est retirée et `navigation.tabs.*` sert encore de titre aux trois pages, mais `navigation.descriptions.{optimization,paperTrading,reports}` n'est plus lue.*
- [x] Un test vérifie qu'aucune entrée du menu ne pointe vers une page sans contenu.

### T-02 · Gérer le rejet de connexion et d'inscription

- **US** : US-02 · **Priorité** : MUST · **Points** : 2 · **Dépend de** : — · **Commits** : `36511c0`
- **Fichiers** : `apps/web/src/features/auth/login-form.tsx`, `register-form.tsx`, `apps/web/test/`, `TECH-DEBT.md`

Critères d'acceptation :
- [x] `try/catch` autour de `mutateAsync`, message d'erreur affiché.
- [x] Tests : identifiants refusés, e-mail déjà pris.
- [x] TD-45 fermée dans `TECH-DEBT.md`.

### T-03 · Prix dans la devise de cotation

- **US** : US-03 · **Priorité** : MUST · **Points** : 3 · **Dépend de** : — · **Commits** : `35278c7`
- **Fichiers** : `apps/web/src/features/market/constants.ts`, `lib/format.ts`, composants de la liste et du graphique, `apps/market-service` si la devise manque, `COMPONENTS.md`

Critères d'acceptation :
- [x] La devise vient de l'API ; `MARKET_CURRENCY` supprimé.
- [x] Test du format de prix avec EUR et JPY (`formatPrice`, `apps/web/test/format.test.tsx`).
- [x] TD-56 fermée dans `TECH-DEBT.md`.

### T-04 · E2E : menu sans entrée vide, rejet de connexion et d'inscription

- **US** : US-01, US-02 · **Priorité** : MUST · **Points** : 2 · **Dépend de** : T-01, T-02 · **Commits** : `64b2b19`
- **Fichiers** : `apps/web/e2e/`

Critères d'acceptation :
- [x] La sidebar ne contient aucune entrée sans page ; un mot de passe refusé affiche un message sans quitter l'écran.
