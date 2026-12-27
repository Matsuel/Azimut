# V3-01 · Cadre légal européen — User stories

> Sources : demande du 2026-12-08, `roadmap/v2-02-offres-et-abonnement/` (US-06, US-07, US-08), `roadmap/v2-10-credits-paiement-usage/`, `roadmap/v2-08-assistant-ia-conseils/`, maquette `48.3 · Pages légales` (`763:28802`). Les textes juridiques sont à faire valider par un juriste.

## Point de départ

| Couche | Existant | Manque |
| --- | --- | --- |
| `apps/web` | Pages `/legal/terms` et `/legal/privacy` prévues par la V2-02 | Gabarit commun, neuf autres documents, pied de page, ré-acceptation |
| `apps/core-backend` | Case CGU à l'inscription (`termsAcceptedAt`, V2-02), accord avant l'achat de crédits (V2-10) | Acceptations versionnées, reprise des dates déjà stockées, ré-acceptation |
| `apps/core-backend/services/account.service.ts` | Export et suppression (V2-02), complétés par chaque feature | Contrôle qu'aucune table liée à un utilisateur n'est oubliée |
| `apps/web/messages` | Dictionnaires FR et EN | Textes des documents (validés) |
| Application | Cookie de session | Test qui interdit tout traceur non essentiel |

## Hors périmètre

- Rédaction du droit : un juriste valide ou écrit (D2).
- Bandeau de consentement aux cookies : inutile tant qu'aucun traceur non essentiel n'existe (D4).
- Conformité fiscale (TVA, facturation) : à traiter avec la mise en production des paiements (V2-02, V2-10).
- Agrément ou statut réglementé d'un prestataire de services d'investissement : le produit reste une simulation.

## Décisions à valider

Voir le tableau D1 à D7 du `README.md`. D6 attend les informations de l'éditeur.

---

## User stories

### Lot 1 — Documents

#### US-01 · Lire les documents légaux sans compte — MUST

**En tant que** visiteur, **je veux** lire les conditions, la confidentialité et les mentions légales avant de m'inscrire **afin de** savoir à quoi je m'engage.

Critères d'acceptation :
- [ ] Les onze documents du tableau sont accessibles sans compte sous `/legal/<document>`, en FR et EN, avec leur date de version.
- [ ] Un pied de page lie les documents depuis toutes les pages publiques et l'application.
- [ ] La page « sous-traitants » lit un fichier unique (D5) ; la page « cookies » liste les cookies réels.
- [ ] Les mentions légales affichent les informations de l'éditeur fournies (D6) ; un champ manquant bloque la mise en production.

Tâches : T-01, T-04, T-05, T-06, T-09, T-11, T-15.

#### US-02 · Savoir ce que fait l'IA — MUST

**En tant qu'** utilisateur, **je veux** savoir quand un contenu est généré par l'IA et ce qu'elle ne fait pas **afin de** ne pas le prendre pour un conseil.

Critères d'acceptation :
- [ ] Un composant unique « Généré par IA » est utilisé partout où l'assistant (V2-08) répond.
- [ ] La page « Transparence de l'IA » explique le rôle de l'assistant, ses limites et le fournisseur du modèle.

Tâches : T-07.

### Lot 2 — Consentements

#### US-03 · Acceptations enregistrées et versionnées — MUST

**En tant que** propriétaire du produit, **je veux** garder la preuve de ce que chaque utilisateur a accepté **afin de** pouvoir la produire en cas de litige.

Critères d'acceptation :
- [ ] L'inscription (e-mail, Google ou Apple) enregistre l'acceptation des CGU et de la confidentialité avec version et date ; l'achat enregistre celle des CGV et du consentement à l'exécution immédiate.
- [ ] Les comptes existants gardent leur preuve : la date déjà stockée devient l'acceptation de la première version.
- [ ] Une nouvelle version d'un document oblige à une ré-acceptation avant de continuer (dialog `52.1`).
- [ ] Les acceptations ne sont jamais modifiées ni supprimées, sauf avec le compte.

Tâches : T-02, T-03, T-06, T-10, T-12.

#### US-04 · Exercer mes droits — MUST

**En tant qu'** utilisateur, **je veux** exporter, rectifier et supprimer mes données **afin d'**exercer mes droits.

Critères d'acceptation :
- [ ] La page « Mes données » renvoie vers l'export et la suppression du compte (V2-02) et propose un contact pour la rectification et les questions.
- [ ] Un test vérifie qu'aucun traceur non essentiel n'est posé (D4).
- [ ] Un test échoue si une table liée à un utilisateur manque à l'export ou à la suppression.

Tâches : T-05, T-09, T-14.

### Lot 3 — Accessibilité

#### US-05 · Une déclaration d'accessibilité honnête — SHOULD

**En tant qu'** utilisateur en situation de handicap, **je veux** une application utilisable au clavier et au lecteur d'écran **afin de** m'en servir.

Critères d'acceptation :
- [ ] Un audit automatisé des écrans clés ne montre aucune erreur bloquante ; les écarts restants sont listés dans la déclaration.

Tâches : T-08.

---

## Récapitulatif

| US | Titre | Priorité | Lot | Couches |
| --- | --- | --- | --- | --- |
| US-01 | Lire les documents légaux sans compte | MUST | 1 | web |
| US-02 | Savoir ce que fait l'IA | MUST | 1 | web |
| US-03 | Acceptations enregistrées et versionnées | MUST | 2 | core-backend, web |
| US-04 | Exercer mes droits | MUST | 2 | core-backend, web |
| US-05 | Une déclaration d'accessibilité honnête | SHOULD | 3 | web |
