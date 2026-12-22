# V2-08 · Assistant IA : pistes d'optimisation — Tâches

> Décisions : `README.md`. Échelle de points, statuts et définition de terminé commune : [`roadmap/README.md`](../README.md). Points prévus.

## Synthèse

| Tâche | Titre | US | Couche | Priorité | Points | Dépend de | Commits |
| --- | --- | --- | --- | --- | --- | --- | --- |
| T-01 | Spike : modèle, coût par conseil, 5 cas de référence, garde-fous (note dans le README) | US-03 | doc | MUST | 3 | — | — |
| T-02 | Contrats : demande, suggestion, résultat, topics, type de notification | US-01 | contracts | MUST | 3 | — | — |
| T-03 | Prisma : `AiAdvice` et usage mensuel, migration | US-01, US-04 | core-backend | MUST | 3 | T-02 | — |
| T-04 | Squelette du worker `ai-advisor` (env, sondes, consumer Kafka) | US-01 | ai-advisor | MUST | 5 | T-02 | — |
| T-05 | Entrée figée, prompt versionné, sortie validée, citations vérifiées | US-01, US-03 | ai-advisor | MUST | 5 | T-01, T-02, T-04 | — |
| T-06 | Garde-fous et jeu de cas de référence avec faux modèle | US-03 | ai-advisor | MUST | 5 | T-05 | — |
| T-07 | core-backend : demande, consommation du résultat, notification | US-01 | core-backend, notification-service, web | MUST | 5 | T-03 | — |
| T-08 | Routes `POST /api/advice`, `GET /api/advice/:id`, `API.md` | US-01 | core-backend | MUST | 3 | T-16 | — |
| T-09 | Web : carte « Conseils IA » | US-01 | web | MUST | 5 | T-08 | — |
| T-10 | Web : mentions IA, quota, mur de l'offre gratuite | US-03, US-04 | web | MUST | 3 | T-09 | — |
| T-11 | Textes FR/EN et glossaire | US-01 | web | MUST | 2 | T-09 | — |
| T-12 | Monitoring : ligne `ai-advisor`, jetons et coût mesurés, interrupteur | US-06 | ai-advisor, web | SHOULD | 3 | T-04 | — |
| T-13 | E2E avec faux modèle | US-06 | web | SHOULD | 3 | T-15, T-17 | — |
| T-14 | Déploiement de `ai-advisor` : chart, image, topics, secret, scripts, ADR | US-01 | deploy, doc | MUST | 3 | T-15 | — |
| T-15 | Client du modèle : délai, seconde tentative, erreurs, jetons comptés | US-01 | ai-advisor | MUST | 3 | T-05 | — |
| T-16 | core-backend : quota Pro et cache par empreinte | US-04 | core-backend | MUST | 3 | T-07 | — |
| T-17 | Web : « Tester cette piste », backtest prérempli | US-02 | web | MUST | 3 | T-09 | — |
| T-18 | Web et core-backend : pistes sur un portefeuille réel | US-05 | core-backend, web | SHOULD | 2 | T-17 | — |

**Total** : 62 points — MUST 54, SHOULD 8.

| Lot | Tâches | Points |
| --- | --- | --- |
| 1. Service et pistes | T-01, T-02, T-03, T-04, T-05, T-06, T-07, T-08, T-15, T-16 | 38 |
| 2. Parcours et offre | T-09, T-10, T-11, T-17, T-18 | 15 |
| 3. Exploitation | T-12, T-13, T-14 | 9 |

**Chemin critique** (28 points) : T-02 → T-03 → T-07 → T-16 → T-08 → T-09 → T-17 → T-13. La tâche la plus risquée est T-01 : coût réel, latence et formulations autorisées conditionnent le quota Pro et le cadrage juridique ; à faire avant tout code.

**Parallélisable** : le worker (T-04 → T-05 → T-15 → T-14) et core-backend (T-03 → T-07 → T-16 → T-08) avancent ensemble dès T-02 ; T-06 après T-05 ; T-12 dès T-04 ; T-10, T-11 et T-17 après T-09.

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
    T07[T-07] --> T16[T-16]
    T16[T-16] --> T08[T-08]
    T05[T-05] --> T15[T-15]
    T15[T-15] --> T14[T-14]
    T08[T-08] --> T09[T-09]
    T09[T-09] --> T10[T-10]
    T09[T-09] --> T11[T-11]
    T04[T-04] --> T12[T-12]
    T09[T-09] --> T17[T-17]
    T17[T-17] --> T18[T-18]
    T15[T-15] --> T13[T-13]
    T17[T-17] --> T13[T-13]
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
- **Fichiers** : `packages/contracts/src/advice.ts`, `notification.ts`, `deploy/charts/kafka/values.yaml`, `packages/contracts/test/`

Critères d'acceptation :
- [ ] `AdviceRequested` (résumé de métriques, empreinte), `AdviceCompleted` (suggestions ou erreur), topics `advice.*`, déclarés dans le chart Kafka (`deploy-topics.test.ts`).
- [ ] Unités commentées (ratio, EUR, date `YYYY-MM-DD`) ; type `ADVICE_READY` et sa catégorie (`NOTIFICATION_CATEGORY_BY_TYPE`).

