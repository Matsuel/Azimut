# V2-08 · Assistant IA : pistes d'optimisation — Tâches

> Décisions : `README.md`. Échelle de points, statuts et définition de terminé commune : [`roadmap/README.md`](../README.md). Points prévus.

## Synthèse

| Tâche | Titre | US | Couche | Priorité | Points | Dépend de | Commits |
| --- | --- | --- | --- | --- | --- | --- | --- |
| T-01 | Spike : modèle, coût par conseil, 5 cas de référence, garde-fous (note dans le README) | US-03 | doc | MUST | 3 | — | — |
| T-02 | Contrats : demande, suggestion, résultat, topics, type de notification | US-01 | contracts | MUST | 3 | — | — |
| T-03 | Prisma : `AiAdvice` et usage mensuel, migration | US-01, US-04 | core-backend | MUST | 3 | T-02 | — |
| T-04 | Squelette du worker `ai-advisor` (env, sondes, consumer Kafka) | US-01 | ai-advisor | MUST | 5 | T-02 | — |
| T-05 | Entrée figée, prompt versionné, `LlmClient`, sortie validée, citations vérifiées | US-01, US-03 | ai-advisor | MUST | 8 | T-01, T-02, T-04 | — |
| T-06 | Garde-fous et jeu de cas de référence avec faux modèle | US-03 | ai-advisor | MUST | 5 | T-05 | — |
| T-07 | core-backend : demande, quota Pro, cache par empreinte, consommation du résultat, notification | US-01, US-04 | core-backend | MUST | 8 | T-03, T-05 | — |
| T-08 | Routes `POST /api/advice`, `GET /api/advice/:id`, `API.md` | US-01 | core-backend | MUST | 3 | T-07 | — |
| T-09 | Web : carte « Conseils IA », « Tester cette piste », portefeuille réel | US-01, US-02, US-05 | web | MUST | 8 | T-08 | — |
| T-10 | Web : mentions IA, quota, mur de l'offre gratuite | US-03, US-04 | web | MUST | 3 | T-09 | — |
| T-11 | Textes FR/EN et glossaire | US-01 | web | MUST | 2 | T-09 | — |
| T-12 | Monitoring : ligne `ai-advisor`, jetons et coût mesurés, interrupteur | US-06 | ai-advisor, web | SHOULD | 3 | T-04 | — |
| T-13 | E2E avec faux modèle | US-06 | web | SHOULD | 3 | T-09 | — |

**Total** : 57 points — MUST 51, SHOULD 6.

| Lot | Tâches | Points |
| --- | --- | --- |
| 1. Service et pistes | T-01, T-02, T-03, T-04, T-05, T-06, T-07, T-08 | 38 |
| 2. Parcours et offre | T-09, T-10, T-11 | 13 |
| 3. Exploitation | T-12, T-13 | 6 |

**Chemin critique** (38 points) : T-02 → T-04 → T-05 → T-07 → T-08 → T-09 → T-10. La tâche la plus risquée est T-01 : coût réel, latence et formulations autorisées conditionnent le quota Pro et le cadrage juridique ; à faire avant tout code.

**Parallélisable** : T-03 et T-04 après T-02 ; T-06 après T-05 ; T-12 dès T-04 ; T-11 en parallèle de T-10.

## Graphe des dépendances

```mermaid
flowchart LR
    T02[T-02] --> T03[T-03]
    T02[T-02] --> T04[T-04]
    T01[T-01] --> T05[T-05]
    T02[T-02] --> T05[T-05]
    T04[T-04] --> T05[T-05]
    T05[T-05] --> T06[T-06]
    T03[T-03] --> T07[T-07]
    T05[T-05] --> T07[T-07]
    T07[T-07] --> T08[T-08]
    T08[T-08] --> T09[T-09]
    T09[T-09] --> T10[T-10]
    T09[T-09] --> T11[T-11]
    T04[T-04] --> T12[T-12]
    T09[T-09] --> T13[T-13]
```

---

## Lot 1. Service et pistes

### T-01 · Spike : modèle, coût par conseil, 5 cas de référence, garde-fous (note dans le README)

- **US** : US-03 · **Priorité** : MUST · **Points** : 3 · **Dépend de** : — · **Commits** : —
- **Fichiers** : `roadmap/v2-08-assistant-ia-conseils/README.md` (bilan du spike)

Critères d'acceptation :
- [ ] Coût et latence mesurés sur 5 backtests réels avec le modèle retenu ; quota Pro (D5) confirmé ou corrigé.
- [ ] Formulations autorisées et interdites écrites ; point juridique (D2) transmis au propriétaire du produit.

### T-02 · Contrats : demande, suggestion, résultat, topics, type de notification

- **US** : US-01 · **Priorité** : MUST · **Points** : 3 · **Dépend de** : — · **Commits** : —
- **Fichiers** : `packages/contracts/src/advice.ts`, `topics`, `notification.ts`

Critères d'acceptation :
- [ ] `AdviceRequested` (résumé de métriques, empreinte), `AdviceCompleted` (suggestions ou erreur), topics `advice.*`.
- [ ] Unités commentées (ratio, EUR, date `YYYY-MM-DD`) ; type `advice.ready`.

### T-03 · Prisma : `AiAdvice` et usage mensuel, migration

- **US** : US-01, US-04 · **Priorité** : MUST · **Points** : 3 · **Dépend de** : T-02 · **Commits** : —
- **Fichiers** : `apps/core-backend/prisma/schema.prisma`, `migrations/`

