# Dossier du titre RNCP39583 (session 2026-2027)

Azimut sert de mise en situation professionnelle pour le titre « Expert en développement logiciel » (RNCP39583). Ce dossier relie le projet aux 34 compétences évaluées : il dit ce qui est prouvé, ce qui manque, et rassemble la matière des quatre livrables. Le candidat rédige les livrables lui-même, hors de ce dépôt. Il se remplit au fil des développements, avec le skill `rapport-titre`.

## Fichiers

| Fichier | Rôle |
| --- | --- |
| [`soutenances.md`](soutenances.md) | Guide des deux oraux (BC01, BC03) : calendrier, déroulé minuté, démonstration, questions du jury. |
| [`competences.md`](competences.md) | Matrice des 34 compétences : **seule source de l'état** (`prouvé`, `partiel`, `absent`). |
| [`bc01-cadrer.md`](bc01-cadrer.md) | Matière de la soutenance du bloc 1. |
| [`bc02-concevoir-developper.md`](bc02-concevoir-developper.md) | Matière du dossier écrit du bloc 2. |
| [`bc03-piloter.md`](bc03-piloter.md) | Matière de la soutenance du bloc 3. |
| [`bc04-maintenir.md`](bc04-maintenir.md) | Matière du dossier écrit du bloc 4. |
| [`recettes.md`](recettes.md) | Cahier de recettes (C2.3.1). |
| [`anomalies.md`](anomalies.md) | Processus de consignation et fiches d'anomalie (C4.2.1, C4.2.2). |
| [`CHANGELOG.md`](../../CHANGELOG.md) | Journal des versions (C4.3.2). |

La planification reste dans [`roadmap/`](../../roadmap/README.md), les choix d'architecture dans [`docs/adr/`](../adr/README.md), la dette dans [`TECH-DEBT.md`](../../TECH-DEBT.md) : ce dossier y renvoie par un lien.

## Calendrier et formats

| Bloc | Livrable | Fenêtre | Budget par compétence (indicatif) |
| --- | --- | --- | --- |
| BC01 Cadrer | Soutenance orale | 12 au 16/07/2027 (S28) | 11 compétences en 30 min : moins de 3 min chacune |
| BC02 Concevoir et développer | Dossier écrit contenant le code source, 30 pages maximum | 19 au 23/07/2027 (S29) | 9 compétences : 3 pages, soit 900 mots |
| BC04 Maintenir | Dossier écrit, 20 pages maximum | 16 au 20/08/2027 (S33) | 7 compétences : 2,5 pages, soit 800 mots |
| BC03 Coordonner et piloter | Soutenance orale, démonstration comprise | 06 au 27/09/2027 (S36 à S39) | 7 compétences en 30 min, dont la démonstration |

Jury de certification en octobre 2027. Les livrables sont individuels et uniques, et se déposent sur la plateforme de l'école avant une date limite encore inconnue.

**Validation** : un bloc est acquis si au moins 50 % de ses compétences le sont **et** si aucune compétence éliminatoire ne manque. Le titre demande les quatre blocs. Quinze compétences sont éliminatoires, signalées dans la matrice.

## À faire préciser par l'école

- Durée des soutenances : « 45 min » annoncées, mais 30 min de présentation et 10 min d'échanges font 40, et le calendrier écrit « oral 30 min ».
- BC02 : le code source compte-t-il dans les 30 pages, ou se joint-il en annexe ou par lien ? Les annexes comptent-elles ?
- Dates limites de dépôt des livrables.
- Règlement spécial et règlement général de la certification : non fournis, donc non pris en compte ici.
- Usage de l'IA pour rassembler la matière : à déclarer ou non, et sous quelle forme.

## Décisions du candidat (2026-12-22)

| Sujet | Décision |
| --- | --- |
| Rédaction | L'IA rassemble les faits et les idées dans ces fichiers ; le candidat rédige tous les textes rendus. |
| Confidentialité | Ce dépôt public garde la matrice, la matière et les registres. Les livrables rédigés et le budget chiffré restent dans un dossier privé, hors du dépôt. |
| Commanditaire | `[FICTIF]`, avec de vrais bêta-testeurs : la demande est une mise en situation, les retours d'usage sont réels et datés. |
| Accessibilité | Référentiel OPQUAST, déjà travaillé par le candidat en certification ([V1-28](../../roadmap/v1-28-accessibilite-opquast/README.md)). |
| Planification | Le travail du titre est une feature, [V1-29](../../roadmap/v1-29-dossier-du-titre/README.md), avec son calendrier ; les fonctionnalités gèlent le 2027-06-15. |

## Règles de rédaction

1. **Une affirmation, une source** : commit, PR, fichier, ADR, exécution de CI ou mesure datée. Un entretien, un client, un coût, un retour ou une mesure s'écrit une fois qu'il a eu lieu.
2. **Fiction étiquetée** : ce qui relève de la mise en situation fictive commence par `[FICTIF]` et n'entre qu'après validation par le candidat.
3. **Le candidat est l'auteur** : l'agent note des faits sourcés, des idées et des manques, en listes à puces ; il n'écrit aucun paragraphe destiné à être rendu, même sur un texte existant à reformuler. Une section dont les faits sont vérifiés par le candidat porte `Relu le AAAA-MM-JJ` sous son titre.
4. **Dépôt public** : ni livrable rédigé, ni montant du budget, ni nom, ni e-mail, ni donnée personnelle, ni secret, ni faiblesse exploitable encore ouverte. Les critères de la grille sont résumés, jamais recopiés.
5. **Plafonds** : une section qui dépasse son budget de mots se condense, car le candidat doit pouvoir la couvrir dans ses pages ; les détails restent derrière un lien.
6. **`prouvé` se mérite** : une preuve répond à **tous** les critères de la compétence, dans le livrable attendu. Du code sans la présentation attendue vaut `partiel`.
7. **Trou visible** : ce qui manque s'écrit `À COMPLÉTER : <ce qu'il faut>`.

## Mise à jour

Le skill [`rapport-titre`](../../.claude/skills/rapport-titre/SKILL.md) se lance à la fin d'une feature ou d'un correctif (`implementer-feature` et `finish-feature` l'appellent), quand un ADR est accepté et quand une version sort. `bun .claude/skills/rapport-titre/check.ts` contrôle les 34 compétences, les 15 éliminatoires, les liens et les budgets de mots, et affiche le bilan par bloc.
