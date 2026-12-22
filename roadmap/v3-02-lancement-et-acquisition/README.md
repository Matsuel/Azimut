# V3-02 · Lancement et acquisition : faire connaître Azimut

- **Statut** : Planifiée
- **Roadmap** : hors « Roadmap annuelle » — demande du 2026-12-08 (« un produit complet sans jamais de pub peut ne servir à rien »)
- **Période** : la landing et la liste d'attente démarrent tout de suite ; le reste suit la V2
- **Branche / PR** : `feat/v3-02-lancement-et-acquisition`
- **Points** : 56 (MUST 45, SHOULD 11) — prévus
- **Maquettes** : section Figma `784:29800` (proposées, à valider) : `53 · Landing publique` bureau (`784:29801`) et mobile (`784:30061`), `53.1 · Démo sans compte` (`785:29837`), `53.2 · Résultat partagé · page publique` (`785:30032`), `53.3 · Partager un résultat` (`785:30326`), `53.5 · Nouveautés · journal public` (`785:30228`)
- **Écrans modifiés** : `01 · Connexion` et `02 · Inscription` : lien de retour vers la landing ; page Risque et Résultat d'un backtest : bouton « Partager » — dessinés (`53.7` `803:32413`, `53.6` `803:31929`) ; `01` et `02` : lien « Retour au site » ajouté aux copies (`764:28138`, `763:28837`)
- **Dépend de** : la landing et la liste d'attente (T-01, T-02, T-14) ne dépendent d'aucune feature, mais d'un hébergement public avec un domaine et HTTPS, qui n'est prévu nulle part (V1-24 livre un cluster local en HTTP), et d'une page de confidentialité pour les e-mails collectés (V2-02, T-09). Le partage et la démo dépendent de la lecture publique des résultats ; le parrainage de V2-10 (crédits) ; l'ouverture publique de V3-01 (cadre légal) et de V2-06 (connexion facile).

## Objectif

Des gens connaissent Azimut, l'essaient en moins de dix minutes et reviennent. Ce plan ne dépend d'aucun budget publicitaire au départ : il s'appuie sur du contenu utile, une démonstration sans compte et des résultats partageables. Le produit se vend par sa preuve : un backtest qu'on peut montrer.

## Le plan

### Qui et pourquoi

- **Cible principale** : investisseurs particuliers francophones qui épargnent en PEA ou compte-titres avec des ETF et se demandent si leur répartition tient la route.
- **Cibles secondaires** : étudiants et jeunes professionnels de la finance (comprendre risque, VaR, options), curieux des produits structurés.
- **Promesse** : « Teste ta stratégie sur l'historique, mesure son risque, projette l'avenir, en français, sans conseil ni jargon inutile. »
- **Différenciation** : en français ; backtest, risque, projection, options et produits structurés au même endroit ; synchronisation du PEA (V2-07) ; pistes de l'IA à tester (V2-08). Les alternatives : tableurs, outils anglophones de backtest, applications de suivi de patrimoine (suivent, ne testent pas).

### Entonnoir et mesures

| Étape | Mesure | Objectif de départ (hypothèse) |
| --- | --- | --- |
| Visite | Visiteurs de la landing par canal | à constater |
| Inscription | Visiteurs qui créent un compte | 5 % |
| Activation | Inscrits qui terminent un premier backtest en 10 minutes | 40 % |
| Rétention | Utilisateurs actifs à la semaine 4 | 20 % |
| Paiement | Utilisateurs qui passent à Pro ou achètent des crédits | 3 % |

L'activation est la mesure reine : sans elle, plus de trafic ne sert à rien. Les objectifs sont des hypothèses à remplacer par les premières mesures.

### Canaux, du moins cher au plus cher

1. **Démo sans compte et outils gratuits** (US-02, US-03) : un backtest préchargé et un calculateur DCA ouverts à tous, qui servent de page d'atterrissage.
2. **Contenu pédagogique** : une série d'articles à partir de vrais backtests (« DCA ou investissement unique sur le CAC 40 », « combien de diversification en ETF monde », « comprendre une VaR »), chacun avec la démo intégrée ; réfèrencement naturel.
3. **Communautés francophones** : forums et groupes d'épargnants, réseaux professionnels, Discord ; contribuer avant de promouvoir, montrer un résultat, jamais du spam.
4. **Lancement public** : une présentation sur les plateformes de lancement de produits et un récit de construction publique, quand V2-05, V2-01, V2-06 et V3-01 sont livrées.
5. **Résultats partageables** (US-04) : chaque backtest partagé est une publicité gratuite portant le nom du produit.
6. **Parrainage par crédits** (feature V3-04) : un crédit offert au parrain et au filleul ; le crédit coûte presque rien (V2-10).
7. **Écoles et associations étudiantes** : le profil « mastère finance » est le terrain naturel de départ.
8. **Publicité payante** : seulement après avoir prouvé qu'un inscrit rapporte plus qu'il ne coûte (coût d'acquisition inférieur à la valeur d'un abonné sur la durée), avec un petit budget de test.

### Promotion au fil de l'eau : chaque feature livrée s'annonce

On ne promeut pas un produit « fini » : on le construit en public. Dès aujourd'hui, avant la V2, le projet a une histoire à raconter et une liste d'attente à remplir. Règle : **une feature livrée et visible par l'utilisateur donne une annonce** (une entrée du journal public, une capture, une phrase de bénéfice, un message dans les canaux déjà ouverts). Cadence visée : une publication par semaine, même modeste.

