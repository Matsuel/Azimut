# V3-09 · Tableau de bord administrateur : le récap de l'application

- **Statut** : Planifiée
- **Roadmap** : hors « Roadmap annuelle » — demande du 2026-12-09
- **Période** : le lot 1 ne dépend que de features livrées (V1-04, V1-16) et peut démarrer à tout moment ; les blocs s'enrichissent avec les features suivantes
- **Branche / PR** : `feat/v3-09-dashboard-admin`
- **Points** : 43 (MUST 27, SHOULD 16) — prévus
- **Maquettes** : section Figma `816:34085` (proposées, à valider, dessinées le 2026-12-09) : `60 · Administration · Tableau de bord` (`816:34086`), `60.1 · chargement` (`816:34807`), `60.2 · sources non disponibles` (`816:35528`)
- **Écrans modifiés** : sidebar, groupe Administration : entrée « Tableau de bord » en première position (page d'arrivée d'un administrateur) — dessinée, et ajoutée à la sidebar des écrans admin 56, 57 et 58
- **Dépend de** : V1-04 (rôle administrateur), V1-16 (état des services). Blocs optionnels selon les features livrées : V2-02 (abonnements), V2-10 (crédits), V3-02 (entonnoir), V3-04 (parrainage), V3-06 (erreurs de logs), V3-07 (journal d'audit), V2-08 (coût de l'IA).

## Objectif

Un administrateur ouvre une page et voit en une minute ce qui se passe : combien d'utilisateurs, combien sont actifs, ce qu'ils font (backtests, taux d'échec), combien paient, si les services tiennent, et ce qui demande son attention. Aucune donnée personnelle : seulement des totaux et des courbes.

## Comment

Un service de core-backend agrège les données du domaine avec Prisma (`count`, `groupBy`, jamais de SQL à la main) et renvoie une vue unique pour une période (7, 30 ou 90 jours) : chiffres clés avec écart à la période précédente, séries journalières, entonnoir, répartition des offres, services, alertes et dernières actions. Pour que la page reste rapide quand les données grossissent, un **instantané quotidien** (`DailyMetric`) est écrit chaque nuit ; la période en cours est complétée à la demande, avec un cache de 60 s. Chaque bloc dont la source n'existe pas encore (abonnements avant la V2-02, crédits avant la V2-10…) répond « non disponible » et le web affiche un tiret, jamais un zéro trompeur. Le web affiche ; il ne calcule ni total ni taux.

## Décisions

| # | Décision | Raison | Où |
| --- | --- | --- | --- |
| D1 | Une seule route d'agrégation par période, réponse validée par un contrat | Un seul chiffre par valeur, partagé par tout client futur. | `US.md` |
| D2 | Instantané quotidien en base plus complément à la demande | Rapide à grande échelle, exact pour la journée en cours. | `US.md` |
| D3 | Aucune donnée personnelle : totaux et courbes, jamais d'e-mail ni d'identifiant affiché | RGPD (V3-01) ; l'administrateur n'a pas besoin d'identifier quelqu'un ici. | `US.md` |
| D4 | Un bloc dont la source manque affiche « non disponible », pas 0 | Ne pas mentir ; permet de livrer la page avant les autres features. | `US.md` |
| D5 | « Actif » = au moins un backtest lancé ou une connexion dans les 7 jours ; définition écrite et affichée | Un chiffre sans définition ne se discute pas. | `US.md` |
| D6 | Revenu mensuel récurrent (MRR) estimé depuis les abonnements Stripe actifs, sans les mois offerts ni les crédits | Un seul chiffre simple ; les crédits ont leur propre ligne. | `US.md` |

## Écarts au plan

Révision du 2026-12-22 : plan comparé au code. T-03 (8 points) découpée : les actifs partent dans T-10, car une session est supprimée à la déconnexion ou à l'expiration et le passé ne se recalcule pas. T-07 (8 points) découpée : T-11 affiche abonnements, crédits et entonnoir, qu'aucune tâche web ne couvrait (US-02). Deux lots : le récap de base, puis les blocs qui attendent d'autres features. L'entonnoir vient de V3-02 (T-06), sans second calcul. Corrigé : les notifications ne sont pas dans la base de core-backend. Total inchangé : 43 points.

## Bilan

Clôture seulement.
