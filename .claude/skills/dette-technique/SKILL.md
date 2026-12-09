---
name: dette-technique
description: Recenser la dette technique d'un projet dans un fichier TD-xx, puis la résorber par lots vérifiés. Use when l'utilisateur demande une analyse de la dette, de corriger « TD-xx », ou quand du travail laisse une dette volontaire (raccourci, TODO, contournement).
---

# dette-technique

Une dette connue vit dans un fichier, avec un identifiant et un statut. Une dette payée est vérifiée.

## Étapes

1. **Localiser** le registre : cherche un fichier contenant des `TD-` (ex. `TECH_DEBT.md`, `docs/`, `roadmap/`). Aucun : crée `TECH_DEBT.md` à la racine avec le tableau `ID | Titre | Fichiers | Gravité | Statut | Commit`.
2. **Recenser** (analyse demandée) : parcours le code par zone (duplication, responsabilités mélangées, code mort, dépendances périmées, tests absents, logs incohérents, contournements). Une entrée par problème, numéroté à la suite, avec les fichiers concernés. Terminé quand chaque zone du dépôt a été parcourue et que l'utilisateur a le registre.
3. **Enregistrer au fil de l'eau** : tout raccourci laissé volontairement pendant un travail reçoit une entrée avant le commit.
4. **Résorber** (correction demandée) : prends les `TD` par lot cohérent, dans l'ordre de gravité, hors périmètre exclu par l'utilisateur. Un lot touchant une frontière de service ou un contrat : respecte l'`AGENTS.md` du sous-projet.
5. **Prouver** par lot : build, lint, typecheck, tests ; démarre l'app et vérifie qu'elle répond. Terminé quand tout passe.
6. **Clore** : statut `fait` et hash du commit dans le registre, un commit par lot, sans attribution.

Résumé final : TD traitées, TD restantes par gravité, preuves lancées.
