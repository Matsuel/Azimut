# BC03 · Coordonner et piloter

> **Matière, pas un texte à rendre** : l'agent rassemble, le candidat rédige son support. Soutenance orale avec démonstration, 06 au 27/09/2027. États et manques : [`competences.md`](competences.md). Règles : [`README.md`](README.md#règles-de-rédaction).

Le projet est mené seul. Ce qui touche à l'équipe (C3.3.1, C3.3.2, une partie de C3.1) sera donc présenté comme mise en situation `[FICTIF]` : une équipe type validée par le candidat, à laquelle on applique le travail réel. Le suivi (C3.2.1, C3.4.1) se tient, lui, au fil de l'eau : des indicateurs reconstitués après coup se voient.

### C3.1 · Planification

**Faits**

- Le travail est découpé en versions, features, lots et tâches, chacune avec ses points, ses dépendances et son chemin critique ([roadmap](../../roadmap/README.md), [V1-24](../../roadmap/v1-24-kubernetes-helm-argocd/TASKS.md) par exemple).
- Les décisions structurantes et les changements d'ordre sont datés dans un journal.

**À COMPLÉTER :**

- Méthode choisie (Kanban ou Scrum adapté) et bénéfices attendus
- Planning daté par phase (étude, conception, réalisation, restitution) avec l'outil justifié
- Matrice RACI de l'équipe `[FICTIF]`, qui tient compte du handicap
- Points de vigilance

### C3.2.1 · Suivi de l'avancement

**Faits**

- La roadmap tient le statut, la période et les points de chaque feature : 991 points livrés dans l'index au 2026-12-22 ([features](../../roadmap/README.md#features)).
- Le registre de [dette](../../TECH-DEBT.md) suit les risques techniques.

**À COMPLÉTER :**

- Trois à cinq indicateurs mesurables (points livrés par semaine, écart prévu et réalisé, délai d'une PR, coût en jours-homme, dette ouverte)
- Tableau de bord daté, relevé chaque mois : avancement, délais, coûts, risques, ressources

### C3.2.2 · Arbitrage

**Faits**

- Cas réel le mieux documenté, 2026-12-09 : les images publiées ne démarraient pas sur un poste ARM.
- Deux options ont été construites et comparées : une construction native par architecture (PR #35) et une construction unique émulée (PR #36), plus courte à maintenir.
- La première a été gardée car plus rapide, avec une exécution complète en 3 min 35 s, et la seconde fermée sans fusion.
- Autre candidat, de portée produit : le pivot de la bourse simulée vers le laboratoire de portefeuille ([ADR 0002](../adr/0002-pivot-laboratoire-de-portefeuille.md)).

**À COMPLÉTER :**

- Cas retenu
- Conséquences sur les délais et les coûts
- Options avec avantages et inconvénients
- Logigramme de décision

### C3.3.1 · Pilotage de l'équipe

**À COMPLÉTER :**

- `[FICTIF]` équipe type et répartition équilibrée des missions
- Style managérial expliqué
- Outils de communication et de partage
- Adaptation à une situation de handicap
- Contexte multiculturel
- Analyse critique d'une situation managériale et recommandations

### C3.3.2 · Compétences de l'équipe

**À COMPLÉTER :**

- `[FICTIF]` compétences nécessaires au projet, tirées de la stack réelle
- Grille actuelle et cible
- Plan de développement
- Formations préconisées et aménagements liés au handicap
- Besoin de recrutement transmis aux ressources humaines

### C3.4.1 · Comptes rendus au client

**Faits**

- Matière interne : les bilans de feature ([V1-23](../../roadmap/v1-23-cicd-et-images/README.md#bilan) par exemple) et le [journal des versions](../../CHANGELOG.md).

**À COMPLÉTER :**

- Un compte rendu court par version, adressé au commanditaire `[FICTIF]` (fait, à venir, décision attendue)
- Calendrier des points de validation
- Indicateurs de satisfaction définis puis relevés

### C3.4.2 · Démonstration

**Faits**

- Le parcours de démonstration tient en sept étapes, du portefeuille à la reprise après panne : script, durées et plan de secours dans [`docs/demo.md`](../demo.md).
- Jeu de données à dates fixes : `bun run seed` ; vidéo de secours : `bun run demo:video`, cours fictifs annoncés à l'écran.

**À COMPLÉTER :**

- Version figée
- Texte en langage client
- Deux répétitions chronométrées
- Vidéo réenregistrée sur la version figée
