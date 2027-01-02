# Cahier de recettes

Registre de C2.3.1. Il couvre les fonctions livrées : chaque ligne renvoie aux critères d'acceptation de sa feature (`US.md`), dit le résultat attendu et le scénario qui le vérifie. Les scénarios `*.e2e.ts` sont dans [`apps/web/e2e/`](../../apps/web/e2e/), les autres tests dans le dossier `test/` de chaque application.

## Plan

| Niveau | Quoi | Quand |
| --- | --- | --- |
| Fonctionnel | Parcours complets dans un navigateur, sur une stack jetable à cours fixes (`bun run e2e`) | À chaque PR qui touche du code |
| Structurel | Tests unitaires, typage, migrations sur base vide, images | À chaque PR, selon les fichiers modifiés |
| Sécurité | Accès refusés, limites de débit, failles et secrets | À chaque PR |
| Manuel | Lignes marquées `manuel`, jouées à la main sur la version candidate | Avant chaque version |

Un scénario en échec ouvre une fiche dans [`anomalies.md`](anomalies.md), et la version attend sa correction.

## Exécutions

| Date | Version | Portée | Résultat |
| --- | --- | --- | --- |
| 2026-12-11 | PR #38 (CI 48794356496) | Parcours E2E | 38 réussis, 0 échec |
| 2026-12-22 | `8d162b2`, en local | Tests unitaires des onze espaces de travail | 906 réussis, 0 échec, 49 ignorés (base éteinte) |
| 2026-12-22 | `907ea8c`, en local | Parcours E2E, puis tests sur une vraie base (core-backend, notification-service) | E2E : 38 réussis, 0 échec ; base : 328 réussis, 0 ignoré |
| 2027-01-02 | PR #48, en local | Parcours E2E, reprise après panne (S-05) | E2E : 38 réussis, 0 échec ; aucun résultat perdu ni doublé |
| 2027-01-02 | `1a93487`, cluster local | Restauration (S-06), accès à Kafka (X-09) | Deux bases identiques ; accès refusés |

À COMPLÉTER : première recette manuelle complète, jouée sur une version taguée.

## Recette fonctionnelle

| N° | Fonction | Attendu | Scénario |
| --- | --- | --- | --- |
| F-01 | Compte et session ([V1-02](../../roadmap/v1-02-authentification-et-layout/US.md)) | Page protégée redirigée, connexion puis retour, identifiants refusés expliqués, déconnexion | `auth.e2e.ts` |
| F-02 | Marché ([V1-03](../../roadmap/v1-03-marche/US.md)) | Liste, recherche et fiche d'un symbole | `market.e2e.ts` |
| F-03 | Backtest ([V1-05](../../roadmap/v1-05-strategy-lab-mvp/US.md), [V1-07](../../roadmap/v1-07-strategy-lab-cloture/US.md)) | Création, calcul terminé, résultat affiché, relance | `backtest.e2e.ts` |
| F-04 | Portefeuille pondéré et comparaison ([V1-08](../../roadmap/v1-08-portfolio-v1/US.md)) | Deux backtests comparés côte à côte | `backtest.e2e.ts`, `allocation-field.test.tsx` |
| F-05 | Aide sur les données ([V1-09](../../roadmap/v1-09-aide-contextuelle/US.md)) | Panneau ouvert et fermé au clavier, focus rendu au libellé | `manuel` |
| F-06 | Langue et thème ([V1-10](../../roadmap/v1-10-internationalisation/US.md)) | Bascule FR / EN et clair / sombre, conservée | `settings.test.tsx`, `messages.test.ts`, `manuel` |
| F-07 | Dividendes et change ([V1-11](../../roadmap/v1-11-dividendes-splits-devise/US.md)) | Rendement décomposé, dividendes listés | `dividends.test.tsx`, `manuel` |
| F-08 | Dates de départ ([V1-12](../../roadmap/v1-12-robustesse-dates-de-depart/US.md)) | Lot de backtests, fenêtres glissantes | `batch.test.tsx`, `rolling-windows.test.tsx`, `manuel` |
| F-09 | Risque ([V1-13](../../roadmap/v1-13-risk-engine/US.md)) | Corrélations, VaR et contributions après un backtest | `backtest.e2e.ts`, `risk.test.tsx` |
| F-10 | Projection ([V1-14](../../roadmap/v1-14-projection-monte-carlo/US.md)) | Éventail et probabilité de perte par horizon | `projection.test.tsx`, `manuel` |
| F-11 | Notifications ([V1-15](../../roadmap/v1-15-notification-service/US.md)) | Notification reçue à la fin d'un backtest, marquée comme lue | `notifications.e2e.ts` |
| F-12 | Monitoring ([V1-16](../../roadmap/v1-16-monitoring/US.md)) | Une carte par service pour l'administrateur, accès refusé aux autres | `monitoring.e2e.ts` |
| F-13 | Taux et obligations ([V1-17](../../roadmap/v1-17-taux-et-obligations/US.md)) | Courbe affichée, zéro-coupon calculé, maturité hors bornes refusée | `rates.e2e.ts` |
| F-14 | Options ([V1-18](../../roadmap/v1-18-options-vanilles/US.md)) | Calculateur prérempli depuis un symbole, prix affiché, spot vide refusé | `options.e2e.ts` |
| F-15 | Volatilité implicite ([V1-19](../../roadmap/v1-19-grecques-volatilite-implicite/US.md)) | Chaîne calculée et filtrée, échec expliqué pour un symbole inconnu | `options.e2e.ts` |
| F-16 | Pricing Monte Carlo ([V1-20](../../roadmap/v1-20-pricing-monte-carlo-barriere/US.md)) | Prix, convergence et écart à Black-Scholes | `options.e2e.ts` |
| F-17 | Produits structurés ([V1-21](../../roadmap/v1-21-produits-structures/US.md)) | Produit valorisé, enregistré, retrouvé, supprimé | `structured.e2e.ts` |
| F-18 | Stress et term sheet ([V1-22](../../roadmap/v1-22-stress-produit-term-sheet/US.md)) | Fiche d'un produit enregistré : synthèse, stress, performance | `structured.e2e.ts` |
| F-19 | Navigation ([V1-fix-09](../../roadmap/v1-fix-09-navigation-automatique/US.md), [V2-fix-01](../../roadmap/v2-fix-01-honnetete-interface/US.md)) | Pages d'index, fil d'Ariane, aucune page vide au menu | `navigation.e2e.ts` |
| F-20 | Paramètres ([V1-fix-10](../../roadmap/v1-fix-10-parametres-profil/US.md)) | Profil renommé, préférences conservées, données réinitialisées | `settings.e2e.ts` |
| F-21 | Maintenance ([V1-fix-11](../../roadmap/v1-fix-11-ecran-maintenance/US.md)) | Écran affiché pendant la panne, retiré au retour | `maintenance.test.tsx`, `manuel` |
| F-22 | Téléphone | Menu replié utilisable, aucun débordement horizontal | `mobile.e2e.ts` |

