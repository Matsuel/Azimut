# Démonstration (7 minutes)

Script de la [démonstration principale](../README.md#démonstration-principale-5-à-7-minutes), en langage de client. Ce qu'il faut montrer et ce que le client doit comprendre ; les mots restent à choisir.

## Préparer

1. Lancer la stack : `docker compose --profile observability up -d`, puis `bun run dev` ([installation](../README.md#installation-et-démarrage)).
2. Créer le jeu de données, la veille au plus tard (première lecture des cours sur Internet) :
   ```bash
   DEMO_PASSWORD='<mot de passe choisi>' bun run seed
   ```
   Compte `demo@azimut.test`, quatre backtests aux dates fixes, un produit à capital garanti. Relancer la commande ne crée rien de plus.
3. Ouvrir dans des onglets, déjà connecté : un backtest de démo, la comparaison, la projection, la term sheet, Grafana (`http://localhost:3002`), la vidéo de secours.
4. Relancer `bun run resilience` : l'étape 7 doit être verte le jour même.

## Dérouler

| Étape | Durée | À l'écran | Ce que le client comprend | Si ça casse |
| --- | --- | --- | --- | --- |
| 1. Composer et lancer | 1 min | Backtests › Nouveau : 60 % Apple, 40 % Microsoft, versement mensuel, frais | Il décrit sa stratégie sans rien installer | Ouvrir « Démo · 60 % Apple, 40 % Microsoft » |
| 2. Suivre, lire | 1 min | Statut qui avance seul, courbe de valeur, plus forte baisse, comparaison à un indice mondial | Ce qu'il aurait gagné, et ce qu'il aurait dû supporter | Le même backtest, déjà terminé |
| 3. Comparer | 1 min | Comparer les deux allocations de démo, puis « Démo · départ 2018 ou 2021 » | Un meilleur rendement a un coût ; la date de départ compte | Onglet déjà ouvert |
| 4. Projeter | 1 min | Projection : éventail, probabilité de perte | Une fourchette de futurs possibles, pas une promesse | Onglet déjà ouvert |
| 5. Structurer | 1 min 30 | « Démo · capital garanti 5 ans » : décomposition, marge, term sheet, scénarios de crise ; smile de `SPY` | D'où vient la garantie, ce que le produit coûte, ce qui arrive en crise | Term sheet déjà ouverte ; ne pas ouvrir le smile sans réseau |
| 6. Retrouver une demande | 30 s | Grafana : tableau Azimut, puis Explore › Tempo, la trace du backtest lancé à l'étape 1 | Un incident se retrouve en quelques clics | Capture de la trace |
| 7. Couper le moteur | 1 min | Arrêter `backtest-engine`, lancer trois backtests (« En attente »), relancer le moteur | Une panne ne perd ni ne double aucun résultat | Vidéo de secours |

Étape 7, dans un second terminal : lancer le moteur à part (`bun run dev:backtest`) et le couper par Ctrl+C. Le relancer dans les 15 minutes : au-delà, une demande en attente passe en échec.

## Vidéo de secours

```bash
bun run demo:video   # Docker requis ; écrit apps/web/e2e/.demo/azimut-demo.webm, jamais commité
```

Elle rejoue le parcours seule, avec des **cours fictifs** (annoncés à l'écran) : elle prouve le fonctionnement, pas des performances. L'étape 6 n'y est qu'annoncée, Grafana ne tourne pas sur cette stack. À réenregistrer sur la version figée.

## Limites à annoncer

- Simulation pédagogique : aucun argent réel, aucun conseil.
- Une seule source de cours, Yahoo Finance, non contractuelle.
- Exécuté sur un poste ou un cluster local, jamais chez un hébergeur.
