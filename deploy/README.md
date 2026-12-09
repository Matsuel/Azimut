# Déploiement sur Kubernetes

Ce dossier déploie toute la stack Azimut (six services, Kafka, deux bases PostgreSQL) sur un cluster Kubernetes **local** (kind), depuis Git, avec Helm et Argo CD. Docker Compose (`docker-compose.yml` à la racine) reste l'outil de développement au quotidien ; ce dossier prouve que l'architecture tourne aussi sur un cluster.

## Prérequis

| Outil | À quoi il sert | Installation (macOS) |
| --- | --- | --- |
| Docker Desktop | Fait tourner les conteneurs ; kind s'en sert pour fabriquer le cluster | [docker.com](https://www.docker.com/products/docker-desktop/) |
| `kind` | Crée un cluster Kubernetes dans Docker | `brew install kind` |
| `kubectl` | Parle au cluster (voir, créer, supprimer des objets) | `brew install kubectl` |
| `helm` | Génère les fichiers Kubernetes à partir des charts de `charts/` | `brew install helm` |
| `openssl` | Fabrique les mots de passe aléatoires (déjà présent sur macOS) | — |

Vérifie : `docker info`, `kind version`, `kubectl version --client`, `helm version`. Compte environ **6 Go de mémoire** alloués à Docker (Réglages → Resources) : la stack complète lance Kafka, deux bases et six services.

## Créer et détruire le cluster

```bash
deploy/scripts/cluster-up.sh      # crée le cluster kind « azimut » (contexte kubectl : kind-azimut)
deploy/scripts/cluster-down.sh    # le supprime, avec tout ce qu'il contient
```

`cluster-up.sh` vérifie les prérequis, puis crée un cluster à un nœud (`kind/cluster.yaml`). Les ports 80 et 443 de ton Mac sont reliés au cluster : c'est ce qui permet d'ouvrir `http://dev.azimut.localtest.me` plus loin. `localtest.me` est un nom de domaine public qui pointe toujours vers `127.0.0.1` : aucune modification de `/etc/hosts`.

## Secrets

Les mots de passe internes ne sont jamais dans Git. Un script les fabrique au hasard et les range dans un Secret Kubernetes :

```bash
deploy/scripts/create-secrets.sh dev    # crée le Secret azimut-secrets dans le namespace azimut-dev
deploy/scripts/create-secrets.sh demo   # idem pour azimut-demo
```

Relancer le script ne change rien si le Secret existe (changer les valeurs déconnecterait tout le monde). `LOGO_DEV_TOKEN=... deploy/scripts/create-secrets.sh dev` ajoute le jeton des logos, facultatif.
