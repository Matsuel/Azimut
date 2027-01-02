# Déploiement sur Kubernetes

Ce dossier déploie toute la stack Azimut (six services, Kafka, deux bases PostgreSQL) sur un cluster Kubernetes **local** (kind), depuis Git, avec Helm et Argo CD. Docker Compose (`docker-compose.yml` à la racine) reste l'outil de développement au quotidien ; ce dossier prouve que l'architecture tourne aussi sur un cluster.

## Les briques en bref

| Brique | Rôle |
| --- | --- |
| **Kubernetes** (kind en local) | Fait tourner les conteneurs, les relance s'ils plantent, leur donne un nom réseau. |
| **Helm** | Un *chart* est un modèle de fichiers Kubernetes ; un fichier de *valeurs* remplit les trous (image, adresse…). |
| **Opérateurs** (Strimzi, CloudNativePG) | Programmes qui installent et gèrent Kafka et PostgreSQL à partir d'un petit manifeste. |
| **Argo CD** | Surveille ce dépôt Git et applique `deploy/` sur le cluster : pas de `kubectl apply` à la main. |

## Plan du dossier

| Chemin | Contenu |
| --- | --- |
| `kind/cluster.yaml` | Le cluster local (un nœud, ports 80 et 443 reliés à ton Mac). |
| `scripts/` | `cluster-up.sh`, `cluster-down.sh`, `create-secrets.sh`, `build-web.sh`, `bootstrap.sh`, `restore.sh`. |
| `charts/<service>/` | Un chart par service : `core-backend`, `notification-service`, `market-service`, `backtest-engine`, `risk-engine`, `web`. |
| `charts/kafka/`, `charts/postgres/` | Le broker Kafka, ses onze topics et leurs files d'échec `.dlq` ; un compte et des droits par service ; les deux bases (`trading`, `notifications`) et leur sauvegarde quotidienne. |
| `alerts/`, `runbooks/`, `dashboards/` | Règles d'alerte et envoi, une page d'action par alerte, tableau de bord Grafana. |
| `load/` | Le test de charge k6, lancé par `bun run load` et `bun run chaos` ([mesures](../docs/resilience.md)). |
| `argocd/root/` | L'application racine : génère les opérateurs, l'ingress et les applications de chaque environnement. |
| `envs/dev/` | Les valeurs de l'environnement : tag d'image, adresse. |

**Environnement** : `dev` (namespace `azimut-dev`, suit la branche `develop`, `http://dev.azimut.localtest.me`). Un seul : le cluster local ne porte pas deux stacks complètes. Pour en ajouter un, déclare-le dans `argocd/root/values.yaml` et crée `envs/<nom>/`.

## Prérequis

| Outil | À quoi il sert | Installation (macOS) |
| --- | --- | --- |
| Docker Desktop | Fait tourner les conteneurs ; kind s'en sert pour fabriquer le cluster | [docker.com](https://www.docker.com/products/docker-desktop/) |
| `kind` | Crée un cluster Kubernetes dans Docker | `brew install kind` |
| `kubectl` | Parle au cluster (voir, créer, supprimer des objets) | `brew install kubectl` |
| `helm` | Génère les fichiers Kubernetes à partir des charts de `charts/` | `brew install helm` |
| `openssl` | Fabrique les mots de passe aléatoires (déjà présent sur macOS) | — |

Vérifie : `docker info`, `kind version`, `kubectl version --client`, `helm version`. Compte **8 Go de mémoire** alloués à Docker (Réglages → Resources) : la stack complète lance Kafka, deux bases, six services et l'observabilité (voir « Relevé »).

## Créer et détruire le cluster

```bash
deploy/scripts/cluster-up.sh      # crée le cluster kind « azimut » (contexte kubectl : kind-azimut)
deploy/scripts/cluster-down.sh    # le supprime, avec tout ce qu'il contient (bases et topics compris)
```

`cluster-up.sh` vérifie les prérequis, puis crée un cluster à un nœud (`kind/cluster.yaml`). Les ports 80 et 443 de ton Mac sont reliés au cluster : c'est ce qui permet d'ouvrir `http://dev.azimut.localtest.me`. `localtest.me` est un nom de domaine public qui pointe toujours vers `127.0.0.1` : aucune modification de `/etc/hosts`.

## Installer

