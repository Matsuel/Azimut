# SimulationsEnEchec

**Symptôme** : `simulations_total{status="failed"}` augmente ; des backtests apparaissent « échoués » à l'écran.

**Cause probable** :
- `market-service` ou son fournisseur de cours indisponible (`errorCode` de données de marché) ;
- `backtest-engine` arrêté : les exécutions expirent en `EXECUTION_TIMEOUT` ;
- Kafka injoignable à la publication (`Backtest could not be queued`).

**Action** :
1. Lire la cause : logs de `core-backend`, ligne `Backtest execution failed` (`executionId`, `error`), puis chercher cet `executionId` dans les logs du moteur.
2. Ouvrir la trace dans Grafana (Explore → Tempo) avec le `traceId` de la ligne.
3. Vérifier `/readiness` de `market-service` et de `backtest-engine` (page Monitoring), puis relancer le backtest.
