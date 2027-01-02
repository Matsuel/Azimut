#!/usr/bin/env bash
# Crée le Secret `azimut-secrets` d'un environnement (ex. : ./create-secrets.sh dev).
# Les valeurs sont aléatoires et ne sont écrites nulle part dans le dépôt ; un Secret existant n'est jamais écrasé
# (changer INTERNAL_API_KEY ou BETTER_AUTH_SECRET déconnecterait les utilisateurs et casserait les appels entre services).
# ALERT_DISCORD_WEBHOOK_URL : voir plus bas.
# LOGO_DEV_TOKEN (facultatif) : exporte-le avant de lancer le script pour afficher les logos.
set -euo pipefail

env_name="${1:?Usage : create-secrets.sh <dev>}"
namespace="azimut-${env_name}"

kubectl create namespace "$namespace" --dry-run=client -o yaml | kubectl apply -f -

# Mot de passe Grafana (utilisateur `admin`), dans son propre Secret : il s'ajoute aussi à un environnement déjà installé
if ! kubectl -n "$namespace" get secret grafana-admin >/dev/null 2>&1; then
    kubectl -n "$namespace" create secret generic grafana-admin --from-literal=password="$(openssl rand -hex 16)"
fi

# Adresse du webhook Discord des alertes : demandée à l'écran (saisie masquée) si le Secret manque, ou lue dans ALERT_DISCORD_WEBHOOK_URL,
# qui remplace une adresse existante. Passée par l'entrée standard : elle n'apparaît pas dans la liste des processus
webhook="${ALERT_DISCORD_WEBHOOK_URL:-}"
if [ -z "$webhook" ] && [ -t 0 ] && ! kubectl -n "$namespace" get secret alert-discord >/dev/null 2>&1; then
    read -rsp "Adresse du webhook Discord des alertes : " webhook
    echo
fi
if [ -n "$webhook" ]; then
    case "$webhook" in
        https://discord.com/api/webhooks/*) ;;
        *) echo "Adresse refusée : elle doit commencer par https://discord.com/api/webhooks/" >&2; exit 1 ;;
    esac
    printf '%s' "$webhook" | kubectl -n "$namespace" create secret generic alert-discord --from-file=url=/dev/stdin --dry-run=client -o yaml |
        kubectl apply -f -
elif ! kubectl -n "$namespace" get secret alert-discord >/dev/null 2>&1; then
    echo "Secret alert-discord absent : Grafana ne démarrera pas. Relance ce script dans un terminal pour donner l'adresse du webhook." >&2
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
