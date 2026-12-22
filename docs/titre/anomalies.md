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

Les deux premières fiches sont reconstituées le 2026-12-22 depuis les PR et les journaux de CI.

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
