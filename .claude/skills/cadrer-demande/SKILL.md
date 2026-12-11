---
name: cadrer-demande
description: Cadrage d'une nouvelle demande avant d'agir. Use when le hook signale une nouvelle demande, ou quand une demande arrive sans écran, attendu, critère de fin ou périmètre clair.
---

# cadrer-demande

Avant d'agir sur une nouvelle demande, vérifie qu'elle contient le **contexte minimal** de son type, puis choisis le skill qui la porte. Le cadrage coûte une ligne quand tout est là ; il ne devient une question que si un trou bloque.

## Étapes

1. **Classer** la demande dans un type du tableau ci-dessous. Une demande hors tableau (question, conversation, petite retouche dans le fil d'une tâche en cours) : passe directement à l'action, sans ligne de cadrage.

2. **Combler par l'environnement d'abord.** Ce qui se trouve en lisant (`AGENTS.md`, `CLAUDE.md`, code, branche courante, tickets, fil de la conversation) ne se demande pas.

3. **Décider** :
   - Il manque une info **bloquante** (sans elle, le résultat risque d'être faux ou refait) : pose 1 à 3 questions précises avec `AskUserQuestion`, chacune avec des options concrètes, puis arrête-toi.
   - Il manque une info **secondaire** : choisis le défaut le plus probable et annonce-le comme hypothèse.
   - Rien ne manque : continue.

4. **Annoncer** en une ligne, avant d'agir :
   `Cadrage : <type> · hypothèses : <…ou aucune> · skill : <nom>`
   Pour un skill à lancement manuel (`/to-tickets`, `/handoff`, `/grilling`, `/ameliorer-systeme`), suggère la commande à l'utilisateur ; sinon invoque le skill toi-même.

Terminé quand la ligne de cadrage est écrite, ou que les questions bloquantes sont posées.

## Contexte minimal par type

| Type | Contexte bloquant | Skill |
|---|---|---|
| Écran depuis Figma | lien avec `node-id`, page/route cible | `figma-ecran` |
| Bug / comportement faux | attendu vs observé, où (écran, route, taille d'écran), message d'erreur ou log | `diagnosing-bugs`, puis `verifier-rendu` quand l'écart est visuel (couleur, espacement, débordement) |
| Erreur collée (stack, log, `Error Type`, sortie de commande en échec), même sans phrase autour | — (l'erreur suffit ; demande l'action qui l'a produite seulement si elle ne se déduit pas du fil) | `diagnosing-bugs` |
| Responsive | écran, largeur où ça casse, attendu (maquette ou description) | `figma-ecran` si maquette, sinon `diagnosing-bugs` |
| Feature planifiée (« commence / continue / termine la feature V2-05 », « lance T-xx ») dans un projet dont le dossier `roadmap/v<V>-<NN>-*/` existe | identifiant de la feature (`V2-05`) | skill projet `implementer-feature` s'il existe |
| Nouvelle feature | ce que l'utilisateur obtient, périmètre (front/back/service), critère de fin | `grilling` si flou, puis `tdd` ou `superpowers:writing-plans` |
| Ticket Jira | clé du ticket | `ticket-jira` |
| Retours de PR | numéro ou branche de la PR | `retours-pr` |
| Revue / refacto / « rends propre » | périmètre (feature, dossier), référence des règles (`AGENTS.md`) | `audit-archi` |
| Nouveau projet / conventions | sous-projets concernés | `init-conventions` |
| Nouveau microservice | nom, responsabilité, service modèle à copier | `nouveau-service` |
| Découpage en tâches / US | source (roadmap, spec, conversation) | `/to-tickets` |
| Action sur la prod ou destructive | cible exacte, confirmation explicite | aucun : confirme en clair avant d'agir |
| Fin de tâche de code | — | `verify` du projet s'il existe, sinon `superpowers:verification-before-completion` ; `verifier-rendu` sur chaque écran touché |
| Revue d'une PR d'un autre (lien ou numéro de PR à relire) | numéro ou URL de la PR | `reviser-pr` |

## Réglages, pas consignes

Modèle, effort et style de sortie demandés dans le prompt (« mets-toi en effort medium ») se règlent avec `/model`, `/effort` ou `settings.json`. Applique la demande, puis signale une fois dans la ligne de cadrage la commande qui la rendrait permanente.
