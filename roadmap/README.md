# Roadmap — suivi des features

Trace de ce qui a été fait, comment, et de ce qui est prévu. Un dossier par feature, dans l’ordre chronologique : `README.md` (objectif, approche, décisions, bilan), `US.md` (user stories), `TASKS.md` (tâches, points, dépendances).

La vision et la roadmap annuelle restent dans le [`README.md`](../README.md) racine. Ce dossier en est le suivi d’exécution. Il est maintenu avec le skill `feature-roadmap` (`.claude/skills/feature-roadmap/`) : planification d’une nouvelle feature, rétro d’une feature livrée, clôture.

- **Maquettes** : Figma `Trading`, clé `DmpvF0SdUJGCBfA6GsdErm`, page `0:1`. Une section par feature ou par mois, écrans numérotés dans l’ordre des features.
- **Écrans modifiés** : la ligne du même nom du `README.md` de chaque feature liste les cadres Figma existants qu'elle change (bouton, bloc, lien), avec leur état : `à dessiner`, `à mettre à jour` ou `mise à jour faite`. Dans Figma, la section de la feature contient une copie de chacun de ces écrans, nommée `<écran> · à modifier (F<NN>)`, à côté de ses nouveaux écrans : tout ce qui se travaille pour la feature se voit au même endroit (l'original reste dans sa section). **Étape par étape** : la copie ne montre que les changements de sa feature et des précédentes, jamais ceux des suivantes ; l'original ne reçoit le changement qu'au codage de la feature (états : `à dessiner`, `dessiné dans la copie`, `mise à jour faite` une fois codé).

### Renumérotation des maquettes (2026-11-01)

