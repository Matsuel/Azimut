# Architecture d'Azimut

Une page : qui parle à qui, comment une simulation traverse le système, où sont les protections. Les raisons sont dans les [ADR](adr/README.md), les responsabilités détaillées dans [`AGENTS.md`](../AGENTS.md#responsabilités--qui-calcule-quoi).

Formalisme : niveau « conteneurs » du modèle C4, une boîte par programme qui tourne. Il montre les échanges sans descendre dans le code, donc il se lit sans connaître le projet.

## Les programmes et leurs échanges

```mermaid
flowchart TB
    user([Utilisateur, navigateur])
    web[web<br/>Next.js : affichage]
    core[core-backend<br/>API, règles métier, sessions]
    notif[notification-service<br/>notifications, temps réel]
    market[market-service<br/>cours, taux, options]
    bt[[backtest-engine<br/>simulations, prix des produits]]
    risk[[risk-engine<br/>risque, projection Monte Carlo]]
    kafka{{Kafka<br/>demandes et résultats}}
    db1[(PostgreSQL<br/>trading)]
    db2[(PostgreSQL<br/>notifications)]
    yahoo>Yahoo Finance]

    user -->|pages| web
    user -->|API, cookie de session| core
    web -->|API, côté serveur| core
    core -->|clé interne| market
    core -->|clé interne| notif
    core --> db1
    notif --> db2
    core <-.-> kafka
    kafka <-.-> bt
    kafka <-.-> risk
    kafka -.-> notif
    bt -->|clé interne| market
    risk -->|clé interne| market
    market --> yahoo

    classDef service fill:#dbeafe,stroke:#1d4ed8,color:#0f172a
    classDef worker fill:#dcfce7,stroke:#15803d,color:#0f172a
    classDef data fill:#fef3c7,stroke:#b45309,color:#0f172a
    classDef outside fill:#f1f5f9,stroke:#64748b,color:#0f172a
    class web,core,notif,market service
    class bt,risk worker
    class kafka,db1,db2 data
    class user,yahoo outside
```

| Signe | Sens |
| --- | --- |
| Rectangle bleu | Service qui répond à des requêtes HTTP |
| Double bord vert | Moteur de calcul, sans base ni API : il lit une demande, calcule, publie le résultat |
| Jaune : cylindre, hexagone | Base de données, journal d'événements |
| Gris | Hors du système |
| Flèche pleine | Appel direct, l'appelant attend la réponse |
| Flèche pointillée | Événement Kafka, personne n'attend |

Une base a un seul service qui y écrit ([ADR 0004](adr/0004-notification-service-a-sa-propre-base.md)), un seul service appelle Yahoo Finance ([ADR 0003](adr/0003-un-seul-service-appelle-yahoo-finance.md)), un seul endroit calcule chaque chiffre ([ADR 0005](adr/0005-calculs-cote-engines-le-web-affiche.md)).

## Le trajet d'une simulation

```mermaid
sequenceDiagram
    actor U as Utilisateur
    participant C as core-backend
    participant K as Kafka
    participant B as backtest-engine
    participant M as market-service
    participant R as risk-engine
    participant N as notification-service

    U->>C: lancer le backtest
    C->>C: vérifie la session et la saisie, enregistre « en attente »
    C->>K: backtest.requested
    C-->>U: 202, demande acceptée
    K->>B: backtest.requested
    B->>K: backtest.started
    B->>M: cours, dividendes, change
    M-->>B: séries validées
    B->>K: backtest.completed
    K->>C: backtest.completed
    C->>C: enregistre le résultat si l'exécution est encore active
    C->>K: notification.requested
    K->>N: notification.requested
    N-->>U: « backtest terminé », en temps réel
    K->>R: backtest.completed
    R->>K: risk.completed, projection.completed
    K->>C: enregistre le risque et la projection
```

Un message peut arriver deux fois : chaque écriture est gardée par le statut de l'exécution, le second passage est ignoré ([ADR 0006](adr/0006-kafka-at-least-once-consommateurs-idempotents.md)). Un message impossible à traiter est mis de côté après cinq essais ([ADR 0014](adr/0014-file-des-messages-en-echec.md)). Mesures de panne : [`resilience.md`](resilience.md).

## Points de sécurité

| Frontière | Protection |
| --- | --- |
| Navigateur vers API | Session better-auth, origine unique autorisée (CORS), limites de débit, saisie validée par zod |
| API vers services internes | Clé interne partagée ; l'identité de l'utilisateur est réécrite par core-backend, jamais reprise du client |
| Services vers Kafka (cluster) | Un compte SCRAM par service et des droits topic par topic (`deploy/charts/kafka/values.yaml`) |
| Cluster vers Internet | Seuls le web et `/api` sont exposés ; ni Grafana, ni Kafka, ni les bases |

Détail et manques : [`audit/securite.md`](../audit/securite.md).

## Sobriété

- Les moteurs ne travaillent qu'à la demande : aucun calcul périodique, sauf le suivi quotidien d'un produit que l'utilisateur active.
- Les cours sont gardés en mémoire par market-service ; un seul broker et une instance par base.
- Mémoire relevée du cluster complet, observabilité comprise : 5,5 Gio ([relevé](../deploy/README.md#relevé)). Aucune mesure d'énergie n'a été faite.
