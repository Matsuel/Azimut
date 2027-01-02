# V1-28 · Accessibilité OPQUAST — User stories

> Sources : demande du 2026-12-22, V3-01 (US-05), [`docs/titre/competences.md`](../../docs/titre/competences.md) (C2.2.3).

## Point de départ

| Couche | Existant | Manque |
| --- | --- | --- |
| `apps/web/src/app/layout.tsx` | Langue de la page déclarée. | Lien d'évitement vers le contenu. |
| `apps/web/src/components/ui/` | Primitives shadcn et base-ui : rôles et clavier gérés pour menus, dialogs et onglets. | Vérification à la main de leur assemblage. |
| `apps/web/src/components/form/` | `aria-invalid` posé sur les champs en erreur. | Vérifier que l'erreur est reliée au champ et annoncée. |
| `apps/web/src/` | Un seul `aria-live` dans toute l'application. | Annonce des changements asynchrones (statut d'un backtest, résultat arrivé). |
| `apps/web/src/components/` (graphiques) | Graphiques Recharts, en SVG. | Équivalent lisible sans l'image. |
| `apps/web/e2e/` | Playwright sur bureau et téléphone. | Aucun contrôle d'accessibilité. |

## Hors périmètre

- Conformité complète au RGAA : la grille mesure un état, elle n'en promet pas un.
- Déclaration publique d'accessibilité : V3-01 (T-08).
- Écrans absents de D3 ; ils profitent des corrections des composants partagés.

## Décisions à valider

Voir D2 et D3 dans le [`README.md`](README.md#décisions).

---

## User stories

### Lot 1 — Mesurer

#### US-01 · Connaître l'état réel de l'accessibilité — MUST

**En tant que** candidat au titre, **je veux** une grille OPQUAST remplie sur cinq écrans **afin de** justifier le référentiel et montrer ce qui est conforme.

Critères d'acceptation :
- [ ] Chaque règle retenue a un résultat par écran, avec sa preuve et sa date.
- [ ] Les écarts restants sont listés avec leur raison.

Tâches : T-01, T-02, T-03, T-07.

---

### Lot 2 — Corriger

#### US-02 · Utiliser Azimut au clavier et au lecteur d'écran — MUST

**En tant qu'** utilisateur en situation de handicap, **je veux** créer un backtest et lire son résultat sans souris **afin de** me servir du produit seul.

Critères d'acceptation :
- [ ] Le parcours connexion, création, résultat et risque se termine au clavier seul.
- [ ] Une erreur de formulaire et l'arrivée d'un résultat sont annoncées par le lecteur d'écran.

Tâches : T-04, T-05.

---

#### US-03 · Lire un graphique sans le voir — SHOULD

**En tant qu'** utilisateur non-voyant, **je veux** un équivalent en texte des courbes **afin de** connaître la tendance et les valeurs clés.

Critères d'acceptation :
- [ ] Chaque graphique des écrans audités a un résumé ou un tableau équivalent.

Tâches : T-06.

---

## Récapitulatif

| US | Titre | Priorité | Lot | Couches |
| --- | --- | --- | --- | --- |
| US-01 | Connaître l'état réel de l'accessibilité | MUST | 1 | docs, web |
| US-02 | Utiliser Azimut au clavier et au lecteur d'écran | MUST | 2 | web |
| US-03 | Lire un graphique sans le voir | SHOULD | 2 | web |
