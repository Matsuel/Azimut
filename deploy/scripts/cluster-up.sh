#!/usr/bin/env bash
# Crée le cluster kind « azimut » (sans effet s'il existe déjà).
set -euo pipefail

cd "$(dirname "$0")/.."

for tool in docker kind kubectl helm; do
    command -v "$tool" >/dev/null || { echo "Outil manquant : $tool (voir deploy/README.md, « Prérequis »)" >&2; exit 1; }
done
docker info >/dev/null 2>&1 || { echo "Docker ne répond pas : lance Docker Desktop." >&2; exit 1; }

if kind get clusters | grep -qx azimut; then
    echo "Le cluster azimut existe déjà."
else
    kind create cluster --config kind/cluster.yaml
fi

kubectl cluster-info --context kind-azimut
