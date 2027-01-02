# LagBloque

**Symptôme** : le panneau « Lag des consumers Kafka » reste au-dessus de zéro pour un groupe ; les résultats n'arrivent plus.

**Seuil** : 10 minutes sans baisse. Un moteur relancé rattrape 17 simulations en 1,6 s, et le retard d'une coupure de Kafka de 15 s disparaît en une minute ([mesures](../../docs/resilience.md)). Il reste 5 minutes pour agir avant que les simulations en attente soient déclarées en échec (15 minutes).

**Cause probable** :
- le service du groupe est arrêté ou redémarre en boucle ;
- une dépendance est en panne (base, `market-service`) : kafkajs rejoue le même message jusqu'à son retour ;
- charge supérieure à ce que traite une seule instance.

**Action** :
1. Identifier le service par le nom du groupe (`consumergroup`), vérifier son `/readiness`.
2. Chercher `Kafka handler failed` dans ses logs : `topic`, `partition`, `offset`, `error`, `transient` (vrai = panne passagère, le message attend).
3. Rétablir la dépendance en cause (base, `market-service`) : les messages en attente sont alors traités, rien n'est à rejouer à la main.
4. Un log `Kafka message set aside` signale un message mis de côté dans `<topic>.dlq` : il ne bloque plus rien. Lire sa cause (en-tête `dlq-error`), corriger, puis republier sa valeur sur le topic `dlq-topic` ; les consommateurs ignorent un doublon.
