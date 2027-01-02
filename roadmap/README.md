# Roadmap — suivi des features

Trace de ce qui a été fait, comment, et de ce qui est prévu. Un dossier par feature, dans l’ordre chronologique : `README.md` (objectif, approche, décisions, bilan), `US.md` (user stories), `TASKS.md` (tâches, points, dépendances).

La vision et la roadmap annuelle restent dans le [`README.md`](../README.md) racine. Ce dossier en est le suivi d’exécution. Il est maintenu avec le skill `feature-roadmap` (`.claude/skills/feature-roadmap/`) : planification d’une nouvelle feature, rétro d’une feature livrée, clôture.

- **Maquettes** : Figma `Trading`, clé `DmpvF0SdUJGCBfA6GsdErm`, page `0:1`. Les écrans remplacés, les variantes écartées et les écrans COULD sont rangés sur la page `Archives` (`882:35102`, 2026-12-11) : sections « Archives · écrans remplacés », « Archive · Bonus » et les quatre « COULD · … ». Les `node-id` n'ont pas changé. Sur la page 1, les sections sont rangées par version (2026-12-11) : un titre `V1`, `V2`, `V3` ouvre chaque pile, dans l'ordre des features. Une section par feature ou par mois, écrans numérotés dans l’ordre des features.
- **Écrans modifiés** : la ligne du même nom du `README.md` de chaque feature liste les cadres Figma existants qu'elle change (bouton, bloc, lien), avec leur état : `à dessiner`, `à mettre à jour` ou `mise à jour faite`. Dans Figma, la section de la feature contient une copie de chacun de ces écrans, nommée `<écran> · à modifier (F<NN>)`, à côté de ses nouveaux écrans : tout ce qui se travaille pour la feature se voit au même endroit (l'original reste dans sa section). **Étape par étape** : la copie ne montre que les changements de sa feature et des précédentes, jamais ceux des suivantes ; l'original ne reçoit le changement qu'au codage de la feature (états : `à dessiner`, `dessiné dans la copie`, `mise à jour faite` une fois codé).

## Numérotation par version (2026-12-11)

Les features ne portent plus un numéro unique de 01 à 45 : chaque version a sa propre suite, et les correctifs aussi.

- **V1** = le laboratoire et son déploiement : anciennes features 01 à 26 (roadmap annuelle), plus `V1-27` (feature flags, ajoutée avant la V2), `V1-28` (accessibilité), `V1-29` (dossier du titre) et les correctifs `V1-fix-01` à `V1-fix-12`.
- **V2** = du produit utilisable par un client : anciennes features 27 à 36 (portefeuille réel, offres, change, Dashboard, connexion sociale, Powens, IA, MCP, crédits) et l'ancien `fix-11` (`V2-fix-01`).
- **V3** = le reste : anciennes features 37 à 45 (cadre légal, lancement, fiscalité, parrainage, administration, logs, audit, favoris, tableau de bord administrateur).
- Dossier `roadmap/v<V>-<NN>-<slug>/` (`v2-fix-<NN>-<slug>` pour un correctif), écrit `V1-16`, `V2-05`, `V1-fix-04` dans les textes. Nouvelle feature : numéro suivant de la version courante ; une feature qui change de version prend un nouveau numéro et l'ancien est noté dans le journal.
- Les **sections** Figma de la page 1 portent leur nouvel identifiant (`V1-16 · Monitoring (09)`, `V2-05 + V2-fix-01 · Dashboard réel et menu`…, 2026-12-11). Les noms de **cadres** Figma (`F31`, `F37`…), les `node-id` et les numéros d'écran (05.4, 47.3…) **ne changent pas** : la table ci-dessous fait le lien. Les passages datés de ce fichier (journal, notes) gardent les numéros de leur époque.

| Ancien | Nouveau | Ancien | Nouveau | Ancien | Nouveau |
| --- | --- | --- | --- | --- | --- |
| 01 | V1-01 | 20 | V1-20 | 39 | V3-03 |
| 02 | V1-02 | 21 | V1-21 | 40 | V3-04 |
| 03 | V1-03 | 22 | V1-22 | 41 | V3-05 |
| 04 | V1-04 | 23 | V1-23 | 42 | V3-06 |
| 05 | V1-05 | 24 | V1-24 | 43 | V3-07 |
| 06 | V1-06 | 25 | V1-25 | 44 | V3-08 |
| 07 | V1-07 | 26 | V1-26 | 45 | V3-09 |
| 08 | V1-08 | 27 | V2-01 | fix-01 | V1-fix-01 |
| 09 | V1-09 | 28 | V2-02 | fix-02 | V1-fix-02 |
| 10 | V1-10 | 29 | V2-03 | fix-03 | V1-fix-03 |
| 11 | V1-11 | 30 | V2-04 | fix-04 | V1-fix-04 |
| 12 | V1-12 | 31 | V2-05 | fix-05 | V1-fix-05 |
| 13 | V1-13 | 32 | V2-06 | fix-06 | V1-fix-06 |
| 14 | V1-14 | 33 | V2-07 | fix-07 | V1-fix-07 |
| 15 | V1-15 | 34 | V2-08 | fix-08 | V1-fix-08 |
| 16 | V1-16 | 35 | V2-09 | fix-09 | V1-fix-09 |
| 17 | V1-17 | 36 | V2-10 | fix-10 | V1-fix-10 |
| 18 | V1-18 | 37 | V3-01 | fix-11 | V2-fix-01 |
| 19 | V1-19 | 38 | V3-02 | fix-12 | V1-fix-11 |

L'ancien `fix-12` (écran de maintenance) devient `V1-fix-11`.

### Renumérotation des maquettes (2026-11-01)

Les dossiers des features V1-02 à V1-08 citent les anciens numéros ; cette table les traduit. Les `node-id` n’ont pas changé.

