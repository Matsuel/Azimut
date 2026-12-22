# Journal des versions

Ce que chaque version d'Azimut ajoute, change et corrige. Format inspiré de [Keep a Changelog](https://keepachangelog.com/fr/1.1.0/), numéros en [SemVer](https://semver.org/lang/fr/). Une version = une section ici, un tag Git et une release GitHub. Le détail d'une feature est dans [`roadmap/`](roadmap/README.md).

## Non publié

### Ajouté

- Écran de maintenance automatique quand le serveur ne répond plus (V1-fix-11, PR #38).
- Images Docker pour amd64 et arm64 (PR #35).
- Mise à jour automatique des tags d'image de l'environnement `dev` après chaque publication (PR #37).

### Modifié

- La CI ne relance que les contrôles et les images concernés par le changement (`8e54bf4`).
- Image Docker du web entièrement sous Bun (`da9970d`).

### Corrigé

- Connexion impossible sur le cluster : le serveur web appelle l'API par son adresse interne (PR #34, [AN-02](docs/titre/anomalies.md#an-02--connexion-impossible-sur-le-cluster)).
- Écran de maintenance qui restait affiché après un démarrage (`6d08bfc`, PR #38).
- Migration de base sans limite de durée lors d'un déploiement (`5fec8de`).

### Sécurité

- Analyse des dépendances, des secrets et des images dans la CI (`9ca9101`).
- Dépendances vulnérables mises à jour : `cross-spawn`, `effect`, `http-proxy-middleware` (`f238383`).
- Images de migration débarrassées de 15 failles HIGH (PR #43, [AN-01](docs/titre/anomalies.md#an-01--failles-dans-les-images-de-migration)).

### Retiré

- Environnement de déploiement `demo` ; `dev` reste le seul (PR #42).

## 0.1.0 (2026-12-09)

Première version : Strategy Lab et portefeuille, risque et projection, taux, options et produits structurés, notifications, supervision des services, français et anglais, déploiement Kubernetes depuis Git. Contenu, installation et limites connues : release GitHub `v0.1.0`.
