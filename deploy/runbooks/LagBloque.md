# LagBloque

**Symptôme** : le panneau « Lag des consumers Kafka » reste au-dessus de zéro pour un groupe ; les résultats n'arrivent plus.

**Cause probable** :
- le service du groupe est arrêté ou redémarre en boucle ;
- un handler lève à chaque essai (base indisponible) : kafkajs rejoue le même message ;
- charge supérieure à ce que traite une seule instance.

**Action** :
1. Identifier le service par le nom du groupe (`consumergroup`), vérifier son `/readiness`.
2. Chercher `Kafka handler failed` dans ses logs : `topic`, `partition`, `offset`, `error`.
3. Rétablir la dépendance en cause (base, `market-service`) : les messages en attente sont alors traités, rien n'est à rejouer à la main.
