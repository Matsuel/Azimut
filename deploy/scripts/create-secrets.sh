#!/usr/bin/env bash
# Crée le Secret `azimut-secrets` d'un environnement (ex. : ./create-secrets.sh dev).
# Les valeurs sont aléatoires et ne sont écrites nulle part dans le dépôt ; un Secret existant n'est jamais écrasé
# (changer INTERNAL_API_KEY ou BETTER_AUTH_SECRET déconnecterait les utilisateurs et casserait les appels entre services).
# LOGO_DEV_TOKEN (facultatif) : exporte-le avant de lancer le script pour afficher les logos.
set -euo pipefail

env_name="${1:?Usage : create-secrets.sh <dev>}"
namespace="azimut-${env_name}"

kubectl create namespace "$namespace" --dry-run=client -o yaml | kubectl apply -f -

# Mot de passe Grafana (utilisateur `admin`), dans son propre Secret : il s'ajoute aussi à un environnement déjà installé
if ! kubectl -n "$namespace" get secret grafana-admin >/dev/null 2>&1; then
    kubectl -n "$namespace" create secret generic grafana-admin --from-literal=password="$(openssl rand -hex 16)"
fi

if kubectl -n "$namespace" get secret azimut-secrets >/dev/null 2>&1; then
    echo "Le Secret azimut-secrets existe déjà dans $namespace : inchangé."
    exit 0
fi

args=(
    --from-literal=INTERNAL_API_KEY="$(openssl rand -hex 24)"
    --from-literal=BETTER_AUTH_SECRET="$(openssl rand -hex 32)"
)
if [ -n "${LOGO_DEV_TOKEN:-}" ]; then
    args+=(--from-literal=LOGO_DEV_TOKEN="$LOGO_DEV_TOKEN")
fi

kubectl -n "$namespace" create secret generic azimut-secrets "${args[@]}"
