# 38 · Lancement et acquisition — Tâches

> Décisions : `README.md`. Échelle de points, statuts et définition de terminé commune : [`roadmap/README.md`](../README.md). Points prévus.

## Synthèse

| Tâche | Titre | US | Couche | Priorité | Points | Dépend de | Commits |
| --- | --- | --- | --- | --- | --- | --- | --- |
| T-01 | Valider le plan avec le propriétaire, outils et liste d'attente | US-01 | doc | MUST | 3 | — | — |
| T-02 | Landing publique et liste d'attente | US-01 | web | MUST | 8 | T-01 | — |
| T-03 | Route publique de la démo, lecture seule, limitée en débit | US-02 | core-backend | MUST | 8 | T-01 | — |
| T-04 | Prisma et service : résultat partagé anonymisé, révocation, route publique | US-04 | core-backend | MUST | 5 | — | — |
| T-05 | Web : bouton « Partager » et page publique du résultat | US-04 | web | MUST | 5 | T-04 | — |
| T-06 | Mesure d'audience sans cookie et événements d'entonnoir | US-07 | core-backend, web | MUST | 5 | T-02 | — |
| T-07 | Calculateur DCA public et articles pédagogiques | US-03 | web | SHOULD | 8 | T-02, T-10 | — |
| T-08 | Parrainage par crédits : étapes du filleul et récompense unique | US-05 | core-backend | SHOULD | 8 | T-06 | — |
| T-09 | E-mails de bienvenue et de relance, opt-in | US-06 | core-backend | SHOULD | 5 | T-06 | — |
| T-10 | Référencement technique : balises, plan du site, vitesse | US-01, US-03 | web | MUST | 3 | T-02 | — |
| T-11 | Textes FR/EN conformes à la feature 37 | US-01 | web | MUST | 2 | T-02 | — |
| T-12 | E2E : landing, démo, partage, événements | US-02, US-04, US-07 | web | MUST | 3 | T-02, T-03, T-05 | — |
| T-13 | Journal public « Nouveautés » et modèle d'annonce par feature | US-08 | web | MUST | 3 | T-02 | — |
| T-14 | Web : checklist du filleul (Dashboard) et progression par filleul (Parrainage) | US-05 | web | SHOULD | 5 | T-08 | — |

**Total** : 71 points — MUST 45, SHOULD 26.

| Lot | Tâches | Points |
| --- | --- | --- |
| 1. Se faire connaître | T-01, T-02, T-03, T-07, T-10, T-11 | 32 |
| 2. Se propager | T-04, T-05, T-08, T-09, T-14 | 28 |
| 3. Mesurer | T-06, T-12 | 8 |

