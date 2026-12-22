# V2-08 · Assistant IA : pistes d'optimisation (offre Pro)

- **Statut** : Planifiée
- **Roadmap** : hors « Roadmap annuelle » — demande du 2026-12-08 (après la V2)
- **Période** : à fixer au démarrage
- **Branche / PR** : `feat/v2-08-assistant-ia-conseils`
- **Points** : 62 (MUST 54, SHOULD 8) — prévus
- **Maquettes** : section Figma `773:28635` : `49 · Conseils IA · carte sur Risque` (`773:28637`), `49.1 · chargement, erreur, données insuffisantes` (`773:29179`), `49.2 · réservé à l'offre Pro` (`773:29710`) — proposées, à valider
- **Écrans modifiés** : `33 · Risque` (`454:12126`) et `13 · Résultat d'un backtest` : carte « Conseils IA » ; `12 · Nouveau backtest` : formulaire pré-rempli depuis une suggestion ; `06 · Paramètres > Abonnement` (feature V2-02) : ligne de quota IA — dessinés le 2026-12-09 : `49.3 · Nouveau backtest prérempli` (`803:33948`), `49.4 · Résultat avec carte Conseils IA` (`803:34255`)
- **Dépend de** : V1-13 (risque), V1-14 (projection), V2-02 (offre Pro), V1-15 (notifications). V2-01 (portefeuille réel) pour les conseils sur un vrai portefeuille (SHOULD).

## Objectif

L'utilisateur Pro demande à l'IA de lire les résultats d'un backtest (risque, projection) et reçoit quelques **pistes d'optimisation à tester** : « la concentration sur AAPL pèse 60 % du risque : essayez 15 points de moins », « un rebalancement trimestriel réduirait le drawdown ». Chaque piste est un conseil d'**usage du laboratoire**, jamais un ordre d'achat ou de vente : un clic pré-remplit un nouveau backtest pour la vérifier par le calcul.

## Comment

Un nouveau worker Kafka `ai-advisor` (sans base, sans API, sondes seules, comme les engines) consomme `advice.requested`, appelle le modèle de langage et publie `advice.completed`. Il isole la clé d'API et le coût du reste du système. core-backend porte les règles : plan Pro, quota mensuel, cache par empreinte d'entrée, transition gardée par statut, notification. **L'IA ne calcule rien** : l'entrée est un résumé figé de chiffres déjà produits par les engines, la sortie est un JSON validé par `zod` dont chaque piste cite les métriques sur lesquelles elle s'appuie ; une piste qui cite une métrique absente est rejetée. Les paramètres proposés sont validés comme n'importe quelle entrée de backtest.

## Décisions

| # | Décision | Raison | Trace |
| --- | --- | --- | --- |
| D1 | Worker dédié `ai-advisor` (skill `nouveau-service`) | Isole la clé d'API, le coût et la latence ; même forme que backtest-engine et risk-engine. | `US.md` |
| D2 | Conseil = piste à tester dans le labo, jamais une recommandation d'achat ou de vente d'un titre nommé | Hors périmètre du projet (« pas un conseil en investissement ») ; à faire valider juridiquement avant tout lancement public. | `US.md` |
| D3 | L'IA reçoit des chiffres déjà calculés et ne produit que des suggestions structurées | Règle « Responsabilités » : les engines calculent, le web affiche. | `US.md` |
| D4 | Chaque piste cite ses métriques sources, vérifiées côté serveur | Une explication non vérifiable est du bruit ; limite les affirmations inventées. | `US.md` |
| D5 | Offre Pro, quota mensuel lu du plan (30 conseils proposés) | Chaque appel coûte ; valeur à confirmer avec la mesure du spike T-01. | `US.md` |
| D6 | Cache par empreinte de l'entrée (même backtest, mêmes résultats = même conseil) | Évite de payer deux fois la même réponse. | `US.md` |
| D7 | Modèle et clé en `env.ts` du worker, interface `LlmClient` pour les faux des tests | Les tests n'appellent jamais le réseau ; le modèle se change sans toucher au code. | `US.md` |
| D8 | Aucune donnée d'identité envoyée au modèle (ni nom ni e-mail) ; durée de conservation et non-entraînement documentés | Confidentialité ; à reprendre dans les pages légales (V2-02). | `US.md` |
| D9 | Pas de chat libre dans cette feature | Hors périmètre ; une conversation ouvre des risques de dérive et de coût. | `US.md` |
| D10 | Avec la feature V2-10, l'offre gratuite paie le conseil en crédits (2 crédits) au lieu de recevoir `PLAN_LIMIT` | Complète l'abonnement sans l'affaiblir. | `v2-10-credits-paiement-usage/` |

## Écarts au plan

Révision du 2026-12-22 : plan comparé au code. Le déploiement du nouveau service manquait : T-14 (chart, image, topics, secret, scripts, `AGENTS.md`, ADR). T-05, T-07 et T-09 (8 points) découpées : T-15 (client du modèle), T-16 (quota et cache), T-17 (tester une piste) ; le portefeuille réel, SHOULD, sort d'une tâche MUST (T-18). T-07 ne dépend plus de T-05 : le contrat suffit, le chemin critique passe de 38 à 28 points. Ajouté : relance des demandes restées sans réponse, limite de débit, quota qui survit à la réinitialisation des données, texte libre jamais envoyé au modèle. Notification au nom du contrat (`ADVICE_READY`), avec catégorie et rendu web. Le composant « Généré par IA » naît ici (V3-01 le réutilise). Total de 57 à 62 points.

## Bilan

Clôture seulement.

## Fichiers

- [`US.md`](US.md) — user stories et critères d'acceptation
- [`TASKS.md`](TASKS.md) — tâches, points, dépendances
