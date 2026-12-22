# Matrice des compétences

État au 2026-12-22, sur `develop` (`8d162b2`). Règles et définition des états : [`README.md`](README.md#règles-de-rédaction). Bilan par bloc : `bun .claude/skills/rapport-titre/check.ts`.

- `prouvé` : une preuve répond à tous les critères de la compétence.
- `partiel` : de la matière existe, au moins un critère ou le livrable attendu manque.
- `absent` : aucun livrable, au mieux de la matière indirecte.

**ÉLIM.** : compétence éliminatoire. « Apporté par » nomme la feature de la [roadmap](../../roadmap/README.md) qui comble le manque ; « hors roadmap » signale qu'aucune ne le prévoit.

## BC01 · Cadrer ([matière](bc01-cadrer.md))

| Compétence | Élim. | État | Preuve existante | Manque | Apporté par |
| --- | --- | --- | --- | --- | --- |
| C1.1.1 Cartographier les acteurs | **ÉLIM.** | absent | Cible du produit décrite dans [V3-02](../../roadmap/v3-02-lancement-et-acquisition/README.md) (« Qui et pourquoi ») | Carte des parties prenantes : rôle, niveau d'implication, profil détaillé des futurs utilisateurs | V1-29 (T-03) |
| C1.1.2 Analyser la demande | | absent | Objectifs dans le [README](../../README.md#vision) | Entretien `[FICTIF]` avec le commanditaire, entretiens réels de bêta-testeurs, problématique, enjeux par partie prenante, pistes de solutions | V1-29 (T-03) |
| C1.2.1 Opportunités et menaces | | absent | Anti-patterns du [README](../../README.md#risques-et-décisions-à-éviter), points de vigilance de V3-02 | SWOT, impact environnemental, adhérences avec d'autres projets, préconisations | V1-29 (T-05) |
| C1.2.2 Faisabilité technique | **ÉLIM.** | partiel | Stack et bases ([README](../../README.md#stack--quoi-utiliser-et-quand)), audit du web ([`audit/web.md`](../../audit/web.md)), prérequis du cluster ([`deploy/README.md`](../../deploy/README.md#prérequis)) | Démarche d'audit écrite, contraintes chiffrées (hébergement, volumes, utilisateurs, budget, délais), avis critique | V1-29 (T-05) |
| C1.2.3 Risques et indicateurs | | partiel | [`TECH-DEBT.md`](../../TECH-DEBT.md) : risques classés par gravité, avec correction et effort | Référentiel des risques projet (perte de données, interruption, dégradation, sécurité), criticité, indicateurs de contrôle | V1-29 (T-05), V1-26 (mesures de panne) |
| C1.3.1 Veille | | absent | Aucune trace | Stratégie, outils, sources, synthèse classée par impact métier et environnemental | V1-29 (T-02) |
| C1.3.2 Choix d'architecture | **ÉLIM.** | partiel | 13 [ADR](../adr/README.md), alternatives de la [stack](../../README.md#stack--quoi-utiliser-et-quand) | Étude comparative : avantages et inconvénients en sécurité, systèmes, réseaux, accessibilité et environnement ; ressources nécessaires | V1-29 (T-06) |
| C1.4.1 Charge de travail | **ÉLIM.** | partiel | Fonctions hiérarchisées MUST / SHOULD / COULD ([README](../../README.md#fonctionnalités)), US et points par tâche ([roadmap](../../roadmap/README.md)) | Charge en jours-homme (les points sont relatifs), outil d'analyse fonctionnelle expliqué, couverture justifiée | V1-29 (T-02, T-07) |
| C1.4.2 Budget prévisionnel | | absent | Aucune trace (V3-02 ne chiffre que l'acquisition) | Coûts par poste, cohérents avec la charge en jours-homme | V1-29 (T-07) |
| C1.5 Modéliser l'architecture | | partiel | Schéma textuel du [README](../../README.md#architecture-cible), tableau des services ([AGENTS.md](../../AGENTS.md#structure)) | Schéma à jour et légendé, formalisme justifié, impact environnemental | V1-26 (T-07), V1-29 (T-06) |
| C1.6 Préconiser au client | **ÉLIM.** | absent | Questions attendues listées au [README](../../README.md#questions-auxquelles-le-projet-doit-répondre-clairement) | Argumentaire vulgarisé, objections traitées, support de soutenance | V1-29 (T-05, T-12) |

## BC02 · Concevoir et développer ([matière](bc02-concevoir-developper.md))

| Compétence | Élim. | État | Preuve existante | Manque | Apporté par |
| --- | --- | --- | --- | --- | --- |
| C2.1.1 Déploiement et environnements | | partiel | [`deploy/README.md`](../../deploy/README.md), [`images.yml`](../../.github/workflows/images.yml), Argo CD | Environnement de développement détaillé, critères de performance chiffrés, installation constatée sur le cluster | V1-24, V1-25, V1-26 (T-04) |
| C2.1.2 Intégration continue | | prouvé | [`ci.yml`](../../.github/workflows/ci.yml), D10 de [V1-23](../../roadmap/v1-23-cicd-et-images/README.md), exécution 48794356496 | — | — |
| C2.2.1 Prototype | **ÉLIM.** | partiel | Six apps, maquettes, E2E sur bureau et téléphone ([`apps/web/e2e`](../../apps/web/e2e/)) | Présentation du prototype : captures, lien besoins et US, exigences de sécurité | V1-26 (T-06, T-07), V1-29 (T-11) |
| C2.2.2 Tests unitaires | **ÉLIM.** | prouvé | 906 tests verts, 92,6 % des lignes chargées et au moins 78 % du code au total, mesurés le 2026-12-22 ([détail](bc02-concevoir-developper.md#c222--tests-unitaires)) | — | — |
| C2.2.3 Sécurité et accessibilité | **ÉLIM.** | partiel | Contrôle d'accès, limites de débit, validation, Trivy ([détail](bc02-concevoir-developper.md#c223--sécurité-et-accessibilité)) | Revue des dix catégories OWASP ; choix d'OPQUAST justifié, audit des écrans clés et écarts restants | V1-26 (T-05), V1-28 |
| C2.2.4 Versions et livraison progressive | | partiel | Git, 42 PR fusionnées, tag `v0.1.0`, tags d'image par SHA | Versions régulières, version stable utilisable en autonomie par un tiers, retour d'utilisateurs | V1-29 (T-04, T-09) |
| C2.3.1 Cahier de recettes | **ÉLIM.** | partiel | [`recettes.md`](recettes.md), critères des US, 38 E2E verts | Fonctions sans scénario, recette manuelle jouée et datée sur la version présentée | V1-29 (T-11) |
| C2.3.2 Correction des bogues | | partiel | [`anomalies.md`](anomalies.md) : dix fiches, dossiers `v1-fix-*`, 57 dettes fermées | Plan issu de la recette : analyse de chaque test en échec, points d'amélioration | V1-29 (T-11) |
| C2.4.1 Documentation | | partiel | Installation, mise à jour et retour arrière ([`deploy/README.md`](../../deploy/README.md)), API et composants, ADR | Manuel d'utilisation, installation du poste de développement | V1-29 (T-10) |

## BC03 · Coordonner et piloter ([matière](bc03-piloter.md))

| Compétence | Élim. | État | Preuve existante | Manque | Apporté par |
| --- | --- | --- | --- | --- | --- |
| C3.1 Planifier | **ÉLIM.** | partiel | [Roadmap](../../roadmap/README.md) : lots, tâches, dépendances, chemin critique, journal | Méthode et outil justifiés, planning daté par phase, matrice RACI, prise en compte du handicap, points de vigilance | V1-29 (T-08) |
| C3.2.1 Suivre l'avancement | **ÉLIM.** | partiel | Statuts et points par feature ([roadmap](../../roadmap/README.md#features)), registre de dette | Indicateurs mesurables, tableau de bord : avancement, délais, coûts, risques, ressources humaines | V1-29 (T-02) |
| C3.2.2 Arbitrer | | partiel | Pivot ([ADR 0002](../adr/0002-pivot-laboratoire-de-portefeuille.md)), images multi-architecture (PR #35 retenue, #36 fermée) | Un cas développé : conséquences, options comparées, logigramme de décision | V1-29 (T-08) |
| C3.3.1 Piloter l'équipe | | absent | Projet mené seul : aucune trace possible | Mise en situation fictive : missions, style managérial, outils, handicap, analyse critique | V1-29 (T-08) |
| C3.3.2 Développer les compétences | | absent | Projet mené seul : aucune trace possible | Mise en situation fictive : grille de compétences, plan de formation, aménagements | V1-29 (T-08) |
| C3.4.1 Rendre compte au client | | absent | Bilans des features et corps des PR, internes au projet | Comptes rendus adressés au commanditaire `[FICTIF]`, points de validation planifiés, indicateurs de satisfaction | V1-29 (T-04, T-09) |
| C3.4.2 Démontrer | **ÉLIM.** | partiel | Parcours en 7 étapes ([README](../../README.md#démonstration-principale-5-à-7-minutes)), application fonctionnelle | Jeu de données fixe, script en langage client, répétition, vidéo de secours | V1-26 (T-06, T-07), V1-29 (T-15) |

## BC04 · Maintenir ([matière](bc04-maintenir.md))

| Compétence | Élim. | État | Preuve existante | Manque | Apporté par |
| --- | --- | --- | --- | --- | --- |
| C4.1.1 Mettre à jour les dépendances | | partiel | Trivy dans la CI ([`ci.yml`](../../.github/workflows/ci.yml)), mises à jour `31986ff`, `f238383` | Processus écrit : fréquence, périmètre, automatique ou manuel ; détection des nouvelles versions | V1-29 (T-10) |
| C4.1.2 Superviser et alerter | **ÉLIM.** | partiel | Sondes et page Monitoring ([V1-16](../../roadmap/v1-16-monitoring/README.md)), écran de maintenance ([V1-fix-11](../../roadmap/v1-fix-11-ecran-maintenance/README.md)) | Alertes et modalité de signalement, critères de qualité et de performance | V1-25 (T-08, T-10) |
| C4.2.1 Consigner les anomalies | **ÉLIM.** | partiel | [`anomalies.md`](anomalies.md) : processus et dix fiches, dont huit issues de l'audit du 2026-12-22 | Huit fiches à clore après la fusion ; une anomalie détectée en service, par une sonde ou un utilisateur | V1-29 (T-04), et la règle active dès maintenant |
| C4.2.2 Déployer un correctif | | prouvé | [AN-01](anomalies.md#an-01--failles-dans-les-images-de-migration) : détectée, corrigée et vérifiée par la CI (PR #43) | — | — |
| C4.3.1 Proposer des améliorations | | partiel | Corrections et efforts de [`TECH-DEBT.md`](../../TECH-DEBT.md) | Recommandations chiffrées (gain, coût, délai), fondées sur des indicateurs et des retours d'utilisateurs | V1-25 (indicateurs), V1-29 (T-04) |
| C4.3.2 Journal des versions | **ÉLIM.** | partiel | [`CHANGELOG.md`](../../CHANGELOG.md), tag et release `v0.1.0` | Au moins une version publiée après `v0.1.0`, avec ses correctifs documentés | V1-29 (T-09) |
| C4.3.3 Collaborer avec le support | | absent | Aucun utilisateur externe | Un retour réel de bêta-testeur traité : contexte, résolution, rôle de chacun | V1-29 (T-04) |
