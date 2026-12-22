# V3-02 · Lancement et acquisition — Tâches

> Décisions : `README.md`. Échelle de points, statuts et définition de terminé commune : [`roadmap/README.md`](../README.md). Points prévus.

## Synthèse

| Tâche | Titre | US | Couche | Priorité | Points | Dépend de | Commits |
| --- | --- | --- | --- | --- | --- | --- | --- |
| T-01 | Valider le plan avec le propriétaire, outils et liste d'attente | US-01 | doc | MUST | 3 | — | — |
| T-02 | Landing publique | US-01 | web | MUST | 5 | T-01 | — |
| T-03 | Route publique de la démo, lecture seule, limitée en débit | US-02 | core-backend | MUST | 5 | T-01 | — |
| T-04 | Prisma et service : résultat partagé anonymisé, révocation, route publique | US-04 | core-backend | MUST | 5 | — | — |
| T-05 | Web : bouton « Partager » et page publique du résultat | US-04 | web | MUST | 5 | T-04 | — |
| T-06 | Mesure d'audience sans cookie et événements d'entonnoir | US-07 | core-backend, web | MUST | 5 | T-02 | — |
| T-07 | Calculateur DCA public sur scénarios précalculés | US-03 | core-backend, web | SHOULD | 3 | T-03, T-10 | — |
| T-09 | E-mails de bienvenue et de relance, opt-in | US-06 | core-backend | SHOULD | 3 | T-06 | — |
| T-10 | Référencement technique : balises, plan du site, vitesse | US-01, US-03 | web | MUST | 3 | T-02 | — |
| T-11 | Textes FR/EN conformes à la feature V3-01 | US-01 | web | MUST | 2 | T-02 | — |
| T-12 | E2E : landing, démo, partage, événements | US-02, US-04, US-07 | web | MUST | 3 | T-05, T-14, T-15 | — |
| T-13 | Journal public « Nouveautés » et modèle d'annonce par feature | US-08 | web | MUST | 3 | T-02 | — |
| T-14 | Liste d'attente : table, route publique, consentement, retrait | US-01 | core-backend, web | MUST | 3 | T-02 | — |
| T-15 | Web : page de démo sans compte | US-02 | web | MUST | 3 | T-03 | — |
| T-16 | Cinq articles pédagogiques | US-03 | web | SHOULD | 5 | T-10 | — |

**Total** : 56 points — MUST 45, SHOULD 11.

| Lot | Tâches | Points |
| --- | --- | --- |
| 1. Se faire connaître | T-01, T-02, T-03, T-07, T-10, T-11, T-14, T-15, T-16 | 32 |
| 2. Se propager | T-04, T-05, T-09, T-13 | 16 |
| 3. Mesurer | T-06, T-12 | 8 |