**Chemin critique** (29 points) : T-01 → T-02 → T-06 → T-08 → T-14. La tâche la plus risquée est T-03 (la démo publique ne doit jamais exposer une donnée d'utilisateur) ; la landing et la liste d'attente (T-01, T-02) peuvent démarrer tout de suite, sans attendre la V2.

**Parallélisable** : T-04 sans dépendance ; T-03 et T-02 après T-01 ; T-10 et T-11 après T-02.

## Graphe des dépendances

```mermaid
flowchart LR
    T02[T-02] --> T13[T-13]
    T01[T-01] --> T02[T-02]
    T01[T-01] --> T03[T-03]
    T04[T-04] --> T05[T-05]
    T02[T-02] --> T06[T-06]
    T02[T-02] --> T07[T-07]
    T10[T-10] --> T07[T-07]
    T06[T-06] --> T08[T-08]
    T08[T-08] --> T14[T-14]
    T06[T-06] --> T09[T-09]
    T02[T-02] --> T10[T-10]
    T02[T-02] --> T11[T-11]
    T02[T-02] --> T12[T-12]
    T03[T-03] --> T12[T-12]
    T05[T-05] --> T12[T-12]
```

---

## Lot 1. Se faire connaître

### T-01 · Valider le plan avec le propriétaire, outils et liste d'attente

- **US** : US-01 · **Priorité** : MUST · **Points** : 3 · **Dépend de** : — · **Commits** : —
- **Fichiers** : `roadmap/38-lancement-et-acquisition/README.md`

Critères d'acceptation :
- [ ] Cible, promesse, canaux et calendrier relus et corrigés par le propriétaire.
- [ ] Domaine, mesure d'audience, e-mails et formulaire de liste d'attente choisis et chiffrés.

### T-02 · Landing publique et liste d'attente

- **US** : US-01 · **Priorité** : MUST · **Points** : 8 · **Dépend de** : T-01 · **Commits** : —
- **Fichiers** : `apps/web/src/app/(base)/page.tsx`, `features/landing/`, `COMPONENTS.md`

Critères d'acceptation :
- [ ] Landing conforme à la maquette `53` ; liste d'attente avec consentement ; sections et captures de produit.
- [ ] Aucun texte en dur ; lisible de 393 à 1440 px.

### T-03 · Route publique de la démo, lecture seule, limitée en débit

- **US** : US-02 · **Priorité** : MUST · **Points** : 8 · **Dépend de** : T-01 · **Commits** : —
- **Fichiers** : `apps/core-backend/routes/public/`, `services/demo.service.ts`, `API.md`, `test/`

Critères d'acceptation :
- [ ] Un backtest de référence figé, jamais lié à un utilisateur ; réponse en lecture seule ; limite de débit par adresse.
- [ ] Tests : aucune donnée d'utilisateur, aucune écriture possible.

### T-07 · Calculateur DCA public et articles pédagogiques

- **US** : US-03 · **Priorité** : SHOULD · **Points** : 8 · **Dépend de** : T-02, T-10 · **Commits** : —
- **Fichiers** : `apps/web/src/app/(base)/`, `features/content/`

Critères d'acceptation :
- [ ] Calculateur DCA public qui appelle la démo ; cinq articles ; mention « simulation, pas un conseil ».

### T-10 · Référencement technique : balises, plan du site, vitesse

- **US** : US-01, US-03 · **Priorité** : MUST · **Points** : 3 · **Dépend de** : T-02 · **Commits** : —
- **Fichiers** : `apps/web/src/app/`

Critères d'acceptation :
- [ ] Balises de titre, description et partage ; plan du site et `robots` ; mesure de vitesse de la landing.

### T-11 · Textes FR/EN conformes à la feature 37

- **US** : US-01 · **Priorité** : MUST · **Points** : 2 · **Dépend de** : T-02 · **Commits** : —
- **Fichiers** : `apps/web/messages/fr.json`, `en.json`

Critères d'acceptation :
- [ ] Clés FR et EN identiques ; mentions conformes aux documents de la 37.

## Lot 2. Se propager

### T-04 · Prisma et service : résultat partagé anonymisé, révocation, route publique

- **US** : US-04 · **Priorité** : MUST · **Points** : 5 · **Dépend de** : — · **Commits** : —
- **Fichiers** : `apps/core-backend/prisma/`, `services/shared-result.service.ts`, `routes/`, `API.md`, `test/`

Critères d'acceptation :
- [ ] `SharedResult` : jeton aléatoire, instantané anonymisé, révocation ; migration.
- [ ] Un lien révoqué ou inconnu répond `404` ; aucun nom ni e-mail dans la réponse.

### T-05 · Web : bouton « Partager » et page publique du résultat

- **US** : US-04 · **Priorité** : MUST · **Points** : 5 · **Dépend de** : T-04 · **Commits** : —
- **Fichiers** : `apps/web/src/features/backtest/`, `app/share/[token]/page.tsx`

Critères d'acceptation :
- [ ] Dialog `53.3` ; page publique `53.2` avec mention de simulation et appel à l'inscription.

### T-08 · Parrainage par crédits : étapes du filleul et récompense unique

- **US** : US-05 · **Priorité** : SHOULD · **Points** : 8 · **Dépend de** : T-06 · **Commits** : —
- **Fichiers** : `apps/core-backend/services/referral.service.ts`, `features/credits/`, `test/`

Critères d'acceptation :
- [ ] Trois étapes suivies côté serveur pour chaque filleul : e-mail vérifié, premier backtest terminé, portefeuille ou alerte créé (D8). Chaque étape est enregistrée une fois, avec sa date, depuis l'événement qui la produit (idempotent).
- [ ] Un crédit pour chacun, versé une seule fois, quand la troisième étape est atteinte (`dedupKey` par filleul) ; auto-parrainage refusé ; écriture idempotente dans le registre (36).
- [ ] Une route lit l'avancement du filleul (étapes, dates, récompense) et une autre la progression anonymisée de chaque filleul pour le parrain ; décalage d'ordre des étapes sans effet.

### T-09 · E-mails de bienvenue et de relance, opt-in

- **US** : US-06 · **Priorité** : SHOULD · **Points** : 5 · **Dépend de** : T-06 · **Commits** : —
- **Fichiers** : `apps/core-backend/services/`, `.env.example`

Critères d'acceptation :
- [ ] Fournisseur d'envoi derrière une interface ; bienvenue et relance à trois jours ; désinscription en un clic ; consentement enregistré.

### T-13 · Journal public « Nouveautés » et modèle d'annonce

- **US** : US-08 · **Priorité** : MUST · **Points** : 3 · **Dépend de** : T-02 · **Commits** : —
- **Fichiers** : `apps/web/src/app/(base)/news/page.tsx`, `features/content/`, `messages/`, `roadmap/38-lancement-et-acquisition/ANNONCE.md`

Critères d'acceptation :
- [ ] Page publique listant les entrées (date, titre, bénéfice, capture) en FR et EN ; les entrées sont des données versionnées dans le dépôt, pas du texte en dur dans les composants.
- [ ] Un modèle d'entrée (`ANNONCE.md`) : titre, une phrase de bénéfice, une capture, où publier ; relu à la clôture de chaque feature visible.
- [ ] Première entrée publiée avec la landing.

### T-14 · Web : checklist du filleul (Dashboard) et progression par filleul (Parrainage)

- **US** : US-05 · **Priorité** : SHOULD · **Points** : 5 · **Dépend de** : T-08 · **Commits** : —
- **Fichiers** : `features/credits/`, `features/dashboard/`, `messages/`, `COMPONENTS.md`, `test/`

Critères d'acceptation :
- [ ] Carte « Débloquez votre crédit offert » sur le Dashboard (maquette `53.6`, états `53.7`) : barre d'avancement et trois étapes avec leur état, leur date et leur action (renvoyer l'e-mail, lancer un backtest, créer un portefeuille ou une alerte) ; le web affiche l'avancement reçu, il ne le calcule pas.
- [ ] La carte disparaît une fois la récompense versée et n'existe pas pour un compte sans parrain ; version mobile.
- [ ] Paramètres > Parrainage (`53.4`) : par filleul anonymisé, ses trois étapes et son compteur « n / 3 ».

## Lot 3. Mesurer

### T-06 · Mesure d'audience sans cookie et événements d'entonnoir

- **US** : US-07 · **Priorité** : MUST · **Points** : 5 · **Dépend de** : T-02 · **Commits** : —
- **Fichiers** : `apps/core-backend/`, `apps/web/src/features/monitoring/`

Critères d'acceptation :
- [ ] Mesure de visites sans cookie ni identifiant ; événements serveur d'inscription, premier backtest et paiement ; tableau d'entonnoir administrateur.

### T-12 · E2E : landing, démo, partage, événements

- **US** : US-02, US-04, US-07 · **Priorité** : MUST · **Points** : 3 · **Dépend de** : T-02, T-03, T-05 · **Commits** : —
- **Fichiers** : `apps/web/e2e/acquisition.e2e.ts`

Critères d'acceptation :
- [ ] Visiteur : landing, démo, inscription ; utilisateur : partage puis lien public, révocation.
