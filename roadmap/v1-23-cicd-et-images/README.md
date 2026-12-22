# V1-23 · Pipeline CI/CD et images

- **Statut** : Livrée
- **Roadmap** : Mois 11 — Mois 11 — Plateforme de déploiement (images, CI/CD)
- **Période** : 2026-12-09
- **Branche / PR** : `feat/v1-23-cicd-et-images`, PR #29 (mergée le 2026-12-09)
- **Points** : 26 (MUST 22, SHOULD 4) — prévus ; non repris en réalisé : le correctif des tests web (hors plan) s'est ajouté
- **Maquettes** : aucune (infrastructure)
- **Écrans modifiés** : aucun (infrastructure)
- **Dépend de** : aucune dépendance fonctionnelle : peut être avancée (voir note de `roadmap/README.md`).

## Objectif

Chaque modification est vérifiée automatiquement et chaque commit produit des images déployables. C'est la base de la chaîne de livraison demandée par l'objectif pédagogique 5 du README.

## Comment

GitHub Actions : un workflow de vérification par PR, un workflow de publication d'images par commit sur `main`. Un Dockerfile multi-stage par application. Aucun déploiement dans cette feature (voir 22).

## Décisions

| # | Décision | Raison | Trace |
| --- | --- | --- | --- |
| D1 | **Plateforme CI** : GitHub Actions | Le dépôt est sur GitHub ; pas d'outil supplémentaire. | `US.md` (à valider) |
| D2 | **Registre** : GitHub Container Registry, tag = SHA | Gratuit avec le dépôt ; le SHA garantit qu'une image correspond à un commit. | `US.md` (à valider) |
| D3 | **Déploiement** : Hors de cette feature | Le déploiement dépend du cluster (V1-24) ; une image publiée ne déploie rien seule. | `US.md` (à valider) |

| D4 | **Publication sur `develop` et `main`** (pas seulement `main`) : chaque merge publie les images, taguées par SHA | `develop` est la branche d'intégration ; sans cela, les images n'existeraient qu'à chaque release. | Décision du 2026-12-09 |
| D5 | **Build sans push sur chaque PR** vers `develop` | Un Dockerfile cassé échoue avant le merge. | Décision du 2026-12-09 |
| D6 | **Six images** : core-backend, notification-service, market-service, backtest-engine, risk-engine, web | Le plan en comptait quatre ; notification-service et risk-engine sont nés depuis. | Constat du 2026-12-09 |
| D7 | **Un seul `Dockerfile` à la racine** (`ARG APP`) pour les cinq services Bun, plus `apps/web/Dockerfile` | Les cinq services ont la même forme (Bun exécute le TypeScript source) : six fichiers identiques seraient six endroits à corriger. | Décision du 2026-12-09 |
| D8 | **Image sans la CLI Prisma** (`bun install --production --omit=peer`) : 1,5 Go → 494 Mo pour core-backend | Les migrations ne tournent pas dans l'image de service ; la feature V1-24 ajoutera un job de migration avec sa propre cible. | Décision du 2026-12-09 |
| D9 | **`NEXT_PUBLIC_API_URL` figée au build du web** (`build-arg`, variable de dépôt `NEXT_PUBLIC_API_URL`, défaut `http://localhost:8000/api`) | Next remplace la variable dans le bundle client : une image web correspond à une URL d'API. À reprendre en V1-24 (une image par environnement, ou configuration lue à l'exécution). | TD-80 |
| D10 | **Ne rien refaire sans changement** : (a) `images.yml` ne se lance (PR et push) que si un fichier qui entre dans une image change (`apps/`, `packages/`, `Dockerfile`, `.dockerignore`, `bun.lock`, `package.json`, hors `*.md`, `apps/*/test/`, `apps/web/e2e/`) ; (b) pas de workflow, donc pas de nouveau tag dev ni de redéploiement : les tags restent sur le dernier commit qui a publié des images ; (c) `ci.yml` : le job `changes` décide, par diff de la PR, quels jobs tournent. Tests d'une app : son dossier ou un fichier partagé (`packages/`, `bun.lock`, `package.json`, `ci.yml`) ; tests d'un package : un fichier partagé (et, pour `packages/contracts`, `deploy/charts/kafka/values.yaml`) ; Biome : `apps/web` ou fichier partagé ; migrations : `prisma/` des deux services à base ; E2E : tout changement de code (la stack entière tourne : un changement backend ou de contrat peut la casser sans toucher au web), jamais pour de la documentation, `roadmap/` ou `deploy/` seuls ; `verify` : toujours (il relit aussi la documentation) | Une image reconstruite à l'identique, un redéploiement sans changement et des E2E sur un commit de documentation coûtent du temps sans rien prouver. (d) **Par image** : le job `plan` compare le commit au dernier commit qui a publié (SHA lu dans `deploy/envs/dev`, ou base de la PR) ; seules les images dont l'app (ou un fichier partagé : `packages/`, `Dockerfile`, dépendances) a changé sont reconstruites. Les autres sont retaguées sous le nouveau SHA (`imagetools create`, quelques secondes) : le tag reste commun aux cinq services. Image précédente absente du registre : reconstruite. | Demande du 2026-12-09 |

