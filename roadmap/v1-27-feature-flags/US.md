# V1-27 · Feature flags — User stories

> Sources : demande de l'utilisateur du 2026-12-11 ; maquettes Figma `V1-27 · Feature flags (62 à 62.4)`, section `883:29107`.

**Maquettes** (**validées le 11/12/2026**, « on part sur ça » ; le code peut commencer quand la feature devient la prochaine) : `62` liste `883:29108`, `62.1` chargement `883:29679`, `62.2` erreur `883:30244`, `62.3` aucun flag `883:30739`, `62.4` confirmation `883:31253`, `Sidebar · à modifier (V1-27)` `883:31839`.

## Point de départ

| Couche | Existant | Manque |
| --- | --- | --- |
| `packages/contracts` | Schémas zod et topics partagés | `feature-flags.ts` : registre `FEATURE_FLAGS`, schémas des réponses (dates ISO 8601) |
| `apps/core-backend/prisma/schema.prisma` | Base `trading` | Modèle `FeatureFlag` et sa migration |
| `apps/core-backend` (repository, service, routes) | Rôle administrateur (`hasAdminRole`), routes admin du Monitoring | `feature-flag.repository.ts`, `feature-flag.service.ts`, `feature-flag.controller.ts`, `routes/feature-flag/`, middleware `requireFlag`, code `FEATURE_DISABLED`, entrées dans `API.md` |
| `apps/web/src/features/` | `monitoring/` (groupe `(admin)`), `apps/web/src/constants/sidebar.tsx` | `features/flags/` (api, hook, `FlagGate`), page `(admin)/feature-flags`, entrée sidebar, textes fr/en |
| `docs/adr/` | Décisions d'architecture | ADR « feature flags en base dans core-backend » |

## Hors périmètre

- Ciblage par utilisateur, par rôle ou par pourcentage (D1) : à reprendre avec OpenFeature, GrowthBook ou Unleash si le besoin apparaît.
- Création ou suppression d'un flag depuis l'interface (D2).
- Journal d'audit des bascules : V3-07.
- Consommateur du topic `feature-flag.changed` dans un engine ou notification-service : écrit par la première feature qui en a besoin (D8).
- Flag dans le payload d'un contrat Kafka métier (D4).
- Premier flag réel : il est ajouté par la première feature qui en a besoin, pas par celle-ci.

## Décisions à valider

Aucune : D1 à D8 du `README.md` sont prises.

---

## User stories

### Lot 1 — Socle

#### US-01 · Déployer éteint, activer après — MUST

**En tant que** développeur, **je veux** déclarer un flag dans le code et le trouver éteint après déploiement **afin de** livrer une fonctionnalité sans l'exposer.

Critères d'acceptation :
- [ ] Un flag ajouté au registre existe en base, éteint, après le démarrage de core-backend, sans migration de données.
- [ ] Une ligne en base absente du registre est ignorée et loguée en `warn`, jamais supprimée.
- [ ] `GET /api/flags` renvoie l'état de tous les flags du registre pour un utilisateur connecté, refuse un visiteur (`401`).
- [ ] Une bascule est visible en moins de 5 s côté API (cache) ; un test le vérifie.
- [ ] Chaque bascule publie un événement sur le topic compacté `feature-flag.changed` ; au démarrage, core-backend republie l'état de tous les flags (T-09).

Tâches : T-02, T-03, T-04, T-05, T-09.

#### US-03 · Une fonctionnalité éteinte est inaccessible — MUST

**En tant qu'** administrateur, **je veux** qu'un flag éteint ferme l'accès à la fonctionnalité **afin de** ne rien exposer avant d'être prêt.

Critères d'acceptation :
- [ ] Une route protégée par `requireFlag("clé")` répond `404` avec le code `FEATURE_DISABLED` quand le flag est éteint, et passe la main quand il est allumé.
- [ ] `FlagGate` et `useFlag("clé")` masquent un écran ou une entrée de menu tant que le flag est éteint, sans clignotement au chargement (rien d'affiché avant la réponse).
- [ ] Tests : middleware éteint et allumé, `FlagGate` éteint, allumé et en chargement.

Tâches : T-05, T-06.

### Lot 2 — Administration

#### US-02 · Un administrateur bascule un flag — MUST

**En tant qu'** administrateur, **je veux** allumer ou éteindre un flag depuis une page **afin d'** activer une fonctionnalité sans redéployer.

Critères d'acceptation :
- [ ] La page `Feature flags` (groupe administrateur de la sidebar, après Monitoring) liste clé, description, état, dernière modification et administrateur, d'après `GET /api/admin/feature-flags`.
- [ ] Allumer demande une confirmation (maquette 62.4) ; éteindre ne demande rien.
- [ ] Un utilisateur non administrateur reçoit `403` sur les routes admin et est redirigé depuis la page.
- [ ] Chargement par squelettes, erreur avec « Réessayer », état vide « Aucun flag déclaré » (maquettes 62.1 à 62.3).
- [ ] Textes en français et en anglais, rendu mesuré contre la maquette aux cinq largeurs.

Tâches : T-01, T-07.

### Lot 3 — Exploitation

#### US-04 · Retirer les flags devenus inutiles — SHOULD

**En tant que** développeur, **je veux** voir l'ancienneté de chaque flag et savoir quand le retirer **afin de** ne pas accumuler de dette.

Critères d'acceptation :
- [ ] La page affiche l'ancienneté de chaque flag (date de création de la ligne).
- [ ] Une règle écrite dans `AGENTS.md` (racine) impose, à la création d'un flag, une ligne `TECH-DEBT.md` avec la condition de retrait.
- [ ] L'ADR décrit le cycle de vie d'un flag : déclarer, allumer, généraliser, retirer du code.
- [ ] Un parcours E2E : un administrateur ouvre la page, un non-administrateur en est écarté.

Tâches : T-08.