### T-03 · Prisma : `AiAdvice` et usage mensuel, migration

- **US** : US-01, US-04 · **Priorité** : MUST · **Points** : 3 · **Dépend de** : T-02 · **Commits** : —
- **Fichiers** : `apps/core-backend/prisma/schema.prisma`, `migrations/`

Critères d'acceptation :
- [ ] `AiAdvice` : utilisateur, backtest (suppression en cascade avec lui), empreinte, statut, résultat JSON nullable, version du prompt.
- [ ] Usage mensuel dans une table à part, conservée par `AccountRepository.deleteUserData` ; test de la réinitialisation.
- [ ] Migration sur `trading` et `trading_test` ; champs de résultat nullables.

### T-04 · Squelette du worker `ai-advisor` (env, sondes, consumer Kafka)

- **US** : US-01 · **Priorité** : MUST · **Points** : 5 · **Dépend de** : T-02 · **Commits** : —
- **Fichiers** : `apps/ai-advisor/` (`index.ts`, `env.ts`, `AGENTS.md`, `package.json`)

Critères d'acceptation :
- [ ] Copie de la forme de `risk-engine` : consumer Kafka, `startProbeServer`, arrêt propre, `.env.example`.
- [ ] Message invalide loggué et ignoré, jamais une cause de crash.

### T-05 · Entrée figée, prompt versionné, sortie validée, citations vérifiées

- **US** : US-01, US-03 · **Priorité** : MUST · **Points** : 5 · **Dépend de** : T-01, T-02, T-04 · **Commits** : —
- **Fichiers** : `apps/ai-advisor/engine/`, `services/`, `test/`

Critères d'acceptation :
- [ ] Fonction pure qui construit l'entrée depuis le résumé ; prompt dans un fichier versionné ; ni nom, ni e-mail, ni texte libre (nom du backtest) dans l'entrée.
- [ ] Interface `LlmClient` et faux client ; sortie validée par `zod` ; une citation de métrique absente rejette la piste.
- [ ] Idempotence : la même demande rejouée publie le même résultat.

### T-06 · Garde-fous et jeu de cas de référence avec faux modèle

- **US** : US-03 · **Priorité** : MUST · **Points** : 5 · **Dépend de** : T-05 · **Commits** : —
- **Fichiers** : `apps/ai-advisor/test/advice.golden.test.ts`

Critères d'acceptation :
- [ ] Cas : piste nominative d'achat refusée, format invalide, citation inexistante, données insuffisantes.
- [ ] Aucun test n'ouvre de connexion.

### T-07 · core-backend : demande, consommation du résultat, notification

- **US** : US-01 · **Priorité** : MUST · **Points** : 5 · **Dépend de** : T-03 · **Commits** : —
- **Fichiers** : `apps/core-backend/services/advice.service.ts`, `repositories/`, `consumers/`, `index.ts`, `apps/notification-service/prisma/`, `apps/web/src/features/notifications/`, `test/`

Critères d'acceptation :
- [ ] Transition gardée par statut ; rejeu sans effet ; `notification.requested` après changement de ligne, une fois par conseil (`dedupKey`).
- [ ] Une demande sans réponse après le délai passe en échec, par le même balayage que `failStaleExecutions`.
- [ ] Notification : migration de la base `notifications`, icône, texte FR et EN, lien vers le backtest.
- [ ] Tests : rejeu, réponse tardive, backtest supprimé entre-temps.

### T-15 · Client du modèle : délai, seconde tentative, erreurs, jetons comptés

- **US** : US-01 · **Priorité** : MUST · **Points** : 3 · **Dépend de** : T-05 · **Commits** : —
- **Fichiers** : `apps/ai-advisor/lib/`, `env.ts`, `.env.example`, `test/`

Critères d'acceptation :
- [ ] Client réel derrière `LlmClient` : adresse, modèle et clé lus dans `env.ts`, délai maximal, une seconde tentative, jetons d'entrée et de sortie renvoyés avec la réponse.
- [ ] Refus, limite de débit ou réponse coupée du modèle : `AdviceCompleted` en erreur, jamais une demande sans réponse.
- [ ] Ni la clé ni l'entrée complète dans les logs ; tests contre un faux serveur local, sans réseau.

### T-16 · core-backend : quota Pro et cache par empreinte

- **US** : US-04 · **Priorité** : MUST · **Points** : 3 · **Dépend de** : T-07 · **Commits** : —
- **Fichiers** : `apps/core-backend/services/advice.service.ts`, `constants/`, `repositories/`, `test/`

Critères d'acceptation :
- [ ] Plan Pro et quota lus du plan (`PLAN_LIMIT`) ; empreinte identique du même utilisateur = réponse réutilisée sans quota.
- [ ] Quota réservé à la demande et rendu si le modèle échoue ; deux demandes simultanées ne dépassent pas le quota ; tests.

### T-08 · Routes `POST /api/advice`, `GET /api/advice/:id`, `API.md`