| Quand | Ce qui est livré | Ce qu'on raconte |
| --- | --- | --- |
| Maintenant | Landing et liste d'attente (V3-02) | « Un laboratoire pour tester son portefeuille, en français » ; inscription à la bêta. |
| V2-fix-01 et V2-05 | Menu propre, vrai dashboard | Première capture du produit ; les 30 à 50 premiers invités de la bêta fermée. |
| V2-01 | Portefeuille réel (saisie, import CSV) | « Je teste mon vrai PEA » : le cas d'usage central, un article et une démo. |
| V2-06 | Connexion Google, Apple, passkey | Inscription en un geste ; moment pour relancer la liste d'attente. |
| V3-01, V2-02 | Documents légaux, abonnement | Ouverture publique : lancement sur les plateformes de produits et les communautés. |
| V2-03, V2-04 | Monnaie de base | Article « mon portefeuille dans ma devise ». |
| V2-10 | Crédits | Annonce des tarifs, sans engagement. |
| V2-07 | Synchronisation du PEA | Seconde vague : « mon portefeuille se met à jour tout seul ». |
| V2-08, V2-09 | Pistes IA, serveur MCP | Contenu pour utilisateurs avancés, démonstration filmée. |

Un journal public (changelog) tient la liste et sert de matière aux annonces ; il est aussi une page que les moteurs de recherche indexent. L'annonce n'attend jamais une feature « parfaite » : une capture honnête vaut mieux que le silence.

### Calendrier

| Phase | Quand | Contenu | Sortie attendue |
| --- | --- | --- | --- |
| 0 · Préparation | Dès maintenant, pendant la V2 | Landing et liste d'attente (T-02, T-14), journal public (T-13), première annonce, mesure d'audience (T-06) | 200 adresses de liste d'attente |
| 1 · Bêta fermée | Dès V2-fix-01, V2-05 et V2-01 livrées | 30 à 50 invités (liste d'attente, école, communautés) ; entretiens courts ; une annonce par feature livrée | Défauts bloquants corrigés, premiers chiffres d'activation |
| 2 · Lancement public | Après V3-01, V2-06 et V2-02 | Démo, partage, lancement sur les plateformes, communautés | Premiers abonnés |
| 3 · Croissance | Ensuite | Contenu régulier, parrainage, écoles | Rétention et activation en hausse |
| 4 · Payant | Si l'économie unitaire le permet | Publicité de test | Coût d'acquisition connu |

### Budget et économie unitaire

- Départ : temps et 0 € de publicité ; frais d'outils (domaine, e-mail, mesure d'audience) à chiffrer en T-01.
- Contrôle : chaque euro dépensé en acquisition est comparé à la marge d'un abonné (Pro 9 € par mois moins les coûts de l'IA, de Powens et de paiement, mesurés en V2-07, V2-08 et V2-10). Pas d'achat de trafic tant que la marge par abonné n'est pas connue.

### Points de vigilance

- **Réglementation de la promotion financière** : ne jamais présenter Azimut comme un conseil ni promettre de rendement ; l'application est une simulation. Une collaboration avec des influenceurs financiers est encadrée en France : à faire valider avant tout partenariat rémunéré.
- **Publicité financière** : les grandes régies exigent des vérifications pour les services financiers ; à contrôler avant d'acheter de l'espace.
- **Mesure d'audience** : sans cookie (V3-01, D4) pour éviter un bandeau.

## Comment

Landing publique et pages de contenu côté web ; une route publique en lecture seule pour la démo et le résultat partagé (données anonymisées, limite de débit, lien révocable) côté core-backend ; une mesure d'audience sans cookie avec des événements d'entonnoir ; parrainage par le registre de crédits (V2-10).

## Décisions

| # | Décision | Raison | Trace |
| --- | --- | --- | --- |
| D1 | Acquisition d'abord organique, publicité seulement après preuve économique | Un budget de test sans économie unitaire connue se perd. | `README.md` |
| D2 | L'activation (premier backtest en 10 minutes) est la mesure principale | Elle dit si le produit tient sa promesse. | `README.md` |
| D3 | Démo et lien partagé en lecture seule, données anonymisées, révocables | Aucune donnée personnelle ne sort ; le propriétaire garde la main. | `US.md` |
| D4 | Mesure d'audience sans cookie ni identifiant personnel | Cohérent avec la V3-01 ; pas de bandeau. | `US.md` |
| D6 | La bêta fermée précède le lancement public | Mieux vaut corriger avec 40 personnes qu'avec 4 000. | `README.md` |
| D7 | Promotion continue : une annonce par feature livrée, journal public tenu à jour | Une audience et une liste d'attente se construisent sur des mois ; attendre la fin du produit les laisse à zéro au lancement. | `README.md` |

## Écarts au plan

Révision du 2026-12-22 : plan comparé au code. Deux morceaux n'avaient pas de tâche : le stockage de la liste d'attente (T-14, la landing n'était qu'un écran) et la page de démo `53.1` (T-15, T-03 ne livre que la route). T-02, T-03 et T-07 (8 points) découpées, articles dans T-16. T-13 manquait dans la table des lots (55 points au lieu de 58) ; chemin critique recalculé. Précisé : le calculateur DCA lit des scénarios déjà calculés par le moteur, le web ne calcule rien ; un lien partagé disparaît avec son backtest. T-09 passe de 5 à 3 points : l'envoi d'e-mails est créé par V2-02 (T-24). Total de 58 à 56 points.

Les chiffres de l'entonnoir sont des hypothèses.

## Bilan

Clôture seulement.

## Fichiers

- [`US.md`](US.md) — user stories et critères d'acceptation
- [`TASKS.md`](TASKS.md) — tâches, points, dépendances
