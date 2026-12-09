#!/usr/bin/env bash
# Écrit un SHA de commit comme tag d'image de cinq services dans deploy/envs/<env>/ (le web n'en fait pas partie : son image est locale).
# Appelé par la CI après chaque publication sur develop (environnement dev) ; pour demo, à lancer à la main avant une release.
# Usage : bump-tags.sh <dev|demo> <sha>
set -euo pipefail

env_name="${1:?Usage : bump-tags.sh <dev|demo> <sha>}"
sha="${2:?Usage : bump-tags.sh <dev|demo> <sha>}"
[[ "$sha" =~ ^[0-9a-f]{40}$ ]] || { echo "SHA invalide (40 caractères hexadécimaux attendus) : $sha" >&2; exit 1; }

cd "$(dirname "$0")/../envs/$env_name"
for service in core-backend notification-service market-service backtest-engine risk-engine; do
    # `-i.bak` : même syntaxe sur macOS et Linux
    sed -i.bak -E "s/^(  tag: )[0-9a-f]{40}$/\1${sha}/" "$service.yaml"
    rm "$service.yaml.bak"
done