Critères d'acceptation :
- [ ] `AiAdvice` : utilisateur, backtest, empreinte, statut, résultat JSON nullable, version du prompt ; usage mensuel.
- [ ] Migration sur `trading` et `trading_test` ; champs de résultat nullables.

### T-04 · Squelette du worker `ai-advisor` (env, sondes, consumer Kafka)

- **US** : US-01 · **Priorité** : MUST · **Points** : 5 · **Dépend de** : T-02 · **Commits** : —
- **Fichiers** : `apps/ai-advisor/` (`index.ts`, `env.ts`, `AGENTS.md`, `package.json`)

Critères d'acceptation :
- [ ] Copie de la forme de `risk-engine` : consumer Kafka, `startProbeServer`, arrêt propre, `.env.example`.
- [ ] Message invalide loggué et ignoré, jamais une cause de crash.

### T-05 · Entrée figée, prompt versionné, `LlmClient`, sortie validée, citations vérifiées

- **US** : US-01, US-03 · **Priorité** : MUST · **Points** : 8 · **Dépend de** : T-01, T-02, T-04 · **Commits** : —
- **Fichiers** : `apps/ai-advisor/engine/`, `services/`, `test/`

Critères d'acceptation :
- [ ] Fonction pure qui construit l'entrée depuis le résumé ; prompt dans un fichier versionné.
- [ ] `LlmClient` (interface) avec client réel ; sortie validée par `zod` ; une citation de métrique absente rejette la piste.
- [ ] Idempotence : la même demande rejouée publie le même résultat.

### T-06 · Garde-fous et jeu de cas de référence avec faux modèle

- **US** : US-03 · **Priorité** : MUST · **Points** : 5 · **Dépend de** : T-05 · **Commits** : —
- **Fichiers** : `apps/ai-advisor/test/advice.golden.test.ts`

Critères d'acceptation :
- [ ] Cas : piste nominative d'achat refusée, format invalide, citation inexistante, données insuffisantes.
- [ ] Aucun test n'ouvre de connexion.

### T-07 · core-backend : demande, quota Pro, cache par empreinte, consommation du résultat, notification

- **US** : US-01, US-04 · **Priorité** : MUST · **Points** : 8 · **Dépend de** : T-03, T-05 · **Commits** : —
- **Fichiers** : `apps/core-backend/services/advice.service.ts`, `repositories/`, `consumers/`, `test/`

Critères d'acceptation :
- [ ] Plan Pro et quota lus du plan (`PLAN_LIMIT`) ; empreinte identique = réponse réutilisée sans quota.
- [ ] Transition gardée par statut ; un échec du modèle ne consomme pas le quota ; `notification.requested` après changement de ligne.

### T-08 · Routes `POST /api/advice`, `GET /api/advice/:id`, `API.md`

- **US** : US-01 · **Priorité** : MUST · **Points** : 3 · **Dépend de** : T-07 · **Commits** : —
- **Fichiers** : `apps/core-backend/routes/advice/`, `controller/`, `API.md`

Critères d'acceptation :
- [ ] Session requise, propriétaire du backtest vérifié (`404` sinon) ; test de route avec `startApp`.

## Lot 2. Parcours et offre

### T-09 · Web : carte « Conseils IA », « Tester cette piste », portefeuille réel

- **US** : US-01, US-02, US-05 · **Priorité** : MUST · **Points** : 8 · **Dépend de** : T-08 · **Commits** : —
- **Fichiers** : `apps/web/src/features/advice/`, pages Risque et Résultat, `COMPONENTS.md`

Critères d'acceptation :
- [ ] Carte conforme à la maquette `49` ; états en cours, vide, erreur.
- [ ] « Tester cette piste » pré-remplit le formulaire de backtest sans le lancer.

### T-10 · Web : mentions IA, quota, mur de l'offre gratuite

- **US** : US-03, US-04 · **Priorité** : MUST · **Points** : 3 · **Dépend de** : T-09 · **Commits** : —
- **Fichiers** : `apps/web/src/features/advice/`, `settings`

Critères d'acceptation :
- [ ] Mention « Généré par IA », date, « simulation, pas un conseil » par le composant unique de la feature V2-02.
- [ ] Mur de l'offre gratuite et quota restant dans Abonnement.

### T-11 · Textes FR/EN et glossaire

- **US** : US-01 · **Priorité** : MUST · **Points** : 2 · **Dépend de** : T-09 · **Commits** : —
- **Fichiers** : `apps/web/messages/fr.json`, `en.json`, `constants/glossary.ts`

Critères d'acceptation :
- [ ] Clés FR et EN identiques ; aide contextuelle sur « piste » et « métrique citée ».

## Lot 3. Exploitation

### T-12 · Monitoring : ligne `ai-advisor`, jetons et coût mesurés, interrupteur

- **US** : US-06 · **Priorité** : SHOULD · **Points** : 3 · **Dépend de** : T-04 · **Commits** : —
- **Fichiers** : `apps/ai-advisor/`, `apps/core-backend/` (services sondés), `apps/web/src/features/monitoring/`

Critères d'acceptation :
- [ ] Ligne `ai-advisor` sur la page Monitoring ; jetons et coût par conseil journalisés.
- [ ] Variable d'environnement qui coupe les appels au modèle.

### T-13 · E2E avec faux modèle

- **US** : US-06 · **Priorité** : SHOULD · **Points** : 3 · **Dépend de** : T-09 · **Commits** : —
- **Fichiers** : `apps/web/e2e/advice.e2e.ts`, `e2e/stack.ts`

Critères d'acceptation :
- [ ] Parcours : backtest terminé, demande, pistes affichées, test d'une piste, contre un faux modèle.
