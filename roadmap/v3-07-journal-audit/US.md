# V3-07 · Journal d'audit — User stories

> Sources : demande du 2026-12-09 (audit de la roadmap) ; `roadmap/v1-27-feature-flags/` (D7), `roadmap/v2-02-offres-et-abonnement/` (T-14), `roadmap/v2-09-serveur-mcp/`, `roadmap/v3-05-admin-utilisateurs-lot/`, `roadmap/v3-06-logs-et-exploitation/`.

## Point de départ

| Couche | Existant | Manque |
| --- | --- | --- |
| `apps/core-backend` | Rôle administrateur, `requireAdmin` (routes Monitoring) ; actions sensibles seulement logguées | Table et service d'audit, écriture par les actions existantes |
| `packages/contracts` | Contrats des routes | Constantes d'actions, schéma des détails |
| `apps/web` | Page Monitoring ; Utilisateurs n'a qu'un en-tête | Page Journal d'audit |

## Hors périmètre

Export du journal vers un outil externe, alertes sur actions sensibles.

---

## Lot 1. Tracer et lire

#### US-01 · Tracer les actions sensibles — MUST

**En tant qu'**administrateur, **je veux** que chaque action sensible soit enregistrée **afin de** savoir qui a fait quoi.

Critères d'acceptation :
- [ ] Une ligne par action : acteur (identifiant), action (constante), cible, détails sans donnée personnelle, horodatage UTC, `requestId` quand il existe (D3, D4).
- [ ] Ajout seul : aucune route ni requête ne modifie ou ne supprime une ligne (D2) ; purge à 12 mois par tâche planifiée.
- [ ] Les actions sensibles déjà livrées écrivent dans le journal ; une ligne reste après la suppression du compte de son acteur.

Tâches : T-01, T-05.

#### US-02 · Consulter le journal — MUST

**En tant qu'**administrateur, **je veux** filtrer et lire le journal **afin d'**enquêter sur un incident.

Critères d'acceptation :
- [ ] Route administrateur avec filtres (acteur, action, cible, période) et pagination ; page `58` avec tableau et détail d'une ligne.
- [ ] Accès refusé sans rôle administrateur.

Tâches : T-02, T-03, T-04.

---

## Récapitulatif

| US | Titre | Priorité | Lot | Couches |
| --- | --- | --- | --- | --- |
| US-01 | Tracer les actions sensibles | MUST | 1 | core-backend, contracts |
| US-02 | Consulter le journal | MUST | 1 | core-backend, web |
