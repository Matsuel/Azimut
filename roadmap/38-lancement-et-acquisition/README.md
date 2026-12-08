# 38 · Lancement et acquisition : faire connaître Azimut

- **Statut** : Planifiée
- **Roadmap** : hors « Roadmap annuelle » — demande du 2026-12-08 (« un produit complet sans jamais de pub peut ne servir à rien »)
- **Période** : la landing et la liste d'attente démarrent tout de suite ; le reste suit la V2
- **Branche / PR** : `feat/38-lancement-et-acquisition`
- **Points** : 63 (MUST 42, SHOULD 21) — prévus
- **Maquettes** : aucune pour l'instant, à dessiner avant le code (numéros proposés à partir de 53) : `53 · Landing publique`, `53.1 · Démo sans compte`, `53.2 · Résultat partagé (page publique)`, `53.3 · Partager un résultat (dialog)`, `53.4 · Parrainage`
- **Écrans modifiés** : `01 · Connexion` et `02 · Inscription` : lien de retour vers la landing ; page Risque et Résultat d'un backtest : bouton « Partager » — à dessiner
- **Dépend de** : la landing et la liste d'attente (T-01, T-02) n'ont aucune dépendance. Le partage et la démo dépendent de la lecture publique des résultats ; le parrainage de 36 (crédits) ; l'ouverture publique de 37 (cadre légal) et de 32 (connexion facile).

## Objectif

Des gens connaissent Azimut, l'essaient en moins de dix minutes et reviennent. Ce plan ne dépend d'aucun budget publicitaire au départ : il s'appuie sur du contenu utile, une démonstration sans compte et des résultats partageables. Le produit se vend par sa preuve : un backtest qu'on peut montrer.

## Le plan

### Qui et pourquoi

- **Cible principale** : investisseurs particuliers francophones qui épargnent en PEA ou compte-titres avec des ETF et se demandent si leur répartition tient la route.
- **Cibles secondaires** : étudiants et jeunes professionnels de la finance (comprendre risque, VaR, options), curieux des produits structurés.
- **Promesse** : « Teste ta stratégie sur l'historique, mesure son risque, projette l'avenir, en français, sans conseil ni jargon inutile. »
- **Différenciation** : en français ; backtest, risque, projection, options et produits structurés au même endroit ; synchronisation du PEA (33) ; pistes de l'IA à tester (34). Les alternatives : tableurs, outils anglophones de backtest, applications de suivi de patrimoine (suivent, ne testent pas).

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
4. **Lancement public** : une présentation sur les plateformes de lancement de produits et un récit de construction publique, quand 31, 27, 32 et 37 sont livrées.
5. **Résultats partageables** (US-04) : chaque backtest partagé est une publicité gratuite portant le nom du produit.
6. **Parrainage par crédits** (US-05) : un crédit offert au parrain et au filleul après le premier backtest ; le crédit coûte presque rien (36).
7. **Écoles et associations étudiantes** : le profil « mastère finance » est le terrain naturel de départ.
8. **Publicité payante** : seulement après avoir prouvé qu'un inscrit rapporte plus qu'il ne coûte (coût d'acquisition inférieur à la valeur d'un abonné sur la durée), avec un petit budget de test.

### Calendrier

| Phase | Quand | Contenu | Sortie attendue |
| --- | --- | --- | --- |
| 0 · Préparation | Pendant la V2 | Landing et liste d'attente (T-02), 5 articles, mesure d'audience (T-06) | 200 adresses de liste d'attente |
| 1 · Bêta fermée | Dès fix-11, 31 et 27 livrées | 30 à 50 invités (liste d'attente, école, communautés) ; entretiens courts | Défauts bloquants corrigés, premiers chiffres d'activation |
| 2 · Lancement public | Après 37, 32 et 28 | Démo, partage, lancement sur les plateformes, communautés | Premiers abonnés |
| 3 · Croissance | Ensuite | Contenu régulier, parrainage, écoles | Rétention et activation en hausse |
| 4 · Payant | Si l'économie unitaire le permet | Publicité de test | Coût d'acquisition connu |

### Budget et économie unitaire

- Départ : temps et 0 € de publicité ; frais d'outils (domaine, e-mail, mesure d'audience) à chiffrer en T-01.
- Contrôle : chaque euro dépensé en acquisition est comparé à la marge d'un abonné (Pro 9 € par mois moins les coûts de l'IA, de Powens et de paiement, mesurés en 33, 34 et 36). Pas d'achat de trafic tant que la marge par abonné n'est pas connue.

### Points de vigilance

- **Réglementation de la promotion financière** : ne jamais présenter Azimut comme un conseil ni promettre de rendement ; l'application est une simulation. Une collaboration avec des influenceurs financiers est encadrée en France : à faire valider avant tout partenariat rémunéré.
- **Publicité financière** : les grandes régies exigent des vérifications pour les services financiers ; à contrôler avant d'acheter de l'espace.
- **Mesure d'audience** : sans cookie (37, D4) pour éviter un bandeau.

## Comment

Landing publique et pages de contenu côté web ; une route publique en lecture seule pour la démo et le résultat partagé (données anonymisées, limite de débit, lien révocable) côté core-backend ; une mesure d'audience sans cookie avec des événements d'entonnoir ; parrainage par le registre de crédits (36).

## Décisions

| # | Décision | Raison | Trace |
| --- | --- | --- | --- |
| D1 | Acquisition d'abord organique, publicité seulement après preuve économique | Un budget de test sans économie unitaire connue se perd. | `README.md` |
| D2 | L'activation (premier backtest en 10 minutes) est la mesure principale | Elle dit si le produit tient sa promesse. | `README.md` |
| D3 | Démo et lien partagé en lecture seule, données anonymisées, révocables | Aucune donnée personnelle ne sort ; le propriétaire garde la main. | `US.md` |
| D4 | Mesure d'audience sans cookie ni identifiant personnel | Cohérent avec la 37 ; pas de bandeau. | `US.md` |
| D5 | Parrainage payé en crédits, déclenché après le premier backtest du filleul | Coût marginal faible, évite les faux comptes. | `US.md` |
| D6 | La bêta fermée précède le lancement public | Mieux vaut corriger avec 40 personnes qu'avec 4 000. | `README.md` |

## Écarts au plan

Aucun (planification). Les chiffres de l'entonnoir sont des hypothèses.

## Bilan

Clôture seulement.

## Fichiers

- [`US.md`](US.md) — user stories et critères d'acceptation
- [`TASKS.md`](TASKS.md) — tâches, points, dépendances