| Ancien | Nouveau | Ancien | Nouveau |
| --- | --- | --- | --- |
| 01 · Connexion | 01 | 19 v2 · Comparaison de backtests | 14 |
| 02 · Inscription | 02 | 26 · Aide sur une donnée (sheet) | 15 |
| 16 · Page 404 | 03 | — · Déclencheur de l’aide | 15.1 |
| 17 · Page d’erreur | 04 | | |
| 03 · Dashboard (03.1 sombre) | 05 (05.1) | 20 · Risque (+ contraintes, proposée) | 17 (17.1) |
| 10 · Paramètres / Profil | 06 | 21 · Projection Monte Carlo (+ paramètres, proposée) | 18 (18.1) |
| 10.2 · Notifications, 10.3 · Apparence | 06.1, 06.2 | 22 · Explorateur d’allocations (+ nouvelle exploration, proposée) | 19 (19.1) |
| 04 · Marché | 07 | 23 · Paper trading (+ nouvelle stratégie, proposée) | 20 (20.1) |
| 04.1 · Recherche de symboles | 07.1 | — (proposée) · Rapports (liste) | 21 |
| 05 · Détail d’un symbole | 08 | 24 · Rapport gestionnaire | 21.1 |
| 14 · Monitoring | 09 | 25 · Notifications (25.1 toaster) | 22 (22.1) |
| 18 · Utilisateurs | 10 | — (proposée) · Données de référence | 23 |
| 11 · Liste des backtests | 11 | — (proposée) · Trace d’une exécution (supprimée le 2026-11-18) | — |
| 12.1 · Nouveau backtest · Allocation | 12 | 06, 07, 08, 09 (bonus trading et alertes) | 25, 26, 27, 28 |
| 06.1 · Test rapide (sheet) | 12.1 | 10.1 · Portefeuille virtuel, 10.4 · Réinitialiser | 29, 29.1 |
| 13 v2 · A · Résultat d’un backtest | 13 | 12, 13 (v1), 13 v2 · B et C, 19 (v1) | archives |

## Features

