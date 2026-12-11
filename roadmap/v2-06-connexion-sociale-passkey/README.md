# V2-06 · Connexion Google, Apple et clé d'accès (passkey)

- **Statut** : Planifiée
- **Roadmap** : hors « Roadmap annuelle » — demande du 2026-12-08 (V2, priorité 5)
- **Période** : à fixer au démarrage
- **Branche / PR** : `feat/v2-06-connexion-sociale-passkey`
- **Points** : 41 (MUST 36, SHOULD 5) — prévus
- **Maquettes** : section Figma `764:28137` : `01 · Connexion · à modifier (F32)` (`764:28138`), `06 · Paramètres · Sécurité · à modifier (F32)` (`764:28179`), `06.x · Ajouter une clé d'accès` (`764:28551`) — proposées
- **Écrans modifiés** : `01 · Connexion` (`01`, boutons Google, Apple, clé d'accès) — copie dessinée ; `02 · Inscription` : mêmes boutons, à dessiner avec la copie F28 (`763:28837`) ; `06 · Paramètres` : onglet « Sécurité » — copie dessinée
- **Dépend de** : V1-02 (authentification). Apple exige une URL de retour HTTPS : sa mise en service dépend d'un environnement déployé (V1-23, V1-24).

## Objectif

L'utilisateur se connecte en un geste : avec son compte Google, son compte Apple ou une clé d'accès (Touch ID, Face ID, code de l'appareil), sans mot de passe à retenir. Il gère ses clés et ses comptes liés depuis Paramètres. C'est la barrière d'entrée d'un lancement public : un client ne crée plus un énième mot de passe.

## Comment

Le projet utilise déjà **better-auth** (feature V1-02). Les trois modes sont des configurations de cette bibliothèque, pas un nouveau système : `socialProviders` (`google`, `apple`) et le plugin `passkey` (WebAuthn). Le web appelle le client better-auth (`signIn.social`, `signIn.passkey`, `passkey.addPasskey`). La règle « garder au moins un moyen de connexion » est une règle métier : elle vit dans un service de core-backend, pas dans le web.

## Décisions

| # | Décision | Raison | Trace |
| --- | --- | --- | --- |
| D1 | Plugin `passkey` et `socialProviders` de better-auth | Déjà la bibliothèque du projet ; aucun nouveau service. | `US.md` |
| D2 | `rpID` et origine lus dans `env.ts` | Une clé d'accès est liée au domaine ; `localhost` fonctionne en dev. | `US.md` |
| D3 | Liaison automatique si l'e-mail du fournisseur est vérifié et identique | Évite deux comptes pour une personne ; restreint à Google et Apple. | `US.md` |
| D4 | Apple : secret client (JWT) régénéré au démarrage depuis la clé en env | Le secret Apple expire en 6 mois au plus. | `US.md` |
| D5 | Apple et le relais d'e-mail privé : acceptés | Apple masque l'e-mail ; on n'exige pas l'e-mail réel. | `US.md` |
| D6 | Impossible de retirer le dernier moyen de connexion | Sinon le compte devient inaccessible. | `US.md` |
| D7 | Google et passkey testables en local, Apple seulement déployé | Apple refuse un retour `http://localhost`. | `US.md` |

## Écarts au plan

Aucun (planification).

## Bilan

Clôture seulement.

## Fichiers

- [`US.md`](US.md) — user stories et critères d'acceptation
- [`TASKS.md`](TASKS.md) — tâches, points, dépendances
