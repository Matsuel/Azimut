# V1-29 · Dossier du titre RNCP39583 — User stories

> Sources : demande du 2026-12-22, [`docs/titre/README.md`](../../docs/titre/README.md) (calendrier, règles), [`docs/titre/competences.md`](../../docs/titre/competences.md) (états et manques).

## Point de départ

| Couche | Existant | Manque |
| --- | --- | --- |
| `docs/titre/competences.md` | 34 compétences suivies : 3 prouvées, 21 partielles, 10 absentes au 2026-12-22. | 14 éliminatoires sur 15 à prouver. |
| `docs/titre/bc01-cadrer.md` | Cible du produit, choix techniques, fonctions hiérarchisées. | Acteurs, demande, risques, jours-homme, budget, argumentaire. |
| `docs/titre/bc03-piloter.md` | Lots, points, dépendances, journal des décisions. | Méthode, planning daté, indicateurs, équipe `[FICTIF]`, comptes rendus. |
| `docs/titre/recettes.md` | Fonctions et scénarios. | Recette jouée sur la version présentée. |
| `docs/titre/anomalies.md` | Processus et deux fiches reconstituées. | Fiches écrites au moment de la détection. |
| `CHANGELOG.md` | `v0.1.0` et la section « Non publié ». | Versions régulières. |
| Utilisateurs | Aucun utilisateur externe. | Bêta-testeurs et retours datés. |

## Hors périmètre

- Rédaction des livrables par l'IA (D1).
- Hébergement public, landing et liste d'attente : V3-02.
- Nouvelles fonctionnalités destinées au seul jury.

## Décisions à valider

Voir D4 (jour exact) et D5 dans le [`README.md`](README.md#décisions).

---

## User stories

### Lot 1 — Tenir au fil de l'eau

#### US-01 · Garder des preuves qui ne se reconstituent pas — MUST

**En tant que** candidat, **je veux** relever chaque mois ma veille, mon temps et mes indicateurs **afin de** présenter un suivi réel.

Critères d'acceptation :
- [ ] Un relevé par mois, de janvier à août 2027, daté du mois concerné.
- [ ] Au moins trois versions sont publiées entre janvier et le gel, chacune avec son compte rendu.

Tâches : T-01, T-02, T-09.

---

#### US-02 · Faire essayer le produit à de vraies personnes — MUST

**En tant que** candidat, **je veux** des retours de bêta-testeurs **afin de** prouver l'usage et traiter une demande de bout en bout.

Critères d'acceptation :
- [ ] Au moins trois personnes ont essayé le produit, avec des notes datées et anonymes.
- [ ] Au moins un retour est traité de la demande à la version livrée.

Tâches : T-03, T-04.

---

### Lot 2 — Cadrer et piloter

#### US-03 · Justifier le projet devant un client — MUST

**En tant que** candidat, **je veux** la matière du cadrage et du pilotage **afin de** préparer les deux soutenances.

Critères d'acceptation :
- [ ] Chaque compétence éliminatoire des blocs 1 et 3 a ses faits, sans `À COMPLÉTER`.

Tâches : T-03, T-05, T-06, T-07, T-08.

---

### Lot 3 — Figer et rendre

#### US-04 · Présenter une version stable et vérifiée — MUST

**En tant que** candidat, **je veux** une version figée, recettée et documentée **afin de** montrer le même produit dans les dossiers et à l'oral.

Critères d'acceptation :
- [ ] Recette complète jouée sur la version du jury ; chaque échec est analysé, corrigé et rejoué.

Tâches : T-10, T-11.

---

#### US-05 · Rendre les quatre livrables à temps — MUST

**En tant que** candidat, **je veux** finir chaque livrable avant sa semaine d'évaluation **afin de** relire et répéter.

Critères d'acceptation :
- [ ] Chaque livrable respecte son plafond de pages ou sa durée, et toute compétence éliminatoire y a sa preuve.

Tâches : T-12, T-13, T-14, T-15.

---

## Récapitulatif

| US | Titre | Priorité | Lot | Couches |
| --- | --- | --- | --- | --- |
| US-01 | Garder des preuves qui ne se reconstituent pas | MUST | 1 | docs |
| US-02 | Faire essayer le produit à de vraies personnes | MUST | 1 | docs |
| US-03 | Justifier le projet devant un client | MUST | 2 | docs |
| US-04 | Présenter une version stable et vérifiée | MUST | 3 | docs, toutes |
| US-05 | Rendre les quatre livrables à temps | MUST | 3 | candidat |
