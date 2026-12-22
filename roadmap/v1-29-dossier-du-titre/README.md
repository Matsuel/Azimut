# V1-29 · Dossier du titre RNCP39583

- **Statut** : Planifiée
- **Roadmap** : hors « Roadmap annuelle » — demande du 2026-12-22
- **Période** : 2027-01-04 → 2027-09-27, en parallèle des autres features
- **Branche / PR** : une branche `docs/titre-<sujet>` par tâche ; les livrables rédigés ne sont pas dans ce dépôt
- **Points** : 53 (MUST 53) — prévus
- **Maquettes** : aucune
- **Écrans modifiés** : aucun
- **Dépend de** : V1-25 (alertes, indicateurs), V1-26 (démo, pannes, revue OWASP), V1-28 (accessibilité) avant le gel.

## Objectif

Les quatre livrables du titre sont prêts à temps, avec des preuves réelles. Le code ne suffit pas : 15 compétences sont éliminatoires, et la moitié du travail restant est de l'écrit que le code ne produit pas.

## Comment

L'agent rassemble les faits dans `docs/titre/`, le candidat rédige et présente. Les registres commencent en janvier 2027, car une veille, un temps passé ou un indicateur ne se reconstituent pas. Les fonctionnalités gèlent le 2027-06-15 pour laisser un mois à la recette et à la rédaction.

## Calendrier

| Date | Jalon | Tâches à finir avant |
| --- | --- | --- |
| 2027-01-31 | Premier relevé mensuel | T-01, T-02 (premier relevé) |
| 2027-02-28 | Commanditaire et parties prenantes validés | T-03 |
| 2027-03-31 | Première séance de bêta-test | T-04 (première séance) |
| 2027-04-30 | Cadrage écrit | T-05, T-06 |
| 2027-05-31 | Charge, budget, planning, manuels | T-07, T-08, T-10 |
| **2027-06-15** | **Gel des fonctionnalités**, version du jury publiée | T-09, V1-25, V1-26, V1-28 |
| 2027-06-30 | Recette complète jouée, corrections livrées | T-11 |
| 2027-07-09 | Support du bloc 1 répété, dossier du bloc 2 rédigé | T-12, T-13 |
| 2027-07-12 → 07-16 | Soutenance BC01 | — |
| 2027-07-19 → 07-23 | Dossier BC02 | — |
| 2027-08-13 | Dossier du bloc 4 rédigé | T-14 |
| 2027-08-16 → 08-20 | Dossier BC04 | — |
| 2027-09-03 | Support et démonstration répétés | T-15 |
| 2027-09-06 → 09-27 | Soutenance BC03 | — |

Le dossier du bloc 2 se termine **avant** l'oral du bloc 1 : les deux échéances se suivent à une semaine. Les dates limites de dépôt sont encore inconnues (T-01) ; si elles sont plus tôt, ce calendrier avance.

## Décisions

| # | Décision | Raison | Trace |
| --- | --- | --- | --- |
| D1 | L'IA rassemble les faits et les idées ; le candidat rédige tous les textes rendus | Le candidat est l'auteur et défend son texte à l'oral. | Décision de l'utilisateur du 2026-12-22 |
| D2 | Matière et registres publics dans `docs/titre/` ; livrables rédigés et budget chiffré en privé, hors du dépôt | Le dépôt est public. | Décision de l'utilisateur du 2026-12-22 |
| D3 | Commanditaire `[FICTIF]`, avec de vrais bêta-testeurs | La demande est une mise en situation ; les retours d'usage doivent être réels. | Décision de l'utilisateur du 2026-12-22 |
| D4 | Gel des fonctionnalités le 2027-06-15, jusqu'à la fin des soutenances | La recette, les captures et la démonstration portent sur une version qui ne bouge plus. Règle complète dans l'[index](../README.md#gel-des-fonctionnalités-pour-le-titre). | Décision de l'utilisateur du 2026-12-22 (« mi-juin ») ; jour exact à valider |
| D5 | Accès des bêta-testeurs : **à trancher avant T-04**. Proposition : séances guidées, en présence ou à distance, sur le poste du candidat | Aucune feature ne prévoit d'hébergement public avec un domaine et HTTPS (V1-24 livre un cluster local). L'usage en autonomie demandé par C2.2.4 en exige un, ou une installation sans aide chez le testeur. | À valider |

## Écarts au plan

Aucun.

## Bilan

À écrire à la clôture de la feature.

## Fichiers

- [`US.md`](US.md) — user stories et critères d'acceptation
- [`TASKS.md`](TASKS.md) — tâches, points, dépendances
