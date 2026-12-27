# V2-10 · Crédits : paiement à l'usage pour qui ne s'abonne pas

- **Statut** : Planifiée
- **Roadmap** : hors « Roadmap annuelle » — demande du 2026-12-08 (complète la feature V2-02)
- **Période** : à fixer au démarrage
- **Branche / PR** : `feat/v2-10-credits-paiement-usage`
- **Points** : 65 (MUST 62, SHOULD 3) — prévus
- **Maquettes** : section Figma `793:30290` (proposées, à valider, dessinées le 2026-12-09) : `51 · Paramètres · Abonnement · crédits` (`793:30291`), `51.1 · Acheter des crédits` (`793:30591`), `51.2 · Crédits insuffisants` (`793:30793`), `51.3 · Bandeau « Pro est plus avantageux »` (`793:30988`), `51.4 · Conseil IA, Pro ou crédits` (`803:33219`), `51.5 · Limite de backtests atteinte, Pro ou crédits` (`803:33608`)
- **Écrans modifiés** : `48 · Paramètres · Abonnement` (`763:27779`, feature V2-02) : bloc de solde et d'historique ; dialogs de limite atteinte (`48.1`, `763:28523`) et du conseil IA (`49.2`, `773:29710`) : choix « acheter des crédits » en plus de « passer à Pro » — dessinés (`51.4`, `51.5`) ; bouton de rétractation dans l'historique des achats — à dessiner
- **Dépend de** : V2-02 (Stripe, plans, `PLAN_LIMIT`), V2-08 (conseils IA, première action payante). Le débit des autres actions est ajouté quand leur feature existe. Le webhook Stripe exige une URL publique HTTPS en production (en local : événements signés de test).

## Objectif

Un utilisateur qui ne veut pas d'abonnement achète des **crédits** et les dépense par action : un backtest au-delà de la limite gratuite, un conseil IA. La grille est construite pour que ce soit rentable pour le produit à chaque achat, et que l'abonnement Pro devienne plus avantageux dès qu'un utilisateur dépense environ le prix de Pro en crédits : l'écran le lui dit.

## Comment

Un **registre de crédits en ajout seul** (`CreditLedger`) dans core-backend : chaque achat et chaque dépense est une ligne signée avec une clé d'idempotence ; le solde est la somme. Le débit est atomique (`$transaction`) et précède l'action ; un échec rembourse par une ligne inverse. Les packs se paient par Stripe Checkout en paiement unique, la mécanique de la feature V2-02 réutilisée ; le webhook crédite une seule fois. Le serveur décide de tout prix : le web affiche le catalogue et le solde reçus de l'API.

## Grille de prix (hypothèses à mesurer en T-01)

| Élément | Valeur proposée | Raison |
| --- | --- | --- |
| Abonnement Pro | 9 € / mois | Référence de la feature V2-02. |
| Pack Découverte | 5 € → 10 crédits (0,50 € le crédit) | Plancher de paiement : les frais fixes de paiement pèsent trop sous 5 €. |
| Pack Standard | 20 € → 40 crédits (0,50 € le crédit) | Même prix unitaire : acheter en gros ne rend jamais les crédits moins chers que le tarif de base. |
| Conseil IA | 2 crédits (1 €) | Coût du modèle estimé à quelques dizaines de centimes : marge visée supérieure à 60 %, mesurée en T-01. |
| Backtest au-delà de la limite gratuite | 1 crédit (0,50 €) | Calcul peu coûteux ; sert à gêner sans bloquer. |
| Offre Pro | 30 conseils et backtests illimités | Soit 60 crédits de conseils (30 €) et plus pour 9 €. |

**Point de bascule** : 9 € de crédits par mois, soit 9 conseils IA ou 18 crédits. Au-delà, Pro coûte moins et donne plus. Le crédit n'est donc jamais plus avantageux qu'un abonnement pour un usage régulier, et reste rentable pour un usage ponctuel : c'est l'incitation voulue.

## Décisions

| # | Décision | Raison | Trace |
| --- | --- | --- | --- |
| D1 | Packs prépayés, pas de facturation à la consommation | Pas de risque d'impayé ; un seul paiement par pack. | `US.md` |
| D2 | Prix unitaire unique, quelle que soit la taille du pack | Aucune remise de volume qui dégraderait l'intérêt de l'abonnement. | `US.md` |
| D3 | Prix de chaque action supérieur à trois fois son coût mesuré | Rentable dès le premier achat, marge pour les frais de paiement. | `US.md` |
| D4 | Registre en ajout seul, solde dérivé, clé d'idempotence unique | At-least-once et webhooks rejoués ne doivent jamais doubler un crédit ni un débit. | `US.md` |
| D5 | Débit avant l'action, remboursement si elle échoue | Aucune action gratuite par course ; aucun débit pour rien. | `US.md` |
| D6 | L'abonné Pro et l'utilisateur sous sa limite ne dépensent aucun crédit | Les crédits ne s'ajoutent jamais à l'abonnement. | `US.md` |
| D7 | Les crédits expirent 12 mois après l'achat ; les plus anciens sont consommés d'abord ; un rappel part 30 jours avant | Décision du 2026-12-08 : « pas d'expiration ou au pire 1 an » ; 12 mois limite l'engagement du produit envers des crédits dormants. | `US.md` |
| D8 | Consentement explicite à l'exécution immédiate avant le paiement, et information précontractuelle (prix TTC, durée, rétractation) | Obligation de la vente à distance de contenu numérique ; textes à faire valider (feature V3-01). | `US.md` |
| D9 | Aucun remboursement des crédits non utilisés (décision du 2026-12-08), sauf le droit de rétractation de 14 jours lorsqu'aucun crédit n'a été consommé | Ce droit légal du consommateur ne peut pas être exclu par les conditions de vente ; à faire confirmer par un juriste (T-01). | `US.md` |

## Écarts au plan

Révision du 2026-12-22 : plan comparé au code. T-04 et T-09 (8 points) découpées : T-16 (remboursement d'une action) et T-17 (dialog d'achat). T-18 ajoutée : la rétractation (D9) existait côté serveur mais aucun écran ne permettait de l'exercer. T-13 ne garde que l'E2E, chaque service porte ses tests. Précisé : une somme lue dans une transaction ordinaire n'empêche pas deux débits simultanés, et le verrou SQL est interdit par `AGENTS.md` ; l'erreur `402` n'existe pas dans `packages/http` ; les crédits payés survivent à « Réinitialiser mes données » ; l'accord demandé avant le paiement (D8) est daté et conservé. Total de 64 à 65 points.

La feature V2-08 prévoyait `PLAN_LIMIT` pour l'offre gratuite : avec celle-ci, l'offre gratuite peut aussi payer à l'acte.

## Bilan

Clôture seulement.

## Fichiers

- [`US.md`](US.md) — user stories et critères d'acceptation
- [`TASKS.md`](TASKS.md) — tâches, points, dépendances