Dans l'ordre, depuis la racine du dépôt. Chaque étape est sans risque à relancer.

1. **Créer le cluster** : `deploy/scripts/cluster-up.sh`.
2. **Créer les secrets** : `deploy/scripts/create-secrets.sh dev`. Les mots de passe internes (`INTERNAL_API_KEY`, `BETTER_AUTH_SECRET`) sont tirés au hasard et rangés dans le Secret `azimut-secrets`, jamais dans Git. Relancer le script ne change rien si le Secret existe (changer les valeurs déconnecterait tout le monde). `LOGO_DEV_TOKEN=... deploy/scripts/create-secrets.sh dev` ajoute le jeton des logos, facultatif.
3. **Construire l'image web** : `deploy/scripts/build-web.sh dev`. L'adresse de l'API est figée dans l'image web à la construction : une image par environnement. Les cinq autres images viennent de GHCR (publiques, construites par `.github/workflows/images.yml` pour amd64 et arm64 : un Mac Apple Silicon les tire sans réglage).
4. **Installer Argo CD et l'application racine** : `deploy/scripts/bootstrap.sh`. Pour tester une branche avant de la fusionner : `deploy/scripts/bootstrap.sh feat/ma-branche` (l'environnement la suit). C'est la seule commande de déploiement : Argo CD installe ensuite les opérateurs, l'ingress, Kafka, les bases et les services.
5. **Suivre** : `kubectl -n argocd get applications` (tout doit passer en `Synced` / `Healthy`, quelques minutes), puis `kubectl -n azimut-dev get pods`.
6. **Ouvrir** `http://dev.azimut.localtest.me` : le web, et `/api` vers core-backend.

Argo CD a aussi une interface : `kubectl -n argocd port-forward svc/argocd-server 8080:443`, puis `https://localhost:8080` (utilisateur `admin`, mot de passe : `kubectl -n argocd get secret argocd-initial-admin-secret -o jsonpath='{.data.password}' | base64 -d`).

> **Première installation** : les images `*-migrate` (migrations) n'existent qu'après la fusion de V1-24 dans `develop` et le passage de la CI. Avant, `core-backend` et `notification-service` restent bloqués sur leur Job de migration (`ImagePullBackOff`) : c'est normal, mets à jour les tags (section suivante) avec le SHA publié après la fusion.

## Mettre à jour

Tout passe par Git ; on ne modifie jamais le cluster à la main (Argo CD annulerait le changement).

- **Environnement `dev` : automatique.** Une fusion dans `develop` construit les images (environ 4 minutes), puis la CI écrit le nouveau SHA dans `deploy/envs/dev/` par un commit « chore(deploy): tags d'image dev ». Argo CD relit Git toutes les 3 minutes environ et remplace les pods un par un : compte **de 5 à 8 minutes** entre la fusion et la nouvelle version. Une fusion qui ne change que la documentation, les tests, `roadmap/` ou `deploy/` ne construit aucune image et ne redéploie rien ; une fusion qui touche une seule app ne reconstruit que son image (les autres sont retaguées). Pour aller plus vite : bouton *Refresh* de l'application dans l'interface Argo CD.
- **Le web n'est pas concerné** (son image est construite en local) : `deploy/scripts/build-web.sh <env>` puis `kubectl -n azimut-<env> rollout restart deploy/web`.
- **Les migrations** s'exécutent seules : avant chaque déploiement de `core-backend` et de `notification-service`, un Job lance `prisma migrate deploy`. S'il échoue, la synchronisation s'arrête et l'ancienne version continue de tourner : `kubectl -n azimut-dev logs job/core-backend-migrate`.
- **Changer un réglage** (adresse, ressources, nombre de réplicas) : modifie le fichier de valeurs de l'environnement, même chemin.
- **Mettre à jour un opérateur** : change sa `version` dans `argocd/root/values.yaml`. Lis d'abord ses notes de version : une CRD peut changer. Pour Kafka, la `version` dans `charts/kafka/values.yaml` doit exister dans l'opérateur épinglé.

## Revenir en arrière

