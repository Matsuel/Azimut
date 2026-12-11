# V2-02 · Offres et abonnement : plans, facturation et cadre légal

- **Statut** : Planifiée
- **Roadmap** : hors « Roadmap annuelle » — idée du 2026-11-25 (rendre une partie de l'app payante pour un lancement public)
- **Période** : à fixer au démarrage de la feature
- **Branche / PR** : `feat/offres-et-abonnement` — PR à ouvrir
- **Points** : 89 (MUST 77, SHOULD 12) — prévus
- **Maquettes** : section Figma `763:27778` (écrans `59` à `59.5` alignés à droite, x ≥ 8000) : `48 · Paramètres · Abonnement · offre gratuite` (`763:27779`), `48.4 · offre Pro` (`763:28151`), `48.1 · Limite de l'offre gratuite atteinte` (`763:28523`), `48.2 · Supprimer mon compte` (`763:28666`), `48.3 · Pages légales · CGU` (`763:28802`), `02 · Inscription · à modifier (F28)` (`763:28837`) — proposées, à valider ; résiliation et moyens de paiement (lot 6, ex-feature V3-08), dessinés le 2026-12-09 : `59 · Abonnement · gérer` (`810:33474`), `59.1 · Résilier` (`810:34575`), `59.2 · Résilié` (`810:33837`), `59.3 · Ajouter une carte` (`810:34973`), `59.4 · Supprimer une carte` (`810:35382`), `59.5 · Paiement refusé` (`810:34205`). Le bloc `59` remplace le bouton « Gérer mon abonnement » de `48.4` — **validées le 2026-12-09** (y compris résiliation et moyens de paiement) ; le code peut commencer
- **Écrans modifiés** : `06 · Paramètres` (`18:2065`, copies V1-fix-09 `655:15884` et V1-fix-10 `681:15866`) : nouvel onglet « Abonnement » ; `02 · Inscription` : case d'acceptation des CGU ; pages Risque, Projection et Portefeuille : mention « simulation, pas un conseil » — à dessiner (le cadre exact de chaque écran est à lire dans Figma avant la copie `· à modifier (F28)`)
- **Dépend de** : V2-01 (portefeuille réel, pour sa limite par offre) et V1-fix-10 (page Paramètres, réinitialisation). Un lancement **public** suppose aussi V1-24 à V1-26 (déploiement, observabilité, résilience) : cette feature rend l'application *payable*, pas *déployée*. Le lot 6 (résiliation, moyens de paiement) dépend aussi de V1-15 (e-mails) et de V3-01 (résiliation facile exigée par le droit de la consommation) ; il interagit avec V2-10 (les crédits restent acquis) et V3-05 (un Pro offert ne se résilie pas).

## Objectif

L'utilisateur voit son offre (gratuite ou payante), ses limites et son usage ; il passe à l'offre payante par un paiement en ligne, la gère ou la résilie lui-même, et peut supprimer son compte. L'application affiche partout que ses résultats sont des simulations et non du conseil en investissement. C'est le socle d'un lancement au grand public.

## Comment

Le plan est un champ de l'utilisateur, écrit uniquement par `core-backend` à partir de l'état de l'abonnement Stripe. Les limites sont des constantes de `packages/contracts` appliquées par un service de `core-backend` ; le web reçoit le plan, les limites et l'usage de l'API et ne calcule rien. Les moteurs ne changent pas : le risque et la projection sont toujours calculés, c'est la **lecture** qui est limitée (D4). La facturation passe par Stripe Checkout et le portail client ; un webhook signé et idempotent tient le plan à jour (D5, D6). La suppression de compte annule l'abonnement puis réutilise le chemin de la réinitialisation des données de V1-fix-10 (D9).

## Décisions

| # | Décision | Raison | Trace |
| --- | --- | --- | --- |
| D1 | **Contenu des offres** : à trancher (proposition dans `US.md`) | L'utilisateur ne sait pas encore ce qui est payant ; les limites sont des constantes, donc faciles à changer. | `US.md` (à valider) |
| D2 | **Plan stocké sur `User`**, écrit par `core-backend` seul | Un seul propriétaire de la valeur ; lu par les services et par l'API. | `US.md` (à valider) |
| D3 | **Contrôle côté serveur** ; le web affiche | Règle « Responsabilités » : un client ne décide jamais d'un droit. | `US.md` (à valider) |
| D4 | **Calcul toujours exécuté, verrou à la lecture** | Aucun changement de moteur ni de contrat Kafka ; un passage en payant débloque tout de suite. | `US.md` (à valider) |
| D5 | **Facturation Stripe** (Checkout ; la gestion de l'abonnement, de la carte et des factures est dans l'application, lot 6 : le portail client Stripe n'est pas utilisé), plugin Stripe de better-auth si adapté, sinon SDK `stripe` | Réutiliser la dépendance d'authentification déjà installée si elle couvre le besoin ; à vérifier en T-01. | `US.md` (à valider) |
| D6 | **Webhook signé et idempotent** (clé : identifiant d'événement Stripe) | Les webhooks sont rejoués ; même discipline que les consommateurs Kafka. | `US.md` (à valider) |
| D7 | **Comptes existants et dépassements** : tous gratuits au départ, rien n'est supprimé ; une limite bloque la création, pas la lecture de l'existant | Ne pas détruire des données d'utilisateurs qui ont des backtests. | `US.md` (à valider) |
| D8 | **Administrateurs** : limites levées (`hasAdminRole`), sans abonnement | Le rôle existe déjà ; évite de se facturer soi-même. | `US.md` (à valider) |
| D9 | **Suppression de compte** : annulation Stripe, puis suppression des données par le chemin de `user.data.reset` | `notification-service` sait déjà purger ses données sur cet événement. | `US.md` (à valider) |
| D10 | **Cadre légal** : mention « simulation, pas un conseil », CGU et confidentialité acceptées à l'inscription (date stockée), pages légales statiques | Condition d'un lancement public ; le **texte** juridique est à faire relire hors du code. | `US.md` (à valider) |
| D11 | Gestion dans l'application (Elements + API Stripe), pas le portail Stripe hébergé | Parcours court et cohérent avec le reste ; remplace le portail prévu au départ (D5). | `US.md` |
| D12 | Résiliation en deux étapes au plus : bouton visible sur la page, puis confirmation ; aucun appel, aucun code, aucune offre de rétention bloquante | Obligation légale de résiliation facile (à valider avec le conseil juridique, 37) ; pas de parcours dissuasif. | `US.md` |
| D13 | Effet en fin de période payée, sans remboursement du mois en cours ; reprise possible jusqu'à cette date | Règle courante ; le client garde ce qu'il a payé. | `US.md` |
| D14 | Motif de résiliation facultatif, jamais obligatoire, jamais bloquant | Donnée utile au produit sans friction. | `US.md` |
| D15 | Une carte par défaut obligatoire tant que l'abonnement est actif et non résilié : la dernière carte ne se supprime pas | Évite un abonnement sans moyen de paiement. | `US.md` |
| D16 | Paiement refusé : bandeau, relance automatique Stripe, e-mail ; accès Pro maintenu jusqu'à la fin du délai de grâce (7 jours, valeur à confirmer en T-01) | Ne pas couper un client pour une carte expirée. | `US.md` |
| D17 | Les crédits (V2-10) restent acquis après résiliation | Ils ont leur propre expiration à 12 mois. | `README.md` |

## Écarts au plan

Aucun (planification).

## Limites à rendre visibles

- Les textes des CGU, de la politique de confidentialité et des mentions sont des **modèles** : un lancement public demande leur relecture par un juriste.
- TVA et statut de facturation (micro-entreprise, société) : à trancher hors du code ; Stripe Tax peut aider mais ne remplace pas la décision.
- Le mode test de Stripe suffit pour développer et pour les E2E ; les clés de production restent hors du dépôt (`env.ts`).

## Bilan

Rétro et clôture seulement.

## Fichiers

- [`US.md`](US.md) — user stories et critères d'acceptation
- [`TASKS.md`](TASKS.md) — tâches, points, dépendances
