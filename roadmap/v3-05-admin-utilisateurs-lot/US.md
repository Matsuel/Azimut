# V3-05 · Administration des utilisateurs : actions en lot — User stories

> Sources : demande du 2026-12-09, `roadmap/v2-02-…` (plans), `roadmap/v2-10-credits-paiement-usage/` (registre), page Utilisateurs de la feature V1-04. Maquettes dessinées le 2026-12-09 (proposées).

## Point de départ

| Couche | Existant | Manque |
| --- | --- | --- |
| `apps/core-backend` | Rôle administrateur (`requireAdmin`) ; plugin `admin` de better-auth, dont les routes `/api/auth/admin/*` répondent déjà à un administrateur ; aucune route Utilisateurs à nous | Liste, actions en lot, cadeaux, plan effectif ; fermeture des routes natives qui contournent nos règles |
| E-mails | Aucun envoi aujourd'hui, `emailVerified` reste faux pour un compte à mot de passe (V2-02 T-24 et V2-06 T-14 à livrer) | Lien de réinitialisation, renvoi de la vérification |
| Registre de crédits | À livrer par la V2-10 | Type de ligne « cadeau » |
| `apps/web/src/app/app/(admin)/users/page.tsx` | En-tête seul, pas de `features/users` | Liste, recherche, sélection multiple, formulaire d'offre, historique |

## Hors périmètre

Modification du rôle en lot, cadeaux programmés dans le futur, codes promo, offre à tous les utilisateurs d'un coup, remboursement Stripe.

---

## Lot 1. Voir et agir

#### US-05 · Voir et agir sur plusieurs utilisateurs — SHOULD

**En tant qu'**administrateur, **je veux** voir si les e-mails sont vérifiés et agir sur une sélection **afin de** gérer les comptes sans les ouvrir un par un.

Critères d'acceptation :
- [ ] Liste paginée des utilisateurs avec recherche et filtres ; colonne « E-mail vérifié » (Vérifié, Non vérifié) renvoyée par l'API ; filtre sur les e-mails non vérifiés.
- [ ] Barre d'actions de la sélection (`56`) : offrir, réinitialiser le mot de passe, renvoyer la vérification, supprimer, tout désélectionner.
- [ ] Suppression (`56.5`) : confirmation par saisie de « SUPPRIMER », exclusions listées (D9) ; réinitialisation (`56.6`) : e-mail avec lien d'une heure, sessions révoquées en option (D10).
- [ ] Chaque action en lot donne un résultat par utilisateur et une ligne du journal d'audit ; une erreur sur un utilisateur n'arrête pas les autres.

Tâches : T-06, T-10, T-11, T-12, T-13, T-14, T-15, T-16.

## Lot 2. Offrir

#### US-01 · Offrir à plusieurs utilisateurs — SHOULD

**En tant qu'**administrateur, **je veux** sélectionner des utilisateurs et leur offrir des mois de Pro et/ou des crédits **afin de** récompenser ou compenser.

Critères d'acceptation :
- [ ] Cases à cocher et barre d'actions sur la page Utilisateurs, avec l'offre et le solde de chacun (`56`).
- [ ] Formulaire (`56.1`) : destinataires, type (mois, crédits, les deux), mois de 1 à 12, crédits, motif obligatoire, note interne, e-mail activé par défaut ; la valeur offerte vient du serveur.
- [ ] Résultat par utilisateur (`56.2`) : appliqué, prolongé, en attente ; une erreur sur un utilisateur n'empêche pas les autres ; un rejeu ne crée pas de doublon.

Tâches : T-01, T-02, T-04, T-07, T-09, T-18.

#### US-02 · Règles de cumul — SHOULD

**En tant qu'**administrateur, **je veux** que les cadeaux se cumulent sans surprise **afin de** ne pas faire perdre de mois ni doubler un abonnement payant.

Critères d'acceptation :
- [ ] Cadeau sur cadeau actif : fin repoussée ; sur abonné Stripe actif : mois en attente jusqu'à la fin de l'abonnement (D3).
- [ ] Plan effectif Pro tant qu'un cadeau est actif ; retour à l'offre gratuite à la fin, sans toucher aux données.
- [ ] Les crédits offerts expirent à 12 mois et ne sont pas remboursables (D4).

Tâches : T-01, T-17, T-18.

#### US-03 · Tracer et révoquer — SHOULD

**En tant qu'**administrateur, **je veux** voir et révoquer les cadeaux d'un utilisateur **afin de** corriger une erreur.

Critères d'acceptation :
- [ ] Historique par utilisateur (`56.3`) : date, quantité, administrateur, motif, statut.
- [ ] Révoquer retire les mois restants et les crédits non dépensés (D8) ; journal d'audit pour chaque opération (D6).

Tâches : T-03, T-04, T-08, T-09.

#### US-04 · Le bénéficiaire est prévenu — SHOULD

**En tant qu'**utilisateur, **je veux** savoir ce que j'ai reçu **afin de** l'utiliser.

Critères d'acceptation :
- [ ] Notification dans l'application, et e-mail si l'administrateur l'a laissé activé et si l'envoi existe ; bandeau « Pro offert jusqu'au … » dans Paramètres > Abonnement (`56.4`).

Tâches : T-05, T-08.

---

## Récapitulatif

| US | Titre | Priorité | Lot | Couches |
| --- | --- | --- | --- | --- |
| US-05 | Voir et agir sur plusieurs utilisateurs | SHOULD | 1 | core-backend, web |
| US-01 | Offrir à plusieurs utilisateurs | SHOULD | 2 | core-backend, web |
| US-02 | Règles de cumul | SHOULD | 2 | core-backend |
| US-03 | Tracer et révoquer | SHOULD | 2 | core-backend, web |
| US-04 | Le bénéficiaire est prévenu | SHOULD | 2 | core-backend, notification-service, web |
