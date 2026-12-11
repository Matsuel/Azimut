# V3-01 · Cadre légal européen — Tâches

> Décisions : `README.md`. Échelle de points, statuts et définition de terminé commune : [`roadmap/README.md`](../README.md). Points prévus.

## Synthèse

| Tâche | Titre | US | Couche | Priorité | Points | Dépend de | Commits |
| --- | --- | --- | --- | --- | --- | --- | --- |
| T-01 | Cadrage juridique : documents, sous-traitants, transferts, médiateur ; informations de l'éditeur | US-01 | doc | MUST | 3 | — | — |
| T-02 | Prisma et contrat : acceptations versionnées, migration | US-03 | core-backend, contracts | MUST | 3 | — | — |
| T-03 | Service et routes d'acceptation, ré-acceptation, `API.md` | US-03 | core-backend | MUST | 5 | T-02 | — |
| T-04 | Gabarit des pages `/legal/<document>` et les onze documents | US-01 | web | MUST | 8 | T-01 | — |
| T-05 | Page cookies et test qui interdit les traceurs non essentiels | US-01, US-04 | web | MUST | 3 | T-04 | — |
| T-06 | Pied de page légal et dialog de ré-acceptation | US-01, US-03 | web | MUST | 3 | T-03, T-04 | — |
| T-07 | Transparence de l'IA : composant unique et page | US-02 | web | SHOULD | 2 | T-04 | — |
| T-08 | Accessibilité : audit automatisé, corrections, déclaration | US-05 | web | SHOULD | 5 | T-04 | — |
| T-09 | Page « Mes données » : droits et contact | US-01, US-04 | web | MUST | 3 | T-04 | — |
| T-10 | Informations précontractuelles et consentement à l'exécution immédiate à l'achat | US-03 | core-backend, web | MUST | 3 | T-03 | — |
| T-11 | Textes FR/EN des documents (après validation) | US-01 | web | MUST | 2 | T-04 | — |
| T-12 | E2E : documents sans compte, acceptation, ré-acceptation | US-03 | web | MUST | 3 | T-06 | — |
| T-13 | Mise à jour des textes : crédits, parrainage, cadeaux d'administration, logs | US-01 | web, doc | MUST | 2 | T-11 | — |
| T-14 | Export et suppression de compte : parrainage, cadeaux, crédits, journal d'audit | US-04 | core-backend | MUST | 3 | T-09 | — |

**Total** : 48 points — MUST 41, SHOULD 7.

| Lot | Tâches | Points |
| --- | --- | --- |
| 1. Documents | T-01, T-04, T-05, T-07, T-09, T-11 | 21 |
| 2. Consentements | T-02, T-03, T-06, T-10, T-12, T-13, T-14 | 22 |
| 3. Accessibilité | T-08 | 5 |

**Chemin critique** (17 points) : T-01 → T-04 → T-06 → T-12. La tâche la plus risquée est T-01 : sans les informations de l'éditeur et la validation d'un juriste, aucune page ne peut ouvrir au public.

**Parallélisable** : T-02 et T-01 sans dépendance ; T-05, T-07, T-08, T-09 et T-11 en parallèle après T-04.

## Graphe des dépendances

```mermaid
flowchart LR
    T11[T-11] --> T13[T-13]
    T09[T-09] --> T14[T-14]
    T02[T-02] --> T03[T-03]
    T01[T-01] --> T04[T-04]
    T04[T-04] --> T05[T-05]
    T03[T-03] --> T06[T-06]
    T04[T-04] --> T06[T-06]
    T04[T-04] --> T07[T-07]
    T04[T-04] --> T08[T-08]
    T04[T-04] --> T09[T-09]
    T03[T-03] --> T10[T-10]
    T04[T-04] --> T11[T-11]
    T06[T-06] --> T12[T-12]
```

---

## Lot 1. Documents

### T-01 · Cadrage juridique : documents, sous-traitants, transferts, médiateur ; informations de l'éditeur

- **US** : US-01 · **Priorité** : MUST · **Points** : 3 · **Dépend de** : — · **Commits** : —
- **Fichiers** : `roadmap/v3-01-cadre-legal-europeen/README.md` (note de cadrage)

Critères d'acceptation :
- [ ] Liste finale des documents et des sous-traitants (nom, finalité, pays) ; identité, adresse et contact de l'éditeur, hébergeur, médiateur fournis.
- [ ] Relecture par un juriste planifiée avant la mise en production ; points ouverts notés (expiration et rétractation de la V2-10, DSP2 de la V2-07, IA de la V2-08).

### T-04 · Gabarit des pages `/legal/<document>` et les onze documents

- **US** : US-01 · **Priorité** : MUST · **Points** : 8 · **Dépend de** : T-01 · **Commits** : —
- **Fichiers** : `apps/web/src/app/legal/[document]/page.tsx`, `features/legal/`, `COMPONENTS.md`

Critères d'acceptation :
- [ ] Gabarit conforme à `48.3` ; onze documents ; liens d'ancre ; date de version lue de l'API.
- [ ] Pages sans compte, métadonnées de page renseignées.