- **US** : US-01 · **Priorité** : MUST · **Points** : 3 · **Dépend de** : T-16 · **Commits** : —
- **Fichiers** : `apps/core-backend/routes/advice/`, `controller/`, `API.md`

Critères d'acceptation :
- [ ] Session requise, propriétaire du backtest vérifié (`404` sinon) ; limite de débit sur `POST` ; route derrière un flag (V1-27) ; test de route avec `startApp`.

## Lot 2. Parcours et offre

### T-09 · Web : carte « Conseils IA »

- **US** : US-01 · **Priorité** : MUST · **Points** : 5 · **Dépend de** : T-08 · **Commits** : —
- **Fichiers** : `apps/web/src/features/advice/`, pages Risque et Résultat, `COMPONENTS.md`

Critères d'acceptation :
- [ ] Carte conforme à la maquette `49` sur Risque et sur le résultat (`49.4`) ; états en cours, vide, erreur (`49.1`) ; tests de hook et de rendu.

### T-17 · Web : « Tester cette piste », backtest prérempli

- **US** : US-02 · **Priorité** : MUST · **Points** : 3 · **Dépend de** : T-09 · **Commits** : —
- **Fichiers** : `apps/web/src/features/advice/`, `apps/web/src/features/backtest/`, `COMPONENTS.md`, `test/`

Critères d'acceptation :
- [ ] Maquette `49.3` : le formulaire s'ouvre prérempli, sans lancement ; un paramètre invalide est ignoré et signalé.

### T-18 · Pistes sur un portefeuille réel

- **US** : US-05 · **Priorité** : SHOULD · **Points** : 2 · **Dépend de** : T-17 · **Commits** : —
- **Fichiers** : `apps/core-backend/services/advice.service.ts`, `apps/web/src/features/portfolio/`, `test/`

Critères d'acceptation :
- [ ] L'analyse d'un portefeuille (V2-01) sert d'entrée ; même carte, même quota ; portefeuille d'un autre : `404`.

### T-10 · Web : mentions IA, quota, mur de l'offre gratuite

- **US** : US-03, US-04 · **Priorité** : MUST · **Points** : 3 · **Dépend de** : T-09 · **Commits** : —
- **Fichiers** : `apps/web/src/features/advice/`, `settings`

Critères d'acceptation :
- [ ] Mention « Généré par IA » dans un composant partagé de `components/` (réutilisé par V3-01), date, « simulation, pas un conseil » par le composant unique de la feature V2-02.
- [ ] Mur de l'offre gratuite et quota restant dans Abonnement.

### T-11 · Textes FR/EN et glossaire

- **US** : US-01 · **Priorité** : MUST · **Points** : 2 · **Dépend de** : T-09 · **Commits** : —
- **Fichiers** : `apps/web/messages/fr.json`, `en.json`, `constants/glossary.ts`

Critères d'acceptation :
- [ ] Clés FR et EN identiques ; aide contextuelle sur « piste » et « métrique citée ».

## Lot 3. Exploitation

### T-14 · Déploiement de `ai-advisor`

- **US** : US-01 · **Priorité** : MUST · **Points** : 3 · **Dépend de** : T-15 · **Commits** : —
- **Fichiers** : `deploy/charts/ai-advisor/`, `deploy/envs/dev/`, `deploy/argocd/root/values.yaml`, `deploy/scripts/`, `.github/workflows/images.yml`, `package.json`, `AGENTS.md`, `docs/adr/`

Critères d'acceptation :
- [ ] Chart copié de `risk-engine` (sondes, ressources), application déclarée dans Argo CD, image dans la liste de `images.yml` et de `bump-tags.sh`.
- [ ] Clé du modèle dans `azimut-secrets`, jamais dans le dépôt ; sans clé, le worker démarre et répond « service indisponible ».
- [ ] `bun run dev` lance le worker ; tableaux de structure et de propriété d'`AGENTS.md` à jour ; ADR du worker et du fournisseur de modèle (données envoyées, conservation).

### T-12 · Monitoring : ligne `ai-advisor`, jetons et coût mesurés, interrupteur

- **US** : US-06 · **Priorité** : SHOULD · **Points** : 3 · **Dépend de** : T-04 · **Commits** : —
- **Fichiers** : `apps/ai-advisor/`, `apps/core-backend/` (services sondés), `apps/web/src/features/monitoring/`

Critères d'acceptation :
- [ ] `ai-advisor` ajouté à `MONITORED_SERVICES` et à l'env de core-backend (adresse de ses sondes) : la page Monitoring l'affiche ; jetons et coût par conseil journalisés.
- [ ] Variable d'environnement qui coupe les appels au modèle.

### T-13 · E2E avec faux modèle

- **US** : US-06 · **Priorité** : SHOULD · **Points** : 3 · **Dépend de** : T-15, T-17 · **Commits** : —
- **Fichiers** : `apps/web/e2e/advice.e2e.ts`, `e2e/fake-llm.ts`, `e2e/stack.ts`

Critères d'acceptation :
- [ ] Parcours : backtest terminé, demande, pistes affichées, test d'une piste, contre un faux modèle.
