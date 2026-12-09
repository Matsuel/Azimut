---
name: corriger-revue
description: Corriger les points d'une revue de code jusqu'à ce qu'elle revienne propre. Use when l'utilisateur dit « corrige tout » ou « fix mistakes » après un /code-review, ou demande de corriger les points Standards d'un rapport de revue.
---

# corriger-revue

Boucle revue → correctifs → revue, jusqu'à zéro point dur.

## Étapes

1. **Lister** les points du dernier rapport de revue (conversation, sinon relance `/code-review`). Classe-les : durs (Standards, auth, bugs), douteux, optionnels. Terminé quand chaque point a une classe et un fichier.
2. **Corriger** les durs, puis les douteux. Un point que tu juges faux : note la raison dans le résumé, ne le corrige pas. Les optionnels ne sont corrigés que sur demande.
3. **Prouver** : build, lint, typecheck et tests du projet passent ; si le projet a une app, démarre-la et vérifie qu'elle répond. Terminé quand chaque commande sort en succès.
4. **Relancer** `/code-review`. Retour à l'étape 1 tant qu'il reste un point dur ; arrêt après 3 tours, avec la liste de ce qui résiste.
5. **Committer** par lot logique (un commit par thème), sans attribution.

Résumé final : points corrigés, points refusés avec raison, commandes de preuve et leur résultat, tours effectués.
