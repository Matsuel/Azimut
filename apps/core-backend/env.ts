import { z } from 'zod';

const envSchema = z.object({
    DATABASE_URL: z.string().min(1),
    NODE_ENV: z.string().optional(),
    BETTER_AUTH_URL: z.url(),
    // Signe les sessions : trop courte, elle se devine
    BETTER_AUTH_SECRET: z.string().min(32),
    // Partagée avec market-service : prouve que l'appel passe par le proxy de core-backend
    INTERNAL_API_KEY: z.string().min(16),
    PORT: z.coerce.number().int().default(8000),
    // Nombre de reverse proxies devant l'API (0 : aucun) : sans lui, `req.ip` est celui du proxy et les limites de débit sont communes
    TRUST_PROXY: z.coerce.number().int().min(0).default(0),
    WEB_URL: z.url().default("http://localhost:3000"),
    MARKET_SERVICE_URL: z.url().default("http://localhost:8001"),
    NOTIFICATION_SERVICE_URL: z.url().default("http://localhost:8002"),
    // Serveurs de sondes des workers Kafka (HEALTH_PORT), interrogés par la page Monitoring
    BACKTEST_ENGINE_HEALTH_URL: z.url().default("http://localhost:8003"),
    RISK_ENGINE_HEALTH_URL: z.url().default("http://localhost:8004"),
    // Heure UTC (0 à 23) à partir de laquelle le job de suivi des produits structurés revalorise : après la clôture des marchés (D25)
    STRUCTURED_TRACKING_HOUR_UTC: z.coerce.number().int().min(0).max(23).default(22),
    // Produits structurés suivis automatiquement par utilisateur au plus (D25) : chaque suivi coûte un Monte Carlo par jour
    STRUCTURED_TRACKING_MAX_PER_USER: z.coerce.number().int().min(1).default(10),
    // Base du collecteur OTLP/HTTP (`http://localhost:4318`) : absente, aucune trace n'est exportée
    OTEL_EXPORTER_OTLP_ENDPOINT: z.url().optional(),
    // Compte du jeu de données de démo (`bun run seed`) : lu par le seed seulement, sans mot de passe par défaut
    DEMO_EMAIL: z.email().default("demo@azimut.test"),
    DEMO_PASSWORD: z.string().min(8).optional(),
});

const _env = envSchema.parse(process.env);

export const env = _env;
