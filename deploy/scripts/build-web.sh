#!/usr/bin/env bash
# Construit l'image web d'un environnement et la charge dans le cluster kind (sans passer par un registre).
# L'URL de l'API est figée dans l'image au build : une image web = un environnement.
# Usage : build-web.sh <dev|demo>   (relancer puis `kubectl -n azimut-<env> rollout restart deploy/web` après un changement du web)
set -euo pipefail

env_name="${1:?Usage : build-web.sh <dev|demo>}"
cd "$(dirname "$0")/../.."

docker build -f apps/web/Dockerfile \
    --build-arg NEXT_PUBLIC_API_URL="http://${env_name}.azimut.localtest.me/api" \
    -t "azimut-web:${env_name}" .
kind load docker-image "azimut-web:${env_name}" --name azimut
