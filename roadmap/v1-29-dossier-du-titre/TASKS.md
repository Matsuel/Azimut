# V1-29 · Dossier du titre RNCP39583 — Tâches

> Décisions et calendrier : `README.md`. Échelle de points, statuts et définition de terminé commune : [`roadmap/README.md`](../README.md). Points prévus. La couche `docs` est rassemblée par l'agent et validée par le candidat ; la couche `candidat` est faite par le candidat seul.

## Synthèse

| Tâche | Titre | US | Couche | Priorité | Points | Dépend de | Échéance | Commits |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| T-01 | Questions à l'école | US-01 | candidat | MUST | 1 | — | 2027-01-15 | — |
| T-02 | Relevés mensuels : veille, temps passé, indicateurs | US-01 | docs | MUST | 3 | — | 2027-01-31, puis chaque mois | — |
| T-03 | Commanditaire, parties prenantes et entretiens | US-02, US-03 | docs | MUST | 3 | — | 2027-02-28 | — |
| T-04 | Bêta-tests et traitement des retours | US-02 | candidat, docs | MUST | 5 | T-03 | 2027-03-31, puis jusqu'au gel | — |
| T-05 | Opportunités, faisabilité et risques | US-03 | docs | MUST | 3 | T-03 | 2027-04-30 | — |
| T-06 | Comparaison d'architectures et impact environnemental | US-03 | docs | MUST | 3 | — | 2027-04-30 | — |
| T-07 | Charge en jours-homme et budget | US-03 | docs | MUST | 3 | T-02 | 2027-05-31 | — |
| T-08 | Méthode, planning, RACI et équipe fictive | US-03 | docs | MUST | 5 | T-07 | 2027-05-31 | — |
| T-09 | Versions régulières et comptes rendus au commanditaire | US-01 | docs | MUST | 3 | T-03 | chaque mois, jusqu'au 2027-06-15 | — |
| T-10 | Manuels et politique de mise à jour des dépendances | US-04 | docs | MUST | 3 | — | 2027-05-31 | — |
| T-11 | Gel, recette complète et plan de correction | US-04 | toutes | MUST | 5 | T-09 | 2027-06-30 | — |
| T-12 | Soutenance du bloc 1 | US-05 | candidat | MUST | 3 | T-05, T-06, T-07 | 2027-07-09 | — |
| T-13 | Dossier du bloc 2 | US-05 | candidat | MUST | 5 | T-10, T-11 | 2027-07-09 | — |
| T-14 | Dossier du bloc 4 | US-05 | candidat | MUST | 5 | T-04, T-09, T-10 | 2027-08-13 | — |
| T-15 | Soutenance et démonstration du bloc 3 | US-05 | candidat | MUST | 3 | T-04, T-08, T-11 | 2027-09-03 | — |

**Total** : 53 points — MUST 53.

| Lot | Tâches | Points |
| --- | --- | --- |
| 1. Tenir au fil de l'eau | T-01, T-02, T-03, T-04, T-09 | 15 |
| 2. Cadrer et piloter | T-05, T-06, T-07, T-08 | 14 |
| 3. Figer et rendre | T-10 → T-15 | 24 |

**Chemin critique** (16 points) : T-03 → T-09 → T-11 → T-13. La période la plus chargée va du 2027-06-15 au 2027-07-09 : recette, corrections, support du bloc 1 et dossier du bloc 2.

**Parallélisable** : T-01, T-02, T-03, T-06 et T-10 dès janvier.

## Graphe des dépendances

```mermaid
flowchart LR
    T02[T-02 Relevés] --> T07[T-07 Charge et budget]
    T07 --> T08[T-08 Pilotage]
    T03[T-03 Commanditaire] --> T04[T-04 Bêta-tests]
    T03 --> T05[T-05 Risques]
    T03 --> T09[T-09 Versions]
    T09 --> T11[T-11 Gel et recette]
    T05 --> T12[T-12 BC01]
    T06[T-06 Architectures] --> T12
    T07 --> T12
    T10[T-10 Manuels] --> T13[T-13 BC02]
    T11 --> T13
    T04 --> T14[T-14 BC04]
    T09 --> T14
    T10 --> T14
    T04 --> T15[T-15 BC03]
    T08 --> T15
    T11 --> T15
```

---

## Lot 1 — Tenir au fil de l'eau

### T-01 · Questions à l'école

