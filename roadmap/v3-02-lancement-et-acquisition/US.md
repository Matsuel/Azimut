# V3-02 · Lancement et acquisition — User stories

> Sources : demande du 2026-12-08, le plan du `README.md` de cette feature, `roadmap/v2-10-credits-paiement-usage/`, `roadmap/v3-01-cadre-legal-europeen/` (mesure sans cookie). Maquettes dessinées le 2026-12-09 (proposées), section `784:29800` : landing `784:29801` (mobile `784:30061`), démo `785:29837`, résultat partagé `785:30032`, partage `785:30326`, parrainage `785:30960`, nouveautés `785:30228`.

## Point de départ

| Couche | Existant | Manque |
| --- | --- | --- |
| `apps/web/src/app/(base)/page.tsx` | Page d'accueil minimale | Landing publique, liste d'attente |
| `apps/core-backend/prisma` | Tables liées à un utilisateur | Table des inscrits à la liste d'attente (sans compte), résultat partagé |
| `deploy/` | Cluster local en HTTP (V1-24) | Hébergement public, domaine, HTTPS (hors de cette feature, bloquant) |
| `apps/core-backend` | Routes derrière session, `express-rate-limit` | Lecture publique de la démo et d'un résultat partagé |
| `apps/web/src/features/backtest` | Résultat d'un backtest | Bouton « Partager », page publique |
| Mesure d'audience | Aucune | Événements d'entonnoir sans cookie |
| E-mails | Aucun envoi aujourd'hui (V1-15 n'affiche que des notifications dans l'application) ; socle créé par V2-02 (T-24) | E-mails de démarrage, opt-in, désinscription |

## Hors périmètre

- Le parrainage (lien, code, checklist du filleul, récompense en crédits) est la feature V3-04 : il a ses propres maquettes, décisions et tâches.

- Publicité payante : phase 4 du plan, après preuve économique ; pas de développement dédié.
- Boutique d'applications, application mobile.
- Programme d'affiliation rémunéré en argent (seuls les crédits récompensent, V3-04).

## Décisions à valider

Voir le tableau du `README.md` (D1 à D4, D6, D7 ; D5 est partie dans V3-04).

---

## User stories

### Lot 1 — Se faire connaître

#### US-01 · Une landing qui explique et donne envie — MUST

**En tant que** visiteur, **je veux** comprendre en trente secondes ce que fait Azimut et l'essayer **afin de** décider de m'inscrire.

Critères d'acceptation :
- [ ] La landing présente la promesse, trois fonctionnalités avec capture, les offres (V2-02, V2-10), une FAQ et un appel à l'action ; elle est en FR et EN.
- [ ] Avant l'ouverture, un formulaire de liste d'attente enregistre l'e-mail avec consentement ; chacun peut en demander le retrait.
- [ ] La page est rapide, lisible sur mobile et porte des balises de partage (titre, description, image).

Tâches : T-01, T-02, T-10, T-11, T-14.

#### US-02 · Essayer sans compte — MUST

**En tant que** visiteur, **je veux** voir un vrai backtest sans m'inscrire **afin de** juger le produit avant de donner mon e-mail.

Critères d'acceptation :
- [ ] La démo affiche un backtest de référence (résultat, risque, projection) en lecture seule, avec un appel à créer le sien.
- [ ] La route est publique, limitée en débit et ne renvoie aucune donnée d'utilisateur.
- [ ] Un visiteur ne peut rien modifier.

Tâches : T-03, T-12, T-15.

#### US-03 · Des pages utiles qui se trouvent — SHOULD

**En tant que** internaute, **je veux** trouver un calculateur ou un article clair sur le DCA ou le risque **afin d'**apprendre, puis d'essayer Azimut.

Critères d'acceptation :
- [ ] Un calculateur DCA public et au moins cinq articles pédagogiques, avec balises, plan du site et lien vers la démo.
- [ ] Chaque page rappelle « simulation, pas un conseil en investissement ».

Tâches : T-07, T-10, T-16.

### Lot 2 — Se propager

#### US-04 · Partager un résultat — MUST

**En tant qu'** utilisateur, **je veux** partager un résultat par un lien **afin de** le montrer à quelqu'un.

Critères d'acceptation :
- [ ] « Partager » crée un lien public en lecture seule vers un instantané anonymisé (sans nom ni e-mail) ; le lien se révoque à tout moment.
- [ ] La page publique montre le résultat, la mention de simulation et un appel à créer son compte.
- [ ] Un lien révoqué répond comme inexistant, comme un lien dont le backtest ou le compte a été supprimé.

Tâches : T-04, T-05, T-12.

#### US-06 · Des e-mails qui aident à démarrer — SHOULD

**En tant que** nouvel utilisateur, **je veux** quelques e-mails utiles **afin de** réussir mon premier backtest.

Critères d'acceptation :
- [ ] E-mail de bienvenue et relance si aucun backtest après trois jours ; opt-in clair, désinscription en un clic.

Tâches : T-09.

#### US-08 · Suivre l'avancement du produit — MUST

**En tant que** visiteur ou inscrit à la liste d'attente, **je veux** lire ce qui est livré et ce qui vient **afin de** suivre le produit et y revenir.

Critères d'acceptation :
- [ ] Une page publique « Nouveautés » liste les features livrées, chacune avec date, titre, une phrase de bénéfice et une capture, en FR et EN.
- [ ] Une nouvelle entrée s'ajoute à chaque feature livrée visible par l'utilisateur ; le modèle d'entrée est écrit dans la page de contribution.
- [ ] La liste d'attente et les inscrits (opt-in, US-06) peuvent être prévenus d'une nouvelle entrée.

Tâches : T-13.

### Lot 3 — Mesurer

#### US-07 · Voir l'entonnoir — MUST

**En tant que** propriétaire du produit, **je veux** mesurer visite, inscription, activation, rétention et paiement **afin de** savoir ce qui marche.

Critères d'acceptation :
- [ ] Une mesure d'audience sans cookie ni identifiant personnel compte les visites par canal ; les étapes d'inscription, de premier backtest et de paiement sont des événements serveur.
- [ ] Un tableau d'entonnoir est lisible par les administrateurs.

Tâches : T-06, T-12.

---

## Récapitulatif

| US | Titre | Priorité | Lot | Couches |
| --- | --- | --- | --- | --- |
| US-01 | Une landing qui explique et donne envie | MUST | 1 | core-backend, web |
| US-02 | Essayer sans compte | MUST | 1 | core-backend, web |
| US-03 | Des pages utiles qui se trouvent | SHOULD | 1 | web |
| US-04 | Partager un résultat | MUST | 2 | core-backend, web |
| US-06 | Des e-mails qui aident à démarrer | SHOULD | 2 | core-backend |
| US-07 | Voir l'entonnoir | MUST | 3 | core-backend, web |
| US-08 | Suivre l'avancement du produit | MUST | 2 | web |
