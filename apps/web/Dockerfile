# syntax=docker/dockerfile:1
#
# Image du web (Next.js, sortie standalone) : docker build -f apps/web/Dockerfile --build-arg NEXT_PUBLIC_API_URL=https://api.example.com/api -t azimut-web .
# Contexte = racine du dépôt (le web importe `packages/*`).
#
# NEXT_PUBLIC_API_URL est figée dans le bundle client au build (Next remplace `process.env.NEXT_PUBLIC_*` littéralement) :
# une image web correspond à une URL d'API. Un environnement avec une autre URL a sa propre image.
ARG BUN_VERSION=1.4.2

# Exécuté sur la plateforme du runner (pas d'émulation QEMU : Bun y plante) ; `runtime`, qui ne fait que copier, est construit pour chaque cible
FROM --platform=$BUILDPLATFORM oven/bun:${BUN_VERSION} AS build
WORKDIR /repo

COPY package.json bun.lock ./
COPY --parents apps/*/package.json packages/*/package.json ./
RUN bun install --frozen-lockfile --filter "./apps/web"

COPY apps/web apps/web
COPY packages packages

ARG NEXT_PUBLIC_API_URL
ENV NEXT_PUBLIC_API_URL=${NEXT_PUBLIC_API_URL}
ENV NEXT_TELEMETRY_DISABLED=1
# `--bun` : `next build` tourne sous Bun (sans lui, le shebang de `next` relance Node)
RUN cd apps/web && bun --bun run build

FROM oven/bun:${BUN_VERSION} AS runtime
ENV NODE_ENV=production NEXT_TELEMETRY_DISABLED=1 PORT=3000 HOSTNAME=0.0.0.0
WORKDIR /repo
# Le standalone reproduit l'arborescence du dépôt ; les fichiers statiques et `public` ne sont pas inclus par Next
COPY --from=build --chown=bun:bun /repo/apps/web/.next/standalone ./
COPY --from=build --chown=bun:bun /repo/apps/web/.next/static apps/web/.next/static
COPY --from=build --chown=bun:bun /repo/apps/web/public apps/web/public
USER bun
EXPOSE 3000
CMD ["bun", "apps/web/server.js"]
