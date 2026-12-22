# V3-01 · Cadre légal européen — Tâches

> Décisions : `README.md`. Échelle de points, statuts et définition de terminé commune : [`roadmap/README.md`](../README.md). Points prévus.

## Synthèse

| Tâche | Titre | US | Couche | Priorité | Points | Dépend de | Commits |
| --- | --- | --- | --- | --- | --- | --- | --- |
| T-01 | Cadrage juridique : documents, sous-traitants, transferts, médiateur ; informations de l'éditeur | US-01 | doc | MUST | 3 | — | — |
| T-02 | Prisma et contrat : acceptations versionnées, migration et reprise | US-03 | core-backend, contracts | MUST | 3 | — | — |
| T-03 | Service et routes d'acceptation, ré-acceptation, `API.md` | US-03 | core-backend | MUST | 5 | T-02 | — |
| T-04 | Gabarit des pages `/legal/<document>`, versions | US-01 | web | MUST | 5 | T-02 | — |
| T-05 | Page cookies et test qui interdit les traceurs non essentiels | US-01, US-04 | web | MUST | 3 | T-04 | — |
| T-06 | Pied de page légal et dialog de ré-acceptation | US-01, US-03 | web | MUST | 3 | T-03, T-04 | — |
| T-07 | Transparence de l'IA : page et contrôle des écrans | US-02 | web | MUST | 2 | T-04 | — |
| T-08 | Accessibilité : audit automatisé, corrections, déclaration | US-05 | web | SHOULD | 5 | T-04 | — |
| T-09 | Page « Mes données » : droits et contact | US-01, US-04 | web | MUST | 3 | T-04 | — |
| T-10 | Acceptation des CGV à l'achat (abonnement et crédits) | US-03 | core-backend, web | MUST | 3 | T-03 | — |
| T-11 | Textes FR/EN des documents (après validation) | US-01 | web | MUST | 3 | T-15 | — |
| T-12 | E2E : documents sans compte, acceptation, ré-acceptation | US-03 | web | MUST | 3 | T-06, T-11 | — |
| T-14 | Export et suppression de compte : contrôle complet | US-04 | core-backend | MUST | 3 | T-02 | — |
| T-15 | Les onze documents, sous-traitants en fichier unique | US-01 | web | MUST | 3 | T-01, T-04 | — |

**Total** : 47 points — MUST 42, SHOULD 5.

| Lot | Tâches | Points |
| --- | --- | --- |
| 1. Documents | T-01, T-04, T-05, T-07, T-09, T-11, T-15 | 22 |
| 2. Consentements | T-02, T-03, T-06, T-10, T-12, T-14 | 20 |
| 3. Accessibilité | T-08 | 5 |

**Chemin critique** (17 points) : T-02 → T-04 → T-15 → T-11 → T-12. La tâche la plus risquée est T-01 : sans les informations de l'éditeur et la validation d'un juriste, aucune page ne peut ouvrir au public.

**Parallélisable** : T-02 et T-01 sans dépendance ; T-03, T-04 et T-14 après T-02 ; T-05, T-07, T-08, T-09 et T-15 en parallèle après T-04.

## Graphe des dépendances

```mermaid
flowchart LR
    T02[T-02] --> T14[T-14]
    T02[T-02] --> T03[T-03]
    T02[T-02] --> T04[T-04]
    T01[T-01] --> T15[T-15]
    T04[T-04] --> T15[T-15]
    T04[T-04] --> T05[T-05]
    T03[T-03] --> T06[T-06]
    T04[T-04] --> T06[T-06]
    T04[T-04] --> T07[T-07]
    T04[T-04] --> T08[T-08]
    T04[T-04] --> T09[T-09]
    T03[T-03] --> T10[T-10]
    T15[T-15] --> T11[T-11]
    T11[T-11] --> T12[T-12]
    T06[T-06] --> T12[T-12]
```

---

## Lot 1. Documents

### T-01 · Cadrage juridique : documents, sous-traitants, transferts, médiateur ; informations de l'éditeur

- **US** : US-01 · **Priorité** : MUST · **Points** : 3 · **Dépend de** : — · **Commits** : —
- **Fichiers** : `roadmap/v3-01-cadre-legal-europeen/README.md` (note de cadrage)

