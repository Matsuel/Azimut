# Observabilité en local

```bash
docker compose --profile observability up -d
OTEL_EXPORTER_OTLP_ENDPOINT=http://localhost:4318 bun run dev
```

- Grafana : http://localhost:3002 (sans mot de passe, écoute sur la boucle locale seulement) ; tableau « Azimut », traces dans Explore → Tempo, règles dans Alerting.
- Prometheus : http://localhost:9090.
- Sans `OTEL_EXPORTER_OTLP_ENDPOINT`, les métriques arrivent mais aucune trace.

Les configurations communes avec le cluster sont dans `deploy/charts/observability/files/`.
