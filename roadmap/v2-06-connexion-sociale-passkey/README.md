# V2-06 · Connexion Google, Apple et clé d'accès (passkey)

- **Statut** : Planifiée
- **Roadmap** : hors « Roadmap annuelle » — demande du 2026-12-08 (V2, priorité 5)
- **Période** : à fixer au démarrage
- **Branche / PR** : `feat/v2-06-connexion-sociale-passkey`
- **Points** : 51 (MUST 35, SHOULD 16) — prévus
- **Maquettes** : section Figma `764:28137` : `01 · Connexion · à modifier (F32)` (`764:28138`), `06 · Paramètres · Sécurité · à modifier (F32)` (`764:28179`), `06.x · Ajouter une clé d'accès` (`764:28551`) — proposées
- **Écrans modifiés** : `01 · Connexion` (`01`, boutons Google, Apple, clé d'accès) — copie dessinée ; `02 · Inscription` : boutons Google et Apple seulement (une clé d'accès s'ajoute à un compte existant), à dessiner avec la copie F28 (`763:28837`) ; `06 · Paramètres` : onglet « Sécurité » — copie dessinée
- **Dépend de** : V1-02 (authentification), V2-02 (case CGU et `termsAcceptedAt`, T-09 ; envoi d'e-mails, T-24, pour le lot 4). Apple exige une URL de retour HTTPS sur un vrai domaine : sa mise en service attend un hébergement public. L'environnement `dev` de V1-24 est un cluster local en HTTP (`dev.azimut.localtest.me`), il ne suffit pas.

## Objectif

L'utilisateur se connecte en un geste : avec son compte Google, son compte Apple ou une clé d'accès (Touch ID, Face ID, code de l'appareil), sans mot de passe à retenir. Il gère ses clés et ses comptes liés depuis Paramètres. C'est la barrière d'entrée d'un lancement public : un client ne crée plus un énième mot de passe.

## Comment

Le projet utilise déjà **better-auth** (feature V1-02). Les trois modes sont des configurations de cette bibliothèque, pas un nouveau système : `socialProviders` (`google`, `apple`) et le plugin `passkey` (WebAuthn, paquet séparé `@better-auth/passkey`). Le web appelle le client better-auth (`signIn.social`, `signIn.passkey`, `passkey.addPasskey`). La règle « garder au moins un moyen de connexion » est une règle métier : elle vit dans un service de core-backend, pas dans le web. Ce service est appelé par un hook `before` de better-auth : ses routes natives (`/unlink-account`, `/passkey/delete-passkey`) sont joignables directement, un contrôle fait seulement dans une route à nous se contournerait.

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

Révision du 2026-12-22 : plan comparé au code et à la documentation de better-auth. Chemins corrigés (`apps/core-backend/lib/auth.ts`, `apps/web/src/lib/auth.ts`) ; clé d'accès retirée de l'inscription ; règle « dernier moyen » placée dans un hook de better-auth ; CGU exigées pour un compte créé par Google ou Apple ; secrets ajoutés au déploiement. T-06 (8 points) découpée en T-06 et T-12 ; T-13 (changer mon mot de passe) reprise de TD-67 ; T-11 passe de 4 à 3 points (4 n'est pas dans l'échelle). Lot 4 ajouté (T-14, T-15 ; à valider) : adresse vérifiée, mot de passe oublié et changement d'e-mail n'étaient portés par aucune feature, alors que D3 compare des adresses, que V3-04 (D2) récompense une adresse vérifiée et que V3-05 (D10) envoie des liens de réinitialisation. Total de 41 à 51 points.

## Bilan

Clôture seulement.

## Fichiers

- [`US.md`](US.md) — user stories et critères d'acceptation
- [`TASKS.md`](TASKS.md) — tâches, points, dépendances
