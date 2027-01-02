# Revue de sécurité : OWASP Top 10:2025

Revue du 2027-01-02, sur le code de la branche `feat/v1-26-resilience-et-soutenance`. Auto-évaluation par lecture du code et des réglages, sans test d'intrusion ni auditeur externe. Catégories relevées sur [owasp.org](https://owasp.org/Top10/2025/).

**Couvert** : les risques identifiés ont une mesure vérifiable. **Partiel** : une mesure existe, un manque reste, avec sa ligne dans [`TECH-DEBT.md`](../TECH-DEBT.md). Une photo datée, pas une garantie.

| Catégorie | Risque pour Azimut | Mesure et preuve | Manque | Statut |
| --- | --- | --- | --- | --- |
| **A01** Contrôle d'accès | Lire ou modifier le portefeuille, le backtest ou le produit d'un autre | Session exigée sur chaque route métier ; ressource d'autrui refusée ([tests](../apps/core-backend/test/portfolio.routes.test.ts)) ; rôle administrateur relu en base ([tests](../apps/core-backend/test/admin.middleware.test.ts)) ; identité réécrite par le proxy, jamais reprise du client ([tests](../apps/core-backend/test/proxy.test.ts)) | Réseau du cluster non cloisonné (TD-109) | Partiel |
| **A02** Configuration | En-têtes absents, service interne exposé, conteneur trop puissant | Helmet et origine unique ([`index.ts`](../apps/core-backend/index.ts)) ; en-têtes du web ([`next.config.ts`](../apps/web/next.config.ts)) ; conteneurs non root, sans privilège ([charts](../deploy/charts/core-backend/templates/deployment.yaml)) ; seuls le web et `/api` sortent du cluster | Politique de scripts du web (TD-127) ; ports locaux et réseau du cluster (TD-109) | Partiel |
| **A03** Chaîne d'approvisionnement | Dépendance, image ou action piégée | `bun.lock` figé ; Trivy en échec sur une faille HIGH ou CRITICAL corrigeable ; actions GitHub et images désignées par SHA ([`ci.yml`](../.github/workflows/ci.yml), [`images.yml`](../.github/workflows/images.yml)) | Branches non protégées (TD-98) | Partiel |
| **A04** Cryptographie | Mot de passe ou session lisible en cas de fuite | Mots de passe hachés et sessions signées par better-auth, aucun algorithme maison ([`lib/auth.ts`](../apps/core-backend/lib/auth.ts)) ; secrets tirés au hasard, hors du dépôt ([`create-secrets.sh`](../deploy/scripts/create-secrets.sh)) ; Kafka en SCRAM-SHA-512 dans le cluster | Aucun chiffrement des échanges : HTTP et Kafka en clair, acceptable sur un cluster local seulement (TD-128) | Partiel |
| **A05** Injection | SQL, script ou commande glissés dans une saisie | Prisma sans SQL brut, règle bloquée en CI ([ADR 0007](../docs/adr/0007-prisma-seulement-pas-de-sql-brut.md)) ; entrées, messages et réponses externes validés par zod ; React échappe l'affichage | Seconde barrière côté navigateur (TD-127) | Partiel |
| **A06** Conception | Un utilisateur monopolise le calcul ; un message rejoué double un résultat | Limites de débit par minute sur la connexion, les backtests et le pricing ([tests](../apps/core-backend/test/rate-limit.middleware.test.ts)) ; une seule exécution active par backtest ; consommateurs idempotents ([ADR 0006](../docs/adr/0006-kafka-at-least-once-consommateurs-idempotents.md)) ; frontières écrites avant le code ([ADR](../docs/adr/README.md)) | Quota de calcul par utilisateur (TD-97) ; limites locales à une instance (TD-21) | Partiel |
| **A07** Authentification | Essais de mots de passe en série, compte créé avec l'adresse d'un autre | better-auth ; connexion et inscription limitées ; clé interne comparée en temps constant ([tests](../apps/market-service/test/internal-auth.middleware.test.ts)) ; un compte Kafka par service | Adresse e-mail non vérifiée, pas de second facteur (TD-128) | Partiel |
| **A08** Intégrité | Faux message ou image remplacée | Messages validés avant usage, mis de côté s'ils sont intraitables ([ADR 0014](../docs/adr/0014-file-des-messages-en-echec.md)) ; droits Kafka topic par topic, comparés aux contrats par un [test](../packages/contracts/test/deploy-topics.test.ts) ; images désignées par le SHA du commit ; sauvegardes quotidiennes des deux bases | Sauvegardes sur le même nœud que les bases (TD-128) | Partiel |
| **A09** Journalisation et alerte | Un incident passe inaperçu ou ne s'explique pas | Logs structurés reliés aux traces, tableau de bord et alertes ([`deploy/runbooks/`](../deploy/runbooks/)) ; erreur inattendue journalisée avec sa méthode et sa route ([tests](../packages/http/test/errors.test.ts)) | Connexions refusées non journalisées ; alertes visibles dans Grafana, pas encore envoyées (TD-128) | Partiel |
| **A10** Conditions exceptionnelles | Une panne perd des données, une erreur révèle l'intérieur du système | Réponse neutre en cas d'erreur ([tests](../apps/core-backend/test/error.middleware.test.ts)) ; pannes du moteur, de Kafka et de PostgreSQL jouées et mesurées ([`docs/resilience.md`](../docs/resilience.md)) | Demandes qui attendent pendant une panne de Kafka (TD-129) | Partiel |

Aucune catégorie n'est « absente », aucune n'est déclarée « couverte » : chacune garde au moins un manque.

## Corrigé pendant la revue

- Une erreur inattendue ne laissait aucune trace dans les logs, et un corps de requête illisible répondait 500 au lieu de 4xx (TD-99, `80d0b51`).
- Le web n'envoyait aucun en-tête de sécurité et annonçait sa technologie.
- Kafka acceptait tout client du cluster, sans identifiant (`4009818`, `0a054bd`, `75475c7`).

## Dépendances et secrets

- `bun audit` du 2027-01-02 : 9 failles connues. `bun audit fix` en corrige 7 (`8480507`). Restent 2 failles modérées, toutes deux dans `minimatch`, tiré par des outils de développement (ESLint, shadcn) et absent des services.
- Secrets : Trivy bloque un secret committé en CI ; aucun fichier `.env`, `.pem` ou `.key` n'est suivi par Git.

## Refaire la revue

À chaque nouvelle donnée sensible (comptes bancaires, crédits de la V2) ou avant toute mise en ligne : `bun audit`, puis relire les dix lignes contre le code. Avant une mise en ligne, TD-98, TD-109 et TD-128 doivent être fermées.
