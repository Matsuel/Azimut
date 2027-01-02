---
name: verify
description: Contrôles « Avant de rendre la main » du dépôt sur le diff courant (tsc, tests, lint, catalogues, SQL brut, doublons, conformité Figma des écrans web). Use when une tâche de code est finie, avant de la déclarer terminée, de committer ou d'ouvrir une PR.
---

# verify

Exécute la section « Avant de rendre la main » de `AGENTS.md` sur le diff courant. Le script couvre ce qui se vérifie mécaniquement ; le reste se juge en relisant le diff.

1. **Lancer** `bun .claude/skills/verify/verify.ts` depuis n'importe quel dossier du dépôt. La base par défaut est la merge-base avec `develop` (sur `develop`, les changements non commités) ; passe une autre base en argument si besoin (`bun .claude/skills/verify/verify.ts main`).
   Le script détecte les workspaces touchés et leurs dépendants (un changement dans `packages/contracts` vérifie toutes les apps qui l'importent), puis lance `bunx tsc --noEmit` dans chacun, `bun test` si `backtest-engine` est concerné, `bun run lint` et `bun run format:check` si `apps/web` change. Il échoue sur un `.env` dans le diff, du SQL écrit à la main hors migration, un fichier de `generated/` modifié, un `schema.prisma` modifié sans migration, `process.env` hors `env.ts`, `text-sm`/`text-xs`, un `<a href>` interne, un import relatif entre apps ou vers `packages/`, un `export default` hors fichiers imposés par Next, un import runtime de `@azimut/contracts` dans le web, des clés différentes entre `messages/fr.json` et `en.json`. Avec `--hook`, il échoue aussi sur du code testable modifié (`engine/`, `services/`, `consumers/`, `publishers/`, `controller/`, `middleware/`, `repositories/`, `utils/`, `packages/*/src/`, web `lib/`, `hooks/`, `components/` hors `ui/`, `features/`) sans aucun fichier de `<workspace>/test/` touché ; en CI ou à la main, c'est un avertissement (un refactor pur ne change aucun test). Ces contrôles ne regardent que les lignes ajoutées par le diff.
   Options : `--hook` (utilisée par le hook Stop de `.claude/settings.json` : base = changements non commités ; sur échec, code 2 qui renvoie l'agent corriger, une seule fois) et `--ci` (job `verify` de la CI : sans tests ni format, déjà des jobs à part). Il avertit sur `any`, `console.*`, catalogue inchangé, `docs/titre/` inchangé sur une branche `feat/` ou `fix/` (hors `--hook`), contrat modifié d'un seul côté, déclaration exportée dont le nom existe déjà, `.tsx` rendu modifié dans `apps/web` (déclenche l'étape 5), fichier web de plus de 150 lignes, fonction de plus de 60 lignes ou composant de plus de 8 props (heuristique : fonctions `function` de premier niveau, types `…Props` ou écrits en ligne, fichiers du diff seulement ; relis aussi à l'œil).
2. **Corriger chaque ✗** puis relancer. Terminé quand le script sort avec le code 0.
3. **Traiter chaque ⚠** : corrige, ou garde-le et justifie-le en une ligne dans le résumé rendu à l'utilisateur (ex. catalogue inchangé parce que la route n'a pas changé de contrat).
4. **Relire le diff** (`git diff <base>`) pour les règles que le script ne peut pas juger :
   - **Responsabilités** : le diff web ne contient que de l'affichage ; un nouveau calcul vit chez son propriétaire (engine, service `core-backend`).
   - **Périmètre** : rien hors de la demande, aucun fichier de debug ni généré oublié.
   - **Résultats qui évoluent** : un champ ajouté à un résultat stocké est nullable côté Prisma et optionnel côté web, avec `<Dash />` pour un résultat antérieur.

5. **Comparer au Figma**, si le script signale une UI web modifiée. Pour chaque écran touché :
   - **Retrouver la maquette** : le numéro d'écran est dans le `US.md` de la feature (« Maquettes »), la clé du fichier dans `roadmap/README.md`. Repère le cadre comme à l'étape « Lire la maquette » du skill `feature-roadmap`, puis `get_screenshot` du cadre.
   - **Capturer l'implémentation** : lance l'app (skill `run`), ouvre l'écran avec des données réalistes, capture-le à la largeur de la maquette.
   - **Comparer les deux captures**, élément par élément : sections et leur ordre, libellés exacts, champs et boutons présents, états (désactivé, erreur, vide), couleurs et variantes de badge, espacements et alignements visibles, valeurs affichées (format, unité). Un écart voulu (décision `US.md`, contrainte de données) est noté avec sa raison ; un écart non voulu est corrigé.
   - Terminé quand chaque écran touché a sa paire de captures et que chaque différence est corrigée ou listée comme écart justifié. Sans accès au Figma ou sans app lancée, l'écran est signalé « non comparé », jamais présenté comme conforme.

Terminé quand le script sort en 0, que chaque avertissement est corrigé ou justifié, que les trois points de relecture sont vérifiés et que chaque écran touché est comparé à sa maquette. Le résumé à l'utilisateur liste les commandes lancées avec leur résultat, tel quel : un contrôle qui n'a pas pu tourner est signalé comme tel, jamais présenté comme passé.
