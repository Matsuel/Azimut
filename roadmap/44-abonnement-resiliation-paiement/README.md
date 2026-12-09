# 44 · Abonnement : résilier facilement et gérer ses moyens de paiement

- **Statut** : Planifiée
- **Roadmap** : hors « Roadmap annuelle » — demande du 2026-12-09 (« résilier facilement et rapidement, gérer les moyens de paiement comme sur n'importe quelle app »)
- **Période** : avec la 28 (même page, même intégration Stripe) ; à livrer avant l'ouverture publique
- **Branche / PR** : `feat/44-abonnement-resiliation-paiement`
- **Points** : 46 (MUST 37, SHOULD 9) — prévus
- **Maquettes** : section Figma `810:33473` (proposées, à valider, dessinées le 2026-12-09) : `59 · Abonnement · gérer` (`810:33474`), `59.1 · Résilier l'abonnement` (`810:34575`), `59.2 · Abonnement résilié` (`810:33837`), `59.3 · Ajouter un moyen de paiement` (`810:34973`), `59.4 · Supprimer un moyen de paiement` (`810:35382`), `59.5 · Paiement refusé` (`810:34205`)
- **Écrans modifiés** : `48.4 · Abonnement · offre Pro` (`763:28151`, feature 28) : le bouton « Gérer mon abonnement » (portail Stripe) est remplacé par le bloc `59`
- **Dépend de** : 28 (plans, Stripe, webhook, onglet Abonnement), 15 (notifications d'e-mail), 37 (conformité : bouton de résiliation exigé par le droit de la consommation). Interagit avec 36 (les crédits restent acquis après résiliation) et 41 (un Pro offert ne se « résilie » pas, il se révoque côté administrateur).

## Objectif

Résilier en deux clics depuis la page Abonnement, sans appel, sans justificatif, sans parcours dissuasif ; ajouter, changer et supprimer sa carte, voir ses factures, comme dans n'importe quelle application. Aucun numéro de carte ne touche nos serveurs.

## Comment

core-backend reste seul propriétaire de l'état de l'abonnement (28). La **résiliation** passe par l'API Stripe en fin de période (`cancel_at_period_end`) : l'utilisateur garde Pro jusqu'à la date payée, la **reprise** annule cette demande tant que la période n'est pas terminée. Les **moyens de paiement** se gèrent dans l'application : l'ajout passe par Stripe Elements et un `SetupIntent` (les numéros restent chez Stripe, périmètre PCI minimal) ; core-backend liste les cartes (marque, quatre derniers chiffres, expiration), change la carte par défaut et en détache une. Les **factures** sont celles de Stripe (liens PDF). Le web affiche l'état reçu ; les dates et règles viennent du serveur. Le portail client Stripe n'est plus utilisé pour ces fonctions.

## Décisions

| # | Décision | Raison | Où |
| --- | --- | --- | --- |
| D1 | Gestion dans l'application (Elements + API Stripe), pas le portail Stripe hébergé | Parcours court et cohérent avec le reste ; remplace le portail prévu en 28 (D5). | `US.md` |
| D2 | Résiliation en deux étapes au plus : bouton visible sur la page, puis confirmation ; aucun appel, aucun code, aucune offre de rétention bloquante | Obligation légale de résiliation facile (à valider avec le conseil juridique, 37) ; pas de parcours dissuasif. | `US.md` |
| D3 | Effet en fin de période payée, sans remboursement du mois en cours ; reprise possible jusqu'à cette date | Règle courante ; le client garde ce qu'il a payé. | `US.md` |
| D4 | Motif de résiliation facultatif, jamais obligatoire, jamais bloquant | Donnée utile au produit sans friction. | `US.md` |
| D5 | Une carte par défaut obligatoire tant que l'abonnement est actif et non résilié : la dernière carte ne se supprime pas | Évite un abonnement sans moyen de paiement. | `US.md` |
| D6 | Paiement refusé : bandeau, relance automatique Stripe, e-mail ; accès Pro maintenu jusqu'à la fin du délai de grâce (7 jours, valeur à confirmer en T-01) | Ne pas couper un client pour une carte expirée. | `US.md` |
| D7 | Les crédits (36) restent acquis après résiliation | Ils ont leur propre expiration à 12 mois. | `README.md` |

## Écarts au plan

Aucun (planification).

## Bilan

Clôture seulement.