Critères d'acceptation :
- [ ] Liste finale des documents et des sous-traitants (nom, finalité, pays) ; identité, adresse et contact de l'éditeur, hébergeur, médiateur fournis.
- [ ] Relecture par un juriste planifiée avant la mise en production ; points ouverts notés (expiration et rétractation de la V2-10, fonction de rétractation en ligne pour l'abonnement et les crédits, DSP2 de la V2-07, IA de la V2-08).

### T-04 · Gabarit des pages `/legal/<document>`, versions

- **US** : US-01 · **Priorité** : MUST · **Points** : 5 · **Dépend de** : T-02 · **Commits** : —
- **Fichiers** : `apps/web/src/app/legal/[document]/page.tsx`, `features/legal/`, `lib/routes.ts`, `COMPONENTS.md`, `test/`

Critères d'acceptation :
- [ ] Gabarit conforme à `48.3` et centre d'information `52` ; liens d'ancre ; date de version lue de l'API.
- [ ] `/legal/terms` et `/legal/privacy` (V2-02) passent dans ce gabarit sans changer d'adresse ; document inconnu : page 404.
- [ ] Pages sans compte, métadonnées de page renseignées.

### T-15 · Les onze documents, sous-traitants en fichier unique

- **US** : US-01 · **Priorité** : MUST · **Points** : 3 · **Dépend de** : T-01, T-04 · **Commits** : —
- **Fichiers** : `apps/web/src/features/legal/`, `test/`

Critères d'acceptation :
- [ ] Les onze documents du tableau du `README.md` existent, chacun avec sa structure ; un texte non validé est marqué comme tel et bloque la mise en production.
- [ ] Sous-traitants, finalités et pays lus d'un fichier unique (D5) : paiement, agrégateur bancaire, modèle d'IA, hébergement, données de marché et logos.
- [ ] Un champ d'éditeur manquant (D6) fait échouer un test.

### T-05 · Page cookies et test qui interdit les traceurs non essentiels

- **US** : US-01, US-04 · **Priorité** : MUST · **Points** : 3 · **Dépend de** : T-04 · **Commits** : —
- **Fichiers** : `apps/web/src/features/legal/`, `apps/web/test/`

Critères d'acceptation :
- [ ] Cookies essentiels listés ; page « aucun traceur non essentiel ».
- [ ] Un test échoue si un cookie ou un script de suivi non essentiel apparaît.

### T-07 · Transparence de l'IA : page et contrôle des écrans

- **US** : US-02 · **Priorité** : MUST · **Points** : 2 · **Dépend de** : T-04 · **Commits** : —
- **Fichiers** : `apps/web/src/features/legal/`, `apps/web/src/features/advice/`

Critères d'acceptation :
- [ ] Page de transparence ; le composant « Généré par IA » livré par V2-08 (T-10) est présent partout où l'assistant répond et renvoie vers cette page.

### T-09 · Page « Mes données » : droits et contact

- **US** : US-01, US-04 · **Priorité** : MUST · **Points** : 3 · **Dépend de** : T-04 · **Commits** : —
- **Fichiers** : `apps/web/src/features/legal/`

Critères d'acceptation :
- [ ] Page liée à l'export et à la suppression du compte (V2-02) et à un contact pour la rectification.

### T-11 · Textes FR/EN des documents (après validation)

- **US** : US-01 · **Priorité** : MUST · **Points** : 3 · **Dépend de** : T-15 · **Commits** : —
- **Fichiers** : `apps/web/messages/fr.json`, `en.json`

Critères d'acceptation :
- [ ] Clés FR et EN identiques ; aucun texte juridique en dur dans les composants.
- [ ] CGU, CGV et confidentialité couvrent ce qui est livré : résiliation en fin de période et cartes (V2-02), connexion Google et Apple (V2-06), synchronisation bancaire (V2-07), conseils IA (V2-08), assistants autorisés (V2-09), crédits (V2-10), journal d'audit (V3-07).

## Lot 2. Consentements

### T-02 · Prisma et contrat : acceptations versionnées, migration et reprise

- **US** : US-03 · **Priorité** : MUST · **Points** : 3 · **Dépend de** : — · **Commits** : —
- **Fichiers** : `apps/core-backend/prisma/schema.prisma`, `migrations/`, `packages/contracts/src/legal.ts`

Critères d'acceptation :
- [ ] `LegalAcceptance` : utilisateur, document, version, date ; sans mise à jour ; cascade avec l'utilisateur ; conservée par « Réinitialiser mes données ».
- [ ] Reprise dans la migration : chaque `termsAcceptedAt` (V2-02) devient une acceptation de la première version ; un compte sans date devra accepter à sa prochaine visite.
- [ ] Versions courantes des documents définies dans un contrat partagé, date `YYYY-MM-DD`.

### T-03 · Service et routes d'acceptation, ré-acceptation, `API.md`

- **US** : US-03 · **Priorité** : MUST · **Points** : 5 · **Dépend de** : T-02 · **Commits** : —
- **Fichiers** : `apps/core-backend/services/legal.service.ts`, `routes/`, `API.md`, `test/`

Critères d'acceptation :
- [ ] Enregistrer une acceptation ; lister les documents à ré-accepter pour l'utilisateur ; idempotent par (utilisateur, document, version).
- [ ] Tests : première acceptation, nouvelle version, rejeu.

### T-06 · Pied de page légal et dialog de ré-acceptation

- **US** : US-01, US-03 · **Priorité** : MUST · **Points** : 3 · **Dépend de** : T-03, T-04 · **Commits** : —
- **Fichiers** : `apps/web/src/components/`, `features/legal/`

Critères d'acceptation :
- [ ] Pied de page sur toutes les pages publiques et l'application.
- [ ] Dialog `52.1` : liste des documents modifiés, acceptation obligatoire pour continuer.

### T-10 · Acceptation des CGV à l'achat (abonnement et crédits)

- **US** : US-03 · **Priorité** : MUST · **Points** : 3 · **Dépend de** : T-03 · **Commits** : —
- **Fichiers** : `apps/core-backend/services/`, `apps/web/src/features/credits/`, `apps/web/src/features/subscription/`, `test/`

Critères d'acceptation :
- [ ] Le dialog d'achat de crédits (V2-10, T-17) et la souscription Pro (V2-02) lient les CGV et enregistrent leur version acceptée ; sans acceptation, l'API refuse le paiement.
- [ ] Souscription Pro : prix TTC, durée et rétractation affichés avant le paiement, comme pour les crédits.

### T-12 · E2E : documents sans compte, acceptation, ré-acceptation

- **US** : US-03 · **Priorité** : MUST · **Points** : 3 · **Dépend de** : T-06, T-11 · **Commits** : —
- **Fichiers** : `apps/web/e2e/legal.e2e.ts`

Critères d'acceptation :
- [ ] Un visiteur lit les documents sans compte ; l'inscription enregistre l'acceptation ; une nouvelle version demande la ré-acceptation.

### T-14 · Export et suppression de compte : contrôle complet

- **US** : US-04 · **Priorité** : MUST · **Points** : 3 · **Dépend de** : T-02 · **Commits** : —
- **Fichiers** : `apps/core-backend/services/account.service.ts`, `repositories/account.repository.ts`, `test/`, `AGENTS.md`

Critères d'acceptation :
- [ ] Un test parcourt les modèles Prisma liés à `User` et échoue si l'un d'eux n'est déclaré ni dans l'export, ni dans la liste des exclusions motivées (secrets, jetons) ; même contrôle pour la suppression et la réinitialisation.
- [ ] L'export contient crédits, acceptations, conseils IA, assistants autorisés et connexions bancaires, sans jeton ; le journal d'audit garde l'identifiant sans e-mail.
- [ ] Règle ajoutée à l'`AGENTS.md` de core-backend : une nouvelle table liée à un utilisateur met à jour l'export et la suppression dans le même diff.

## Lot 3. Accessibilité

### T-08 · Accessibilité : audit automatisé, corrections, déclaration

- **US** : US-05 · **Priorité** : SHOULD · **Points** : 5 · **Dépend de** : T-04 · **Commits** : —
- **Fichiers** : `apps/web/` (écrans clés), `apps/web/e2e/`

Critères d'acceptation :
- [ ] Audit automatisé (clavier, contrastes, libellés) sur connexion, dashboard, risque, backtest ; blocages corrigés.
- [ ] Déclaration d'accessibilité avec les écarts restants.
