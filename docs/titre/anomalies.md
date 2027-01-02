# Anomalies : processus et fiches

Registre de C4.2.1 et C4.2.2. Une anomalie est un comportement différent de l'attendu, en production, en recette ou en CI. Une amélioration ou un raccourci assumé va dans [`TECH-DEBT.md`](../../TECH-DEBT.md).

## Processus

1. **Détecter** : test unitaire ou de bout en bout en échec, analyse de failles, sonde ou page Monitoring, recette, retour d'utilisateur.
2. **Consigner** : une fiche ci-dessous, écrite avant le correctif, avec de quoi reproduire. Gravité : `bloquante` (parcours impossible, perte de données, sécurité), `majeure` (contournement possible), `mineure` (gêne visuelle ou interne).
3. **Analyser** : cause vérifiée, puis correction préconisée.
4. **Corriger** : branche `fix/`, test qui échoue sans le correctif, PR vers `develop`, CI verte.
5. **Vérifier et clore** : preuve rejouée après la fusion, ligne dans le [journal des versions](../../CHANGELOG.md), statut mis à jour. Un lot de correctifs garde son dossier `v<V>-fix-<NN>` dans la [roadmap](../../roadmap/README.md).

Une faille exploitable encore ouverte se consigne hors du dépôt public ; sa fiche paraît une fois le correctif livré.

## Fiche type

```markdown
### AN-NN · Titre

- **Statut** : ouverte | corrigée | close (vérifiée le AAAA-MM-JJ)
- **Gravité** : … · **Détectée le** : … par … · **Version** : SHA ou tag
- **Reproduire** : étapes, attendu, obtenu
- **Analyse** : cause et preuve
- **Correction** : ce qui change, commit, PR
- **Vérification** : test, exécution de CI ou mesure
```

## Fiches

Les deux premières fiches sont reconstituées le 2026-12-22 depuis les PR et les journaux de CI. AN-03 à AN-10 viennent de l'audit du 2026-12-22 et du lot [V1-fix-12](../../roadmap/v1-fix-12-dettes-hautes/README.md).

### AN-01 · Failles dans les images de migration

- **Statut** : close (vérifiée le 2026-12-11)
- **Gravité** : bloquante (sécurité) · **Détectée le** : 2026-12-11 par l'analyse Trivy de `images.yml` · **Version** : `090a2cf`
- **Reproduire** : `trivy image --pkg-types library --severity HIGH,CRITICAL --ignore-unfixed` sur l'image `core-backend-migrate` de `090a2cf`. Attendu : aucune faille. Obtenu : 15 failles HIGH, de même pour `notification-service-migrate` (exécution 48805636597).
- **Analyse** : les failles viennent de la bibliothèque standard Go et de `golang.org/x/text`, embarquées par TypeScript 7, dont le compilateur est écrit en Go. Il arrivait comme dépendance « peer » dans l'étape de construction dont part l'image de migration, alors que `prisma migrate deploy` ne s'en sert pas. L'image d'exécution l'excluait déjà.
- **Correction** : réinstallation sans les dépendances « peer » dans l'image de migration (`e4c0bd5`), puis analyse rendue bloquante pour ces images (`b2a1867`), PR #43.
- **Vérification** : exécution 48814556156 après la fusion, avec l'analyse bloquante : aucune faille, images publiées, tag de déploiement mis à jour (`8d162b2`).

### AN-02 · Connexion impossible sur le cluster

