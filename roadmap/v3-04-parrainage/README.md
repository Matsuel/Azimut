# V3-04 · Parrainage : inviter un proche, avec une checklist des deux côtés

- **Statut** : Planifiée
- **Roadmap** : hors « Roadmap annuelle » — demande du 2026-12-09 (séparée de la feature V3-02 : trop de morceaux pour une seule)
- **Période** : après V2-10 (crédits) et V3-01 (cadre légal)
- **Branche / PR** : `feat/v3-04-parrainage`
- **Points** : 33 (SHOULD 33) — prévus
- **Maquettes** : section Figma `793:30274` (proposées, à valider, dessinées le 2026-12-09) : `55 · Code de parrainage` page après l'inscription (`791:30229`), `55.4` prérempli par le lien (`791:30279`), `55.5` code inconnu (`791:30328`), `55.1 · Paramètres · Parrainage` (`785:30960`), `55.2 · Dashboard · checklist du filleul` (`789:30500`), `55.3 · Checklist filleul · états et mobile` (`789:30892`)
- **Écrans modifiés** : `05 · Dashboard` : carte de checklist du filleul ; `02 · Inscription` : redirige vers la page `55` après la création du compte ; Paramètres : onglet Parrainage — à dessiner
- **Dépend de** : V2-10 (registre de crédits : la récompense y est écrite), V3-01 (information du filleul, mentions FR/EN), V2-05 (dashboard : la page est vide aujourd'hui, la checklist s'y affiche). Seule l'étape « premier backtest » existe déjà. L'étape « e-mail vérifié » dépend de V2-06 (T-14) : aujourd'hui aucun e-mail de vérification ne part et `emailVerified` reste faux pour un compte à mot de passe ; sans elle, aucun filleul inscrit par e-mail ne finit sa checklist. Aucune fonction d'alerte n'existe : la 3ᵉ étape est la création d'un portefeuille (V2-01).

## Objectif

Un utilisateur invite un proche par un lien ou un code. Le proche, une fois inscrit, a **10 jours** pour faire trois actions réelles ; il voit où il en est dans une checklist, le parrain voit l'avancement de chacun. À la dernière étape, chacun reçoit 1 crédit, une seule fois.

## Comment

Un code personnel par utilisateur (et un lien `/r/<code>` qui le mémorise). Après la création de son compte, le filleul arrive sur une **page à part** « Avez-vous un code de parrainage ? » (facultative, ignorable) : le formulaire d'inscription reste inchangé. core-backend enregistre le rattachement, puis les **trois étapes** du filleul depuis les événements qui existent déjà (e-mail vérifié, `backtest.completed`, création d'un portefeuille), avec leur date. À la troisième, avant l'échéance, une écriture idempotente est ajoutée au registre de crédits (V2-10) pour le filleul et pour le parrain. Le web affiche l'avancement reçu ; il ne calcule ni étape ni délai.

## Décisions

| # | Décision | Raison | Où |
| --- | --- | --- | --- |
| D1 | Feature à part de la V3-02 | Backend (étapes, échéance, récompense), trois écrans et une page : trop gros pour un sous-ensemble du lancement. | `README.md` |
| D2 | Trois étapes : e-mail vérifié, premier backtest terminé, portefeuille ou alerte créé ; récompense en une fois à la dernière | Trois actions réelles écartent les faux comptes mieux qu'une seule ; le filleul sait quoi faire. | `US.md` |
| D3 | Échéance de 10 jours après l'inscription du filleul ; passé ce délai, aucune récompense (le compte reste actif) | Une échéance courte pousse à l'activation. Durée à mesurer : taux d'achèvement par étape. | `US.md` |
| D4 | Le code se saisit sur une page à part après l'inscription, ignorable, une seule fois ; le lien le pré-remplit | Le formulaire d'inscription reste court (cf. V2-06). | `US.md` |
| D5 | Le parrain voit l'e-mail et l'avancement de chaque filleul ; le filleul en est informé au moment où il saisit le code | Le parrain sait qui relancer. L'information du filleul est la base légale (V3-01) ; à faire valider par le conseil juridique, sinon on masque l'e-mail. | `US.md` |
| D6 | Récompense : 1 crédit chacun, écrit une seule fois dans le registre de la V2-10 (`dedupKey` par filleul) | Coût marginal faible, idempotent. | `US.md` |
| D7 | Anti-abus : auto-parrainage refusé, e-mail normalisé, plafond de récompenses par parrain | Un plafond limite le coût d'une boucle de faux comptes. Valeur du plafond fixée en T-01 (proposition : 10 par an). | `US.md` |

## Écarts au plan

Révision du 2026-12-22 : plan comparé au code. Le point de départ donnait pour acquis la vérification d'e-mail et les alertes, qui n'existent pas : dépendances corrigées, D2 à confirmer (elle cite « ou alerte »). Ajouté : dépendance à V2-05, code mémorisé sans traceur, limite de débit sur la validation d'un code, rattachement conservé à la réinitialisation (sinon la récompense se rejoue), mise à jour des textes légaux et de l'export (retirée de V3-01, livrée avant). Points inchangés : 33.

## Bilan

Clôture seulement.
