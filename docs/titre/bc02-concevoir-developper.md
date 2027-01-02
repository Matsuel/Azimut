# BC02 · Concevoir et développer

> **Matière, pas un texte à rendre** : l'agent rassemble, le candidat rédige le dossier. Dossier écrit, 30 pages maximum, code source compris, 19 au 23/07/2027. États et manques : [`competences.md`](competences.md). Règles : [`README.md`](README.md#règles-de-rédaction).

### C2.1.1 · Déploiement et environnements

**Faits**

- Deux environnements existent : le poste de développement (Docker Compose et services Bun) et `dev`, un cluster Kubernetes local installé depuis Git.
- La séquence de déploiement est automatique : une fusion dans `develop` construit et teste les images, les publie sous le SHA du commit, écrit ce SHA dans `deploy/envs/dev/`, puis Argo CD remplace les pods ([`deploy/README.md`](../../deploy/README.md#mettre-à-jour), [`images.yml`](../../.github/workflows/images.yml)).
- Une image est refusée si elle contient un `.env`, tourne en root ou porte une faille HIGH ou CRITICAL corrigeable dans ses dépendances.

**À COMPLÉTER :**

- Poste de développement détaillé (éditeur, runtime, gestion des sources)
- Critères de performance retenus, à comparer aux [mesures](../resilience.md) : réponse 10 ms et résultat 275 ms au 95e centile, 3 simulations par seconde
- Capture d'une synchronisation Argo CD réussie

### C2.1.2 · Intégration continue

**Faits**

- La règle du dépôt : une branche par changement et une PR vers `develop` ([`CLAUDE.md`](../../CLAUDE.md#git)) ; quelques commits d'outillage y ont encore été poussés directement jusqu'au 2026-12-10.
- Sur chaque PR, le workflow [`ci.yml`](../../.github/workflows/ci.yml) enchaîne :

1. `changes` : choisit les jobs utiles d'après les fichiers modifiés ;
2. `biome`, `verify` : format, lint, typage et règles du dépôt ;
3. `test` : tests de chaque application touchée, avec PostgreSQL ;
4. `migrations` : migrations rejouées sur des bases vides ;
5. `security`, `deploy` : failles, secrets et validité des charts Helm ;
6. `e2e` : parcours complets sur une stack jetable.

- Le choix de ne lancer que l'utile est expliqué dans D10 de [V1-23](../../roadmap/v1-23-cicd-et-images/README.md).
- Exemple : l'exécution 48794356496 (2026-12-11, PR #38) a passé tous ses jobs, dont 38 parcours de bout en bout.

### C2.2.1 · Prototype

**Faits**

- L'application couvre le parcours complet : marché, backtest, risque, projection, pricing d'options, produits structurés, notifications, supervision.
- Elle repose sur Next.js, React et des composants shadcn côté web, sur Express et Prisma côté serveur, avec des couches séparées (routes, contrôleurs, services, dépôts) décrites dans les [conventions](../../AGENTS.md).
- Les écrans sont dessinés avant d'être codés, puis vérifiés à cinq largeurs, du téléphone au grand écran ([V1-fix-11](../../roadmap/v1-fix-11-ecran-maintenance/README.md) en est un exemple).
- Un parcours sur téléphone est rejoué par la CI ([`mobile.e2e.ts`](../../apps/web/e2e/mobile.e2e.ts)).

**À COMPLÉTER :**

- Trois ou quatre captures commentées de la version présentée
- Tableau besoin, user story, écran
- Renvoi aux mesures de sécurité de C2.2.3

### C2.2.2 · Tests unitaires

**Faits**

- Mesure du 2026-12-22 sur `8d162b2` (`bun test --coverage` dans les onze espaces de travail) : 906 tests réussis, 0 échec, 49 ignorés faute de base locale (la CI les joue avec PostgreSQL). 92,6 % des lignes des fichiers chargés par les tests sont couvertes.
- En comptant comme non couverts les 119 fichiers sources que les tests ne chargent jamais, au moins 78 % du code l'est.
- Périmètre : code source hors tests, code généré et composants shadcn.

| Espace de travail | Lignes couvertes, fichiers jamais chargés compris |
| --- | --- |
| `backtest-engine` | 96 % |
| `market-service` | 94 % |
| `risk-engine` | 90 % |
| `web` | 75 % |
| `core-backend` | 73 % |
| `notification-service` | 70 % |
| `packages/*` | de 55 % (`market-client`) à 99 % (`contracts`) |

- Exemple à développer : le moteur de backtest est pur, sans entrée-sortie ; un jeu de référence fige ses résultats et prouve qu'une même demande donne le même résultat ([`backtest.engine.test.ts`](../../apps/backtest-engine/test/backtest.engine.test.ts)).

### C2.2.3 · Sécurité et accessibilité

**Faits**

- Revue des dix catégories de l'OWASP Top 10:2025, datée, avec statut et manque de chacune : [`audit/securite.md`](../../audit/securite.md) (2027-01-02).
- Mesures principales :

| Catégorie | Mesure et preuve |
| --- | --- |
| A01 Contrôle d'accès | Session exigée, ressource d'autrui refusée en 403 ([tests](../../apps/core-backend/test/portfolio.routes.test.ts)), rôle administrateur relu sans cache ([tests](../../apps/core-backend/test/admin.middleware.test.ts)) ; identité réécrite par le proxy ([tests](../../apps/core-backend/test/proxy.test.ts)) |
| A02 Configuration | Helmet et CORS restreint ([`index.ts`](../../apps/core-backend/index.ts)), images sans `.env` et non root ([`images.yml`](../../.github/workflows/images.yml)) |
| A03 Chaîne d'approvisionnement | Dépendances verrouillées, Trivy en échec sur une faille HIGH ou CRITICAL corrigeable ([`ci.yml`](../../.github/workflows/ci.yml)) |
| A05 Injection | Prisma sans SQL écrit à la main ([ADR 0007](../adr/0007-prisma-seulement-pas-de-sql-brut.md)), entrées validées par zod |
| A07 Authentification | better-auth, limite de débit sur la connexion ([tests](../../apps/core-backend/test/rate-limit.middleware.test.ts)) |
| A08 Intégrité | Messages Kafka validés et rejouables sans doublon ([ADR 0006](../adr/0006-kafka-at-least-once-consommateurs-idempotents.md)), images désignées par SHA |
| A10 Conditions exceptionnelles | Erreur inattendue rendue sans fuite d'information ([tests](../../apps/core-backend/test/error.middleware.test.ts)) |

- Accessibilité : les composants viennent de shadcn et base-ui plutôt que de HTML brut ([conventions web](../../apps/web/AGENTS.md)), la langue de la page suit celle de l'utilisateur ([`layout.tsx`](../../apps/web/src/app/layout.tsx)).
- Référentiel retenu le 2026-12-22 : OPQUAST. Raison : le candidat l'a déjà travaillé en certification.

**À COMPLÉTER :**

- Justification face au RGAA et aux WCAG : OPQUAST couvre la qualité web au sens large, donc dire quelles règles servent l'accessibilité et ce qu'elles ne couvrent pas
- Version du référentiel et preuve de la certification ou de la formation
- Audit de 4 ou 5 écrans clés : règle, conforme ou non, preuve
- Corrections
- Écarts restants

### C2.2.4 · Versions et livraison

**Faits**

- Le code est suivi sous Git, une branche par feature ou correctif : 42 PR fusionnées entre le 2026-10-20 et le 2026-12-11.
- La première version, `v0.1.0`, date du 2026-12-09 ; le [journal des versions](../../CHANGELOG.md) trace la suite.
- Chaque image porte le SHA de son commit, donc toute version se reconstruit.

**À COMPLÉTER :**

- Version stable présentée au jury, utilisable par un tiers sans aide
- Retours d'essais d'utilisateurs
- Preuve de la mise en production progressive

### C2.3.1 · Cahier de recettes

**Faits**

- Le [cahier de recettes](recettes.md) relie chaque fonction à ses critères d'acceptation et à son scénario.

**À COMPLÉTER :**

- Scénarios manquants signalés dans le cahier
- Recette jouée et datée sur la version présentée
- Extrait de deux pages pour le dossier

### C2.3.2 · Plan de correction des bogues

**Faits**

- Une anomalie suit un circuit unique, de la détection à la vérification ([`anomalies.md`](anomalies.md)).
- Les corrections groupées ont leur dossier `v1-fix-*` dans la [roadmap](../../roadmap/README.md), et 57 dettes sont fermées avec leur commit ([`TECH-DEBT.md`](../../TECH-DEBT.md#fermée)).

**À COMPLÉTER :**

- Plan issu de la recette finale : tests en échec, qualification, correction, points d'amélioration, nouveau passage

### C2.4.1 · Documentation d'exploitation

**Faits**

- Le manuel de déploiement et de mise à jour existe : installation, mise à jour, retour arrière, pannes courantes ([`deploy/README.md`](../../deploy/README.md)).
- Les choix techniques sont dans les [ADR](../adr/README.md), les routes dans [`API.md`](../../apps/core-backend/API.md), les composants dans [`COMPONENTS.md`](../../apps/web/COMPONENTS.md).

**À COMPLÉTER :**

- Manuel d'utilisation illustré (créer un backtest, lire un risque, structurer un produit)
- Installation du poste de développement dans le README racine
