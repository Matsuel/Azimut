# ServiceIndisponible

**Symptôme** : Prometheus ne lit plus un service depuis 2 minutes. Sur le cluster, un pod arrêté et un pod dont `/readiness` échoue donnent la même alerte : Kubernetes retire les deux du Service.

**Seuil** : 2 minutes. Après une panne de 15 s, les services sont prêts 5 s après le retour de PostgreSQL et 16 à 22 s après celui de Kafka ([mesures](../../docs/resilience.md)). Au-delà de 2 minutes, le service ne revient pas seul.

**Cause probable** :
- pod arrêté, en boucle de redémarrage ou image introuvable ;
- dépendance en panne : base (`core-backend`, `notification-service`) ou Kafka (`core-backend`) ;
- cluster qui vient de démarrer : les services attendent Kafka et les bases ;
- plusieurs services à la fois : Prometheus, le réseau ou le nœud.

**Action** :
1. `kubectl -n azimut-dev get pods` : état et nombre de redémarrages du service nommé dans le message.
2. Pod arrêté ou en boucle : `kubectl -n azimut-dev logs deploy/<service> --previous`. Pod absent ou en attente : `kubectl -n azimut-dev describe pod -l app.kubernetes.io/name=<service>`.
3. Pod en marche mais pas prêt : lire `/readiness` (page Monitoring), rétablir la dépendance signalée `down`.
4. Panne arrivée avec un déploiement : `git revert` du commit de tags ([procédure](../README.md#revenir-en-arrière)).

`DatasourceError` ou `DatasourceNoData` au lieu d'un nom de service : Prometheus ne répond plus à Grafana, aucune alerte n'est fiable. Commencer par le pod `prometheus`.

Le web n'est pas surveillé par cette règle : il n'expose pas de métriques (TD-130).
