# V3-05 · Administration des utilisateurs : actions en lot, cadeaux d'abonnement et de crédits

- **Statut** : Planifiée
- **Roadmap** : hors « Roadmap annuelle » — demande du 2026-12-09
- **Période** : après V2-02 (offres) et V2-10 (crédits)
- **Branche / PR** : `feat/v3-05-admin-utilisateurs-lot`
- **Points** : 63 (SHOULD 63) — prévus
- **Maquettes** : section Figma `796:31116` (proposées, à valider, dessinées le 2026-12-09) : `56 · Utilisateurs · sélection` (`796:31117`), `56.1 · Offrir un abonnement ou des crédits` (`796:31792`), `56.2 · Résultat par utilisateur` (`797:30887`), `56.3 · Historique des offres` (`797:31179`), `56.4 · Abonnement · Pro offert, côté utilisateur` (`797:31421`), `56.5 · Supprimer des utilisateurs` (`798:31261`), `56.6 · Réinitialiser le mot de passe` (`798:31523`)
- **Écrans modifiés** : `10 · Utilisateurs` (`192:3027`, feature V1-04) : cases à cocher, colonnes Offre et Crédits, barre d'actions ; `51 · Paramètres · Abonnement` (feature V2-10) : bandeau « Pro offert » — la page `10` utilise encore l'ancienne barre latérale, remplacée par celle de V2-fix-01 dans la copie `56`
- **Dépend de** : V2-02 (plan Pro, limites), V2-10 (registre de crédits), V1-04 (rôle administrateur, page Utilisateurs), V1-15 (notification d'e-mail) ; V3-07 (journal d'audit partagé : la feature écrit dans le journal, elle ne crée pas sa propre table)

## Objectif

Un administrateur sélectionne plusieurs utilisateurs sur la page Utilisateurs et agit sur eux d'un coup : voir s'ils ont vérifié leur e-mail, renvoyer la vérification, réinitialiser leur mot de passe, les supprimer, leur offrir des mois de Pro ou des crédits. Pour le cadeau : un administrateur offre des mois de Pro et/ou des crédits à un ou plusieurs utilisateurs depuis la page Utilisateurs : bêta-testeurs, geste commercial, compensation d'un incident. Chaque cadeau est tracé (qui, quand, pourquoi) et réversible.

## Comment

Un cadeau (`AdminGrant`) est une ligne de core-backend : utilisateur, administrateur, mois, crédits, motif, note, dates de début et de fin, statut. Le plan effectif d'un utilisateur est Pro tant qu'un cadeau est actif ou qu'un abonnement Stripe l'est ; rien ne passe par Stripe. Les crédits offerts sont une ligne du registre de la V2-10 (type cadeau, expiration à 12 mois comme un achat). Une opération sur plusieurs utilisateurs est traitée utilisateur par utilisateur, avec une clé d'idempotence et un résultat par utilisateur. Le serveur calcule la valeur offerte ; le web l'affiche.

## Décisions

| # | Décision | Raison | Où |
| --- | --- | --- | --- |
| D1 | Le cadeau est une ligne interne, sans Stripe ni paiement | Aucun frais, aucune carte demandée. | `README.md` |
| D2 | Plan effectif = Pro si un cadeau est actif ou un abonnement Stripe l'est | Un seul endroit décide du plan (V2-02) ; le web lit le plan reçu. | `US.md` |
| D3 | Cadeau sur un cadeau actif : la fin est repoussée. Sur un abonné Stripe actif : les mois sont mis en attente et démarrent à la fin de l'abonnement payant | On ne double pas la facturation ni ne fait perdre des mois offerts. | `US.md` |
| D4 | Crédits offerts : ligne du registre (V2-10), expiration 12 mois, jamais remboursables | Même règle que les crédits achetés. | `US.md` |
| D5 | Limites par opération : 100 utilisateurs, 1 à 12 mois, 1 à 500 crédits ; motif obligatoire | Évite l'erreur de saisie et l'abus ; valeurs à confirmer en T-02. | `US.md` |
| D6 | Journal d'audit de chaque opération (administrateur, utilisateurs, quantités, motif) | Les cadeaux ont une valeur monétaire. | `US.md` |
| D7 | E-mail à l'utilisateur proposé, activé par défaut | L'utilisateur sait ce qu'il reçoit. | `US.md` |
| D8 | Révoquer un cadeau retire les mois restants et les crédits non dépensés | Réversible sans reprendre ce qui est déjà consommé. | `US.md` |
| D9 | Suppression en lot : confirmation par saisie du mot « SUPPRIMER » ; sont ignorés et listés dans le résultat : soi-même, le dernier administrateur, un abonné Stripe actif, un abonné Pro offert actif | Une suppression de compte est irréversible. | `US.md` |
| D10 | Réinitialisation en lot : un e-mail avec lien valable 1 heure par utilisateur ; comptes sans mot de passe ignorés ; option de déconnecter les sessions ; renvoyer la vérification si l'e-mail n'est pas vérifié | Réutilise better-auth ; aucun mot de passe n'est jamais vu par l'administrateur. | `US.md` |

## Écarts au plan

Aucun (planification).

## Bilan

Clôture seulement.
