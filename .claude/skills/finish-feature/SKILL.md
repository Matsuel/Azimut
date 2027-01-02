---
name: finish-feature
description: Terminer une branche de travail de bout en bout : push, PR vers la branche d'intégration, merge, suppression de la branche, retour à jour sur l'intégration. Use when l'utilisateur dit « finish-feature », « termine la branche », « termine la feature » suivi d'un merge, « pousse et ouvre la PR », « merge la PR et supprime la branche », « supprime la branche », ou veut enchaîner une feature terminée vers la suivante.
---

# finish-feature

Enchaîne sans s'arrêter : **push → PR → merge → suppression de la branche → intégration à jour**, puis, si demandé, crée la branche suivante. L'invocation du skill vaut autorisation de pousser, de merger et de supprimer **la branche courante** ; rien d'autre.

Arguments optionnels : `next=<nom-de-branche>` (crée cette branche à la fin), `base=<branche>` (force la branche d'intégration).

## 1. Garde-fous (s'arrêter et expliquer si l'un échoue)

1. `git branch --show-current` : refuser sur la branche d'intégration, sur `main` et sur `master`.
2. `git status --short` : un fichier suivi modifié ou indexé bloque (demander de committer). Les fichiers non suivis sont ignorés, jamais ajoutés.
3. Branche d'intégration : `base=` si fourni, sinon `develop` si `origin/develop` existe, sinon la branche par défaut (`gh repo view --json defaultBranchRef`).
4. Au moins un commit d'avance : `git log origin/<base>..HEAD`. Sinon, rien à terminer.
5. Dépôt avec `docs/titre/`, branche `feat/` ou `fix/`, et `git diff --name-only origin/<base>...HEAD -- docs/titre CHANGELOG.md` vide : lancer `rapport-titre`, puis committer ses seuls fichiers (`docs(titre): …`).
6. Lire le `CLAUDE.md` / `AGENTS.md` du dépôt : s'il impose une vérification avant de rendre la main (ex. `bun run verify`) et que la branche touche du code, la lancer ; un échec bloque. Une branche qui ne touche que de la documentation n'a pas à la lancer.

## 2. Pousser

`git push -u origin <branche>`. Jamais `--force`. Si le push est refusé (branche distante en avance), s'arrêter et le dire.

## 3. Ouvrir la PR

- Si une PR ouverte existe déjà pour la branche (`gh pr list --head <branche>`), la réutiliser.
- Sinon : corps rédigé avec le skill `pr` (Summary, Evidence, Merge Danger), écrit dans un fichier du scratchpad puis passé avec `--body-file`. Preuve = sortie réelle de ce qui a été lancé (tests, `check`), jamais inventée.
- `gh pr create --base <base> --head <branche> --title "<type(scope): résumé>"`. Titre au style des commits du dépôt (`git log --oneline`).
- **Aucune attribution** Claude ou Anthropic (ni `Co-Authored-By`, ni « Generated with »), dans le titre, le corps ou le commit de merge.

## 4. Merger

1. `gh pr checks <n>` : des checks en échec bloquent ; en cours, attendre (`gh pr checks <n> --watch`). Aucun check configuré : continuer.
2. `gh pr view <n> --json mergeable,mergeStateStatus` : un conflit bloque (le dire, ne pas résoudre en silence).
3. Style de merge : celui de l'historique de la base. `git log --merges --oneline origin/<base> | head -3` non vide → `--merge` ; sinon `--squash` si les derniers commits de la base ressemblent à des squashs, `--merge` par défaut.
4. `gh pr merge <n> <style> --delete-branch`. Vérifier ensuite `gh pr view <n> --json state,mergedAt` : état `MERGED`.

## 5. Nettoyer

1. `git checkout <base>` puis `git pull origin <base>` ; le HEAD doit contenir le merge.
2. `git fetch -p origin`.
3. Branche locale encore présente : `git branch -d <branche>` (jamais `-D` : si git la juge non fusionnée, s'arrêter et le dire).
4. Ne supprimer aucune autre branche ; signaler seulement les branches locales déjà fusionnées dans la base (`git branch --merged <base>`).

## 6. Branche suivante (si `next=` ou demandée)

`git checkout -b <next>` depuis la base à jour. Ne rien committer dessus.

## Rendu

Une ligne par étape faite (URL de la PR, style de merge, branche supprimée, branche courante). Dire ce qui a été sauté ou bloqué, et pourquoi.
