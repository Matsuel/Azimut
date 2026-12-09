# 44 · Abonnement : résiliation et moyens de paiement — User stories

> Sources : demande du 2026-12-09, `roadmap/28-offres-et-abonnement/` (Stripe, webhook, onglet Abonnement), `roadmap/37-cadre-legal-europeen/` (résiliation facile). Maquettes dessinées le 2026-12-09 (proposées).

## Point de départ

| Couche | Existant | Manque |
| --- | --- | --- |
| `apps/core-backend` | Plan et abonnement, webhook Stripe signé (28, prévus) | Résiliation et reprise, cartes, factures |
| `apps/web/src/features/settings` | Onglet Abonnement (28) | Blocs abonnement, moyens de paiement, factures |
| Stripe | Checkout et webhook (28) | `SetupIntent`, `PaymentMethod`, factures |

## Hors périmètre

Remboursement au prorata, changement de formule avec prorata complexe, plusieurs abonnements, moyens de paiement autres que la carte (SEPA, PayPal).

---

## Lot 1. Résilier et payer

#### US-01 · Résilier en deux clics — MUST

**En tant qu'**abonné, **je veux** résilier depuis la page Abonnement **afin de** ne plus être facturé, sans démarche.

Critères d'acceptation :
- [ ] Bouton « Résilier l'abonnement » visible sans défiler ni chercher (`59`) ; une confirmation (`59.1`) explique la date de fin et les conséquences ; motif facultatif.
- [ ] La résiliation prend effet en fin de période payée ; l'écran affiche « Résilié, actif jusqu'au … » et propose « Reprendre mon abonnement » (`59.2`) ; un e-mail confirme.
- [ ] Aucune donnée supprimée ; l'offre gratuite s'applique à la fin ; les crédits restent acquis (D7).
- [ ] Un Pro offert (41) n'affiche pas ce bouton.

Tâches : T-03, T-06, T-07, T-12.

#### US-02 · Gérer mes moyens de paiement — MUST

**En tant qu'**abonné, **je veux** ajouter, changer et supprimer ma carte **afin de** garder mon abonnement sans accroc.

Critères d'acceptation :
- [ ] Liste des cartes : marque, quatre derniers chiffres, expiration, « Par défaut » (`59`).
- [ ] Ajout dans l'application avec confirmation 3-D Secure (`59.3`) ; aucun numéro de carte ne passe par core-backend.
- [ ] Définir une carte par défaut ; suppression avec confirmation (`59.4`) ; la dernière carte d'un abonnement actif non résilié est refusée (D5).

Tâches : T-01, T-04, T-06, T-08, T-12.

#### US-03 · Réagir à un paiement refusé — MUST

**En tant qu'**abonné, **je veux** être prévenu et pouvoir corriger **afin de** ne pas perdre Pro par accident.

Critères d'acceptation :
- [ ] Bandeau « Votre dernier paiement a échoué » avec action « Mettre à jour » (`59.5`) ; carte refusée signalée dans la liste.
- [ ] Délai de grâce avant retour à l'offre gratuite (D6) ; un paiement réussi efface le bandeau.

Tâches : T-10, T-12.

#### US-04 · Factures et informations de facturation — SHOULD

**En tant qu'**abonné, **je veux** retrouver mes factures et mes informations de facturation **afin de** les comptabiliser.

Critères d'acceptation :
- [ ] Liste des paiements (abonnement et crédits) avec lien PDF ; nom, adresse et numéro de TVA modifiables.

Tâches : T-05, T-09.

#### US-05 · Rester informé — SHOULD

**En tant qu'**abonné, **je veux** recevoir des e-mails clairs **afin de** garder la maîtrise.

Critères d'acceptation :
- [ ] E-mails : résiliation confirmée, fin proche de la période, carte qui expire dans 30 jours, paiement refusé ; types dans `notification.requested`, jamais de texte rendu dans l'événement.

Tâches : T-11.

---

## Récapitulatif

| US | Titre | Priorité | Lot | Couches |
| --- | --- | --- | --- | --- |
| US-01 | Résilier en deux clics | MUST | 1 | core-backend, web |
| US-02 | Gérer mes moyens de paiement | MUST | 1 | core-backend, web |
| US-03 | Réagir à un paiement refusé | MUST | 1 | core-backend, web |
| US-04 | Factures et informations de facturation | SHOULD | 1 | core-backend, web |
| US-05 | Rester informé | SHOULD | 1 | core-backend, notification-service |
