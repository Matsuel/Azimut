---
name: rapport-titre
description: Rassembler la matière du titre RNCP39583 (`docs/titre/`) et tenir `CHANGELOG.md`, avec des preuves sourcées ; le candidat rédige. Use when une feature ou un correctif se termine, une anomalie est détectée, un ADR est accepté, une version est publiée, ou quand l'utilisateur cite un bloc ou une compétence (« BC02 », « C4.2.1 »).
---

# rapport-titre

Chaque changement livré laisse une **preuve** dans le dossier du titre. Lis d'abord `docs/titre/README.md` : ses décisions du candidat et ses règles de rédaction (faits en listes et non texte à rendre, source, `[FICTIF]`, dépôt public, budgets, sens de `prouvé`) s'appliquent à chaque ligne écrite ici.

## Étapes

1. **Rassembler les preuves** : `git log <base>..HEAD`, `git diff --stat <base>`, le dossier `roadmap/` de la feature (décisions, bilan), la PR et ses exécutions de CI, les mesures faites. Terminé quand chaque fait à écrire a sa source ; un fait sans source devient `À COMPLÉTER : …` ou une question à l'utilisateur.

2. **Tenir les registres** touchés :
   - `CHANGELOG.md`, « Non publié » : une ligne par ajout, changement, correctif ou faille corrigée, avec sa PR ou son commit. À la publication d'une version, la section prend le numéro et la date du tag.
   - `docs/titre/recettes.md` : une ligne par fonction ajoutée ou modifiée, plus une ligne « Exécutions » quand une recette a tourné.
   - `docs/titre/anomalies.md` : une fiche par anomalie, avec de quoi la reproduire.

3. **Mettre à jour les compétences** que le changement prouve :

   | Le diff touche | Compétences à relire |
   | --- | --- |
   | Écran, parcours, API | C2.2.1, C2.3.1, C2.4.1 |
   | Tests | C2.2.2, C2.3.1 |
   | Authentification, droits, validation, accessibilité | C2.2.3 |
   | CI, images, `deploy/` | C2.1.1, C2.1.2, C2.2.4 |
   | Dépendances | C4.1.1 |
   | Sondes, métriques, alertes | C4.1.2, C1.2.3 |
   | Correctif | C2.3.2, C4.2.1, C4.2.2, C4.3.2 |
   | ADR, choix technique, schéma | C1.3.2, C1.5 |
   | Clôture de feature : points prévus et réalisés, écart, arbitrage | C1.4.1, C3.1, C3.2.1, C3.2.2, C3.4.1 |

   Pour chacune : la section `bc0N` reçoit une à cinq puces sourcées sous **Faits**, l'élément comblé quitte la liste **À COMPLÉTER**, puis la ligne de `competences.md` (preuve, manque, état) et sa date. Une section marquée `Relu le …` appartient au candidat : propose le changement dans le résumé au lieu de l'écrire. Terminé quand chaque ligne du tableau qui correspond au diff est relue, y compris celles qui ne changent pas.

4. **Contrôler** : `bun .claude/skills/rapport-titre/check.ts` sort en 0. Relis le diff comme un lecteur extérieur au dépôt public : ni nom, ni secret, ni montant du budget, ni texte rédigé pour un livrable, ni faiblesse exploitable encore ouverte.

5. **Rendre** en trois lignes : compétences dont l'état change, éliminatoires encore non prouvées pour la prochaine échéance, faits que seul l'utilisateur peut fournir.