- **Retour à la version précédente d'un service** : `git revert` du commit qui a changé le tag, puis push. Argo CD redéploie l'ancienne image.
- **Retour d'un réglage** : même chose, `git revert`.
- **Attention aux migrations** : Prisma n'a pas de retour arrière. Revenir à une image plus ancienne ne défait pas une migration déjà appliquée ; un schéma se corrige par une nouvelle migration (la version précédente du code doit rester compatible avec le schéma, sinon ne reviens pas en arrière).
- **Tout recommencer** : `deploy/scripts/cluster-down.sh` puis reprendre à « Installer ».

## Sauvegarder et restaurer

Chaque nuit à 02:30 UTC (ou au réveil du Mac), un CronJob par base écrit un `pg_dump` dans son propre volume et supprime ceux de plus de 7 jours (`backup` dans `charts/postgres/values.yaml`).

```bash
kubectl -n azimut-dev create job --from=cronjob/trading-backup trading-backup-manuel   # sauvegarder maintenant
deploy/scripts/restore.sh dev trading                                                   # la plus récente ; `notifications` pour l'autre base
```

`restore.sh` ne touche jamais la base en service : il restaure dans `<base>_restore`, à côté, puis compare le nombre de lignes et l'empreinte de chaque table. Un écart est normal si la base a changé depuis la sauvegarde. Remplacer la base en service reste une décision manuelle : arrêter les services, puis restaurer.

- **Prouvé le 2027-01-02** sur la stack jetable, avec les mêmes commandes `pg_dump` et `pg_restore` : 14 tables de `trading` et 3 de `notifications`, contenu identique. Puis sur le cluster, avec le CronJob lancé à la main et `restore.sh` : les deux bases identiques, restauration en moins d'une seconde (base presque vide).
- **Limite** : les sauvegardes sont sur le même nœud que les bases. Elles protègent d'une erreur ou d'une base abîmée, pas de la perte du nœud ni de `cluster-down.sh`.

## Accès à Kafka

Chaque service a son compte (`kafka-<service>`) et ne peut lire ou écrire que ses topics : la matrice est `users` dans `charts/kafka/values.yaml`, comparée aux contrats par `packages/contracts/test/deploy-topics.test.ts`. Strimzi tire les mots de passe et les range dans un Secret du même nom ; aucun n'est dans Git. En local (`docker compose`), Kafka reste sans identifiant.

- **Ajouter un topic ou un consommateur** : compléter `topics` et `users` dans le même commit, sinon le broker refuse le service.
- **Passer un cluster existant à l'authentification** : le broker bascule d'un coup et les images d'avant ne savent pas s'identifier. Relevé le 2027-01-02 : API indisponible environ 4 minutes (sonde de core-backend en échec), tout sain 7 min 20 après la fusion. Les demandes déjà publiées sont conservées.

Vérifié le 2027-01-02 sur `1a93487`, depuis un pod de test :

| Client | Résultat |
| --- | --- |
| Sans identifiant | Coupé par le broker, aucun topic listé |
| `kafka-risk-engine`, mauvais mot de passe | `SaslAuthenticationException` |
| `kafka-risk-engine`, bon mot de passe | Voit ses trois topics et leurs `.dlq`, rien d'autre |
| Le même, lecture ou écriture sur `notification.requested` | `TopicAuthorizationException` |

Les quatre services répondent `200` sur `/readiness`, et un backtest va jusqu'à son risque, sa projection et ses notifications.

## Observabilité

Le chart `observability` installe le collecteur OTLP, Tempo, Prometheus, `kafka-exporter` et Grafana dans le même namespace. Sur un environnement existant, relancer `deploy/scripts/create-secrets.sh dev` : il ajoute les Secrets `grafana-admin` et `alert-discord`.

```bash
kubectl -n azimut-dev get secret grafana-admin -o jsonpath='{.data.password}' | base64 -d   # mot de passe de l'utilisateur admin
kubectl -n azimut-dev port-forward svc/grafana 3002:3000                                     # puis http://localhost:3002
```

Aucun ingress : ni Grafana ni les `/metrics` des services ne sont exposés hors du cluster. Métriques et traces sont perdues au redémarrage de leur pod.

### Alertes

Quatre règles (`alerts/azimut.rules.yml`) : service indisponible, simulations en échec, retard Kafka, erreurs HTTP. Grafana les évalue toutes les 30 s et envoie un message Discord (`alerts/discord.yml`) avec le service, l'heure, la gravité et le lien du runbook. Chaque seuil est justifié dans sa page de `runbooks/`.

