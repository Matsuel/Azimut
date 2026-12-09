---
name: retours-pr
description: Traiter les commentaires de revue d'une PR GitHub (tri, corrections, réponses, CI, conflits). Use when l'utilisateur demande de regarder les commentaires, retours ou la CI d'une PR.
---

# retours-pr

## Étapes

1. **Collecter** : `gh pr view <n> --comments`, les commentaires de ligne (`gh api repos/{owner}/{repo}/pulls/<n>/comments`), l'état de la CI (`gh pr checks <n>`) et les conflits (`gh pr view <n> --json mergeable`).
2. **Trier** chaque commentaire dans un tableau numéroté : auteur, fichier:ligne, demande, verdict (`à corriger` / `discutable` / `déjà fait` / `hors périmètre`), justification d'une ligne. Évalue chaque retour sur le fond (skill `superpowers:receiving-code-review`), sans accepter par défaut. Respecte les décisions que l'utilisateur dit déjà prises.
3. **Montrer le tableau et attendre** : l'utilisateur choisit les points à traiter (« fais 4-5-6 »).
4. **Corriger** les points retenus, un commit par point ou groupe cohérent ; `verify` du projet s'il existe.
5. **CI rouge** : lis le log (`gh run view --log-failed`), corrige la cause, pas le test, sauf si le test est faux.
6. **Conflits** : rebase ou merge selon l'usage du dépôt, résous, relance les vérifications.
7. **Pousser**, puis répondre à chaque commentaire traité (`gh api … /replies`) : ce qui a changé et le commit. Pour un point refusé, la raison. Mets à jour la description de PR si le périmètre a bougé.

Terminé quand chaque commentaire a un verdict, chaque point retenu un commit, la CI est verte et la PR n'a pas de conflit.
