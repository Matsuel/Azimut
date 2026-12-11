# V3-07 · Journal d'audit — User stories

> Sources : demande du 2026-12-09 (audit de la roadmap) ; `roadmap/v2-09-serveur-mcp/`, `roadmap/v3-05-admin-utilisateurs-lot/`, `roadmap/v3-06-logs-et-exploitation/`.

## Point de départ

| Couche | Existant | Manque |
| --- | --- | --- |
| `apps/core-backend` | Rôle administrateur, `requireAdmin` | Table et service d'audit |
| `packages/contracts` | Contrats des routes | Constantes d'actions, schéma des détails |
| `apps/web` | Pages d'administration (Monitoring, Utilisateurs) | Page Journal d'audit |

## Hors périmètre

Export du journal vers un outil externe, alertes sur actions sensibles.

---

## Lot 1. Tracer et lire

#### US-01 · Tracer les actions sensibles — MUST

**En tant qu'**administrateur, **je veux** que chaque action sensible soit enregistrée **afin de** savoir qui a fait quoi.

Critères d'acceptation :
- [ ] Une ligne par action : acteur (identifiant), action (constante), cible, détails sans donnée personnelle, horodatage UTC, `requestId` (D3, D4).
- [ ] Ajout seul : aucune route ni requête ne modifie ou ne supprime une ligne (D2) ; purge à 12 mois par tâche planifiée.

Tâches : T-01.

#### US-02 · Consulter le journal — MUST

**En tant qu'**administrateur, **je veux** filtrer et lire le journal **afin d'**enquêter sur un incident.

Critères d'acceptation :
- [ ] Route administrateur avec filtres (acteur, action, cible, période) et curseur ; page `58` avec tableau et détail d'une ligne.
- [ ] Accès refusé sans rôle administrateur.

Tâches : T-02, T-03, T-04.

---

## Récapitulatif

| US | Titre | Priorité | Lot | Couches |
| --- | --- | --- | --- | --- |
| US-01 | Tracer les actions sensibles | MUST | 1 | core-backend, contracts |
| US-02 | Consulter le journal | MUST | 1 | core-backend, web |
