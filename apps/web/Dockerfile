# syntax=docker/dockerfile:1
#
# Image du web (Next.js, sortie standalone) : docker build -f apps/web/Dockerfile --build-arg NEXT_PUBLIC_API_URL=https://api.example.com/api -t azimut-web .
# Contexte = racine du dépôt (le web importe `packages/*`).
#
# NEXT_PUBLIC_API_URL est figée dans le bundle client au build (Next remplace `process.env.NEXT_PUBLIC_*` littéralement) :
# une image web correspond à une URL d'API. Un environnement avec une autre URL a sa propre image.
ARG BUN_VERSION=1.4.2
ARG NODE_VERSION=24

FROM oven/bun:${BUN_VERSION} AS bun

FROM node:${NODE_VERSION}-slim AS build
# `next build` tourne sous Node ; Bun sert à installer avec le même bun.lock que le reste du dépôt
COPY --from=bun /usr/local/bin/bun /usr/local/bin/bun
WORKDIR /repo

COPY package.json bun.lock ./
COPY --parents apps/*/package.json packages/*/package.json ./
RUN bun install --frozen-lockfile --filter "./apps/web"

COPY apps/web apps/web
COPY packages packages

ARG NEXT_PUBLIC_API_URL
ENV NEXT_PUBLIC_API_URL=${NEXT_PUBLIC_API_URL}
ENV NEXT_TELEMETRY_DISABLED=1
RUN cd apps/web && bun run build

FROM node:${NODE_VERSION}-slim AS runtime
ENV NODE_ENV=production NEXT_TELEMETRY_DISABLED=1 PORT=3000 HOSTNAME=0.0.0.0
WORKDIR /repo
# Le standalone reproduit l'arborescence du dépôt ; les fichiers statiques et `public` ne sont pas inclus par Next
COPY --from=build --chown=node:node /repo/apps/web/.next/standalone ./
COPY --from=build --chown=node:node /repo/apps/web/.next/static apps/web/.next/static
COPY --from=build --chown=node:node /repo/apps/web/public apps/web/public
USER node
EXPOSE 3000
CMD ["node", "apps/web/server.js"]
