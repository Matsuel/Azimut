# BC01 · Cadrer un projet de développement

> **Matière, pas un texte à rendre** : l'agent rassemble, le candidat rédige son support. Soutenance orale, 12 au 16/07/2027. États et manques : [`competences.md`](competences.md). Règles : [`README.md`](README.md#règles-de-rédaction).

Le bloc se joue devant un auditoire « client » : chaque section devient une à deux diapositives. Le commanditaire est `[FICTIF]`, avec de vrais bêta-testeurs ([décision](README.md#décisions-du-candidat-2026-12-22)) ; son profil, à valider par le candidat, sert aux sections C1.1.1, C1.1.2, C1.4.2 et C1.6.

### C1.1.1 · Acteurs du projet

**Faits**

- La cible du produit est déjà décrite : investisseurs particuliers francophones détenant un PEA ou un compte-titres, puis étudiants et jeunes professionnels de la finance ([V3-02](../../roadmap/v3-02-lancement-et-acquisition/README.md)).
- L'application distingue deux rôles : utilisateur et administrateur ([V1-04](../../roadmap/v1-04-roles-administration/README.md)).

**À COMPLÉTER :**

- Profil du commanditaire `[FICTIF]` : activité, besoin, contraintes, interlocuteur
- Carte des parties prenantes (commanditaire, développeur, architecte, administrateur, fournisseur de données, utilisateurs) avec rôle et niveau d'implication
- Deux ou trois profils d'utilisateurs détaillés

### C1.1.2 · Analyse de la demande

**Faits**

- Le but écrit du projet est de comprendre comment une stratégie se comporte selon la période, l'allocation et le risque, sans fournir de conseil financier ([README](../../README.md#vision)).
- Le hors périmètre est explicite : argent réel, courtage, conformité.

**À COMPLÉTER :**

- Compte rendu d'un entretien d'explicitation `[FICTIF]`, validé par le candidat
- Entretiens réels et datés avec les bêta-testeurs : usage actuel, attentes, freins
- État des lieux des outils existants, problématique en une phrase, objectifs et enjeux par partie prenante, pistes de solutions

### C1.2.1 · Opportunités et menaces

**Faits**

- Matière disponible : les anti-patterns et décisions saines du [README](../../README.md#risques-et-décisions-à-éviter), et les points de vigilance réglementaires de [V3-02](../../roadmap/v3-02-lancement-et-acquisition/README.md) (promotion financière, mesure d'audience).

**À COMPLÉTER :**

- Matrice SWOT
- Adhérences avec des services tiers (fournisseur de cours, registre d'images)
- Impact environnemental avec une méthode citée
- Préconisations de sécurité
- Actions décidées

### C1.2.2 · Faisabilité technique

**Faits**

- Le dépôt permet de décrire l'environnement technique : TypeScript sous Bun, Next.js, PostgreSQL, Kafka ([stack](../../README.md#stack--quoi-utiliser-et-quand)), déploiement sur un cluster local qui demande environ 6 Go de mémoire ([`deploy/README.md`](../../deploy/README.md#prérequis)).
- Un audit du web a été mené avec constats et corrections ([`audit/web.md`](../../audit/web.md)).

**À COMPLÉTER :**

- Démarche d'audit (périmètre, méthode, grille)
- Contraintes chiffrées (hébergement, volume de données, nombre d'utilisateurs, délais, budget)
- État des applications existantes chez le commanditaire
- Avis critique « on lance ou non, à quelles conditions »

### C1.2.3 · Risques et indicateurs de contrôle

**Faits**

- Le registre [`TECH-DEBT.md`](../../TECH-DEBT.md) classe 40 risques et dettes ouverts par gravité (6 moyens, 34 bas au 2026-12-22), chacun avec sa correction et son effort.
- La perte d'un message est traitée par des consommateurs idempotents ([ADR 0006](../adr/0006-kafka-at-least-once-consommateurs-idempotents.md)).
- Délais de reprise mesurés le 2027-01-02 pour une panne de 15 s : Kafka 15,8 s, PostgreSQL 5,2 s, aucune demande acceptée perdue ([mesures](../resilience.md)).

**À COMPLÉTER :**

- Tableau des risques projet (perte de données, interruption, dégradation, sécurité) avec probabilité, impact et criticité
- Un indicateur et un seuil par risque

### C1.3.1 · Veille

**À COMPLÉTER :**

- Sujets suivis, outils (flux, alertes, listes de diffusion), fréquence, puis un journal de veille daté : source, apport, impact métier et environnemental, décision prise
- À tenir dès maintenant : une veille ne se reconstitue pas

### C1.3.2 · Choix d'architecture

**Faits**

- Treize [ADR](../adr/README.md) disent pourquoi le système est fait ainsi, par exemple le calcul dans un worker Kafka plutôt que dans l'API ([ADR 0001](../adr/0001-calcul-de-simulation-dans-un-worker-kafka.md)) ou un seul service relié au fournisseur de cours ([ADR 0003](../adr/0003-un-seul-service-appelle-yahoo-finance.md)).

**À COMPLÉTER :**

- Comparaison d'au moins trois architectures (monolithe avec file de tâches, services et Kafka, fonctions managées) sur la sécurité, les systèmes, le réseau, l'accessibilité et l'impact environnemental
- Ressources matérielles et techniques nécessaires

### C1.4.1 · Charge de travail

**Faits**

- Les fonctions sont recensées et hiérarchisées en MUST, SHOULD, COULD ([README](../../README.md#fonctionnalités)).
- Chaque feature a ses user stories, ses critères et ses points ([roadmap](../../roadmap/README.md)).
- Ces points sont relatifs : la roadmap précise qu'ils ne valent pas des heures.

**À COMPLÉTER :**

- Estimation en jours-homme par lot, avec la règle de conversion et son calage sur le temps réellement passé
- Diagramme de fonctionnalités
- Outil d'analyse fonctionnelle nommé et expliqué

### C1.4.2 · Budget prévisionnel

**À COMPLÉTER :**

- Tableau des coûts par poste (développement en jours-homme × taux journalier, licences, infrastructure, maintenance), hypothèses de prix sourcées et datées

Les montants se notent dans le dossier privé du candidat ; ici, seulement les postes et les sources de prix.

### C1.5 · Architecture logicielle

**Faits**

- Schéma légendé des programmes, séquence d'une simulation, points de sécurité et sobriété : [`docs/architecture.md`](../architecture.md), formalisme C4, niveau conteneurs.
- Mémoire du cluster complet : 5,5 Gio ([relevé](../../deploy/README.md#relevé)).
- Le tableau « Structure » d'[`AGENTS.md`](../../AGENTS.md#structure) décrit les six applications réelles et leurs échanges.

**À COMPLÉTER :**

- Choix de C4 plutôt qu'UML, justifié
- Estimation de l'impact environnemental

### C1.6 · Préconisations au client

**Faits**

- Les questions auxquelles la soutenance doit répondre sont listées dans le [README](../../README.md#questions-auxquelles-le-projet-doit-répondre-clairement).

**À COMPLÉTER :**

- Support de présentation, argumentaire relié à la problématique de C1.1.2, vocabulaire vulgarisé, tableau des objections probables et de leurs réponses