- **Donner l'adresse du salon** : Discord › Paramètres du salon › Intégrations › Webhooks › Nouveau webhook › Copier l'URL. Puis, dans un terminal, `deploy/scripts/create-secrets.sh dev` : il la demande sans l'afficher et la range dans le Secret `alert-discord`. Elle ne va jamais dans Git : quiconque la connaît peut écrire dans le salon. **Sans ce Secret, Grafana ne démarre pas.**
- **Changer d'adresse** : `ALERT_DISCORD_WEBHOOK_URL=<adresse> deploy/scripts/create-secrets.sh dev`, puis `kubectl -n azimut-dev rollout restart deploy/grafana`.
- **Pas de rafale** : les alertes simultanées partent dans un seul message après 30 s, puis un message au plus toutes les 5 minutes, et un rappel toutes les 4 heures. Le retour à la normale est envoyé aussi.
- **Tester** : `bun run alerts` (Docker requis, environ 2 min) arrête de vrais services et vérifie les messages reçus par un faux Discord, avec les mêmes fichiers et des durées raccourcies.
- **Relevé sur le cluster** (2027-01-02, `6c7f98d`) : pod `risk-engine` supprimé et nœud fermé aux nouveaux pods.

| Heure | Événement |
| --- | --- |
| 18:00:02 | Arrêt de `risk-engine` |
| 18:02:35 | Alerte `ServiceIndisponible` déclenchée |
| 18:03:06 | Message de panne envoyé, soit 3 min 04 après l'arrêt ; aucun autre pendant la panne |
| 18:04:02 | `risk-engine` de nouveau prêt, 11 s après la réouverture du nœud |
| 18:08:07 | Message de retour à la normale (5 minutes au moins après le premier) |

- **Limites** : Grafana n'applique le canal qu'une minute environ après son démarrage ; s'il est lui-même arrêté, ou le Mac éteint, rien n'est envoyé. Le web n'est pas surveillé (TD-130).

## Relevé

Stack complète avec l'observabilité, relevée le 2026-12-30 sur un Mac Apple Silicon (Docker : 7,75 Gio, 10 processeurs), commit `cee1d11` :

- Argo CD : 13 applications `Synced` et `Healthy`. `ingress-nginx` garde une dernière opération en `Failed`, car son image est arrivée après le délai ; sans effet, le contrôleur tourne.
- Pods de `azimut-dev` : tous prêts, les deux Jobs de migration terminés.
- Mémoire du nœud : 5,5 Gio en fonctionnement, pic à 6,8 Gio pendant l'installation (cache disque compris).
- Durée : environ 40 minutes, presque toutes passées à télécharger les images (environ 600 Kio/s ce jour-là). Pendant ce temps, les deux moteurs et `kafka-exporter` redémarrent en boucle : ils attendent Kafka.

## En cas de problème

| Symptôme | Cause probable | Que faire |
| --- | --- | --- |
| Pod en `CreateContainerConfigError` | Secret absent : `azimut-secrets`, ou `alert-discord` pour Grafana | `deploy/scripts/create-secrets.sh <env>` |
| Pod en `ImagePullBackOff` | Tag d'image inexistant, ou image web non chargée | Vérifier le tag dans `envs/` ; relancer `build-web.sh <env>` |
| Pod en `Pending` | Mémoire de Docker insuffisante | Augmenter la mémoire de Docker Desktop (8 Go) |
| Application Argo CD `OutOfSync` / `Degraded` | Voir le détail dans l'interface Argo CD | `kubectl -n argocd describe application <nom>` |
| `Topic authorization failed` ou `SASL authentication failed` dans les logs | Droit absent de la matrice, ou image antérieure à l'authentification | Compléter `users` (`charts/kafka/values.yaml`) ; vérifier le tag de l'image |
| Service qui redémarre en boucle | Base ou Kafka pas encore prêts | Attendre ; sinon `kubectl -n azimut-dev logs deploy/<service>` |
| `http://dev.azimut.localtest.me` ne répond pas | Ingress pas prêt, ou port 80 déjà pris sur le Mac | `kubectl -n ingress-nginx get pods` ; libérer le port 80 |

Voir l'état d'un environnement : `kubectl -n azimut-dev get pods,svc,ingress`. Les sondes de chaque service sont aussi lues par la page *Monitoring* du web.