| # | Feature | Mois | Période | PR | Statut | Points |
| --- | --- | --- | --- | --- | --- | --- |
| V1-01 | [Socle technique](v1-01-socle-technique/) | 1 | 2026-09-30 → 2026-10-19 | — | Livrée | 18 ᵃ |
| V1-02 | [Authentification et layout](v1-02-authentification-et-layout/) | 1 | 2026-10-06 → 2026-10-28 | — | Livrée | 28 ᵃ |
| V1-03 | [Marché](v1-03-marche/) | 1 | 2026-10-16 → 2026-10-28 | #1 | Livrée | 23 ᵃ |
| V1-04 | [Rôles et administration](v1-04-roles-administration/) | 1 | 2026-10-26 | #2 | Livrée | 6 ᵃ |
| V1-05 | [Strategy Lab MVP](v1-05-strategy-lab-mvp/) | 2 | 2026-10-24 → 2026-10-28 | #3 | Livrée | 50 ᵃ |
| V1-06 | [Extraction de market-service](v1-06-market-service/) | 2 | 2026-10-28 | #3 | Livrée | 8 ᵃ |
| V1-07 | [Clôture du Strategy Lab](v1-07-strategy-lab-cloture/) | 3 | 2026-10-29 → 2026-10-30 | #3 | Livrée | 24 ᵃ |
| V1-08 | [Portfolio Management V1](v1-08-portfolio-v1/) | 4 | 2026-10-30 → 2026-10-31 | — | Livrée | 104 |
| V1-fix-01 | [Revue de la PR Portfolio Management V1](v1-fix-01-revue-portfolio-v1/) | — | 2026-10-31 | — | Livrée | 3 ᵃ |
| V1-09 | [Aide contextuelle sur les données](v1-09-aide-contextuelle/) | 4–5 ᵇ | 2026-11-01 | — | Livrée | 28 |
| V1-fix-02 | [Navigation, proxy et primitives shadcn du web](v1-fix-02-navigation-et-shadcn-web/) | — | 2026-11-01 → 2026-11-02 | — | Livrée | 7 ᵃ |
| V1-10 | [Internationalisation et apparence du web](v1-10-internationalisation/) | 5 | — | — | Livrée | 55 |
| V1-11 | [Dividendes, splits et effet devise](v1-11-dividendes-splits-devise/) | 5 | 2026-11-12 | — | Livrée | 36 |
| V1-fix-03 | [Passe de dette : proxy, limites de débit et démarrage](v1-fix-03-passe-de-dette-lot-1/) | — | 2026-11-12 | — | Livrée | 11 ᵃ |
| V1-fix-04 | [Revue de la feature 11 : dividendes, splits et devise](v1-fix-04-revue-dividendes/) | — | 2026-11-12 | — | Livrée | 14 ᵃ |
| V1-12 | [Robustesse : dates de départ et métriques glissantes](v1-12-robustesse-dates-de-depart/) | 5 | 2026-11-13 | #10 | Livrée | 36 |
| V1-fix-05 | [CI sur les PR et passe de dette du 13 novembre](v1-fix-05-ci-et-dette-lot-2/) | — | 2026-11-12 → 2026-11-13 | — | Livrée | 7 ᵃ |
| V1-13 | [Risk Engine](v1-13-risk-engine/) | 6 | 2026-11-14 → 2026-11-15 | — | Livrée | 50 |
| V1-14 | [Projection Monte Carlo](v1-14-projection-monte-carlo/) | 7 | 2026-11-16 → 2026-11-16 | — | Livrée | 37 |
| V1-fix-06 | [Robustesse de la projection Monte Carlo](v1-fix-06-projection-robustesse/) | — | 2026-11-16 | — | Livrée | 6 ᵃ |
| V1-15 | [Notifications : service dédié, page et toaster](v1-15-notification-service/) | 7 ᶜ | 2026-11-17 → 2026-11-18 | — | Livrée | 46 |
| V1-fix-07 | [Ajustements web après les notifications](v1-fix-07-web-notifications-et-historique/) | — | 2026-11-18 | — | Livrée | 4 ᵃ |
| V1-16 | [Monitoring : sondes de santé et page d'état des services](v1-16-monitoring/) | 8 ᵈ | 2026-11-19 → 2026-11-20 | #18 | Livrée | 35 |
| V1-17 | [Taux et obligations](v1-17-taux-et-obligations/) | 8 | 2026-11-20 | #19 | Livrée | 27 |
| V1-18 | [Options vanilles : payoffs et Black-Scholes](v1-18-options-vanilles/) | 9 | 2026-11-23 | #21 | Livrée | 21 |
| V1-fix-09 | [Navigation automatique et pages d'index de section](v1-fix-09-navigation-automatique/) | — | 2026-11-21 | #20 | Livrée | 24 |
| V1-19 | [Grecques, volatilité implicite et smile](v1-19-grecques-volatilite-implicite/) | 9 | 2026-11-23 → 2026-11-24 | #22 | Livrée | 27 |
| V1-20 | [Pricing Monte Carlo et option à barrière](v1-20-pricing-monte-carlo-barriere/) | 10 | 2026-11-24 | #23 | Livrée | 22 |
| V1-21 | [Produits structurés : décomposition, juste valeur, marge](v1-21-produits-structures/) | 10 | 2026-11-25 | #25 | Livrée | 128 |
| V1-fix-08 | [Correctifs après les taux et obligations](v1-fix-08-taux-pricing-et-ci/) | — | 2026-11-21 | — | Livrée | 8 ᵃ |
| V1-fix-10 | [Paramètres : profil, notifications et réinitialisation des données](v1-fix-10-parametres-profil/) | — | 2026-11-24 | #24 | Livrée | 46 |
| V1-22 | [Stress de produit et term sheet](v1-22-stress-produit-term-sheet/) | 10 | 2026-12-04 | #27 | Livrée | 33 |
| V1-23 | [Pipeline CI/CD et images](v1-23-cicd-et-images/) | 11 | 2026-12-09 | #29 | Livrée | 26 |
| V1-24 | [Kubernetes, Helm et Argo CD](v1-24-kubernetes-helm-argocd/) | 11 | 2026-12-09 → 2026-12-11 | #30 | Livrée | 45 |
| V1-25 | [Observabilité : OpenTelemetry, traces, runbooks](v1-25-observabilite/) | 11 | 2026-12-30 → | #46 | En cours | 40 |
| V1-26 | [Résilience et soutenance](v1-26-resilience-et-soutenance/) | 12 | 2027-01-02 → | #48 | En cours | 44 |
| V2-01 | [Portefeuille réel : positions, import et analyse](v2-01-portefeuille-reel/) | — ᵉ | — | — | Planifiée | 53 |
| V2-02 | [Offres et abonnement : plans, facturation et cadre légal](v2-02-offres-et-abonnement/) | — ᵉ | — | — | Planifiée | 96 |
| V2-03 | [fx-service : catalogue des monnaies et taux de change](v2-03-fx-service/) | — ᵉ | — | — | Planifiée | 44 |
| V2-04 | [Monnaie de base de l'utilisateur](v2-04-monnaie-de-base/) | — ᵉ | — | — | Planifiée | 77 |
| V2-fix-01 | [Honnêteté de l'interface : menu, connexion et devise des prix](v2-fix-01-honnetete-interface/) | — | 2026-12-09 | #28 | Livrée | 9 |
| V1-fix-11 | [Écran de maintenance automatique](v1-fix-11-ecran-maintenance/) | — | 2026-12-11 | #38 | Livrée | 8 ᵃ |
| V1-fix-12 | [Dettes hautes de l'audit du 2026-12-22](v1-fix-12-dettes-hautes/) | — | 2026-12-22 | — | En cours | 28 ᵃ |
| V1-27 | [Feature flags : activer une fonctionnalité après le déploiement](v1-27-feature-flags/) | — | — | — | Planifiée | 30 |
| V1-28 | [Accessibilité : audit OPQUAST et corrections](v1-28-accessibilite-opquast/) | — | — | — | Planifiée | 21 |
| V1-29 | [Dossier du titre RNCP39583](v1-29-dossier-du-titre/) | — | 2027-01-04 → 2027-09-27 | — | Planifiée | 53 |
| V2-05 | [Dashboard réel : vue d'ensemble, premiers pas et signaux](v2-05-dashboard-reel/) | — ᶠ | — | — | Planifiée | 34 |
| V2-06 | [Connexion Google, Apple et clé d'accès (passkey)](v2-06-connexion-sociale-passkey/) | — ᶠ | — | — | Planifiée | 51 |
| V2-07 | [Synchronisation des comptes de bourse par Powens](v2-07-synchronisation-powens/) | — ᶠ | — | — | Planifiée | 73 |
| V2-08 | [Assistant IA : pistes d'optimisation (offre Pro)](v2-08-assistant-ia-conseils/) | — ᶠ | — | — | Planifiée | 62 |
| V2-09 | [Serveur MCP : connecter un assistant IA à Azimut (offre Pro)](v2-09-serveur-mcp/) | — ᶠ | — | — | Planifiée | 50 |
| V2-10 | [Crédits : paiement à l'usage pour qui ne s'abonne pas](v2-10-credits-paiement-usage/) | — ᶠ | — | — | Planifiée | 65 |
| V3-01 | [Cadre légal européen : pages, consentements et transparence](v3-01-cadre-legal-europeen/) | — ᶠ | — | — | Planifiée | 44 |
| V3-02 | [Lancement et acquisition : faire connaître Azimut](v3-02-lancement-et-acquisition/) | — ᶠ | — | — | Planifiée | 56 |
| V3-03 | [Frais et fiscalité (France) : résultats après impôt](v3-03-frais-et-fiscalite/) | — ᶠ | — | — | Planifiée | 60 |
| V3-04 | [Parrainage : inviter un proche, avec une checklist des deux côtés](v3-04-parrainage/) | — ᶠ | — | — | Planifiée | 33 |
| V3-05 | [Administration des utilisateurs : actions en lot, cadeaux d'abonnement et de crédits](v3-05-admin-utilisateurs-lot/) | — ᶠ | — | — | Planifiée | 70 |
| V3-07 | [Journal d'audit des actions sensibles](v3-07-journal-audit/) | — ᶠ | — | — | Planifiée | 16 |
| V3-09 | [Tableau de bord administrateur](v3-09-dashboard-admin/) | — ᶠ | — | — | Planifiée | 43 |
| V3-06 | [Logs et exploitation depuis la page Monitoring](v3-06-logs-et-exploitation/) | — ᶠ | — | — | Planifiée | 54 |
| V3-08 | [Favoris de symboles](v3-08-favoris-symboles/) | — | — | — | Planifiée | 27 |

ᵃ estimés a posteriori d’après les diffs.
ᵇ hors « Roadmap annuelle » : demande du 2026-10-30, après le lot 3 de la feature V1-08.

| Mois | Features | Points |
| --- | --- | --- |
| 1 — Cadrage et socle | 01, 02, 03, 04 | 75 ᵃ |
| 2 — Strategy Lab MVP | 05, 06 | 58 ᵃ |
| 3 — Clôture du Strategy Lab | 07 | 24 ᵃ |
| 4 — Portfolio Management V1 | 08 | 104 |

## Features à venir (ordre d’exécution)

**Ordre d'exécution retenu le 2026-12-09** (numérique, pour rester sur le plan d'origine) : **V1-23** CI/CD et images → **V1-24** Kubernetes → **V1-25** Observabilité → **V1-26** Résilience → **V1-28** Accessibilité → **V1-27** Feature flags → **V2-01** Portefeuille réel → **V2-02** Offres et abonnement → **V2-03** fx-service → **V2-04** Monnaie de base, puis la V2 : **V2-05** Dashboard réel → **V3-07** Journal d'audit → **V2-06** Connexion sociale → **V2-07** Powens → **V2-08** Assistant IA → **V2-09** Serveur MCP → **V2-10** Crédits → **V3-01** Cadre légal → **V3-02** Lancement → **V3-03** Frais et fiscalité → **V3-04** Parrainage → **V3-05** Admin en lot → **V3-06** Logs (lot 1 dès V1-16, lot 2 après V1-24) → **V3-09** Dashboard admin (après V2-05 et V1-16). Livrées : V1-01 à V1-24, V1-fix-01 à V1-fix-11, V2-fix-01. **En cours : V1-25** (T-01 à T-09 livrées, reste T-10, l'envoi des alertes). **En cours aussi : V1-26** (T-01 à T-11 livrées, reste T-12, la vérification sur le cluster). Numéros d'avant le 2026-12-11 : voir « Numérotation par version ». Une dépendance non livrée (colonne « Dépend de ») prime sur l'ordre : on le dit avant de sauter une feature.

Ordre fixé le 2026-11-03 d’après les dépendances, pas d’après les mois seuls. L’internationalisation (V1-10) est **urgente** : elle passe avant toute nouvelle page, pour que les écrans suivants naissent traduits. Chaque feature est planifiée avec le skill `feature-roadmap` (dossier `roadmap/v<V>-<NN>-<slug>/`). « Dépend de » liste les features qui doivent être **livrées** avant.

Planification : **chaque feature restante, de V1-25 à V3-09, a son dossier** `roadmap/v<V>-<NN>-<slug>/` (statut `Planifiée`), relu contre le code le 2026-12-22. Maquettes Figma des anciennes 31 à 40 : **dessinées** (aucune pour V1-23 à V1-26, infrastructure ; V1-16 réutilise la maquette 09).

| # | Feature | Mois | Dépend de | Pourquoi à cette place |
| --- | --- | --- | --- | --- |
| V1-10 | Internationalisation et apparence du web (FR / EN, thème) | 5 · urgente | V1-09 | Toute nouvelle page doit naître traduite ; retrofit coûteux sinon. Inclut l’onglet Paramètres > Apparence (thème, langue). |
| V1-11 | Dividendes, splits et effet devise | 5 | V1-08 | Change tous les rendements (rendement total). Le forward des options en a besoin. |
| V1-12 | Robustesse : dates de départ et métriques glissantes | 5 | V1-11 | Sensibilité à la date d’entrée, sur des rendements corrects. |
| V1-13 | Risk Engine | 6 | V1-11 | Corrélations, expositions, concentration, VaR/CVaR, contraintes. Gel fonctionnel du moteur de simulation à la fin. |
| V1-14 | Projection Monte Carlo | 7 | V1-12 | Moteur seedé réutilisé par le pricing (20). |
| V1-15 | [Notifications : service dédié, page et toaster](v1-15-notification-service/) | 7 ᶜ | V1-13, V1-14 | Remontée du COULD le 2026-11-17 (46 points). Les calculs de risque et de projection sont asynchrones : l'utilisateur doit être prévenu. |
| V1-16 | [Monitoring : sondes de santé et page d'état des services](v1-16-monitoring/) | 8 ᵈ | V1-04, V1-15 | Page Monitoring (statuts des services) et routes `/liveness` et `/readiness` sur les cinq services, lues par la page puis par les probes Kubernetes (24). Demande du 2026-11-18. |
| V1-17 | Taux et obligations | 8 | V1-08 | Source de taux (Yahoo, gratuit ; FRED reporté), courbe, actualisation, prix, duration. Indépendant du risque. |
| V1-18 | Options vanilles : payoffs et Black-Scholes | 9 | V1-11, V1-17 | Besoin du taux (17) et des dividendes (11). |
| V1-fix-09 | [Navigation automatique et pages d'index de section](v1-fix-09-navigation-automatique/) | — | V1-18 | Hors feature : le menu du profil et le fil d'Ariane viennent de la source unique `constants/sidebar.tsx`, et chaque titre de section ouvre une page d'index. Livrée le 2026-11-21 (24 points). |
| V1-19 | Grecques, volatilité implicite et surface | 9 | V1-18 | Route `options/:symbol` dans `market-service` ; volatilité implicite recalculée par le moteur. |
| V1-20 | Pricing Monte Carlo et option à barrière | 10 | V1-14, V1-18 | Moteur de 14, validé contre Black-Scholes (18). |
| V1-21 | Produits structurés : décomposition, juste valeur, marge | 10 | V1-17, V1-19, V1-20 | Capital garanti, reverse convertible, autocallable. |
| V1-22 | [Stress de produit et term sheet](v1-22-stress-produit-term-sheet/) | 10 | V1-13, V1-21 | Quatre chocs (marché, volatilité, taux, temps), scénarios de performance et fiche d'un produit enregistré. Replanifiée le 2026-11-30 ; 33 points. |
| V1-23 | Pipeline CI/CD et images | 11 | — | Voir la note ci-dessous. |
| V1-24 | Kubernetes, Helm et Argo CD | 11 | V1-23, V1-16 | Environnement `dev` (`demo` supprimé le 2026-12-11). |
| V1-25 | Observabilité : OpenTelemetry, traces, runbooks | 11 | V1-24 | Trace d’une simulation de bout en bout, alertes envoyées et reçues (titre, C4.1.2). ClickHouse seulement si une requête analytique le justifie. |
| V1-26 | Résilience et soutenance | 12 | V1-25 | Reprise du worker et des consumers, sauvegarde-restauration, pannes contrôlées, charge, revue OWASP des dix catégories (titre, C2.2.3), démo. |
| V1-28 | [Accessibilité OPQUAST](v1-28-accessibilite-opquast/) | après V1-26 | — (TD-105) | Compétence éliminatoire du titre (C2.2.3). Avant V1-27 et la V2 : les écrans suivants naissent conformes. Reprend l'audit prévu en V3-01. Demande du 2026-12-22 ; 21 points. |
| V1-29 | [Dossier du titre](v1-29-dossier-du-titre/) | en parallèle, janvier à septembre 2027 | V1-25, V1-26, V1-28 (avant le gel) | Registres mensuels, bêta-tests, cadrage, pilotage, recette et quatre livrables. Sans code applicatif. Demande du 2026-12-22 ; 53 points. |
| V1-27 | [Feature flags](v1-27-feature-flags/) | avant la V2 | V1-04, V1-16 | Déployer éteint, allumer après : flags globaux on/off déclarés dans le code, stockés dans core-backend, bloquant l'interface et les routes, page d'administration. Demande du 2026-12-11 ; 30 points (dont topic compacté `feature-flag.changed`, D8). |
| V2-01 | [Portefeuille réel : positions, import et analyse](v2-01-portefeuille-reel/) | — ᵉ | V1-13, V1-14 | Saisie ou import des positions d'un vrai portefeuille (PEA, compte-titres), valeur et poids, analyse par les flux de risque et de projection existants. Idée du 2026-11-25 ; 53 points. |
| V2-02 | [Offres et abonnement : plans, facturation et cadre légal](v2-02-offres-et-abonnement/) | — ᵉ | V2-01, V1-fix-10 | Plans et limites côté serveur, Stripe, mentions « pas un conseil », CGU, suppression et export du compte. Condition d'un lancement public (avec 24 à 26) ; 96 points, dont résiliation et moyens de paiement. |
| V2-03 | [fx-service : catalogue des monnaies et taux de change](v2-03-fx-service/) | — ᵉ | V1-16, V1-24 | Service dédié (base `fx`, Frankfurter seule source de change) : catalogue des monnaies avec date de début d'historique, taux et taux croisés pour les moteurs. Idée du 2026-11-29 ; 44 points. |
| V2-04 | [Monnaie de base de l'utilisateur](v2-04-monnaie-de-base/) | — ᵉ | V2-03, V2-01, V1-fix-10 | Réglage dans Paramètres, calculs et écrans dans cette monnaie, recalcul des anciens résultats. Suites dessinées : F31 vue deux monnaies, F32 backtest multi-monnaies. Idée du 2026-11-29 ; 77 points. |
| V2-fix-01 | [Honnêteté de l'interface](v2-fix-01-honnetete-interface/) | V2 · 1 | — | Menu sans pages vides, erreur de connexion lisible, prix dans la bonne devise (TD-45, TD-56). 9 points. |
| V2-05 | [Dashboard réel](v2-05-dashboard-reel/) | V2 · 2 | V1-13, V1-15, V1-16, V1-21, V2-fix-01, V2-04 | Première page vue, aujourd'hui vide ; agrégat `GET /api/dashboard`, premiers pas, signaux. 34 points. |
| V2-06 | [Connexion Google, Apple et clé d'accès](v2-06-connexion-sociale-passkey/) | V2 · 5 | V1-02, V2-02 (CGU, envoi d'e-mails) | Barrière d'entrée d'un lancement public ; Apple suppose un environnement déployé. 51 points. |
| V2-07 | [Synchronisation Powens](v2-07-synchronisation-powens/) | V2 · 8 | V2-01, V2-02, V1-15 (+ V1-24 pour le webhook) | Positions du PEA et du compte-titres synchronisées en lecture seule, offre Pro. 73 points. |
| V2-08 | [Assistant IA](v2-08-assistant-ia-conseils/) | V2+ · 10 | V1-13, V1-14, V2-02, V1-15 | Pistes d'optimisation à tester dans le labo, jamais un ordre d'achat ou de vente ; worker `ai-advisor`, quota Pro. Point juridique à valider (D2). 62 points. |
| V2-09 | [Serveur MCP](v2-09-serveur-mcp/) | V2+ · 11 | V2-02, V1-13, V1-14, V1-21 | Connexion d'un assistant par consentement (aucune clé API), outils de lecture et `create_backtest`, offre Pro ; indépendante de V2-08. 50 points. |
| V2-10 | [Crédits à l'usage](v2-10-credits-paiement-usage/) | V2+ · 6b | V2-02, V2-08 | Packs prépayés Stripe, registre en ajout seul, prix unitaire unique ; l'abonnement Pro devient plus avantageux dès ~9 €/mois de crédits. 65 points. |
| V3-01 | [Cadre légal européen](v3-01-cadre-legal-europeen/) | V2 · 6c | V2-02, V2-10, V2-08, V2-07, V1-28 | Onze documents publics, acceptations versionnées, aucun traceur non essentiel ; **condition d'un lancement public dans l'UE**, textes validés par un juriste. 44 points. |
| V3-02 | [Lancement et acquisition](v3-02-lancement-et-acquisition/) | dès maintenant (T-01, T-02, T-14) puis V2+ | — | Plan de promotion (cible, canaux, entonnoir, calendrier) ; landing et liste d'attente tout de suite, démo sans compte, lien de partage, parrainage hors périmètre (V3-04). 56 points. |
| V3-03 | [Frais et fiscalité (France)](v3-03-frais-et-fiscalite/) | V3 · 1 | V1-08, V1-11, V1-fix-10 (V2-01 pour la plus-value latente) | Réglages fiscaux dans Paramètres, résultat après impôt, comparateur PEA / compte-titres ; barème versionné validé par un spécialiste. 60 points. |
| V3-04 | [Parrainage](v3-04-parrainage/) | après V2-10 et V3-01 | V2-01, V2-05, V2-06 (T-14), V2-10, V3-01 | Code et lien de parrainage, page de saisie après l'inscription, checklist du filleul (10 jours), progression par filleul, récompense en crédits. 33 points. |
| V3-05 | [Administration des utilisateurs en lot](v3-05-admin-utilisateurs-lot/) | après V2-02 et V2-10 | V1-04, V2-02, V2-06 (T-14, réinitialisation), V2-10, V3-07 | Sélection multiple d'utilisateurs : e-mail vérifié, réinitialisation, suppression, cadeaux de mois de Pro et de crédits, tracés et révocables. 70 points. |
| V3-07 | [Journal d'audit](v3-07-journal-audit/) | avant V2-09, V3-05 et V3-06 (lot 2) | V1-04 | Une table et un service d'audit partagés, route et page de lecture administrateur. 16 points. |
| V3-09 | [Tableau de bord administrateur](v3-09-dashboard-admin/) | après V2-05 et V1-16 | V1-04, V1-16 (blocs : V2-02, V2-10, V3-02, V3-04, V3-06, V3-07) | Récap pour les administrateurs : chiffres clés, courbes, abonnés, entonnoir, services, points à surveiller. 43 points. |
| V3-06 | [Logs et exploitation](v3-06-logs-et-exploitation/) | lot 1 tout de suite, lot 2 après V1-24 | V1-16 (lot 1), V1-24 et V3-07 (lot 2) | Logs JSON corrélés, Loki, onglet Logs dans Monitoring, redémarrage par l'API Kubernetes. 54 points. |
| V3-08 | [Favoris de symboles](v3-08-favoris-symboles/) | indépendante | — | Étoile sur la liste du Marché et la fiche d'un symbole, onglet Favoris ; table `FavoriteSymbol` dans core-backend, route `assets?symbols=` dans market-service. Demande du 2026-12-11 ; 27 points. |

ᶜ hors « Roadmap annuelle » : notifications remontées du COULD le 2026-11-17, avant la feature V1-16.
ᵈ hors « Roadmap annuelle » : demande du 2026-11-18 ; la page Monitoring (squelette vide depuis la 04) et les sondes `/liveness` / `/readiness` passent avant les taux et obligations.

ᶠ hors « Roadmap annuelle » : revue « client » du 2026-12-08 et demandes du même jour (connexion sociale et passkey, synchronisation Powens). Maquettes dessinées dans les sections Figma `756:26914` (V2-05), `764:28137` (V2-06 et V2-07).

ᵉ hors « Roadmap annuelle » : idées du 2026-11-25 (portefeuille réel, offre payante pour un lancement public) et du 2026-11-29 (monnaie de base). Maquettes dessinées pour V2-03 et V2-04 (section Figma `741:26537`) ; V2-01 et V2-02 sans maquette (écrans à dessiner avant le code).

**Extensions (COULD, hors chemin critique)** : delta-hedging (après V1-21), optimisation minimale Max Sharpe / min variance (après V1-13), objectifs financiers et taux de retrait (après V1-14), paper trading, notifications (types Paper trading, Rapports et Optimisation, préférences, e-mail), profils de clients fictifs, marché simulé (bonus).

**CI/CD (V1-23)** : aucune dépendance fonctionnelle, donc libre d’être avancée. Les moteurs de pricing (V1-18 à V1-22) sont les plus lourds en tests ; un pipeline qui exécute `bun test` et `tsc` à chaque PR avant V1-18 les protégerait. Décision à prendre par l’utilisateur ; l’ordre ci-dessus garde le mois 11 d’origine.

### Gel des fonctionnalités pour le titre

Azimut est évalué pour le titre RNCP39583 de juillet à septembre 2027 ([V1-29](v1-29-dossier-du-titre/)). Du **2027-06-15** au **2027-09-27** :

- **Entrent** dans `develop` : correctifs, documentation, mises à jour de dépendances, retours de recette et de bêta-test.
- **Attendent** : toute feature non fusionnée le 2027-06-15, même presque finie. Elle reste sur sa branche ou derrière un flag éteint (V1-27).
- **Obligatoires avant le gel** : V1-25, V1-26 et V1-28. Les features V2 déjà livrées à cette date font partie de la version du jury ; aucune n'est exigée par le titre.
- Une feature V2 qui risque de déborder se coupe à un lot livrable ou se reporte : le gel ne bouge pas.

## V2 et V3 : ordre de priorité (décidé le 2026-12-08)

La V2 fait passer Azimut d'un laboratoire où l'on décrit son portefeuille à un produit utilisable par un client : il s'y connecte facilement, y retrouve son vrai portefeuille, le voit synchronisé, et peut payer. Priorité = ce qui retire d'abord les défauts visibles, ensuite ce qui débloque le lancement, enfin ce qui est le plus coûteux. En cas d'écart, l'ordre d'exécution retenu le 2026-12-09 (section « Features à venir ») prime sur ces rangs.

| Rang | Feature | Pourquoi ce rang | Points |
| --- | --- | --- | --- |
| 0 | V3-02 Landing et liste d'attente (T-01, T-02, T-14) | Sans dépendance : démarre tout de suite et alimente la bêta ; le reste de V3-02 suit la V2. | 11 |
| 1 | V2-fix-01 Honnêteté de l'interface (livrée) | Défauts visibles dès la première minute, coût minimal. | 9 |
| 2 | V2-05 Dashboard réel | Première page vue ; tout son contenu existe déjà. | 34 |
| 2c | V3-09 Tableau de bord administrateur | Utile dès la bêta pour piloter ; ses blocs s'allument à mesure que les features livrent leurs données. | 43 |
| 2b | V3-06 Logs et exploitation (lot 1 : logs) | Aucun prérequis lourd (seulement la page Monitoring existante) : chaque bug suivant se diagnostique plus vite ; le lot 2 (redémarrage) suit V1-24 et V3-07. | 33 puis 21 |
| 3 | V1-23 Pipeline CI/CD et images (livrée) | Sans image, ni démo ni déploiement ; libre de toute dépendance. | — |
| 4 | V2-01 Portefeuille réel | Fait passer de la simulation à l'outil utilisé sur son vrai PEA. | 53 |
| 5 | V2-06 Connexion Google, Apple, passkey | Barrière d'entrée ; Google et passkey testables en local. | 51 |
| 6 | V2-03 puis V2-04 Monnaie de base | Un abonné ne doit pas lire un `$` faux. | 121 |
| 7 | V2-02 Offres et abonnement | Rend l'application payable ; exige V2-01. | 96 |
| 7a | V3-01 Cadre légal européen | À livrer avant d'ouvrir V2-02 et V2-10 au public ; les textes dépendent d'un juriste et des informations de l'éditeur. | 44 |
| 7b | V2-10 Crédits à l'usage | Paiement à l'acte pour qui refuse l'abonnement ; exige V2-02, et V2-08 pour le conseil IA (sinon débit des backtests seul). | 65 |
| 7c | V3-04 Parrainage | Récompense en crédits : exige V2-10 (registre) et V3-01 (information du filleul). | 33 |
| 7d | V3-07 Journal d'audit | Partagé par V2-09, V3-05 et V3-06 (lot 2) : à faire avant eux, évite trois tables différentes. | 16 |
| 7e | V3-05 Administration des utilisateurs en lot | Utile dès la bêta (testeurs, comptes à nettoyer) ; les cadeaux exigent V2-02 et V2-10, les actions en lot demandent V3-07. | 70 |
| 8 | V1-24 (livrée) puis V1-25, V1-26 Déploiement | Condition du lancement public et du webhook de V2-07. | — |
| 9 | V2-07 Synchronisation Powens | Le plus coûteux et le plus dépendant (V2-01, V2-02, URL publique). | 73 |
| 10 | V2-08 Assistant IA | Valeur Pro forte, mais exige le risque (V1-13), l'offre (V2-02) et un cadrage juridique. | 62 |
| 11 | V2-09 Serveur MCP | Argument Pro pour utilisateurs avancés ; dépend de l'offre (V2-02) et de l'autorisation par consentement. | 50 |

Jalon **V2** = V2-fix-01, V2-05, V2-01, V2-06, V2-02, V2-07 (anciens fix-11, 31, 27, 32, 28, 33) ; V2-08 et V2-09 (IA et MCP, offre Pro) suivent le jalon (et le déploiement V1-23 à V1-24 qui les porte). Le moteur de calcul est gelé : aucune de ces features n'ajoute de calcul financier.

## Journal des décisions structurantes

| Date | Décision | Trace |
| --- | --- | --- |
| 2026-10-26 | Le calcul de backtest quitte `core-backend` pour un worker Kafka dédié (`backtest-engine`, issu du renommage de `matching-engine`) ; le plan initial le gardait synchrone dans l’API. | `abcbb28`, [05](v1-05-strategy-lab-mvp/) |
| 2026-10-27 | Conventions d’architecture écrites dans des `AGENTS.md` par dossier ; `core-backend` devient la référence. | `a0e982d` |
| 2026-10-28 | Les données de marché sortent dans `market-service`, appelé uniquement via le proxy de `core-backend`. | `5a3632d`, [06](v1-06-market-service/) |
| 2026-10-29 | Pivot : de la bourse simulée au laboratoire de portefeuille ; carnet d’ordres et matching engine deviennent un bonus. | `5f0890c`, [07](v1-07-strategy-lab-cloture/) |
| 2026-10-30 | Messages Kafka compressés en GZIP (limite de 1 Mo du broker). | `e87fdcc` |
| 2026-10-30 | Aide contextuelle ajoutée hors roadmap annuelle : chaque donnée calculée affichée porte une explication (à quoi elle sert, comment elle est calculée). | [09](v1-09-aide-contextuelle/) |
| 2026-11-03 | Cap « structureur » : la roadmap des mois 5 à 10 passe de l’optimisation et du reporting à la structuration (taux, obligations, options, produits structurés, term sheet). Optimisation, paper trading, notifications et profils de clients passent en COULD ; CI/CD, Kubernetes, Helm et GitOps (mois 11-12) sont conservés. | [README racine](../README.md#structuration--taux-options-et-produits-structurés) |
| 2026-11-17 | Les notifications quittent le COULD : service dédié `notification-service` avec sa propre base (exception à « core-backend seul écrivain en base »), alimenté par `notification.requested` publié par core-backend, flux SSE ; les features 15 à 24 deviennent 16 à 25. | [15](v1-15-notification-service/), `4373b83` |
| 2026-11-18 | Une feature Monitoring prend le numéro 16 (page admin d'état des services, limitée aux statuts) ; les features 16 à 25 deviennent 17 à 26. Routes `/liveness` et `/readiness` sur les cinq services, qui remplacent `/health` ; Kubernetes (24) les consomme au lieu de les écrire. | [16](v1-16-monitoring/) |
| 2026-11-21 | Les correctifs hors feature ont leur dossier `roadmap/fix-NN-<slug>/`, numéroté à part ; `fix-01` à `fix-08` rétro-documentés, `fix-09` (navigation automatique) planifié après la feature 18. | [fix-09](v1-fix-09-navigation-automatique/) |
| 2026-11-25 | Deux features hors roadmap annuelle : 27 (portefeuille réel, saisie et import, analyse par les moteurs existants) et 28 (offres et abonnement, pour un lancement public). L'agrégateur de comptes (DSP2) est repoussé après elles ; la projection Monte Carlo n'est pas refaite (feature 14), elle s'appuie sur un backtest créé depuis le portefeuille. | [27](v2-01-portefeuille-reel/), [28](v2-02-offres-et-abonnement/) |
| 2026-11-29 | Monnaie de base de l'utilisateur : nouveau service `fx-service` avec sa base `fx` (catalogue des monnaies seulement, taux lus en direct), Frankfurter seule source de change (Yahoo ne couvre pas toutes les monnaies) ; les calculs tournent dans la monnaie de base et un changement de monnaie recalcule les anciens résultats. Vue deux monnaies (F31) et backtest multi-monnaies (F32) dessinées, planifiées plus tard. | [29](v2-03-fx-service/), [30](v2-04-monnaie-de-base/) |
| 2026-12-08 | Revue « client » : fix-11 et le Dashboard réel (31) passent en premier ; la connexion Google, Apple et passkey (32) et la synchronisation Powens (33, offre Pro) sont ajoutées ; la V2 est un jalon (fix-11, 31, 27, 32, 28, 33) avec l'ordre ci-dessus. Les pages Optimisation, Paper trading et Rapports quittent le menu tant qu'elles sont vides. | [fix-11](v2-fix-01-honnetete-interface/), [31](v2-05-dashboard-reel/), [32](v2-06-connexion-sociale-passkey/), [33](v2-07-synchronisation-powens/) |
| 2026-12-08 | Deux features Pro ajoutées après la V2 : 34 (assistant IA qui propose des pistes d'optimisation à tester ; worker Kafka `ai-advisor`, jamais de recommandation d'achat ou de vente nominative, point juridique à valider) et 35 (serveur MCP sur core-backend, jeton personnel haché, lecture par défaut, un seul outil d'écriture). | [34](v2-08-assistant-ia-conseils/), [35](v2-09-serveur-mcp/) |
| 2026-12-08 | Feature 36 : paiement à l'usage par crédits prépayés, prix unitaire unique (aucune remise de volume), débit atomique et idempotent, l'abonné Pro ne dépense rien ; la grille est conçue pour que Pro soit plus avantageux dès environ 9 € de crédits par mois. Prix et marges à mesurer en T-01. | [36](v2-10-credits-paiement-usage/) |
| 2026-12-08 | Crédits (36) : pas de remboursement des crédits non utilisés, expiration à 12 mois, sauf rétractation légale de 14 jours sans crédit consommé. Feature 37 : cadre légal européen, textes validés par un juriste, aucun traceur non essentiel. Feature 38 : plan de lancement, acquisition organique d'abord, publicité seulement après preuve économique, landing et liste d'attente immédiates. | [36](v2-10-credits-paiement-usage/), [37](v3-01-cadre-legal-europeen/), [38](v3-02-lancement-et-acquisition/) |
| 2026-12-09 | Promotion continue : on annonce chaque feature livrée (journal public, une publication par semaine) au lieu d'attendre un produit fini ; la liste d'attente et la landing démarrent avant la V2 ; ajout à la définition de terminé. | [38](v3-02-lancement-et-acquisition/) |
| 2026-12-09 | Feature 39 : fiscalité française (impôt simulé, jamais conseil fiscal) ; l'utilisateur déclare ses réglages dans Paramètres > Fiscalité ; engine pur, barème versionné et validé par un spécialiste, résultats nouveaux nullables. | [39](v3-03-frais-et-fiscalite/) |
| 2026-12-09 | Nom de marque : **Azimut** (remplace « MarketFlow » dans toutes les maquettes). Maquettes du Dashboard (31) et de la sidebar (fix-11) **validées** : ces deux features peuvent être codées ; les autres maquettes restent proposées. |
| 2026-12-09 | Résiliation et moyens de paiement : intégrés à la feature 28 (lot 6, T-13 à T-23, 89 points au total) au lieu d'une feature séparée ; écrans `59` à `59.5` dans la section Figma de la 28. Une offre payante ne s'ouvre pas sans résiliation simple. |
| 2026-12-09 | Maquettes de la feature 28 (offres, légal, résiliation, moyens de paiement) **validées** ; elle peut être codée. Feature 45 ajoutée : tableau de bord administrateur (récap de l'application). |
| 2026-12-11 | Numérotation par version : les features ne vont plus de 01 à 45 mais ont une suite par version (`V1-01` à `V1-26`, `V2-01` à `V2-10`, `V3-01` à `V3-09`), les correctifs aussi (`V1-fix-01` à `V1-fix-11`, `V2-fix-01`) ; dossiers `roadmap/v<V>-<NN>-<slug>/`. Feature flags (`V1-27`) ajoutée comme dernière feature de la V1, avant la V2 : flags globaux on/off déclarés dans le code, stockés dans core-backend, page d'administration. Écran de maintenance automatique livré (`V1-fix-11`, PR #38). | [V1-27](v1-27-feature-flags/), [V1-fix-11](v1-fix-11-ecran-maintenance/) |
| 2026-12-11 | Maquettes de V1-27 (feature flags) **validées** : liste, chargement, erreur, aucun flag, confirmation, sidebar. La feature n'est pas la prochaine à développer : l'ordre d'exécution reste V1-24 (Kubernetes) d'abord. Cas ambigus de la renumérotation tranchés (V1-20, V1-21, V1-12, V2-04). | [V1-27](v1-27-feature-flags/) |
| 2026-12-11 | Préparation de la V2 dans la V1 : V1-27 gagne un topic compacté `feature-flag.changed` (T-09, 5 points, publication seule, D8 ; D4 révisé) et V1-26 une authentification et des ACL Kafka (T-08, 10 points, SHOULD). L'environnement `azimut-demo` est supprimé (V1-24, D7). | — |
| 2026-12-22 | Relecture de toute la roadmap restante contre le code (25 dossiers, 1 154 → 1 197 points) : tâches trop grosses découpées, déploiement des nouveaux services et suppression des données ajoutés, dépendances corrigées, V1-20, V1-24 et V2-fix-01 clôturées. Aucune décision `D<n>` ni aucun ordre changé ; les points ouverts restent des questions. | Ligne « Révision du 2026-12-22 » de chaque README |
| 2026-12-22 | Roadmap adaptée au titre RNCP39583 (travail restant : 1 121 → 1 196 points) : envoi d'alertes dans V1-25, revue OWASP obligatoire dans V1-26, accessibilité avancée de V3-01 vers V1-28 (référentiel OPQUAST), V1-29 « Dossier du titre » créée, gel des fonctionnalités le 2027-06-15. | [V1-25](v1-25-observabilite/), [V1-26](v1-26-resilience-et-soutenance/), [V1-28](v1-28-accessibilite-opquast/), [V1-29](v1-29-dossier-du-titre/) |

## Conventions communes

S’appliquent à tous les dossiers ; les `TASKS.md` y renvoient au lieu de les répéter.

### Correctifs `fix-NN`

Un correctif ou un ajustement hors feature a son dossier `roadmap/v<V>-fix-<NN>-<slug>/` (`README.md`, `US.md`, `TASKS.md`), numéroté **indépendamment** des features et par version, dans l'ordre chronologique (`v1-fix-01`, `v1-fix-02`…, `v2-fix-01`…). Dans l'index, il se place **juste après la feature livrée avant lui** (ligne `V<n>-fix-<NN>`, colonnes Mois et PR à `—`). Les `V1-fix-01` à `V1-fix-08` ont été reconstitués a posteriori (2026-11-21) d'après `git log` : seuls les commits `fix(...)`, `ci:` correctifs sont classés ; le suivi `docs(roadmap)` et `docs(tech-debt)` n'y figure pas.

### Statuts

| Statut | Sens |
| --- | --- |
| Planifiée | US et tâches écrites, aucun code. |
| En cours | Au moins une tâche commencée. |
| Livrée | Mergée ; critères cochés, bilan écrit. |

### Priorités

**MUST** : demandé par la ligne de roadmap du mois. **SHOULD** : visible dans la maquette ou utile, à faire si le MUST est terminé. **COULD** : bonus.

### Points d’effort

Suite de Fibonacci ; effort relatif, pas des heures. En rétro, les points sont estimés a posteriori d’après la taille et la difficulté du diff.

| Points | Repère |
| --- | --- |
| 1 | Changement trivial, un fichier, pas de test nouveau. |
| 2 | Petit changement localisé, quelques tests ou une entrée de catalogue. |
| 3 | Plusieurs fichiers d’une même couche, tests à écrire. |
| 5 | Plusieurs couches ou logique non triviale, cas limites à couvrir. |
| 8 | Cœur de calcul délicat ou migration risquée ; à découper si l’estimation grossit. |

### Dépendances

« Dépend de » liste les tâches qui doivent être **terminées** avant de commencer. « — » : aucune dépendance dans la feature.

### Définition de terminé commune

Chaque tâche, en plus de ses propres critères :
- `bunx tsc --noEmit` passe dans chaque app/package touché ; `bun test` dans `apps/backtest-engine` si l’engine change ; `bun run lint` dans `apps/web` si le front change.
- Le diff web ne contient que de l’affichage ; tout calcul vit chez son propriétaire (engine ou service `core-backend`).
- Aucune constante, aucun type ni helper dupliqué (types dérivés du contrat ou de Prisma).
- `API.md` / `COMPONENTS.md` à jour pour toute route ou tout composant catalogué créé ou modifié.
- Changement de contrat : producteur et consommateur mis à jour dans le même diff, services concernés redémarrés.
- Champ numérique ajouté au contrat : unité documentée en commentaire.
- **À la clôture d'une feature visible par l'utilisateur** : une entrée du journal public « Nouveautés » (V3-02, T-13) avec date, bénéfice en une phrase et capture, et l'annonce correspondante dans les canaux ouverts.