- **US** : US-01 · **Priorité** : MUST · **Points** : 1 · **Dépend de** : — · **Commits** : —
- **Fichiers** : `docs/titre/README.md` (« À faire préciser par l'école »)

Critères d'acceptation :
- [ ] Chaque question de la liste a une réponse datée ; le calendrier du README est corrigé si une date de dépôt est plus tôt.
- [ ] Les deux règlements de la certification sont lus ; ce qui change un livrable est noté.

### T-02 · Relevés mensuels : veille, temps passé, indicateurs

- **US** : US-01 · **Priorité** : MUST · **Points** : 3 · **Dépend de** : — · **Commits** : —
- **Fichiers** : `docs/titre/veille.md`, `docs/titre/suivi.md` · **Compétences** : C1.3.1, C1.4.1, C3.2.1

Critères d'acceptation :
- [ ] Veille : sujets, sources et fréquence choisis ; chaque entrée a sa date, sa source, son apport et la décision prise.
- [ ] Suivi : trois à cinq indicateurs définis (par exemple points livrés, écart prévu et réalisé, délai d'une PR, dette ouverte, temps passé), relevés chaque mois avec la commande qui les produit quand elle existe.
- [ ] Temps passé noté par le candidat chaque semaine ; un mois oublié reste vide au lieu d'être inventé.

### T-03 · Commanditaire, parties prenantes et entretiens

- **US** : US-02, US-03 · **Priorité** : MUST · **Points** : 3 · **Dépend de** : — · **Commits** : —
- **Fichiers** : `docs/titre/bc01-cadrer.md` · **Compétences** : C1.1.1, C1.1.2

Critères d'acceptation :
- [ ] Profil du commanditaire `[FICTIF]` validé par le candidat : activité, besoin, contraintes, interlocuteur.
- [ ] Carte des parties prenantes et deux ou trois profils d'utilisateurs.
- [ ] Entretien `[FICTIF]` avec le commanditaire, et au moins deux entretiens réels et datés avec de futurs bêta-testeurs.

### T-04 · Bêta-tests et traitement des retours

- **US** : US-02 · **Priorité** : MUST · **Points** : 5 · **Dépend de** : T-03 · **Commits** : —
- **Fichiers** : `docs/titre/anomalies.md`, `docs/titre/bc04-maintenir.md` · **Compétences** : C2.2.4, C3.4.1, C4.2.1, C4.3.1, C4.3.3

Critères d'acceptation :
- [ ] L'accès des testeurs est choisi (D5) ; leur accord est recueilli, leur identité reste hors du dépôt.
- [ ] Au moins trois personnes, un même parcours à suivre, un court questionnaire de satisfaction.
- [ ] Au moins un retour traité de bout en bout : fiche, analyse, correctif, version, réponse au testeur.

### T-09 · Versions régulières et comptes rendus au commanditaire

- **US** : US-01 · **Priorité** : MUST · **Points** : 3 · **Dépend de** : T-03 · **Commits** : —
- **Fichiers** : `CHANGELOG.md`, `docs/titre/bc03-piloter.md` · **Compétences** : C2.2.4, C3.4.1, C4.3.2

Critères d'acceptation :
- [ ] Une version au moins par feature livrée ou par mois : tag, release et section datée du journal.
- [ ] Pour chacune, les faits du compte rendu : livré, à venir, décision attendue, indicateur de satisfaction.

## Lot 2 — Cadrer et piloter

### T-05 · Opportunités, faisabilité et risques

- **US** : US-03 · **Priorité** : MUST · **Points** : 3 · **Dépend de** : T-03 · **Commits** : —
- **Fichiers** : `docs/titre/bc01-cadrer.md` · **Compétences** : C1.2.1, C1.2.2, C1.2.3, C1.6

Critères d'acceptation :
- [ ] Matrice SWOT, contraintes chiffrées, avis « on lance ou non, à quelles conditions ».
- [ ] Tableau des risques du projet : probabilité, impact, criticité, un indicateur et un seuil par risque ; les délais de reprise viennent de V1-26.
- [ ] Objections probables du client et éléments de réponse.

### T-06 · Comparaison d'architectures et impact environnemental

- **US** : US-03 · **Priorité** : MUST · **Points** : 3 · **Dépend de** : — · **Commits** : —
- **Fichiers** : `docs/titre/bc01-cadrer.md` · **Compétences** : C1.3.2, C1.5

Critères d'acceptation :
- [ ] Au moins trois architectures comparées sur la sécurité, les systèmes, le réseau, l'accessibilité et l'environnement ; les ADR existants servent de source.
- [ ] Impact environnemental estimé avec une méthode citée ; mesures de sobriété déjà en place.
- [ ] Le schéma vient de V1-26 (T-07) ; le formalisme choisi est justifié.

### T-07 · Charge en jours-homme et budget

- **US** : US-03 · **Priorité** : MUST · **Points** : 3 · **Dépend de** : T-02 · **Commits** : —
- **Fichiers** : `docs/titre/bc01-cadrer.md` ; montants dans le dossier privé (D2) · **Compétences** : C1.4.1, C1.4.2

Critères d'acceptation :
- [ ] Règle de conversion des points en jours-homme, calée sur le temps relevé en T-02 et non sur une impression.
- [ ] Charge par lot, outil d'analyse fonctionnelle nommé, couverture des besoins justifiée.
- [ ] Budget par poste, cohérent avec la charge ; chaque prix a sa source et sa date.

### T-08 · Méthode, planning, RACI et équipe fictive

- **US** : US-03 · **Priorité** : MUST · **Points** : 5 · **Dépend de** : T-07 · **Commits** : —
- **Fichiers** : `docs/titre/bc03-piloter.md` · **Compétences** : C3.1, C3.2.2, C3.3.1, C3.3.2

Critères d'acceptation :
- [ ] Méthode et outil justifiés ; planning daté par phase, comparé au réel.
- [ ] Équipe type `[FICTIF]` validée par le candidat : RACI, missions, compétences actuelles et visées, plan de formation, situation de handicap prise en compte.
- [ ] Un arbitrage réel développé : options, conséquences, logigramme de décision.

## Lot 3 — Figer et rendre

### T-10 · Manuels et politique de mise à jour des dépendances

- **US** : US-04 · **Priorité** : MUST · **Points** : 3 · **Dépend de** : — · **Commits** : —
- **Fichiers** : `docs/manuel-utilisateur.md`, `README.md` (installation du poste), `docs/titre/bc04-maintenir.md` · **Compétences** : C2.4.1, C4.1.1

Critères d'acceptation :
- [ ] Manuel d'utilisation illustré : créer un backtest, lire un risque, structurer un produit.
- [ ] L'installation du poste, suivie depuis une copie neuve du dépôt, aboutit à une application qui tourne.
- [ ] Mise à jour des dépendances : fréquence, périmètre, part automatique, évaluation d'une version majeure.

### T-11 · Gel, recette complète et plan de correction

- **US** : US-04 · **Priorité** : MUST · **Points** : 5 · **Dépend de** : T-09 · **Commits** : —
- **Fichiers** : `docs/titre/recettes.md`, `docs/titre/anomalies.md`, `audit/accessibilite.md`, `CHANGELOG.md` · **Compétences** : C2.2.1, C2.2.3, C2.3.1, C2.3.2

Critères d'acceptation :
- [ ] La version du jury est publiée au gel ; ce qui n'est pas fusionné n'y entre plus.
- [ ] Chaque fonction de la version a un scénario joué et daté ; le dernier passage OPQUAST (V1-28) est rejoué.
- [ ] Chaque échec a sa fiche, sa cause, sa correction et son second passage ; une version corrective est publiée.
- [ ] Captures de la version figée prises pour les dossiers.

### T-12 · Soutenance du bloc 1

- **US** : US-05 · **Priorité** : MUST · **Points** : 3 · **Dépend de** : T-05, T-06, T-07 · **Commits** : —
- **Fichiers** : dossier privé du candidat · **Compétences** : bloc 1

Critères d'acceptation :
- [ ] Support rédigé par le candidat ; les cinq compétences éliminatoires y sont repérées.
- [ ] Deux répétitions chronométrées, dont une devant quelqu'un.

### T-13 · Dossier du bloc 2

- **US** : US-05 · **Priorité** : MUST · **Points** : 5 · **Dépend de** : T-10, T-11 · **Commits** : —
- **Fichiers** : dossier privé du candidat · **Compétences** : bloc 2

Critères d'acceptation :
- [ ] Dossier rédigé par le candidat, 30 pages au plus, extraits de code choisis et commentés.
- [ ] Relu une fois contre la grille, compétence par compétence.

### T-14 · Dossier du bloc 4

- **US** : US-05 · **Priorité** : MUST · **Points** : 5 · **Dépend de** : T-04, T-09, T-10 · **Commits** : —
- **Fichiers** : dossier privé du candidat · **Compétences** : bloc 4

Critères d'acceptation :
- [ ] Dossier rédigé par le candidat, 20 pages au plus ; l'alerte reçue de V1-25 (T-10) et une anomalie traitée y figurent.
- [ ] Relu une fois contre la grille, compétence par compétence.

### T-15 · Soutenance et démonstration du bloc 3

- **US** : US-05 · **Priorité** : MUST · **Points** : 3 · **Dépend de** : T-04, T-08, T-11 · **Commits** : —
- **Fichiers** : dossier privé du candidat ; script de démo de V1-26 (T-07) · **Compétences** : bloc 3

Critères d'acceptation :
- [ ] Support rédigé par le candidat ; indicateurs relevés jusqu'en août 2027.
- [ ] Démonstration jouée deux fois sur la version figée, avec la vidéo de secours prête.
