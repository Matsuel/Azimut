# Décisions d'architecture (ADR)

Pourquoi le système est fait comme il est. Une page par décision structurante, courte. **Les IA et les développeurs lisent cette liste avant de modifier l'architecture, un contrat ou une règle de propriété** : une décision acceptée ne se contourne pas sans écrire un nouvel ADR qui la remplace.

## Quand écrire un ADR

Seulement si les trois sont vrais : difficile à défaire, surprenant sans contexte, vrai compromis entre des alternatives. Sinon la décision reste dans le `README.md` de sa feature (`roadmap/<NN>-*/`, tableau « Décisions »).

## Format

Fichier `NNNN-slug.md`, numéro suivant le plus haut. En-tête `status` (`proposed`, `accepted`, `deprecated`, `superseded by NNNN`) et `date`, titre, un à trois paragraphes : contexte, décision, raison. Une ligne `Trace` vers la feature ou le fichier de règles. Pas de section vide.

## Index

| ADR | Décision | Statut |
| --- | --- | --- |
| [0001](0001-calcul-de-simulation-dans-un-worker-kafka.md) | Le calcul de simulation vit dans un worker Kafka dédié | accepted |
| [0002](0002-pivot-laboratoire-de-portefeuille.md) | Laboratoire de portefeuille, pas une bourse simulée | accepted |
| [0003](0003-un-seul-service-appelle-yahoo-finance.md) | Seul market-service appelle yahoo-finance2 | accepted |
| [0004](0004-notification-service-a-sa-propre-base.md) | notification-service possède sa base | accepted |
| [0005](0005-calculs-cote-engines-le-web-affiche.md) | Les engines calculent, le web affiche | accepted |
| [0006](0006-kafka-at-least-once-consommateurs-idempotents.md) | Kafka at-least-once, consommateurs idempotents | accepted |
| [0007](0007-prisma-seulement-pas-de-sql-brut.md) | Prisma seulement, pas de SQL brut | accepted |
| [0008](0008-fx-service-et-frankfurter.md) | `fx-service` et Frankfurter pour les taux | proposed |
| [0009](0009-ia-worker-dedie-sans-conseil-nominatif.md) | Assistant IA : worker dédié, aucun conseil nominatif | proposed |
| [0010](0010-serveur-mcp-dans-core-backend.md) | Serveur MCP dans core-backend, jeton haché | proposed |
| [0011](0011-credits-registre-en-ajout-seul.md) | Crédits : registre en ajout seul, prix unique, sans remboursement | accepted |
| [0012](0012-synchronisation-bancaire-powens-en-lecture-seule.md) | Synchronisation bancaire Powens en lecture seule | proposed |
| [0013](0013-aucun-traceur-non-essentiel.md) | Aucun traceur non essentiel | proposed |
| [0014](0014-file-des-messages-en-echec.md) | File des messages en échec `<topic>.dlq`, pannes passagères exclues | accepted |