**Chemin critique** (16 points) : T-01 → T-02 → T-10 → T-16, à égalité avec T-01 → T-02 → T-06 → T-09. La tâche la plus risquée est T-03 (la démo publique ne doit jamais exposer une donnée d'utilisateur) ; la landing et la liste d'attente (T-01, T-02, T-14) peuvent se coder tout de suite, sans attendre la V2 ; les publier demande un hébergement public.

**Parallélisable** : T-04 sans dépendance ; T-03 et T-02 après T-01 ; T-10, T-11, T-13 et T-14 après T-02 ; T-15 après T-03.

## Graphe des dépendances

```mermaid
flowchart LR
    T02[T-02] --> T13[T-13]
    T01[T-01] --> T02[T-02]
    T01[T-01] --> T03[T-03]
    T04[T-04] --> T05[T-05]
    T02[T-02] --> T06[T-06]
    T03[T-03] --> T07[T-07]
    T10[T-10] --> T16[T-16]
    T10[T-10] --> T07[T-07]
    T06[T-06] --> T09[T-09]
    T02[T-02] --> T10[T-10]
    T02[T-02] --> T11[T-11]
    T02[T-02] --> T14[T-14]
    T03[T-03] --> T15[T-15]
    T14[T-14] --> T12[T-12]
    T15[T-15] --> T12[T-12]
    T05[T-05] --> T12[T-12]
```

---

## Lot 1. Se faire connaître

### T-01 · Valider le plan avec le propriétaire, outils et liste d'attente

- **US** : US-01 · **Priorité** : MUST · **Points** : 3 · **Dépend de** : — · **Commits** : —
- **Fichiers** : `roadmap/v3-02-lancement-et-acquisition/README.md`

Critères d'acceptation :
- [ ] Cible, promesse, canaux et calendrier relus et corrigés par le propriétaire.
- [ ] Hébergement public, domaine, mesure d'audience et e-mails choisis et chiffrés.

### T-02 · Landing publique

- **US** : US-01 · **Priorité** : MUST · **Points** : 5 · **Dépend de** : T-01 · **Commits** : —
- **Fichiers** : `apps/web/src/app/(base)/page.tsx`, `features/landing/`, `COMPONENTS.md`

Critères d'acceptation :
- [ ] Landing conforme à la maquette `53` ; sections et captures de produit ; prix lus de la même source que les offres (V2-02), jamais recopiés.
- [ ] Aucun texte en dur ; lisible de 393 à 1440 px ; un utilisateur déjà connecté va à son tableau de bord.

### T-14 · Liste d'attente : table, route publique, consentement, retrait

- **US** : US-01 · **Priorité** : MUST · **Points** : 3 · **Dépend de** : T-02 · **Commits** : —
- **Fichiers** : `apps/core-backend/prisma/`, `services/waitlist.service.ts`, `routes/public/`, `API.md`, `apps/web/src/features/landing/`, `test/`

Critères d'acceptation :
- [ ] Table à part (aucun compte) : e-mail unique, date et texte du consentement, langue ; migration.
- [ ] Route publique limitée en débit ; une adresse déjà inscrite reçoit la même réponse qu'une nouvelle, pour ne rien révéler.
- [ ] Retrait d'une adresse possible ; formulaire avec case jamais précochée et lien vers la confidentialité ; états envoi, succès, erreur ; tests.

### T-03 · Route publique de la démo, lecture seule, limitée en débit

- **US** : US-02 · **Priorité** : MUST · **Points** : 5 · **Dépend de** : T-01 · **Commits** : —
- **Fichiers** : `apps/core-backend/routes/public/`, `services/demo.service.ts`, `API.md`, `test/`

Critères d'acceptation :
- [ ] Un backtest de référence figé (résultat, risque, projection), produit par les moteurs et versionné, jamais lié à un utilisateur ; réponse en lecture seule ; limite de débit par adresse.
- [ ] Tests : aucune donnée d'utilisateur, aucune écriture possible.

### T-15 · Web : page de démo sans compte

- **US** : US-02 · **Priorité** : MUST · **Points** : 3 · **Dépend de** : T-03 · **Commits** : —
- **Fichiers** : `apps/web/src/app/(base)/`, `apps/web/src/features/landing/`, `lib/routes.ts`, `messages/`, `COMPONENTS.md`, `test/`

Critères d'acceptation :
- [ ] Maquette `53.1` : les composants de résultat existants en lecture seule, sans action ni lien vers `/app` ; appel à créer son compte ; mention de simulation ; état d'erreur.

### T-07 · Calculateur DCA public sur scénarios précalculés

- **US** : US-03 · **Priorité** : SHOULD · **Points** : 3 · **Dépend de** : T-03, T-10 · **Commits** : —
- **Fichiers** : `apps/core-backend/services/demo.service.ts`, `apps/web/src/app/(base)/`, `features/content/`, `test/`

Critères d'acceptation :
- [ ] Le visiteur choisit parmi des scénarios (support, durée, versement) calculés d'avance par backtest-engine et servis par la route de la démo : le web ne calcule rien, aucune saisie libre ne lance un calcul.
- [ ] Mention « simulation, pas un conseil ».

### T-16 · Cinq articles pédagogiques

- **US** : US-03 · **Priorité** : SHOULD · **Points** : 5 · **Dépend de** : T-10 · **Commits** : —
- **Fichiers** : `apps/web/src/app/(base)/`, `features/content/`

Critères d'acceptation :
- [ ] Cinq articles à partir de vrais backtests, en FR et EN, avec balises, lien vers la démo et mention « simulation, pas un conseil ».

### T-10 · Référencement technique : balises, plan du site, vitesse

- **US** : US-01, US-03 · **Priorité** : MUST · **Points** : 3 · **Dépend de** : T-02 · **Commits** : —
- **Fichiers** : `apps/web/src/app/`

Critères d'acceptation :
- [ ] Balises de titre, description et partage ; plan du site et `robots` ; mesure de vitesse de la landing.

### T-11 · Textes FR/EN conformes à la feature V3-01

- **US** : US-01 · **Priorité** : MUST · **Points** : 2 · **Dépend de** : T-02 · **Commits** : —
- **Fichiers** : `apps/web/messages/fr.json`, `en.json`

Critères d'acceptation :
- [ ] Clés FR et EN identiques ; mentions conformes aux documents de la V3-01.

## Lot 2. Se propager

### T-04 · Prisma et service : résultat partagé anonymisé, révocation, route publique

- **US** : US-04 · **Priorité** : MUST · **Points** : 5 · **Dépend de** : — · **Commits** : —
- **Fichiers** : `apps/core-backend/prisma/`, `services/shared-result.service.ts`, `routes/`, `API.md`, `test/`

Critères d'acceptation :
- [ ] `SharedResult` : jeton aléatoire, instantané anonymisé, révocation ; migration ; supprimé en cascade avec son backtest (donc aussi à la réinitialisation et à la suppression du compte).
- [ ] Un lien révoqué ou inconnu répond `404` ; ni nom, ni e-mail, ni nom du backtest (texte libre) dans la réponse ; limite de débit.
- [ ] Tests : révocation, lien d'un autre, backtest supprimé.

### T-05 · Web : bouton « Partager » et page publique du résultat

- **US** : US-04 · **Priorité** : MUST · **Points** : 5 · **Dépend de** : T-04 · **Commits** : —
- **Fichiers** : `apps/web/src/features/backtest/`, `app/share/[token]/page.tsx`, `messages/`, `COMPONENTS.md`, `test/`

Critères d'acceptation :
- [ ] Dialog `53.3` ; page publique `53.2` avec mention de simulation et appel à l'inscription ; page non indexée par les moteurs de recherche ; partage derrière un flag (V1-27).

### T-09 · E-mails de bienvenue et de relance, opt-in

- **US** : US-06 · **Priorité** : SHOULD · **Points** : 3 · **Dépend de** : T-06 · **Commits** : —
- **Fichiers** : `apps/core-backend/services/`, `prisma/`, `test/`

Critères d'acceptation :
- [ ] Socle d'envoi de V2-02 (T-24) réutilisé, aucun second fournisseur ; envoi seulement aux adresses qui l'ont accepté.
- [ ] Bienvenue et relance à trois jours, une seule fois chacune ; désinscription en un clic ; consentement enregistré ; tests avec un faux envoi.

### T-13 · Journal public « Nouveautés » et modèle d'annonce

- **US** : US-08 · **Priorité** : MUST · **Points** : 3 · **Dépend de** : T-02 · **Commits** : —
- **Fichiers** : `apps/web/src/app/(base)/news/page.tsx`, `features/content/`, `messages/`, `roadmap/v3-02-lancement-et-acquisition/ANNONCE.md`

Critères d'acceptation :
- [ ] Page publique listant les entrées (date, titre, bénéfice, capture) en FR et EN ; les entrées sont des données versionnées dans le dépôt, pas du texte en dur dans les composants.
- [ ] Un modèle d'entrée (`ANNONCE.md`) : titre, une phrase de bénéfice, une capture, où publier ; relu à la clôture de chaque feature visible.
- [ ] Première entrée publiée avec la landing.

## Lot 3. Mesurer

### T-06 · Mesure d'audience sans cookie et événements d'entonnoir

- **US** : US-07 · **Priorité** : MUST · **Points** : 5 · **Dépend de** : T-02 · **Commits** : —
- **Fichiers** : `apps/core-backend/services/`, `routes/`, `API.md`, `apps/web/src/features/monitoring/`, `test/`

Critères d'acceptation :
- [ ] Mesure de visites sans cookie ni identifiant ; événements serveur d'inscription, premier backtest et paiement ; tableau d'entonnoir administrateur (V3-09 le reprend dans son récap, sans second calcul).

### T-12 · E2E : landing, démo, partage, événements

- **US** : US-02, US-04, US-07 · **Priorité** : MUST · **Points** : 3 · **Dépend de** : T-05, T-14, T-15 · **Commits** : —
- **Fichiers** : `apps/web/e2e/acquisition.e2e.ts`

Critères d'acceptation :
- [ ] Visiteur : landing, démo, inscription ; utilisateur : partage puis lien public, révocation.
