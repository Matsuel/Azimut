# 43 · Journal d'audit des actions sensibles

- **Statut** : Planifiée
- **Roadmap** : hors « Roadmap annuelle » — trou repéré le 2026-12-09 : les features 35, 41 et 42 en ont chacune besoin
- **Période** : avant 35, 41 et 42 (lot 2)
- **Branche / PR** : `feat/43-journal-audit`
- **Points** : 13 (MUST 13, SHOULD 0) — prévus
- **Maquettes** : section Figma `804:33325` (proposées, à valider, dessinées le 2026-12-09) : `58 · Administration · Journal d'audit` (`804:33326`), `58.1 · Détail d'une ligne` (`804:33867`)
- **Écrans modifiés** : sidebar, groupe Administration : entrée « Journal d'audit » — à dessiner
- **Dépend de** : 04 (rôle administrateur). Utilisé par 35 (autorisations MCP), 41 (cadeaux, suppressions, réinitialisations) et 42 (redémarrage).

## Objectif

Une seule table et un seul service pour tracer qui a fait quoi, sur qui et quand : actions d'administration et actions sensibles d'un utilisateur. Chaque feature écrit dans ce journal ; un administrateur le lit depuis une page.

## Comment

Modèle `AuditLog` en ajout seul dans core-backend : acteur (identifiant, jamais l'e-mail), action (constante nommée), cible, détails (JSON validé par zod, sans donnée personnelle), horodatage UTC, `requestId`. Un service unique l'écrit dans la même transaction que l'action quand c'est possible. Une route administrateur le lit avec filtres et curseur. Purge à 12 mois (à confirmer avec le conseil juridique, 37).

## Décisions

| # | Décision | Raison | Où |
| --- | --- | --- | --- |
| D1 | Un seul journal partagé, pas un par feature | Évite trois tables et trois écrans différents. | `README.md` |
| D2 | Ajout seul : aucune modification ni suppression par l'application, purge par tâche planifiée | Un journal modifiable ne prouve rien. | `US.md` |
| D3 | Identifiants seulement dans les lignes, jamais d'e-mail ni de secret | RGPD (37) ; l'export de compte (37) les retrouve. | `US.md` |
| D4 | Actions en constantes (`GRANT_CREATED`, `USER_DELETED`, `SERVICE_RESTARTED`, `MCP_GRANT_CREATED`…) définies dans `packages/contracts` | Un seul endroit, producteur et lecteur d'accord. | `US.md` |

## Écarts au plan

Aucun (planification).

## Bilan

Clôture seulement.
