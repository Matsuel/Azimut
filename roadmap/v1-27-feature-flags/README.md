# V1-27 · Feature flags : activer une fonctionnalité après le déploiement

- **Statut** : Planifiée
- **Roadmap** : hors « Roadmap annuelle » — demande de l'utilisateur du 2026-12-11, dernière feature de la V1 (avant la V2)
- **Période** : —
- **Branche / PR** : — (`feat/v1-27-feature-flags` à la création)
- **Points** : 30 (MUST 22, SHOULD 8)
- **Maquettes** : section Figma `V1-27 · Feature flags (62 à 62.4)` (`883:29107`) — **validées le 11/12/2026** : liste `883:29108`, chargement `883:29679`, erreur `883:30244`, aucun flag `883:30739`, confirmation avant d'allumer `883:31253`, copie `Sidebar · à modifier (V1-27)` `883:31839`
- **Écrans modifiés** : sidebar (entrée « Feature flags » dans le groupe administrateur, copie `Sidebar · à modifier (V1-27)`) — `dessiné dans la copie` ; `mise à jour faite` au codage
- **Dépend de** : V1-04 (rôles et administration), V1-16 (page Monitoring et groupe `(admin)`)

## Objectif

Déployer du code éteint puis l'activer plus tard, sans redéployer : chaque fonctionnalité en cours naît derrière un flag que l'administrateur allume quand elle est prête. Un flag éteint rend la fonctionnalité inaccessible, côté interface comme côté API.

## Parcours métier

Sans objet : fonction d'exploitation, aucun calcul financier ni donnée de marché.

## Comment

- **Déclaration dans le code** : un registre `FEATURE_FLAGS` dans `packages/contracts` (clé, description, éteint par défaut). Une feature qui a besoin d'un flag l'ajoute au registre dans le même diff ; la page d'administration ne fait que basculer.
- **Stockage** : table `FeatureFlag` (clé, état, dates, dernier administrateur) dans la base `trading`, écrite par core-backend seul. Au démarrage, core-backend crée les lignes manquantes, éteintes.
- **Lecture** : `GET /api/flags` (tout utilisateur connecté, `{ clé: booléen }`) ; cache mémoire de 5 s dans core-backend, relu par le web toutes les 30 s et au retour sur l'onglet.
- **Blocage** : middleware `requireFlag("clé")` sur les routes d'une fonctionnalité (réponse `404` avec le code `FEATURE_DISABLED`) ; côté web, `useFlag("clé")` et `FlagGate` masquent l'écran ou l'entrée de menu.
- **Bascule** : `PATCH /api/admin/feature-flags/:key` (administrateur), depuis la page `Feature flags` du groupe administrateur ; une confirmation précède l'allumage, pas l'extinction.

## Décisions

| # | Décision | Raison | Trace |
| --- | --- | --- | --- |
| D1 | Flags globaux on/off | Couvre « déployer éteint, activer après » ; pas de ciblage par utilisateur ni par rôle tant qu'aucune feature n'en a besoin | `US.md` |
| D2 | La liste des flags vit dans le code, la page ne crée ni ne supprime | Un flag est relu en PR avec sa feature et disparaît du code quand elle est généralisée ; pas de flags orphelins | `US.md` |
| D3 | Éteint par défaut ; une ligne en base sans flag dans le code est ignorée et loguée, jamais supprimée | Un déploiement n'allume rien tout seul ; un retrait de flag ne détruit pas d'historique | `US.md` |
| D4 | Évalué seulement dans core-backend ; aucun flag dans le payload d'un contrat Kafka ni dans un engine (révisé le 2026-12-11 : voir D8) | Les engines n'ont ni base ni API ; une feature d'engine se bloque à l'entrée (route ou publication) | `US.md` |
| D8 | Core-backend publie chaque changement d'état sur un topic compacté `feature-flag.changed` (clé = clé du flag) et republie l'état complet au démarrage ; **aucun consommateur dans cette feature** | Prépare la V2 : un service sans base ni API (engine, notification-service) pourra relire l'état des flags sans appeler core-backend, le topic compacté servant d'instantané rejouable. L'aide consommateur (cache, garde `occurredAt`) s'écrit avec le premier service qui en a besoin, pas avant | Conversation du 2026-12-11 |
| D5 | Cache mémoire de 5 s, sans Redis ni événement | Une bascule se voit en moins de 5 s par instance ; assez pour un usage d'exploitation | `US.md` |
| D6 | Un flag éteint répond `404` `FEATURE_DISABLED` | Pour l'utilisateur la route n'existe pas ; le code stable permet au web de réagir | `US.md` |
| D7 | Pas de journal d'audit des bascules ; `updatedBy` et `updatedAt` seulement | Le journal d'audit est V3-07 ; ses entrées pourront s'y brancher | `US.md` |

## Écarts au plan

Révision du 2026-12-22 : points inchangés (30). Chemins alignés sur le code (`middleware/`, `controller/`, `routes/feature-flag/`, `packages/contracts/src/error.ts`), gardes d'administration nommées, suppression d'un administrateur prévue (`onDelete: SetNull`), maquettes de T-01 cochées (validées le 2026-12-11), chemin critique recalculé (22 points, pas 19).

## Bilan

(à remplir à la clôture)

## Fichiers

- [`US.md`](US.md) — user stories et critères d'acceptation
- [`TASKS.md`](TASKS.md) — tâches, points, dépendances