## Protection de branche (T-08, réglage à faire par l'utilisateur)

Réglage GitHub : un ruleset sur `develop` et `main` avec PR obligatoire, **un seul check requis, `ci-ok`**, sans push forcé ni suppression.
`ci-ok` (dernier job de `ci.yml`) dépend de tous les autres : il échoue si l'un d'eux échoue ou est annulé, et accepte un job sauté par D10.
Les jobs `test (…)` ne se requièrent pas : leur nom n'existe pas quand la matrice est sautée. Les checks `build (…)` de `images.yml` non plus : le workflow ne se lance pas sans changement d'image, et un check requis jamais lancé bloque la PR en « attente ».
Un check n'apparaît dans la liste qu'après avoir tourné une fois sur une PR.
`images.yml` (`bump-dev`) pousse directement sur `develop` : ne pas activer le ruleset avant de lui avoir donné un contournement (clé de déploiement).

## Écarts au plan

- **Lot 1 (CI) déjà en grande partie livré** par V1-fix-05 avant cette feature : `ci.yml` (format, tests des six apps avec PostgreSQL, `verify` = tsc + lint + règles, E2E). T-01 n'a rien à ajouter ; seul T-07 (migrations) est neuf.
- **Quatre images prévues, six livrées** (D6) ; un `Dockerfile` commun plutôt qu'un par app (D7).

## Bilan

Livré :
- **Six images Docker** (D6, D7) construites à chaque PR et publiées sur GHCR à chaque push sur `develop` et `main`, taguées par SHA. La première publication réelle (push du merge sur `develop`, run 48311334127) a réussi pour les six : le journal montre la connexion à GHCR et le push de `ghcr.io/matsuel/azimut-core-backend:<SHA>` avec son digest ; le registre lui-même n'a pas pu être listé (le jeton `gh` n'a pas `read:packages`).
- **Test d'image en CI** : aucun `.env` dans l'image, utilisateur non-root.
- **Job `migrations`** : les migrations Prisma de core-backend et notification-service sont rejouées sur des bases vides à chaque PR.
- **Actions passées sur Node 24** (demande du 2026-12-09) : plus d'avertissement « Node.js 20 is deprecated ».
- **Tailles** : core-backend 494 Mo (1,5 Go sans `--production --omit=peer`), notification-service 472 Mo, web 448 Mo.

Écarts et ajouts hors plan :
- **Tests web rendus indépendants de l'ordre d'exécution** (TD-82, fermée) : le job `test (web)` échouait par intermittence sur la PR. Quatre causes, chacune reproduite : `toast` de `sonner` partagé et modifié par plusieurs fichiers, `contentHeight` jamais remis à 0, `mock.module` du hook de notifications qui cassait `stream.tsx`, appels de `toast` non vidés. Vérifié sur 34 graines `--randomize`.
- Le test d'image a d'abord échoué sur les six jobs : `find /` rend un code non nul et le shell de GitHub tourne avec `-e`.

Reste à faire (hors de la feature) :
- **T-08, réglage GitHub** : activer la protection de branche avec les checks listés plus haut (action de l'utilisateur).
- **Variable de dépôt `NEXT_PUBLIC_API_URL`** : tant qu'elle n'existe pas, l'image web publiée garde `http://localhost:8000/api` (TD-80).
- **TD-80** (image web liée à une URL d'API) et **TD-81** (pas de migration depuis une image) : à traiter en feature V1-24.
- Non retenu : lancer les tests dans les images de production (elles n'ont pas les dépendances de dev) ; les E2E contre les images relèvent de V1-24 ou V1-26.

## Fichiers

- [`US.md`](US.md) — user stories et critères d’acceptation
- [`TASKS.md`](TASKS.md) — tâches, points, dépendances
