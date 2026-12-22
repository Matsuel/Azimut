# V3-04 · Parrainage — User stories

> Sources : demandes du 2026-12-08 et 2026-12-09, `roadmap/v2-10-credits-paiement-usage/` (registre de crédits), `roadmap/v3-01-cadre-legal-europeen/` (information du filleul). Maquettes dessinées le 2026-12-09 (proposées).

## Point de départ

| Couche | Existant | Manque |
| --- | --- | --- |
| `apps/core-backend` | Événement `backtest.completed` ; better-auth sans envoi d'e-mail, donc aucune adresse vérifiée avant V2-06 (T-14) ; aucune fonction d'alerte | Modèle de parrainage, étapes datées, échéance, récompense |
| Registre de crédits | À livrer par la V2-10 | Ligne de récompense idempotente |
| `apps/web/src/features/` | Paramètres ; dashboard vide, à livrer par V2-05 | Page de saisie du code, checklist, onglet Parrainage |

## Hors périmètre

Récompenses autres que des crédits, paliers de récompense, parrainage de groupe, partage de résultats (feature V3-02).

---

## Lot 1. Parrainer

#### US-01 · Inviter un proche — SHOULD

**En tant qu'** utilisateur, **je veux** un lien et un code personnels **afin d'**inviter un proche et voir où il en est.

Critères d'acceptation :
- [ ] Un lien `/r/<code>` et un code personnel dans Paramètres > Parrainage (`55.1`).
- [ ] La liste des filleuls affiche leur e-mail, leurs trois étapes, « n / 3 » et les jours restants ou « Expiré » (D5).

Tâches : T-01, T-04, T-07, T-10.

#### US-02 · Rejoindre avec un code — SHOULD

**En tant que** nouvel utilisateur, **je veux** saisir un code de parrainage juste après mon inscription **afin de** recevoir mon crédit offert.

Critères d'acceptation :
- [ ] Après la création du compte, une page « Avez-vous un code de parrainage ? » (`55`), ignorable ; le lien `/r/<code>` pré-remplit le code ; un code inconnu affiche une erreur sans bloquer.
- [ ] Le filleul est informé que son parrain verra son e-mail et son avancement (D5).
- [ ] Un auto-parrainage est refusé ; un seul parrain par compte, même après « Réinitialiser mes données ».

Tâches : T-01, T-04, T-05, T-08, T-09.

#### US-03 · Suivre ma checklist — SHOULD

**En tant que** filleul, **je veux** voir mes trois étapes et le temps restant **afin de** débloquer mon crédit à temps.

Critères d'acceptation :
- [ ] Carte « Débloquez votre crédit offert » sur le Dashboard (`55.2`, états `55.3`) : barre d'avancement, trois étapes avec état, date et action, jours restants (rouge à 2 jours ou moins).
- [ ] Étapes enregistrées par le serveur, une fois chacune, avec leur date ; une étape après l'échéance ne compte pas (D3).
- [ ] Passé les 10 jours : « Délai dépassé », plus d'action, aucune récompense ; la carte disparaît une fois le crédit versé et n'existe pas sans parrain ; version mobile.

Tâches : T-02, T-04, T-06, T-09.

#### US-04 · Recevoir la récompense — SHOULD

**En tant que** parrain et filleul, **nous voulons** 1 crédit chacun à la dernière étape **afin d'**être récompensés.

Critères d'acceptation :
- [ ] Une seule récompense par filleul, écrite dans le registre de crédits (V2-10) de façon idempotente (D6).
- [ ] Plafond de récompenses par parrain (D7).

Tâches : T-03, T-10.

---

## Récapitulatif

| US | Titre | Priorité | Lot | Couches |
| --- | --- | --- | --- | --- |
| US-01 | Inviter un proche | SHOULD | 1 | core-backend, web |
| US-02 | Rejoindre avec un code | SHOULD | 1 | core-backend, web |
| US-03 | Suivre ma checklist | SHOULD | 1 | core-backend, web |
| US-04 | Recevoir la récompense | SHOULD | 1 | core-backend |
