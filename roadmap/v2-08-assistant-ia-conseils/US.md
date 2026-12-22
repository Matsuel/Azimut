# V2-08 · Assistant IA : pistes d'optimisation — User stories

> Sources : demande du 2026-12-08, `roadmap/v1-13-risk-engine/`, `roadmap/v1-14-projection-monte-carlo/`, `roadmap/v2-02-offres-et-abonnement/` (plan Pro, `PLAN_LIMIT`). Maquettes dessinées le 2026-12-08, proposées : `49` (`773:28637`), `49.1` (`773:29179`), `49.2` (`773:29710`), section Figma `773:28635`.

## Point de départ

| Couche | Existant | Manque |
| --- | --- | --- |
| `apps/risk-engine`, `apps/backtest-engine` | Corrélations, VaR, contributions, métriques, projection | Rien : l'IA lit leurs résultats |
| `packages/contracts` | Schémas de risque, de projection et de backtest, topics | `advice.ts` : demande, suggestion, résultat |
| `apps/core-backend` | Plans et `PLAN_LIMIT` (V2-02), `notification.requested` | Service de demande de conseil, quota, cache |
| `apps/notification-service`, `apps/web/src/features/notifications` | Enregistrement idempotent par `dedupKey`, une catégorie par type, texte rendu par le web | Type `ADVICE_READY` : contrat, migration, catégorie, icône et textes |
| `apps/` | Workers Kafka sans base (`backtest-engine`, `risk-engine`) | `ai-advisor` |
| `deploy/`, `.github/workflows/images.yml` | Un chart par service, topics déclarés dans le chart Kafka, liste des images | Chart, image, topics `advice.*` et secret de `ai-advisor` |
| `apps/web/src/features/risk`, `backtest` | Pages Risque et Résultat, formulaire de backtest | Carte « Conseils IA », pré-remplissage |

## Hors périmètre

- Chat libre avec l'IA (D9) ; conseils vocaux ; exécution automatique d'une suggestion.
- Recommandation d'achat ou de vente d'un titre nommé (D2).
- Apprentissage ou ajustement du modèle sur les données des utilisateurs.
- Conseils sur un portefeuille réel : SHOULD (US-05), dépend de la feature V2-01.

## Décisions à valider

Voir le tableau D1 à D10 du `README.md`.

---

## User stories

### Lot 1 — Pistes d'optimisation

#### US-01 · Demander des pistes sur un résultat — MUST

**En tant qu'** abonné Pro, **je veux** demander à l'IA des pistes d'optimisation sur un backtest terminé **afin de** savoir quoi tester ensuite.

Critères d'acceptation :
- [ ] Un bouton « Obtenir des pistes » sur Risque et sur le résultat d'un backtest termine une demande asynchrone ; l'état « en cours » s'affiche puis les pistes.
- [ ] Chaque piste a un titre, une explication, les métriques citées et, quand c'est possible, des paramètres de backtest proposés.
- [ ] Un backtest sans risque calculé ou non terminé ne peut pas être soumis, avec la raison.
- [ ] Une demande restée sans réponse passe en échec après un délai, comme une exécution de backtest, et peut être relancée.
- [ ] Le web n'affiche que ce que l'API renvoie ; aucun chiffre n'est calculé côté web.

Tâches : T-02, T-03, T-04, T-05, T-07, T-08, T-09, T-11, T-14, T-15.

#### US-02 · Tester une piste en un clic — MUST

**En tant qu'** utilisateur, **je veux** ouvrir un nouveau backtest pré-rempli avec les paramètres d'une piste **afin de** la vérifier par le calcul.

Critères d'acceptation :
- [ ] « Tester cette piste » ouvre le formulaire de backtest avec les paramètres proposés, modifiables avant lancement.
- [ ] Des paramètres invalides ou hors limites sont ignorés par le formulaire (validation `zod` habituelle) et signalés.
- [ ] Rien n'est lancé sans action explicite de l'utilisateur.

Tâches : T-17.

#### US-03 · Des conseils fiables et encadrés — MUST

**En tant que** propriétaire du produit, **je veux** que l'IA reste dans son rôle **afin de** ne pas donner de conseil en investissement ni d'affirmation invérifiable.

Critères d'acceptation :
- [ ] Aucune piste ne recommande d'acheter ou de vendre un titre nommé ; la formulation est « pistes à tester ».
- [ ] Une piste qui cite une métrique absente de l'entrée est rejetée et n'est pas affichée.
- [ ] Les réponses affichent « Généré par IA », la date, et la mention « simulation, pas un conseil en investissement ».
- [ ] Aucun texte saisi par l'utilisateur (nom d'un backtest) n'est envoyé au modèle : seuls des chiffres, des symboles et des dates partent.
- [ ] Un jeu de cas de référence (faux modèle) vérifie le refus, le format et le rejet des citations inexistantes.

Tâches : T-01, T-05, T-06, T-10.

### Lot 2 — Offre et coûts

#### US-04 · Quota et offre Pro — MUST

**En tant qu'** utilisateur, **je veux** connaître mon quota de conseils **afin de** savoir ce qu'il me reste.

Critères d'acceptation :
- [ ] L'offre gratuite reçoit `403` `PLAN_LIMIT` et la proposition de passer à Pro ; Pro a un quota mensuel lu du plan.
- [ ] Une demande identique (mêmes résultats) réutilise la réponse sans consommer de quota (D6).
- [ ] L'onglet Abonnement affiche l'usage du mois ; un échec du modèle ne consomme pas le quota.
- [ ] « Réinitialiser mes données » efface les conseils mais pas l'usage du mois : le quota ne se contourne pas.

Tâches : T-03, T-10, T-16.

#### US-05 · Pistes sur un portefeuille réel — SHOULD

**En tant qu'** abonné Pro, **je veux** des pistes sur mon portefeuille réel **afin d'**optimiser ce que je détiens.

Critères d'acceptation :
- [ ] Depuis un portefeuille (feature V2-01), l'analyse existante sert d'entrée ; même parcours que US-01.

Tâches : T-18.

### Lot 3 — Exploitation

#### US-06 · Un service observable — SHOULD

**En tant que** développeur, **je veux** voir l'état et le coût du service IA **afin de** maîtriser la dépense.

Critères d'acceptation :
- [ ] Le service est sur la page Monitoring ; les jetons consommés et le coût estimé sont mesurés par conseil.
- [ ] Un interrupteur d'environnement désactive les appels au modèle sans arrêter le service.

Tâches : T-12, T-13.

---

## Récapitulatif

| US | Titre | Priorité | Lot | Couches |
| --- | --- | --- | --- | --- |
| US-01 | Demander des pistes sur un résultat | MUST | 1 | contracts, ai-advisor, core-backend, web |
| US-02 | Tester une piste en un clic | MUST | 1 | web |
| US-03 | Des conseils fiables et encadrés | MUST | 1 | ai-advisor, doc |
| US-04 | Quota et offre Pro | MUST | 2 | core-backend, web |
| US-05 | Pistes sur un portefeuille réel | SHOULD | 2 | web |
| US-06 | Un service observable | SHOULD | 3 | ai-advisor, web |