- **Statut** : corrigée ; vérification sur le cluster à rejouer
- **Gravité** : bloquante · **Détectée le** : 2026-12-09 en ouvrant l'application sur le cluster local · **Version** : `v0.1.0`
- **Reproduire** : installer la stack avec [`deploy/README.md`](../../deploy/README.md#installer), ouvrir la page de connexion. Attendu : le formulaire. Obtenu : « This page couldn't load » ; le journal du web montre `ECONNREFUSED 127.0.0.1:80`.
- **Analyse** : la page vérifie la session depuis le serveur Next, qui appelait l'adresse publique de l'API. Vue d'un pod, cette adresse désigne le pod lui-même. Hors cluster, le défaut est invisible.
- **Correction** : adresse interne facultative (`API_INTERNAL_URL`) pour les appels du serveur, adresse publique conservée pour le navigateur (`05c470a`, PR #34).
- **Vérification** : [`api-url.test.ts`](../../apps/web/test/api-url.test.ts) couvre le serveur, le navigateur et l'absence de variable. À COMPLÉTER : même parcours rejoué sur le cluster, avec capture.

### AN-03 · Juste valeur d'un autocallable figée ou fausse

- **Statut** : corrigée ; à clore après la fusion et la CI
- **Gravité** : majeure · **Détectée le** : 2026-12-22 par l'audit du code (TD-89) · **Version** : `8d162b2`
- **Reproduire** : enregistrer un autocallable émis, baisser le sous-jacent avant la première observation. Attendu : la valeur baisse. Obtenu : le prix d'émission. Un split du sous-jacent déclenchait aussi une fausse barrière.
- **Analyse** : aucun nouveau calcul sans observation passée, durée restante comptée en périodes entières, cours d'émission lu hors de la série ajustée des splits.
- **Correction** : niveaux lus dans une seule série, produit en vie toujours repricé aux dates restantes (`c6f5fb7`, `b69a45f`).
- **Vérification** : [`structured-life.test.ts`](../../apps/backtest-engine/test/structured-life.test.ts) : split, baisse avant observation, trois jours avant l'échéance. Suites : TD-114, TD-115.

### AN-04 · Frais absents du CAGR, du Sharpe et du drawdown

- **Statut** : corrigée ; à clore après la fusion et la CI
- **Gravité** : majeure · **Détectée le** : 2026-12-22 par l'audit du code (TD-90) · **Version** : `8d162b2`
- **Reproduire** : backtest à cours plats avec 1 % de frais. Attendu : CAGR négatif, drawdown de −1 %. Obtenu : 0 pour les deux, alors que le rendement total affiche −1 %.
- **Analyse** : la valeur de la veille était lue après les ordres : les frais sortaient de l'indice de performance.
- **Correction** : indice à 1 avant le premier achat, multiplié chaque jour par la part laissée après frais (`6f249e7`).
- **Vérification** : [`backtest.twr.test.ts`](../../apps/backtest-engine/test/backtest.twr.test.ts). Anciens résultats non recalculés (TD-116).

### AN-05 · Taux de change inventé avant le premier taux connu

- **Statut** : corrigée ; à clore après la fusion et la CI
- **Gravité** : majeure · **Détectée le** : 2026-12-22 par l'audit du code (TD-91) · **Version** : `8d162b2`
- **Reproduire** : backtest d'un actif en dollars commençant avant la série EUR/USD. Attendu : départ quand le change est connu. Obtenu : premier taux appliqué à toutes les dates antérieures.
- **Analyse** : `rateOn` rendait le premier taux de la série sans limite d'ancienneté.
- **Correction** : au-delà de 7 jours, aucun taux : cours écartés et départ repoussé (`0e5bf2a`).
- **Vérification** : [`fx.test.ts`](../../packages/utils/test/fx.test.ts) et les tests des deux moteurs.

### AN-06 · Données du compte précédent visibles après une déconnexion

- **Statut** : corrigée ; à clore après la fusion et la CI
- **Gravité** : bloquante (confidentialité) · **Détectée le** : 2026-12-22 par l'audit du code (TD-93) · **Version** : `8d162b2`
- **Reproduire** : se déconnecter, puis se connecter avec un autre compte dans le même onglet. Attendu : une liste vide. Obtenu, d'après la lecture du code : le cache des requêtes restait en mémoire.
- **Analyse** : le cache vit dans le layout racine, jamais démonté par une navigation.
- **Correction** : cache vidé à l'arrivée sur les pages de connexion (`4d5e03e`).
- **Vérification** : [`user-change.test.tsx`](../../apps/web/test/user-change.test.tsx) et `auth.e2e.ts` (second compte dans le même onglet).

### AN-07 · Dates et montants de backtest sans bornes

- **Statut** : corrigée ; à clore après la fusion et la CI
- **Gravité** : majeure (sécurité) · **Détectée le** : 2026-12-22 par l'audit du code (TD-94) · **Version** : `8d162b2`
- **Reproduire** : envoyer un montant de 1e12 ou une fin en 2099 à l'API. Attendu : refus. Obtenu : demande acceptée.
- **Analyse** : le schéma de validation ne posait aucune limite.
- **Correction** : bornes dans les contrats, vérifiées par core-backend et annoncées dans le formulaire (`2731c15`).
- **Vérification** : [`backtest.schema.test.ts`](../../apps/core-backend/test/backtest.schema.test.ts) ; quatre requêtes refusées en `400` sur la stack jetable.

### AN-08 · Produits structurés gardés après une réinitialisation

- **Statut** : corrigée ; à clore après la fusion et la CI
- **Gravité** : majeure · **Détectée le** : 2026-12-22 par l'audit du code (TD-95) · **Version** : `8d162b2`
- **Reproduire** : enregistrer un produit, puis « Réinitialiser mes données ». Attendu : plus aucun produit. Obtenu : produits conservés et suivi quotidien actif.
- **Analyse** : modèle ajouté après la réinitialisation, jamais ajouté à la suppression.
- **Correction** : suppression ajoutée, et test qui échoue si un modèle lié à l'utilisateur est oublié (`fb8d6b5`).
- **Vérification** : [`account.repository.test.ts`](../../apps/core-backend/test/account.repository.test.ts).

### AN-09 · Risque ou projection perdu s'il arrive avant le résultat

- **Statut** : corrigée ; à clore après la fusion et la CI
- **Gravité** : majeure (perte de données) · **Détectée le** : 2026-12-22 par l'audit du code (TD-96) · **Version** : `8d162b2`
- **Reproduire** : publier `risk.completed` avant `backtest.completed`. Attendu : risque affiché. Obtenu : message acquitté sans rien écrire. Course déduite du code, jamais observée en service.
- **Analyse** : topics différents, donc aucun ordre garanti ; la mise à jour ne trouvait pas de résultat.
- **Correction** : calcul gardé sur l'exécution active, puis rattaché dans la transaction de fin (`66ce9c9`).
- **Vérification** : [`pending-analysis.repository.test.ts`](../../apps/core-backend/test/pending-analysis.repository.test.ts) (vraie base). À COMPLÉTER : même course rejouée avec un vrai Kafka.

### AN-10 · Lignes de tableau inaccessibles au clavier

- **Statut** : corrigée ; à clore après la fusion et la CI
- **Gravité** : majeure (accessibilité) · **Détectée le** : 2026-12-22 par l'audit du code (TD-105) · **Version** : `8d162b2`
- **Reproduire** : parcourir la liste des backtests avec Tab. Attendu : chaque ligne s'ouvre. Obtenu : aucune ligne atteinte.
- **Analyse** : ligne ouverte par un clic seulement, sans lien.
- **Correction** : lien dans la première cellule (`7c02d48`).
- **Vérification** : [`data-table.test.tsx`](../../apps/web/test/data-table.test.tsx) et `backtest.e2e.ts` (Tab puis Entrée) ; rendu identique mesuré à cinq largeurs.
