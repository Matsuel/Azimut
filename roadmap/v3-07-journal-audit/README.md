# V3-07 · Journal d'audit des actions sensibles

- **Statut** : Planifiée
- **Roadmap** : hors « Roadmap annuelle » — trou repéré le 2026-12-09 : les features V2-07, V2-09, V3-05 et V3-06 en ont chacune besoin
- **Période** : avant V2-07, V2-09, V3-05 et V3-06 (lot 2)
- **Branche / PR** : `feat/v3-07-journal-audit`
- **Points** : 16 (MUST 16, SHOULD 0) — prévus
- **Maquettes** : section Figma `804:33325` (proposées, à valider, dessinées le 2026-12-09) : `58 · Administration · Journal d'audit` (`804:33326`), `58.1 · Détail d'une ligne` (`804:33867`)
- **Écrans modifiés** : sidebar, groupe Administration : entrée « Journal d'audit » — à dessiner
- **Dépend de** : V1-04 (rôle administrateur). T-05 branche les actions des features déjà livrées à ce moment-là (V1-27, V2-02). Utilisé par V2-07 (connexions bancaires), V2-09 (autorisations MCP), V3-05 (cadeaux, suppressions, réinitialisations) et V3-06 (redémarrage).

## Objectif

Une seule table et un seul service pour tracer qui a fait quoi, sur qui et quand : actions d'administration et actions sensibles d'un utilisateur. Chaque feature écrit dans ce journal ; un administrateur le lit depuis une page.

## Comment

Modèle `AuditLog` en ajout seul dans core-backend : acteur (identifiant, jamais l'e-mail), action (constante nommée), cible, détails (JSON validé par zod, sans donnée personnelle), horodatage UTC, `requestId`. Un service unique l'écrit dans la même transaction que l'action quand c'est possible. Une route administrateur le lit avec filtres et pagination. Purge à 12 mois (à confirmer avec le conseil juridique, V3-01).

## Décisions

| # | Décision | Raison | Où |
| --- | --- | --- | --- |
| D1 | Un seul journal partagé, pas un par feature | Évite trois tables et trois écrans différents. | `README.md` |
| D2 | Ajout seul : aucune modification ni suppression par l'application, purge par tâche planifiée | Un journal modifiable ne prouve rien. | `US.md` |
| D3 | Identifiants seulement dans les lignes, jamais d'e-mail ni de secret | RGPD (V3-01) ; l'export de compte (V3-01) les retrouve. | `US.md` |
| D4 | Actions en constantes (`GRANT_CREATED`, `USER_DELETED`, `SERVICE_RESTARTED`, `MCP_GRANT_CREATED`…) définies dans `packages/contracts` | Un seul endroit, producteur et lecteur d'accord. | `US.md` |

## Écarts au plan

Révision du 2026-12-22 : T-05 ajoutée (3 points) : sans elle, le journal naissait vide et T-04 n'avait aucune action à montrer, alors que V1-27 (D7) et V2-02 (T-14) lui laissent leurs entrées. `requestId` facultatif (il arrive avec V3-06). Pagination du projet au lieu d'un curseur, chemin `controller/`, purge par le même mécanisme que les autres tâches périodiques. Précisé : une ligne survit à la suppression du compte de son acteur. Total de 13 à 16 points.

## Bilan

Clôture seulement.
