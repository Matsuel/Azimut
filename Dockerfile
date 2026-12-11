# syntax=docker/dockerfile:1
#
# Image d'un service Bun du monorepo : docker build --build-arg APP=core-backend -t azimut-core-backend .
# APP : core-backend, notification-service, market-service, backtest-engine ou risk-engine (le web a son Dockerfile).
# Contexte = racine du dépôt : les services importent `packages/*`, du TypeScript source que Bun exécute tel quel (pas de build).
ARG BUN_VERSION=1.4.2

# `--platform=$BUILDPLATFORM` : les étapes qui exécutent quelque chose (`bun install`, `prisma generate`) tournent sur la plateforme du runner, jamais
# émulées (Bun plante sous QEMU). Les dépendances sont du JavaScript : le résultat vaut pour amd64 comme pour arm64, et les étapes finales
# (`migrate`, `runtime`), qui ne font que copier, sont les seules à dépendre de la plateforme visée.
FROM --platform=$BUILDPLATFORM oven/bun:${BUN_VERSION} AS build
ARG APP
WORKDIR /repo

# Manifestes d'abord : la couche d'installation reste en cache tant que les dépendances ne changent pas
COPY package.json bun.lock ./
COPY --parents apps/*/package.json packages/*/package.json ./
# Seulement les dépendances du service demandé (et de ses packages internes)
RUN bun install --frozen-lockfile --filter "./apps/${APP}"

COPY apps/${APP} apps/${APP}
COPY packages packages

# Client Prisma (non versionné) pour les deux services qui ont une base ; DATABASE_URL factice, `generate` ne se connecte pas
RUN if [ -f "apps/${APP}/prisma.config.ts" ]; then \
      cd "apps/${APP}" && DATABASE_URL=postgresql://build:build@localhost:5432/build bun --bun run db:generate; \
    fi

# Dépendances d'exécution seulement : sans la CLI Prisma ni les outils de dev (le client généré, lui, est copié depuis `build`)
FROM build AS prod-deps
ARG APP
RUN rm -rf node_modules && bun install --frozen-lockfile --production --omit=peer --filter "./apps/${APP}"

# Image de migration (core-backend et notification-service) : garde la CLI Prisma et les migrations, que `runtime` n'a pas.
# docker build --build-arg APP=core-backend --target migrate -t azimut-core-backend-migrate . ; lancée par le Job de deploy/charts/<service>/templates/migrate-job.yaml
FROM build AS migrate-deps
ARG APP
# Sans les dépendances « peer » : TypeScript 7 (compilateur en Go) n'est pas utile à `prisma migrate deploy` et apportait les failles de la bibliothèque standard Go
RUN rm -rf node_modules && bun install --frozen-lockfile --omit=peer --filter "./apps/${APP}"

FROM oven/bun:${BUN_VERSION} AS migrate
ARG APP
COPY --from=migrate-deps --chown=bun:bun /repo /repo
WORKDIR /repo/apps/${APP}
USER bun
CMD ["bun", "--bun", "run", "db:deploy"]

FROM oven/bun:${BUN_VERSION} AS runtime
ARG APP
ENV NODE_ENV=production
WORKDIR /repo/apps/${APP}
COPY --from=prod-deps --chown=bun:bun /repo /repo
USER bun
CMD ["bun", "index.ts"]
