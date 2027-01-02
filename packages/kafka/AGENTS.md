# @azimut/kafka

Wrappers `kafkajs` génériques : `KafkaClient` (dont `ensureTopics`), `KafkaProducer`, `KafkaConsumer`, `kafkaConfig`, `createKafkaEvent`, types `KafkaEvent<T>` / `KafkaMessage<T>` / `MessageHandler<T>`. Aucune logique métier : les événements (topic + schéma zod) vivent dans `packages/contracts`. Respecte `../../AGENTS.md`.

- Un fichier par classe ou sujet : `src/kafka.<nom>.ts`, config dans `src/config/`, tout réexporté par `src/index.ts`.
- `KafkaConsumer.consume` écarte (log `warn`) un message vide ou non-JSON ; le handler reçoit un objet à valider avec zod, typé `unknown` côté app.
- **Messages en échec** (ADR 0014) : `new KafkaConsumer(consumer, { deadLetters, isTransient })`. `deadLetters` est le producteur de l'app (connecté par elle) ; `isTransient(error)` reconnaît la panne d'une dépendance. Après `MAX_HANDLER_ATTEMPTS` échecs non passagers, le message part dans `<topic>.dlq` (en-têtes `dlq-topic`, `dlq-partition`, `dlq-offset`, `dlq-service`, `dlq-error`).
- **Identifiants** : `KAFKA_USERNAME` et `KAFKA_PASSWORD` (SCRAM-SHA-512) sont facultatifs et vont ensemble ; un seul des deux arrête le service au démarrage. Le cluster les fournit, le dev et les E2E non.
- `ensureTopics` ne crée que les topics manquants, chacun avec son `<topic>.dlq`.
- `KafkaProducer.publish` compresse en GZIP : la limite du broker (~1 Mo par message) porte sur le message compressé. Un payload qui approche cette limite se réduit dans son contrat (pas de série dupliquée), pas en relevant la limite.
- **Traces** : `publish` écrit le contexte de trace courant dans les en-têtes ; `consume` exécute le handler dans un span consommateur (`src/kafka.tracing.ts`). Aucune app ne propage la trace elle-même.
- **Journaux** : `KafkaClient` branche `kafkaLogCreator` (`src/kafka.logger.ts`) sur kafkajs : ses journaux sortent par le `Logger` partagé, au même format que ceux des apps (`kafkajs:<Composant>`). Aucune app ne configure le logger de kafkajs.
- Les apps utilisent ces classes telles quelles ; pas de wrapper Kafka par app.

## Publier / consommer un événement

1. Contrat dans `packages/contracts` (topic + schéma).
2. Producteur : `producer.publish(TOPIC, { key, value: createKafkaEvent(TOPIC, payload) })`, `key` = identifiant de l'agrégat (ex. `executionId`) pour garder l'ordre de ses événements.
3. Consommateur : `client.ensureTopics([...])` avant `subscribe`, un handler `MessageHandler<unknown>` qui valide avec le schéma du contrat.