## Recette structurelle

| N° | Contrôle | Attendu | Scénario |
| --- | --- | --- | --- |
| S-01 | Reproductibilité du calcul | Même demande, même résultat | `backtest.engine.test.ts` |
| S-02 | Message rejoué | Aucun doublon | `backtest.repository.test.ts`, `notification.service.test.ts` |
| S-03 | Migrations | Rejouées sur une base vide | Job `migrations` |
| S-04 | Typage, lint et règles du dépôt | Aucun échec | Job `verify` |
| S-05 | Reprise après panne | Retard rattrapé sans doublon | `manuel` : `bun run resilience`, `bun run chaos` ([mesures](../resilience.md)) |
| S-06 | Restauration d'une sauvegarde | Contenu identique, table par table | `manuel` ([procédure](../../deploy/README.md#sauvegarder-et-restaurer)) |
| S-07 | Alerte d'une panne | Un seul message, puis un retour à la normale | `manuel` : `bun run alerts` |

## Recette de sécurité

| N° | Contrôle | Attendu | Scénario |
| --- | --- | --- | --- |
| X-01 | Requête sans session | 401 | `backtest.routes.test.ts` et autres `*.routes.test.ts` |
| X-02 | Ressource d'un autre utilisateur | 403 | `portfolio.service.test.ts`, `backtest.service.test.ts` |
| X-03 | Compte standard sur une page d'administration | Refus | `admin.middleware.test.ts`, `monitoring.e2e.ts` |
| X-04 | Identité usurpée par un en-tête | Valeur écrasée par la session | `proxy.test.ts` |
| X-05 | Trop de tentatives de connexion | 429 | `rate-limit.middleware.test.ts` |
| X-06 | Service interne appelé sans clé | 401 | `internal-auth.middleware.test.ts` |
| X-07 | Failles et secrets | Aucune faille HIGH ou CRITICAL corrigeable | Jobs `security` et `build` |
| X-08 | Image Docker | Aucun `.env`, utilisateur non root | Job `build` |
| X-09 | Kafka sans identifiant ou sans droit | Refus du broker | `manuel` ([relevé](../../deploy/README.md#accès-à-kafka)) |
