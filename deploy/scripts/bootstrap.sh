#!/usr/bin/env bash
# Installe Argo CD puis l'application racine : à partir de là, tout le reste vient de Git.
# Usage : bootstrap.sh            suit les branches de deploy/argocd/root/values.yaml (dev : develop, demo : main)
#         bootstrap.sh <branche>  tous les environnements suivent <branche> (tester avant fusion)
set -euo pipefail

ARGOCD_CHART_VERSION=10.20.6
revision="${1:-}"

kubectl config use-context kind-azimut >/dev/null

helm repo add argo https://argoproj.github.io/argo-helm >/dev/null
helm repo update argo >/dev/null
helm upgrade --install argocd argo/argo-cd --version "$ARGOCD_CHART_VERSION" \
    --namespace argocd --create-namespace --wait --timeout 10m

# `targetRevision` de la racine = la branche qui porte deploy/argocd/root ; `revisionOverride` (facultatif) remplace celles des environnements
kubectl apply -f - <<MANIFEST
apiVersion: argoproj.io/v1alpha1
kind: Application
metadata:
  name: root
  namespace: argocd
spec:
  project: default
  source:
    repoURL: https://github.com/Matsuel/Azimut.git
    targetRevision: ${revision:-main}
    path: deploy/argocd/root
    helm:
      parameters:
        - name: revisionOverride
          value: "${revision}"
  destination:
    server: https://kubernetes.default.svc
    namespace: argocd
  syncPolicy:
    automated: { prune: true, selfHeal: true }
MANIFEST

echo "Argo CD synchronise le cluster. Suivi : kubectl -n argocd get applications"
