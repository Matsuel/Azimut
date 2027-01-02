# V1-28 · Accessibilité OPQUAST — Tâches

> Décisions : `README.md`. Échelle de points, statuts et définition de terminé commune : [`roadmap/README.md`](../README.md). Points prévus.

## Synthèse

| Tâche | Titre | US | Couche | Priorité | Points | Dépend de | Commits |
| --- | --- | --- | --- | --- | --- | --- | --- |
| T-01 | Grille d'audit : règles retenues, écrans, méthode | US-01 | docs | MUST | 2 | — | — |
| T-02 | Contrôle automatique dans les E2E | US-01 | web | MUST | 3 | — | — |
| T-03 | Premier audit des cinq écrans | US-01 | docs | MUST | 3 | T-01, T-02 | — |
| T-04 | Corrections : clavier, focus, structure des pages | US-02 | web | MUST | 5 | T-03 | — |
| T-05 | Corrections : formulaires et changements annoncés | US-02 | web | MUST | 3 | T-03 | — |
| T-06 | Équivalent en texte des graphiques | US-03 | web | SHOULD | 3 | T-03 | — |
| T-07 | Second passage et écarts restants | US-01 | docs | MUST | 2 | T-04, T-05 | — |

**Total** : 21 points — MUST 18, SHOULD 3.

| Lot | Tâches | Points |
| --- | --- | --- |
| 1. Mesurer | T-01, T-02, T-03, T-07 | 10 |
| 2. Corriger | T-04, T-05, T-06 | 11 |

**Chemin critique** (13 points) : T-02 → T-03 → T-04 → T-07. La tâche la plus incertaine est T-04 : son volume dépend de l'audit. Si T-03 trouve plus que prévu, les points se révisent avant de corriger.

**Parallélisable** : T-01 et T-02 ; puis T-04, T-05 et T-06.

## Graphe des dépendances

```mermaid
flowchart LR
    T01[T-01 Grille] --> T03[T-03 Premier audit]
    T02[T-02 Contrôle automatique] --> T03
    T03 --> T04[T-04 Clavier et structure]
    T03 --> T05[T-05 Formulaires et annonces]
    T03 --> T06[T-06 Graphiques]
    T04 --> T07[T-07 Second passage]
    T05 --> T07
```

---

## Lot 1 — Mesurer

### T-01 · Grille d'audit : règles retenues, écrans, méthode

- **US** : US-01 · **Priorité** : MUST · **Points** : 2 · **Dépend de** : — · **Commits** : —
- **Fichiers** : `audit/accessibilite.md`

Critères d'acceptation :
- [ ] Les règles OPQUAST v5 retenues sont listées par numéro, avec leur lien vers la checklist officielle ; leur texte n'est pas recopié en entier.
- [ ] La grille dit ce que ces règles ne couvrent pas face au RGAA et aux WCAG, et comment ce manque est contrôlé.
- [ ] Méthode écrite : navigateur, lecteur d'écran, tailles d'écran, thèmes clair et sombre.

### T-02 · Contrôle automatique dans les E2E

- **US** : US-01 · **Priorité** : MUST · **Points** : 3 · **Dépend de** : — · **Commits** : —
- **Fichiers** : `apps/web/e2e/accessibility.e2e.ts`, `apps/web/package.json`

Critères d'acceptation :
- [ ] Les cinq écrans de D3 sont contrôlés avec des données réelles de la stack jetable, dans les deux thèmes.
- [ ] Un défaut grave fait échouer la CI ; un défaut connu et accepté est nommé dans le test, avec sa raison.
- [ ] La règle « un nouvel écran entre dans ce contrôle » est écrite dans `apps/web/AGENTS.md`.

### T-03 · Premier audit des cinq écrans

- **US** : US-01 · **Priorité** : MUST · **Points** : 3 · **Dépend de** : T-01, T-02 · **Commits** : —
- **Fichiers** : `audit/accessibilite.md`

Critères d'acceptation :
- [ ] Chaque écran est parcouru au clavier seul, au lecteur d'écran et avec un zoom de 200 %.
- [ ] Chaque écart a son écran, sa règle, sa gravité et son composant ; les écrans à corriger sont ajoutés à « Écrans modifiés » du README.

### T-07 · Second passage et écarts restants

- **US** : US-01 · **Priorité** : MUST · **Points** : 2 · **Dépend de** : T-04, T-05 · **Commits** : —
- **Fichiers** : `audit/accessibilite.md`, `docs/titre/bc02-concevoir-developper.md`, `docs/titre/competences.md`

Critères d'acceptation :
- [ ] La grille est rejouée en entier et datée ; avant et après se comparent.
- [ ] Les écarts restants ont une raison et une ligne dans `TECH-DEBT.md`.
- [ ] La matière de C2.2.3 est à jour ; le passage se rejoue au gel (V1-29, T-11).

## Lot 2 — Corriger

### T-04 · Corrections : clavier, focus, structure des pages

- **US** : US-02 · **Priorité** : MUST · **Points** : 5 · **Dépend de** : T-03 · **Commits** : —
- **Fichiers** : `apps/web/src/app/`, `apps/web/src/components/`, `COMPONENTS.md`, `test/`

Critères d'acceptation :
- [ ] Un lien « Aller au contenu » est le premier élément atteint au clavier.
- [ ] Le focus est toujours visible et suit l'ordre de lecture ; il revient au bon endroit après la fermeture d'un dialog.
- [ ] Un seul titre de niveau 1 par page, niveaux sans saut, zones de page nommées.

### T-05 · Corrections : formulaires et changements annoncés

- **US** : US-02 · **Priorité** : MUST · **Points** : 3 · **Dépend de** : T-03 · **Commits** : —
- **Fichiers** : `apps/web/src/components/form/`, `apps/web/src/features/backtest/`, `messages/`, `test/`

Critères d'acceptation :
- [ ] Chaque champ a un libellé ; son erreur lui est reliée et annoncée.
- [ ] Le passage d'un backtest à « terminé » ou « en échec » est annoncé sans déplacer le focus.
- [ ] Aucune information ne repose sur la couleur seule.

### T-06 · Équivalent en texte des graphiques

- **US** : US-03 · **Priorité** : SHOULD · **Points** : 3 · **Dépend de** : T-03 · **Commits** : —
- **Fichiers** : `apps/web/src/components/` (graphiques), `messages/`, `test/`

Critères d'acceptation :
- [ ] Chaque graphique des écrans audités a un nom et un résumé ou un tableau équivalent, avec des valeurs lues dans l'API (aucun calcul dans le web).
