# Journal des versions

Ce que chaque version d'Azimut ajoute, change et corrige. Format inspiré de [Keep a Changelog](https://keepachangelog.com/fr/1.1.0/), numéros en [SemVer](https://semver.org/lang/fr/). Une version = une section ici, un tag Git et une release GitHub. Le détail d'une feature est dans [`roadmap/`](roadmap/README.md).

## Non publié

### Ajouté

- Écran de maintenance automatique quand le serveur ne répond plus (V1-fix-11, PR #38).
- Images Docker pour amd64 et arm64 (PR #35).
- Traces, métriques, tableau de bord et alertes, en local et sur le cluster (V1-25, PR #46).
- Alertes envoyées dans un salon Discord, avec le service, l'heure et la marche à suivre (V1-25).
- File des messages en échec : un message impossible à traiter ne bloque plus les suivants (`d0f0c63`, [ADR 0014](docs/adr/0014-file-des-messages-en-echec.md)).
- Sauvegarde quotidienne des deux bases et script de restauration (`e7d003b`).
- Jeu de données de démo créé en une commande (`92f3206`).
- Test de reprise du moteur (`9314607`), test de charge et pannes de Kafka et PostgreSQL ([mesures](docs/resilience.md), `af7526b`).
- Mise à jour automatique des tags d'image de l'environnement `dev` après chaque publication (PR #37).

### Modifié

- La CI teste aussi les packages partagés, couvre les PR vers `main` et publie un contrôle unique `ci-ok` (`aae617a`).
- La CI ne relance que les contrôles et les images concernés par le changement (`8e54bf4`).
- Image Docker du web entièrement sous Bun (`da9970d`).

### Corrigé

- Juste valeur d'un autocallable émis : elle suit le marché et résiste aux splits ([AN-03](docs/titre/anomalies.md#an-03--juste-valeur-dun-autocallable-figée-ou-fausse)).
- CAGR, Sharpe et drawdown nets de frais ; les anciens résultats ne sont pas recalculés ([AN-04](docs/titre/anomalies.md#an-04--frais-absents-du-cagr-du-sharpe-et-du-drawdown)).
- Backtest hors euro : départ repoussé tant que le taux de change est inconnu ([AN-05](docs/titre/anomalies.md#an-05--taux-de-change-inventé-avant-le-premier-taux-connu)).
- « Réinitialiser mes données » supprime aussi les produits structurés ([AN-08](docs/titre/anomalies.md#an-08--produits-structurés-gardés-après-une-réinitialisation)).
- Risque ou projection reçu avant le résultat du backtest : plus jamais perdu ([AN-09](docs/titre/anomalies.md#an-09--risque-ou-projection-perdu-sil-arrive-avant-le-résultat)).
- Tableaux utilisables au clavier ([AN-10](docs/titre/anomalies.md#an-10--lignes-de-tableau-inaccessibles-au-clavier)).
- Connexion impossible sur le cluster : le serveur web appelle l'API par son adresse interne (PR #34, [AN-02](docs/titre/anomalies.md#an-02--connexion-impossible-sur-le-cluster)).
- Écran de maintenance qui restait affiché après un démarrage (`6d08bfc`, PR #38).
- Migration de base sans limite de durée lors d'un déploiement (`5fec8de`).
- Une erreur inattendue laisse une trace dans les logs, et une requête illisible reçoit une erreur 4xx au lieu de 500 (`80d0b51`).

### Sécurité

- Données du compte précédent effacées à la déconnexion ([AN-06](docs/titre/anomalies.md#an-06--données-du-compte-précédent-visibles-après-une-déconnexion)).
- Dates et montants d'un backtest bornés ([AN-07](docs/titre/anomalies.md#an-07--dates-et-montants-de-backtest-sans-bornes)).
- Analyse des dépendances, des secrets et des images dans la CI (`9ca9101`).
- Dépendances vulnérables mises à jour : `cross-spawn`, `effect`, `http-proxy-middleware` (`f238383`).
- Kafka réservé aux services sur le cluster : un compte et des droits par service (`4009818`, `0a054bd`, `75475c7`).
- En-têtes de sécurité sur les pages web.
- Dépendances vulnérables mises à jour : `js-yaml`, `ws`, `hono` (`8480507`).
- Images de migration débarrassées de 15 failles HIGH (PR #43, [AN-01](docs/titre/anomalies.md#an-01--failles-dans-les-images-de-migration)).

### Retiré

- Environnement de déploiement `demo` ; `dev` reste le seul (PR #42).

## 0.1.0 (2026-12-09)

Première version : Strategy Lab et portefeuille, risque et projection, taux, options et produits structurés, notifications, supervision des services, français et anglais, déploiement Kubernetes depuis Git. Contenu, installation et limites connues : release GitHub `v0.1.0`.
