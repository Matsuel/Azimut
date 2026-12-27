# V2-10 · Crédits : paiement à l'usage — User stories

> Sources : demande du 2026-12-08, `roadmap/v2-02-offres-et-abonnement/` (Stripe, plans), `roadmap/v2-08-assistant-ia-conseils/`. Maquettes proposées le 2026-12-09, à valider avant le code : `51` à `51.5`, section Figma `793:30290` ; bouton de rétractation à dessiner.

## Point de départ

| Couche | Existant | Manque |
| --- | --- | --- |
| `apps/core-backend` | Plans et `PLAN_LIMIT`, Stripe Checkout et webhook (feature V2-02 à livrer) | Registre de crédits, débit, incitation |
| `apps/core-backend/prisma` | Tables du domaine | `CreditLedger` |
| `packages/contracts`, `packages/http` | Schémas de réponse des routes ; codes d'erreur ; pas de classe d'erreur `402` | `credits.ts`, code `INSUFFICIENT_CREDITS`, classe `402` |
| `apps/core-backend/repositories/account.repository.ts` | La réinitialisation supprime les données du laboratoire | Le registre de crédits n'y entre pas |
| `apps/web/src/features/settings` | Onglet Abonnement (V2-02) | Bloc crédits, dialogs d'achat |

## Hors périmètre

- Facturation à la consommation, abonnement à tarif variable.
- Débit de la synchronisation Powens (coût mensuel récurrent, reste dans l'offre Pro) et du serveur MCP (feature V2-09, offre Pro).
- Remises de volume, codes promotionnels, parrainage.
- Remboursement en argent des crédits non utilisés, hors rétractation légale (D9).

## Décisions à valider

Voir le tableau D1 à D9 du `README.md`, dont la grille de prix.

---

## User stories

### Lot 1 — Acheter et dépenser

#### US-01 · Acheter des crédits — MUST

**En tant qu'** utilisateur sans abonnement, **je veux** acheter un pack de crédits **afin de** payer seulement ce que j'utilise.

Critères d'acceptation :
- [ ] Deux packs sont proposés avec leur prix et leur nombre de crédits ; le prix vient de l'API.
- [ ] Le paiement passe par Stripe Checkout ; au retour, le solde est mis à jour sans recharger à la main ; un paiement annulé ne change rien.
- [ ] Le webhook crédite une seule fois, même rejoué ou reçu dans le désordre.
- [ ] Le solde et l'historique (achats, dépenses, remboursements) s'affichent dans Paramètres > Abonnement.
- [ ] Le consentement à l'exécution immédiate et l'information précontractuelle (prix TTC, expiration, rétractation) sont affichés avant le paiement (D8).
- [ ] Les crédits expirent 12 mois après l'achat, les plus anciens consommés d'abord ; un rappel est envoyé 30 jours avant (D7).
- [ ] Aucun remboursement des crédits non utilisés ; dans les 14 jours suivant l'achat et sans crédit consommé, un bouton de l'historique demande la rétractation et le paiement est remboursé (D9).
- [ ] « Réinitialiser mes données » ne touche pas aux crédits achetés ; supprimer le compte annonce le solde perdu.

Tâches : T-01, T-02, T-03, T-04, T-05, T-08, T-09, T-11, T-14, T-15, T-17, T-18.

#### US-02 · Dépenser mes crédits sur une action — MUST

**En tant qu'** utilisateur, **je veux** que mes crédits paient un backtest hors limite ou un conseil IA **afin de** les utiliser sans abonnement.

Critères d'acceptation :
- [ ] Un backtest hors limite gratuite coûte 1 crédit, un conseil IA 2 crédits, débités avant l'action.
- [ ] Une action qui échoue rembourse ses crédits ; un rejeu ne débite qu'une fois.
- [ ] Sans assez de crédits : `402` `INSUFFICIENT_CREDITS` et un dialog proposant packs ou Pro.
- [ ] Un abonné Pro, ou un utilisateur sous sa limite, ne dépense aucun crédit (D6).
- [ ] Le solde ne passe jamais sous zéro, y compris avec deux actions simultanées.

Tâches : T-01, T-02, T-04, T-06, T-10, T-13, T-16.

### Lot 2 — Encourager l'abonnement

#### US-03 · Savoir quand Pro est plus avantageux — MUST

**En tant qu'** utilisateur qui dépense régulièrement, **je veux** être prévenu quand l'abonnement me coûterait moins **afin de** choisir la bonne formule.

Critères d'acceptation :
- [ ] Le serveur renvoie la dépense du mois et un indicateur « Pro est plus avantageux » dès que la dépense atteint le seuil de bascule.
- [ ] Le web affiche un bandeau seulement quand l'API l'indique ; il compare la dépense du mois et le prix de Pro, sans calcul côté web.
- [ ] Le bandeau mène à la souscription Pro ; il disparaît pour un abonné.

Tâches : T-07, T-08, T-10.

#### US-04 · Mesurer la rentabilité — SHOULD

**En tant que** propriétaire du produit, **je veux** voir revenus et coûts par action **afin de** vérifier que les crédits sont rentables.

Critères d'acceptation :
- [ ] La page Monitoring (administrateurs) affiche, par action, crédits vendus, coût estimé et marge.

Tâches : T-12.

---

## Récapitulatif

| US | Titre | Priorité | Lot | Couches |
| --- | --- | --- | --- | --- |
| US-01 | Acheter des crédits | MUST | 1 | contracts, core-backend, web |
| US-02 | Dépenser mes crédits sur une action | MUST | 1 | core-backend, web |
| US-03 | Savoir quand Pro est plus avantageux | MUST | 2 | core-backend, web |
| US-04 | Mesurer la rentabilité | SHOULD | 2 | core-backend, web |
