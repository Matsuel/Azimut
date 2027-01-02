# Charge et pannes : ce qui a été mesuré

Mesures du 2027-01-02 sur un Mac Apple Silicon (Docker : 7,75 Gio, 10 processeurs), stack jetable des E2E : vrais services, vrais Kafka et PostgreSQL, **cours fictifs** (Yahoo Finance n'est jamais appelé). À remesurer sur la version figée.

```bash
bun run load        # charge seule, environ 1 min
bun run chaos       # même charge, Kafka tué puis PostgreSQL tué
bun run resilience  # moteur de calcul tué au milieu de 20 simulations
```

k6 envoie 3 nouvelles simulations par seconde pendant 50 s. La panne arrive à 15 s et dure 15 s (`SIGKILL`, sans arrêt propre). Chaque simulation est suivie jusqu'à son résultat, à 250 ms près. Chaque demande porte une adresse différente : on mesure le système, pas ses limites de débit.

## Sans panne

181 simulations, 181 résultats. Réponse à la demande : 7 ms en médiane, 10 ms au 95e centile. Résultat : 271 ms en médiane, 275 ms au 95e centile.

## Kafka tué 15 s

| Simulations lancées | Acceptées | Refusées | Réponse à la demande, médiane / p95 | Résultat, médiane / p95 |
| --- | --- | --- | --- | --- |
| avant la panne | 60 | 0 | 8 ms / 11 ms | 272 ms / 279 ms |
| pendant | 45 | 0 | 23,3 s / 29,9 s | 51,8 s / 59,6 s |
| après | 46 | 0 | 8,1 s / 14,9 s | 36,4 s / 43,8 s |

- **Aucune perte, aucun doublon** : 151 acceptées, 151 résultats, aucun message mis de côté, aucun service arrêté.
- Premier résultat 15,8 s après la relance (21,6 s lors d'un premier passage, où une réponse a attendu 50 s).
- **Point faible** : la demande attend Kafka au lieu de répondre, et la sonde de core-backend échoue. Sur Kubernetes, l'API entière sortirait du service, lectures comprises (TD-129).

## PostgreSQL tué 15 s

| Simulations lancées | Acceptées | Refusées | Réponse à la demande, médiane / p95 | Résultat, médiane / p95 |
| --- | --- | --- | --- | --- |
| avant la panne | 60 | 0 | 8 ms / 15 ms | 271 ms / 280 ms |
| pendant | 1 | 44 | 4 ms / 7 ms | 20,0 s (une seule) |
| après | 45 | 1 | 8 ms / 12 ms | 272 ms / 4,0 s |

- **Aucune perte parmi les demandes acceptées** : 106 acceptées, 106 résultats, aucun doublon.
- Une demande est refusée tout de suite, en quelques millisecondes : l'utilisateur le sait et recommence.
- **Aucun message valide mis de côté** : une base éteinte est reconnue comme passagère et n'use pas les cinq essais ([ADR 0014](adr/0014-file-des-messages-en-echec.md)).
- Services prêts 5,2 s après la relance, premier résultat 0,5 s après la relance.

## Moteur de calcul tué

20 simulations, 3 résultats au moment de l'arrêt, 20 après la relance ; retard rattrapé en 1,6 s, 2 messages rejoués, aucun résultat ni notification en double. Un message impossible à traiter est mis de côté et débloque la file en 4,4 s au plus. Au-delà de 15 minutes sans moteur, la demande passe en échec et le résultat tardif est ignoré (délai simulé en vieillissant la demande en base).

## Limites

- Un seul poste, un seul broker, une seule instance de chaque service : ni capacité maximale, ni haute disponibilité mesurées.
- Pannes jouées sur la stack jetable, pas sur le cluster Kubernetes.
- Un ou deux passages par scénario : des ordres de grandeur, pas des statistiques.
