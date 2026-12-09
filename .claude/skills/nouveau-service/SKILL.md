---
name: nouveau-service
description: Créer ou extraire un microservice en copiant l'architecture d'un service existant du monorepo et le brancher (gateway, événements, contrats). Use when l'utilisateur veut un nouveau service ou sortir du code d'un service existant.
---

# nouveau-service

## Étapes

1. **Cadrer** : nom, responsabilité unique, données possédées (le service écrit seulement dans sa propre base ; les autres apprennent ses changements par événement), mode d'exposition (HTTP derrière la gateway, consommateur d'événements, ou les deux). Service modèle à copier : celui que l'utilisateur nomme, sinon le plus proche par rôle.
2. **Lire le modèle** : son `AGENTS.md`, sa structure, son bootstrap, sa config d'env (validation), ses logs, sa gestion d'erreurs, ses tests, son Dockerfile/scripts.
3. **Créer** le service avec la même structure et les mêmes conventions ; les types partagés vont dans le package de contrats, pas en copie.
4. **Brancher** :
   - HTTP : route dans la table de la gateway du backend (le front n'appelle jamais un service directement) ;
   - événements : topics et schémas de messages dans les contrats, producteur et consommateur des deux côtés, gestion d'erreur et statut (création, en cours, terminé, échec) ;
   - workspace, scripts de dev, CI, `docker-compose` si présent.
5. **Extraire** (si on sort du code d'un service existant) : déplace, puis supprime l'ancien code et redirige ses appelants ; aucune logique ne reste en double.
6. **Documenter** : `AGENTS.md` du service (copié du modèle, adapté), entrée dans le catalogue des routes.
7. **Vérifier** : `verify` du projet, démarrage local du service, un appel de bout en bout via la gateway.

Terminé quand l'appel de bout en bout passe et qu'aucun ancien chemin d'appel ne subsiste.
