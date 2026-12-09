#!/usr/bin/env bash
# Supprime le cluster kind « azimut » et tout ce qu'il contient (bases et topics compris).
set -euo pipefail

kind delete cluster --name azimut
