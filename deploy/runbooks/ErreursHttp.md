# ErreursHttp

**Symptôme** : réponses 5xx d'un service pendant plus de 5 minutes.

**Seuil** : des erreurs pendant 5 minutes de suite. Sans panne, aucune réponse 5xx sur 181 simulations ; une coupure de PostgreSQL de 15 s en produit pendant moins d'une minute ([mesures](../../docs/resilience.md)). L'objectif est donc zéro, et un incident déjà terminé ne réveille personne.

**Cause probable** :
- base de données injoignable (`core-backend`, `notification-service`) ;
- service relayé arrêté : `core-backend` répond 502 ;
- fournisseur de cours en échec (`market-service`).

**Action** :
1. Lire l'étiquette `job` de l'alerte, puis les logs de ce service autour de l'heure de début.
2. Vérifier son `/readiness` et la dépendance signalée `down`.
3. Ouvrir une trace en erreur dans Grafana (Explore → Tempo, filtre sur le statut `error`).