Les dossiers des features 02 à 08 citent les anciens numéros ; cette table les traduit. Les `node-id` n’ont pas changé.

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
| 01 | [Socle technique](01-socle-technique/) | 1 | 2026-09-30 → 2026-10-19 | — | Livrée | 18 ᵃ |
| 02 | [Authentification et layout](02-authentification-et-layout/) | 1 | 2026-10-06 → 2026-10-28 | — | Livrée | 28 ᵃ |
| 03 | [Marché](03-marche/) | 1 | 2026-10-16 → 2026-10-28 | #1 | Livrée | 23 ᵃ |
| 04 | [Rôles et administration](04-roles-administration/) | 1 | 2026-10-26 | #2 | Livrée | 6 ᵃ |
| 05 | [Strategy Lab MVP](05-strategy-lab-mvp/) | 2 | 2026-10-24 → 2026-10-28 | #3 | Livrée | 50 ᵃ |
| 06 | [Extraction de market-service](06-market-service/) | 2 | 2026-10-28 | #3 | Livrée | 8 ᵃ |
| 07 | [Clôture du Strategy Lab](07-strategy-lab-cloture/) | 3 | 2026-10-29 → 2026-10-30 | #3 | Livrée | 24 ᵃ |
| 08 | [Portfolio Management V1](08-portfolio-v1/) | 4 | 2026-10-30 → 2026-10-31 | — | Livrée | 104 |
| fix-01 | [Revue de la PR Portfolio Management V1](fix-01-revue-portfolio-v1/) | — | 2026-10-31 | — | Livrée | 3 ᵃ |
| 09 | [Aide contextuelle sur les données](09-aide-contextuelle/) | 4–5 ᵇ | 2026-11-01 | — | Livrée | 28 |
| fix-02 | [Navigation, proxy et primitives shadcn du web](fix-02-navigation-et-shadcn-web/) | — | 2026-11-01 → 2026-11-02 | — | Livrée | 7 ᵃ |
| 10 | [Internationalisation et apparence du web](10-internationalisation/) | 5 | — | — | Livrée | 55 |
| 11 | [Dividendes, splits et effet devise](11-dividendes-splits-devise/) | 5 | 2026-11-12 | — | Livrée | 36 |
| fix-03 | [Passe de dette : proxy, limites de débit et démarrage](fix-03-passe-de-dette-lot-1/) | — | 2026-11-12 | — | Livrée | 11 ᵃ |
| fix-04 | [Revue de la feature 11 : dividendes, splits et devise](fix-04-revue-dividendes/) | — | 2026-11-12 | — | Livrée | 14 ᵃ |
| 12 | [Robustesse : dates de départ et métriques glissantes](12-robustesse-dates-de-depart/) | 5 | 2026-11-13 | #10 | Livrée | 36 |
| fix-05 | [CI sur les PR et passe de dette du 13 novembre](fix-05-ci-et-dette-lot-2/) | — | 2026-11-12 → 2026-11-13 | — | Livrée | 7 ᵃ |
| 13 | [Risk Engine](13-risk-engine/) | 6 | 2026-11-14 → 2026-11-15 | — | Livrée | 50 |
| 14 | [Projection Monte Carlo](14-projection-monte-carlo/) | 7 | 2026-11-16 → 2026-11-16 | — | Livrée | 37 |
| fix-06 | [Robustesse de la projection Monte Carlo](fix-06-projection-robustesse/) | — | 2026-11-16 | — | Livrée | 6 ᵃ |
| 15 | [Notifications : service dédié, page et toaster](15-notification-service/) | 7 ᶜ | 2026-11-17 → 2026-11-18 | — | Livrée | 46 |
| fix-07 | [Ajustements web après les notifications](fix-07-web-notifications-et-historique/) | — | 2026-11-18 | — | Livrée | 4 ᵃ |
| 16 | [Monitoring : sondes de santé et page d'état des services](16-monitoring/) | 8 ᵈ | 2026-11-19 → 2026-11-20 | — | Livrée | 35 |
| 17 | [Taux et obligations](17-taux-et-obligations/) | 8 | 2026-11-20 | — | Livrée | 27 |
| 18 | [Options vanilles : payoffs et Black-Scholes](18-options-vanilles/) | 9 | 2026-11-23 | #21 | Livrée | 21 |
| 19 | [Grecques, volatilité implicite et smile](19-grecques-volatilite-implicite/) | 9 | 2026-11-23 → 2026-11-24 | #22 | Livrée | 27 |
| 20 | [Pricing Monte Carlo et option à barrière](20-pricing-monte-carlo-barriere/) | 10 | 2026-11-24 | — | Livrée | 22 |
| 21 | [Produits structurés : décomposition, juste valeur, marge](21-produits-structures/) | 10 | 2026-11-25 | — | Livrée | 128 |
| fix-08 | [Correctifs après les taux et obligations](fix-08-taux-pricing-et-ci/) | — | 2026-11-21 | — | Livrée | 8 ᵃ |
| fix-10 | [Paramètres : profil, notifications et réinitialisation des données](fix-10-parametres-profil/) | — | 2026-11-24 | — | Livrée | 46 |
| 22 | [Stress de produit et term sheet](22-stress-produit-term-sheet/) | 10 | 2026-12-04 | — | Livrée | 33 |
| 23 | [Pipeline CI/CD et images](23-cicd-et-images/) | 11 | 2026-12-09 | #29 | Livrée | 26 |
| 29 | [fx-service : catalogue des monnaies et taux de change](29-fx-service/) | — ᵉ | — | — | Planifiée | 39 |
| 30 | [Monnaie de base de l'utilisateur](30-monnaie-de-base/) | — ᵉ | — | — | Planifiée | 58 |
| fix-11 | [Honnêteté de l'interface : menu, connexion et devise des prix](fix-11-honnetete-interface/) | — | 2026-12-09 | — | Livrée | 9 |
| fix-12 | [Écran de maintenance automatique](fix-12-ecran-maintenance/) | — | 2026-12-11 | — | Livrée | 8 ᵃ |
| 31 | [Dashboard réel : vue d'ensemble, premiers pas et signaux](31-dashboard-reel/) | — ᶠ | — | — | Planifiée | 34 |
| 32 | [Connexion Google, Apple et clé d'accès (passkey)](32-connexion-sociale-passkey/) | — ᶠ | — | — | Planifiée | 41 |
| 33 | [Synchronisation des comptes de bourse par Powens](33-synchronisation-powens/) | — ᶠ | — | — | Planifiée | 75 |
| 34 | [Assistant IA : pistes d'optimisation (offre Pro)](34-assistant-ia-conseils/) | — ᶠ | — | — | Planifiée | 57 |
| 35 | [Serveur MCP : connecter un assistant IA à Azimut (offre Pro)](35-serveur-mcp/) | — ᶠ | — | — | Planifiée | 55 |
| 36 | [Crédits : paiement à l'usage pour qui ne s'abonne pas](36-credits-paiement-usage/) | — ᶠ | — | — | Planifiée | 64 |
| 37 | [Cadre légal européen : pages, consentements et transparence](37-cadre-legal-europeen/) | — ᶠ | — | — | Planifiée | 48 |
| 38 | [Lancement et acquisition : faire connaître Azimut](38-lancement-et-acquisition/) | — ᶠ | — | — | Planifiée | 58 |
| 39 | [Frais et fiscalité (France) : résultats après impôt](39-frais-et-fiscalite/) | — ᶠ | — | — | Planifiée | 61 |
| 40 | [Parrainage : inviter un proche, avec une checklist des deux côtés](40-parrainage/) | — ᶠ | — | — | Planifiée | 33 |
| 41 | [Administration des utilisateurs : actions en lot, cadeaux d'abonnement et de crédits](41-admin-utilisateurs-lot/) | — ᶠ | — | — | Planifiée | 63 |
| 43 | [Journal d'audit des actions sensibles](43-journal-audit/) | — ᶠ | — | — | Planifiée | 13 |
| 45 | [Tableau de bord administrateur](45-dashboard-admin/) | — ᶠ | — | — | Planifiée | 43 |
| 42 | [Logs et exploitation depuis la page Monitoring](42-logs-et-exploitation/) | — ᶠ | — | — | Planifiée | 61 |

ᵃ estimés a posteriori d’après les diffs.
ᵇ hors « Roadmap annuelle » : demande du 2026-10-30, après le lot 3 de la feature 08.

| Mois | Features | Points |
| --- | --- | --- |
| 1 — Cadrage et socle | 01, 02, 03, 04 | 75 ᵃ |
| 2 — Strategy Lab MVP | 05, 06 | 58 ᵃ |
| 3 — Clôture du Strategy Lab | 07 | 24 ᵃ |
| 4 — Portfolio Management V1 | 08 | 104 |

## Features à venir (ordre d’exécution)

**Ordre d'exécution retenu le 2026-12-09** (numérique, pour rester sur le plan d'origine) : **23** CI/CD et images → **24** Kubernetes → **25** Observabilité → **26** Résilience → **27** Portefeuille réel → **28** Offres et abonnement → **29** fx-service → **30** Monnaie de base, puis la V2 : **31** Dashboard réel → **43** Journal d'audit → **32** Connexion sociale → **33** Powens → **34** Assistant IA → **35** Serveur MCP → **36** Crédits → **37** Cadre légal → **38** Lancement → **39** Frais et fiscalité → **40** Parrainage → **41** Admin en lot → **42** Logs (lot 1 dès la 16, lot 2 après la 24) → **45** Dashboard admin (après 31 et 16). Livrées : 01 à 23, fix-01 à fix-11 (sauf fix-09, hors table). **Prochaine : 24.** Une dépendance non livrée (colonne « Dépend de ») prime sur l'ordre : on le dit avant de sauter une feature.

Ordre fixé le 2026-11-03 d’après les dépendances, pas d’après les mois seuls. L’internationalisation (10) est **urgente** : elle passe avant toute nouvelle page, pour que les écrans suivants naissent traduits. Chaque feature est planifiée avec le skill `feature-roadmap` (dossier `roadmap/<NN>-<slug>/`). « Dépend de » liste les features qui doivent être **livrées** avant.

Planification : **toutes les features 10 à 28 sont planifiées** (dossiers `roadmap/<NN>-<slug>/`, statut `Planifiée`). Maquettes Figma 31 à 40 : **dessinées** (aucune pour 23 à 26, infrastructure ; la 16 réutilise la maquette 09).

| # | Feature | Mois | Dépend de | Pourquoi à cette place |
| --- | --- | --- | --- | --- |
| 10 | Internationalisation et apparence du web (FR / EN, thème) | 5 · urgente | 09 | Toute nouvelle page doit naître traduite ; retrofit coûteux sinon. Inclut l’onglet Paramètres > Apparence (thème, langue). |
| 11 | Dividendes, splits et effet devise | 5 | 08 | Change tous les rendements (rendement total). Le forward des options en a besoin. |
| 12 | Robustesse : dates de départ et métriques glissantes | 5 | 11 | Sensibilité à la date d’entrée, sur des rendements corrects. |
| 13 | Risk Engine | 6 | 11 | Corrélations, expositions, concentration, VaR/CVaR, contraintes. Gel fonctionnel du moteur de simulation à la fin. |
| 14 | Projection Monte Carlo | 7 | 12 | Moteur seedé réutilisé par le pricing (20). |
| 15 | [Notifications : service dédié, page et toaster](15-notification-service/) | 7 ᶜ | 13, 14 | Remontée du COULD le 2026-11-17 (46 points). Les calculs de risque et de projection sont asynchrones : l'utilisateur doit être prévenu. |
| 16 | [Monitoring : sondes de santé et page d'état des services](16-monitoring/) | 8 ᵈ | 04, 15 | Page Monitoring (statuts des services) et routes `/liveness` et `/readiness` sur les cinq services, lues par la page puis par les probes Kubernetes (24). Demande du 2026-11-18. |
| 17 | Taux et obligations | 8 | 08 | Source de taux (Yahoo, gratuit ; FRED reporté), courbe, actualisation, prix, duration. Indépendant du risque. |
| 18 | Options vanilles : payoffs et Black-Scholes | 9 | 11, 17 | Besoin du taux (17) et des dividendes (11). |
| fix-09 | [Navigation automatique et pages d'index de section](fix-09-navigation-automatique/) | — | 18 | Hors feature : le menu du profil et le fil d'Ariane viennent de la source unique `constants/sidebar.tsx`, et chaque titre de section ouvre une page d'index. Livrée le 2026-11-21 (24 points). |
| 19 | Grecques, volatilité implicite et surface | 9 | 18 | Route `options/:symbol` dans `market-service` ; volatilité implicite recalculée par le moteur. |
| 20 | Pricing Monte Carlo et option à barrière | 10 | 14, 18 | Moteur de 14, validé contre Black-Scholes (18). |
| 21 | Produits structurés : décomposition, juste valeur, marge | 10 | 17, 19, 20 | Capital garanti, reverse convertible, autocallable. |
| 22 | [Stress de produit et term sheet](22-stress-produit-term-sheet/) | 10 | 13, 21 | Quatre chocs (marché, volatilité, taux, temps), scénarios de performance et fiche d'un produit enregistré. Replanifiée le 2026-11-30 ; 33 points. |
| 23 | Pipeline CI/CD et images | 11 | — | Voir la note ci-dessous. |
| 24 | Kubernetes, Helm et Argo CD | 11 | 23, 16 | Environnements `dev` / `demo`. |
| 25 | Observabilité : OpenTelemetry, traces, runbooks | 11 | 24 | Trace d’une simulation de bout en bout. ClickHouse seulement si une requête analytique le justifie. |
| 26 | Résilience et soutenance | 12 | 25 | Reprise du worker et des consumers, sauvegarde-restauration, pannes contrôlées, charge, audit sécurité, démo, rapport. |
| 27 | [Portefeuille réel : positions, import et analyse](27-portefeuille-reel/) | — ᵉ | 13, 14 | Saisie ou import des positions d'un vrai portefeuille (PEA, compte-titres), valeur et poids, analyse par les flux de risque et de projection existants. Idée du 2026-11-25 ; 50 points. |
| 28 | [Offres et abonnement : plans, facturation et cadre légal](28-offres-et-abonnement/) | — ᵉ | 27, fix-10 | Plans et limites côté serveur, Stripe, mentions « pas un conseil », CGU, suppression et export du compte. Condition d'un lancement public (avec 24 à 26) ; 89 points, dont résiliation et moyens de paiement. |
| 29 | [fx-service : catalogue des monnaies et taux de change](29-fx-service/) | — ᵉ | 16 | Service dédié (base `fx`, Frankfurter seule source de change) : catalogue des monnaies avec date de début d'historique, taux et taux croisés pour les moteurs. Idée du 2026-11-29 ; 39 points. |
| 30 | [Monnaie de base de l'utilisateur](30-monnaie-de-base/) | — ᵉ | 29, fix-10 | Réglage dans Paramètres, calculs et écrans dans cette monnaie, recalcul des anciens résultats. Suites dessinées : F31 vue deux monnaies, F32 backtest multi-monnaies. Idée du 2026-11-29 ; 71 points. |
| fix-11 | [Honnêteté de l'interface](fix-11-honnetete-interface/) | V2 · 1 | — | Menu sans pages vides, erreur de connexion lisible, prix dans la bonne devise (TD-45, TD-56). 9 points. |
| 31 | [Dashboard réel](31-dashboard-reel/) | V2 · 2 | 13, 15, 21, fix-11 | Première page vue, aujourd'hui vide ; agrégat `GET /api/dashboard`, premiers pas, signaux. 34 points. |
| 32 | [Connexion Google, Apple et clé d'accès](32-connexion-sociale-passkey/) | V2 · 5 | 02 | Barrière d'entrée d'un lancement public ; Apple suppose un environnement déployé. 41 points. |
| 33 | [Synchronisation Powens](33-synchronisation-powens/) | V2 · 8 | 27, 28, 15 (+ 24 pour le webhook) | Positions du PEA et du compte-titres synchronisées en lecture seule, offre Pro. 75 points. |
| 34 | [Assistant IA](34-assistant-ia-conseils/) | V2+ · 10 | 13, 14, 28, 15 | Pistes d'optimisation à tester dans le labo, jamais un ordre d'achat ou de vente ; worker `ai-advisor`, quota Pro. Point juridique à valider (D2). 57 points. |
| 35 | [Serveur MCP](35-serveur-mcp/) | V2+ · 11 | 28, 13, 14, 21 | Connexion d'un assistant par consentement (aucune clé API), outils de lecture et `create_backtest`, offre Pro ; indépendante de la 34. 55 points. |
| 36 | [Crédits à l'usage](36-credits-paiement-usage/) | V2+ · 6b | 28, 34 | Packs prépayés Stripe, registre en ajout seul, prix unitaire unique ; l'abonnement Pro devient plus avantageux dès ~9 €/mois de crédits. 64 points. |
| 37 | [Cadre légal européen](37-cadre-legal-europeen/) | V2 · 6c | 28, 36, 34, 33 | Onze documents publics, acceptations versionnées, aucun traceur non essentiel ; **condition d'un lancement public dans l'UE**, textes validés par un juriste. 43 points. |
| 38 | [Lancement et acquisition](38-lancement-et-acquisition/) | dès maintenant (T-01, T-02) puis V2+ | — | Plan de promotion (cible, canaux, entonnoir, calendrier) ; landing et liste d'attente tout de suite, démo sans compte, lien de partage, parrainage hors périmètre (feature 40). 58 points. |
| 39 | [Frais et fiscalité (France)](39-frais-et-fiscalite/) | V3 · 1 | 08, 11, fix-10 (27 pour la plus-value latente) | Réglages fiscaux dans Paramètres, résultat après impôt, comparateur PEA / compte-titres ; barème versionné validé par un spécialiste. 61 points. |
| 40 | [Parrainage](40-parrainage/) | après 36 et 37 | 36, 37 | Code et lien de parrainage, page de saisie après l'inscription, checklist du filleul (10 jours), progression par filleul, récompense en crédits. 33 points. |
| 41 | [Administration des utilisateurs en lot](41-admin-utilisateurs-lot/) | après 28 et 36 | 04, 28, 36 | Sélection multiple d'utilisateurs : e-mail vérifié, réinitialisation, suppression, cadeaux de mois de Pro et de crédits, tracés et révocables. 63 points. |
| 43 | [Journal d'audit](43-journal-audit/) | avant 35, 41 et 42 (lot 2) | 04 | Une table et un service d'audit partagés, route et page de lecture administrateur. 13 points. |
| 45 | [Tableau de bord administrateur](45-dashboard-admin/) | après 31 et 16 | 04, 16 (blocs : 28, 36, 38, 40, 42, 43) | Récap pour les administrateurs : chiffres clés, courbes, abonnés, entonnoir, services, points à surveiller. 43 points. |
| 42 | [Logs et exploitation](42-logs-et-exploitation/) | lot 1 tout de suite, lot 2 après 24 | 16 (lot 1), 24 (lot 2) | Logs JSON corrélés, Loki, onglet Logs dans Monitoring, redémarrage par l'API Kubernetes. 61 points. |

ᶜ hors « Roadmap annuelle » : notifications remontées du COULD le 2026-11-17, avant la feature 16.
ᵈ hors « Roadmap annuelle » : demande du 2026-11-18 ; la page Monitoring (squelette vide depuis la 04) et les sondes `/liveness` / `/readiness` passent avant les taux et obligations.

ᶠ hors « Roadmap annuelle » : revue « client » du 2026-12-08 et demandes du même jour (connexion sociale et passkey, synchronisation Powens). Maquettes dessinées dans les sections Figma `756:26914` (31), `764:28137` (32 et 33).

ᵉ hors « Roadmap annuelle » : idées du 2026-11-25 (portefeuille réel, offre payante pour un lancement public) et du 2026-11-29 (monnaie de base). Maquettes dessinées pour 29 et 30 (section Figma `741:26537`) ; 27 et 28 sans maquette (écrans à dessiner avant le code).

**Extensions (COULD, hors chemin critique)** : delta-hedging (après 21), optimisation minimale Max Sharpe / min variance (après 13), objectifs financiers et taux de retrait (après 14), paper trading, notifications (types Paper trading, Rapports et Optimisation, préférences, e-mail), profils de clients fictifs, marché simulé (bonus).

**CI/CD (23)** : aucune dépendance fonctionnelle, donc libre d’être avancée. Les moteurs de pricing (18 à 22) sont les plus lourds en tests ; un pipeline qui exécute `bun test` et `tsc` à chaque PR avant la 18 les protégerait. Décision à prendre par l’utilisateur ; l’ordre ci-dessus garde le mois 11 d’origine.

## V2 : ordre de priorité (décidé le 2026-12-08)

La V2 fait passer Azimut d'un laboratoire où l'on décrit son portefeuille à un produit utilisable par un client : il s'y connecte facilement, y retrouve son vrai portefeuille, le voit synchronisé, et peut payer. Priorité = ce qui retire d'abord les défauts visibles, ensuite ce qui débloque le lancement, enfin ce qui est le plus coûteux.

| Rang | Feature | Pourquoi ce rang | Points |
| --- | --- | --- | --- |
| 0 | 38 Landing et liste d'attente (T-01, T-02) | Sans dépendance : démarre tout de suite et alimente la bêta ; le reste de la 38 suit la V2. | 11 |
| 1 | fix-11 Honnêteté de l'interface | Défauts visibles dès la première minute, coût minimal. | 9 |
| 2 | 31 Dashboard réel | Première page vue ; tout son contenu existe déjà. | 34 |
| 2c | 45 Tableau de bord administrateur | Utile dès la bêta pour piloter ; ses blocs s'allument à mesure que les features livrent leurs données. | 43 |
| 2b | 42 Logs et exploitation (lot 1 : logs) | Aucun prérequis lourd (seulement la page Monitoring existante) : chaque bug suivant se diagnostique plus vite ; le lot 2 (redémarrage) suit la 24. | 37 puis 24 |
| 3 | 23 Pipeline CI/CD et images | Sans image, ni démo ni déploiement ; libre de toute dépendance. | — |
| 4 | 27 Portefeuille réel | Fait passer de la simulation à l'outil utilisé sur son vrai PEA. | 50 |
| 5 | 32 Connexion Google, Apple, passkey | Barrière d'entrée ; Google et passkey testables en local. | 41 |
| 6 | 29 puis 30 Monnaie de base | Un abonné ne doit pas lire un `$` faux. | 110 |
| 7 | 28 Offres et abonnement | Rend l'application payable ; exige 27. | 89 |
| 7a | 37 Cadre légal européen | À livrer avant d'ouvrir 28 et 36 au public ; les textes dépendent d'un juriste et des informations de l'éditeur. | 48 |
| 7b | 36 Crédits à l'usage | Paiement à l'acte pour qui refuse l'abonnement ; exige 28, et 34 pour le conseil IA (sinon débit des backtests seul). | 64 |
| 7c | 40 Parrainage | Récompense en crédits : exige 36 (registre) et 37 (information du filleul). | 33 |
| 7d | 43 Journal d'audit | Partagé par 35, 41 et 42 (lot 2) : à faire avant eux, évite trois tables différentes. | 13 |
| 7e | 41 Administration des utilisateurs en lot | Utile dès la bêta (testeurs, comptes à nettoyer) ; les cadeaux exigent 28 et 36, les actions en lot sont libres. | 63 |
| 8 | 24 puis 25, 26 Déploiement | Condition du lancement public et du webhook de la 33. | — |
| 9 | 33 Synchronisation Powens | Le plus coûteux et le plus dépendant (27, 28, URL publique). | 69 |
| 10 | 34 Assistant IA | Valeur Pro forte, mais exige le risque (13), l'offre (28) et un cadrage juridique. | 57 |
| 11 | 35 Serveur MCP | Argument Pro pour utilisateurs avancés ; dépend de l'offre (28) et de l'autorisation par consentement. | 55 |

Jalon **V2** = fix-11, 31, 27, 32, 28, 33 ; les features 34 et 35 (IA et MCP, offre Pro) suivent la V2 (et le déploiement 23 à 24 qui les porte). Le moteur de calcul est gelé : aucune de ces features n'ajoute de calcul financier.

## Journal des décisions structurantes

| Date | Décision | Trace |
| --- | --- | --- |
| 2026-10-26 | Le calcul de backtest quitte `core-backend` pour un worker Kafka dédié (`backtest-engine`, issu du renommage de `matching-engine`) ; le plan initial le gardait synchrone dans l’API. | `abcbb28`, [05](05-strategy-lab-mvp/) |
| 2026-10-27 | Conventions d’architecture écrites dans des `AGENTS.md` par dossier ; `core-backend` devient la référence. | `a0e982d` |
| 2026-10-28 | Les données de marché sortent dans `market-service`, appelé uniquement via le proxy de `core-backend`. | `5a3632d`, [06](06-market-service/) |
| 2026-10-29 | Pivot : de la bourse simulée au laboratoire de portefeuille ; carnet d’ordres et matching engine deviennent un bonus. | `5f0890c`, [07](07-strategy-lab-cloture/) |
| 2026-10-30 | Messages Kafka compressés en GZIP (limite de 1 Mo du broker). | `e87fdcc` |
| 2026-10-30 | Aide contextuelle ajoutée hors roadmap annuelle : chaque donnée calculée affichée porte une explication (à quoi elle sert, comment elle est calculée). | [09](09-aide-contextuelle/) |
| 2026-11-03 | Cap « structureur » : la roadmap des mois 5 à 10 passe de l’optimisation et du reporting à la structuration (taux, obligations, options, produits structurés, term sheet). Optimisation, paper trading, notifications et profils de clients passent en COULD ; CI/CD, Kubernetes, Helm et GitOps (mois 11-12) sont conservés. | [README racine](../README.md#structuration--taux-options-et-produits-structurés) |
| 2026-11-17 | Les notifications quittent le COULD : service dédié `notification-service` avec sa propre base (exception à « core-backend seul écrivain en base »), alimenté par `notification.requested` publié par core-backend, flux SSE ; les features 15 à 24 deviennent 16 à 25. | [15](15-notification-service/), `4373b83` |
| 2026-11-18 | Une feature Monitoring prend le numéro 16 (page admin d'état des services, limitée aux statuts) ; les features 16 à 25 deviennent 17 à 26. Routes `/liveness` et `/readiness` sur les cinq services, qui remplacent `/health` ; Kubernetes (24) les consomme au lieu de les écrire. | [16](16-monitoring/) |
| 2026-11-21 | Les correctifs hors feature ont leur dossier `roadmap/fix-NN-<slug>/`, numéroté à part ; `fix-01` à `fix-08` rétro-documentés, `fix-09` (navigation automatique) planifié après la feature 18. | [fix-09](fix-09-navigation-automatique/) |
| 2026-11-25 | Deux features hors roadmap annuelle : 27 (portefeuille réel, saisie et import, analyse par les moteurs existants) et 28 (offres et abonnement, pour un lancement public). L'agrégateur de comptes (DSP2) est repoussé après elles ; la projection Monte Carlo n'est pas refaite (feature 14), elle s'appuie sur un backtest créé depuis le portefeuille. | [27](27-portefeuille-reel/), [28](28-offres-et-abonnement/) |
| 2026-11-29 | Monnaie de base de l'utilisateur : nouveau service `fx-service` avec sa base `fx` (catalogue des monnaies seulement, taux lus en direct), Frankfurter seule source de change (Yahoo ne couvre pas toutes les monnaies) ; les calculs tournent dans la monnaie de base et un changement de monnaie recalcule les anciens résultats. Vue deux monnaies (F31) et backtest multi-monnaies (F32) dessinées, planifiées plus tard. | [29](29-fx-service/), [30](30-monnaie-de-base/) |
| 2026-12-08 | Revue « client » : fix-11 et le Dashboard réel (31) passent en premier ; la connexion Google, Apple et passkey (32) et la synchronisation Powens (33, offre Pro) sont ajoutées ; la V2 est un jalon (fix-11, 31, 27, 32, 28, 33) avec l'ordre ci-dessus. Les pages Optimisation, Paper trading et Rapports quittent le menu tant qu'elles sont vides. | [fix-11](fix-11-honnetete-interface/), [31](31-dashboard-reel/), [32](32-connexion-sociale-passkey/), [33](33-synchronisation-powens/) |
| 2026-12-08 | Deux features Pro ajoutées après la V2 : 34 (assistant IA qui propose des pistes d'optimisation à tester ; worker Kafka `ai-advisor`, jamais de recommandation d'achat ou de vente nominative, point juridique à valider) et 35 (serveur MCP sur core-backend, jeton personnel haché, lecture par défaut, un seul outil d'écriture). | [34](34-assistant-ia-conseils/), [35](35-serveur-mcp/) |
| 2026-12-08 | Feature 36 : paiement à l'usage par crédits prépayés, prix unitaire unique (aucune remise de volume), débit atomique et idempotent, l'abonné Pro ne dépense rien ; la grille est conçue pour que Pro soit plus avantageux dès environ 9 € de crédits par mois. Prix et marges à mesurer en T-01. | [36](36-credits-paiement-usage/) |
| 2026-12-08 | Crédits (36) : pas de remboursement des crédits non utilisés, expiration à 12 mois, sauf rétractation légale de 14 jours sans crédit consommé. Feature 37 : cadre légal européen, textes validés par un juriste, aucun traceur non essentiel. Feature 38 : plan de lancement, acquisition organique d'abord, publicité seulement après preuve économique, landing et liste d'attente immédiates. | [36](36-credits-paiement-usage/), [37](37-cadre-legal-europeen/), [38](38-lancement-et-acquisition/) |
| 2026-12-09 | Promotion continue : on annonce chaque feature livrée (journal public, une publication par semaine) au lieu d'attendre un produit fini ; la liste d'attente et la landing démarrent avant la V2 ; ajout à la définition de terminé. | [38](38-lancement-et-acquisition/) |
| 2026-12-09 | Feature 39 : fiscalité française (impôt simulé, jamais conseil fiscal) ; l'utilisateur déclare ses réglages dans Paramètres > Fiscalité ; engine pur, barème versionné et validé par un spécialiste, résultats nouveaux nullables. | [39](39-frais-et-fiscalite/) |
| 2026-12-09 | Nom de marque : **Azimut** (remplace « MarketFlow » dans toutes les maquettes). Maquettes du Dashboard (31) et de la sidebar (fix-11) **validées** : ces deux features peuvent être codées ; les autres maquettes restent proposées. |
| 2026-12-09 | Résiliation et moyens de paiement : intégrés à la feature 28 (lot 6, T-13 à T-23, 89 points au total) au lieu d'une feature séparée ; écrans `59` à `59.5` dans la section Figma de la 28. Une offre payante ne s'ouvre pas sans résiliation simple. |
| 2026-12-09 | Maquettes de la feature 28 (offres, légal, résiliation, moyens de paiement) **validées** ; elle peut être codée. Feature 45 ajoutée : tableau de bord administrateur (récap de l'application). |

## Conventions communes

S’appliquent à tous les dossiers ; les `TASKS.md` y renvoient au lieu de les répéter.

### Correctifs `fix-NN`

Un correctif ou un ajustement hors feature a son dossier `roadmap/fix-NN-<slug>/` (`README.md`, `US.md`, `TASKS.md`), numéroté **indépendamment** des features, dans l'ordre chronologique (`fix-01`, `fix-02`…). Dans l'index, il se place **juste après la feature livrée avant lui** (ligne `fix-NN`, colonnes Mois et PR à `—`). Les `fix-01` à `fix-08` ont été reconstitués a posteriori (2026-11-21) d'après `git log` : seuls les commits `fix(...)`, `ci:` correctifs sont classés ; le suivi `docs(roadmap)` et `docs(tech-debt)` n'y figure pas.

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
- **À la clôture d'une feature visible par l'utilisateur** : une entrée du journal public « Nouveautés » (feature 38, T-13) avec date, bénéfice en une phrase et capture, et l'annonce correspondante dans les canaux ouverts.
