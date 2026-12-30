# ErreursHttp

**Symptôme** : réponses 5xx d'un service pendant plus de 5 minutes.

**Cause probable** :
- base de données injoignable (`core-backend`, `notification-service`) ;
- service relayé arrêté : `core-backend` répond 502 ;
- fournisseur de cours en échec (`market-service`).

**Action** :
1. Lire l'étiquette `job` de l'alerte, puis les logs de ce service autour de l'heure de début.
2. Vérifier son `/readiness` et la dépendance signalée `down`.
3. Ouvrir une trace en erreur dans Grafana (Explore → Tempo, filtre sur le statut `error`).
