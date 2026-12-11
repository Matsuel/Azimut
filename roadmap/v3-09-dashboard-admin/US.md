# V3-09 · Tableau de bord administrateur — User stories

> Sources : demande du 2026-12-09, `roadmap/v1-16-monitoring/` (état des services), `roadmap/v3-07-journal-audit/`, `roadmap/v3-06-logs-et-exploitation/`, `roadmap/v3-02-lancement-et-acquisition/` (entonnoir).

## Point de départ

| Couche | Existant | Manque |
| --- | --- | --- |
| `apps/core-backend` | Tables du domaine (utilisateurs, backtests, notifications), sondes de santé (V1-16) | Service d'agrégation, instantané quotidien, route |
| `packages/contracts` | `MonitoringServicesResponse` | Contrat de la vue d'ensemble |
| `apps/web/src/features/monitoring` | Page Monitoring | Page Tableau de bord, graphiques |

## Hors périmètre

Export des statistiques, alertes par e-mail, rapports programmés, tableaux personnalisables, données par utilisateur (page Utilisateurs, V3-05).

---

## Lot 1. Le récap

#### US-01 · Voir l'état de l'application d'un coup d'œil — MUST

**En tant qu'**administrateur, **je veux** des chiffres clés et leur évolution **afin de** savoir si l'application se porte bien.

Critères d'acceptation :
- [ ] Période au choix (7, 30, 90 jours) ; chiffres clés : utilisateurs, nouveaux inscrits, actifs (D5), backtests lancés, taux d'échec ; chacun avec l'écart à la période précédente.
- [ ] Courbes journalières des inscriptions et des backtests ; la définition de « actif » est visible.
- [ ] Un bloc sans source affiche « non disponible » (D4) ; aucune donnée personnelle (D3).

Tâches : T-01, T-02, T-03, T-06, T-07, T-09.

#### US-02 · Suivre les abonnements et l'argent — SHOULD

**En tant qu'**administrateur, **je veux** voir les abonnés et les crédits **afin de** mesurer l'activité payante.

Critères d'acceptation :
- [ ] Répartition gratuit, Pro, Pro offert ; MRR estimé (D6) ; crédits vendus et dépensés ; paiements refusés.
- [ ] Entonnoir visiteurs, inscrits, premier backtest, abonnés (V3-02) et conversion du parrainage (V3-04), quand ces features existent.

Tâches : T-04, T-05.

#### US-03 · Repérer ce qui demande mon attention — SHOULD

**En tant qu'**administrateur, **je veux** une liste de points à surveiller et l'activité récente **afin d'**agir vite.

Critères d'acceptation :
- [ ] Services en défaut, échecs de backtest, erreurs de logs, paiements refusés, comptes non vérifiés depuis plus de 7 jours : chacun avec son compteur et un lien vers la page concernée.
- [ ] Dernières actions du journal d'audit (V3-07) : acteur, action, cible, sans détail sensible.

Tâches : T-08.

---

## Récapitulatif

| US | Titre | Priorité | Lot | Couches |
| --- | --- | --- | --- | --- |
| US-01 | Voir l'état de l'application d'un coup d'œil | MUST | 1 | core-backend, web |
| US-02 | Suivre les abonnements et l'argent | SHOULD | 1 | core-backend |
| US-03 | Repérer ce qui demande mon attention | SHOULD | 1 | core-backend, web |