### T-05 · Page cookies et test qui interdit les traceurs non essentiels

- **US** : US-01, US-04 · **Priorité** : MUST · **Points** : 3 · **Dépend de** : T-04 · **Commits** : —
- **Fichiers** : `apps/web/src/features/legal/`, `apps/web/test/`

Critères d'acceptation :
- [ ] Cookies essentiels listés ; page « aucun traceur non essentiel ».
- [ ] Un test échoue si un cookie ou un script de suivi non essentiel apparaît.

### T-07 · Transparence de l'IA : composant unique et page

- **US** : US-02 · **Priorité** : SHOULD · **Points** : 2 · **Dépend de** : T-04 · **Commits** : —
- **Fichiers** : `apps/web/src/components/ai-badge.tsx`, `features/legal/`

Critères d'acceptation :
- [ ] Composant unique « Généré par IA » repris par la feature V2-08 ; page de transparence.

### T-09 · Page « Mes données » : droits et contact

- **US** : US-01, US-04 · **Priorité** : MUST · **Points** : 3 · **Dépend de** : T-04 · **Commits** : —
- **Fichiers** : `apps/web/src/features/legal/`

Critères d'acceptation :
- [ ] Page liée à l'export et à la suppression du compte (V2-02) et à un contact pour la rectification.

### T-11 · Textes FR/EN des documents (après validation)

- **US** : US-01 · **Priorité** : MUST · **Points** : 2 · **Dépend de** : T-04 · **Commits** : —
- **Fichiers** : `apps/web/messages/fr.json`, `en.json`

Critères d'acceptation :
- [ ] Clés FR et EN identiques ; aucun texte juridique en dur dans les composants.

## Lot 2. Consentements

### T-02 · Prisma et contrat : acceptations versionnées, migration

- **US** : US-03 · **Priorité** : MUST · **Points** : 3 · **Dépend de** : — · **Commits** : —
- **Fichiers** : `apps/core-backend/prisma/schema.prisma`, `migrations/`, `packages/contracts/src/legal.ts`

Critères d'acceptation :
- [ ] `LegalAcceptance` : utilisateur, document, version, date ; sans mise à jour ; cascade avec l'utilisateur.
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

### T-10 · Informations précontractuelles et consentement à l'exécution immédiate à l'achat

- **US** : US-03 · **Priorité** : MUST · **Points** : 3 · **Dépend de** : T-03 · **Commits** : —
- **Fichiers** : `apps/core-backend/`, `apps/web/src/features/credits/`

Critères d'acceptation :
- [ ] Avant paiement : prix TTC, durée, expiration et rétractation affichés ; case de consentement à l'exécution immédiate, acceptation enregistrée.

### T-12 · E2E : documents sans compte, acceptation, ré-acceptation

- **US** : US-03 · **Priorité** : MUST · **Points** : 3 · **Dépend de** : T-06 · **Commits** : —
- **Fichiers** : `apps/web/e2e/legal.e2e.ts`

Critères d'acceptation :
- [ ] Un visiteur lit les documents sans compte ; l'inscription enregistre l'acceptation ; une nouvelle version demande la ré-acceptation.

## Lot 3. Accessibilité

### T-08 · Accessibilité : audit automatisé, corrections, déclaration

- **US** : US-05 · **Priorité** : SHOULD · **Points** : 5 · **Dépend de** : T-04 · **Commits** : —
- **Fichiers** : `apps/web/` (écrans clés), `apps/web/e2e/`

Critères d'acceptation :
- [ ] Audit automatisé (clavier, contrastes, libellés) sur connexion, dashboard, risque, backtest ; blocages corrigés.
- [ ] Déclaration d'accessibilité avec les écarts restants.

### T-13 · Mise à jour des textes : crédits, parrainage, cadeaux d'administration, logs

- **US** : US-01 · **Priorité** : MUST · **Points** : 2 · **Dépend de** : T-11 · **Commits** : —
- **Fichiers** : `apps/web/messages/`, documents légaux

Critères d'acceptation :
- [ ] CGU et politique de confidentialité couvrent : crédits prépayés (V2-10), parrainage et affichage de l'e-mail du filleul à son parrain (V3-04), cadeaux d'administration (V3-05), logs d'exploitation sans donnée personnelle (V3-06) ; nouvelle version = ré-acceptation (T-03) ; les textes décrivent aussi la résiliation en fin de période et la gestion des cartes (V2-02, lot 6).

### T-14 · Export et suppression de compte : parrainage, cadeaux, crédits, journal d'audit

- **US** : US-04 · **Priorité** : MUST · **Points** : 3 · **Dépend de** : T-09 · **Commits** : —
- **Fichiers** : `apps/core-backend/services/account.service.ts`, `test/`

Critères d'acceptation :
- [ ] L'export JSON contient le code de parrainage, les parrainages (e-mail du filleul visible par lui seul), les cadeaux reçus et le registre de crédits ; la suppression efface ou anonymise ces données, et le journal d'audit conserve l'identifiant sans e-mail.
