# BC04 · Maintenir en condition opérationnelle

> **Matière, pas un texte à rendre** : l'agent rassemble, le candidat rédige le dossier. Dossier écrit, 20 pages maximum, 16 au 20/08/2027. États et manques : [`competences.md`](competences.md). Règles : [`README.md`](README.md#règles-de-rédaction).

### C4.1.1 · Mise à jour des dépendances

**Faits**

- Toutes les versions sont verrouillées dans un seul `bun.lock`.
- À chaque PR, Trivy cherche les failles et fait échouer la CI si une faille HIGH ou CRITICAL a un correctif ([`ci.yml`](../../.github/workflows/ci.yml), job `security`).
- Deux mises à jour réelles : montée générale du 2026-11-12 (`31986ff`), correction ciblée de trois paquets du 2026-12-10 (`f238383`).
- La CI rejoue tous les tests des applications dès que `bun.lock` change.

**À COMPLÉTER :**

- Fréquence retenue
- Périmètre (dépendances, images de base, actions de CI, opérateurs)
- Part automatique et part manuelle
- Manière d'évaluer l'impact d'une version majeure
- Détection des nouvelles versions sans faille connue

### C4.1.2 · Supervision et alerte

**Faits**

- Chaque service expose deux sondes : `/liveness` (le processus répond) et `/readiness` (sa base, Kafka ou son fournisseur répondent).
- Kubernetes les lit pour relancer ou isoler un pod.
- La page Monitoring, réservée aux administrateurs, agrège l'état des cinq services toutes les 15 secondes ([V1-16](../../roadmap/v1-16-monitoring/README.md)).
- Quatre règles d'alerte : service indisponible (2 min), simulations en échec (1 en 15 min), retard Kafka (10 min sans baisse), erreurs HTTP (5 min de suite). Chaque seuil est justifié par une mesure dans sa [page d'action](../../deploy/runbooks/).
- Signalement : un salon Discord, destinataire le mainteneur. Le message donne le service, l'heure, la gravité et la marche à suivre ; les alertes simultanées sont regroupées.
- Panne réelle sur le cluster le 2027-01-02 : message envoyé 3 min 04 après l'arrêt, puis retour à la normale ([relevé](../../deploy/README.md#alertes)).
- Côté utilisateur, un écran de maintenance s'affiche après deux échecs et disparaît au retour du service ([V1-fix-11](../../roadmap/v1-fix-11-ecran-maintenance/README.md)).

**À COMPLÉTER :**

- Captures des deux messages reçus, panne et retour à la normale
- Critères de qualité et de performance retenus pour le produit, à partir des [mesures](../resilience.md)

### C4.2.1 · Consignation des anomalies

**Faits**

- Le processus et la fiche type sont dans [`anomalies.md`](anomalies.md).
- Fiche à présenter : [AN-02](anomalies.md#an-02--connexion-impossible-sur-le-cluster), une panne visible par l'utilisateur, avec sa reproduction, son analyse et sa correction.

**À COMPLÉTER :**

- Fiches écrites au moment de la détection, et non reconstituées
- Vérification d'AN-02 sur le cluster

### C4.2.2 · Correctif livré par la chaîne CI/CD

**Faits**

- Le 2026-12-11, l'analyse des images a relevé 15 failles HIGH dans chacune des deux images de migration (exécution 48805636597).
- La cause : un compilateur embarqué sans utilité à l'exécution.
- Le correctif l'exclut de l'image (`e4c0bd5`) et rend l'analyse bloquante pour ces images (`b2a1867`), afin que le défaut ne revienne pas.
- La PR #43 a passé la CI ; après la fusion, l'analyse des deux images n'a plus rien trouvé (exécution 48814556156) et la chaîne a écrit le nouveau tag de déploiement (`8d162b2`).
- Fiche complète : [AN-01](anomalies.md#an-01--failles-dans-les-images-de-migration).

### C4.3.1 · Axes d'amélioration

**Faits**

- Le registre [`TECH-DEBT.md`](../../TECH-DEBT.md) propose une correction et un effort pour chaque point.
- Exemples utiles à l'attractivité : une seule image web pour tous les environnements (TD-85), un cache des cours pour ne pas rappeler le fournisseur à chaque exécution (TD-23).

**À COMPLÉTER :**

- Trois recommandations chiffrées (gain mesuré, coût, délai) appuyées sur les métriques de V1-25 et sur des retours d'utilisateurs datés

### C4.3.2 · Journal des versions

**Faits**

- Le [journal](../../CHANGELOG.md) décrit chaque version : ajouts, changements, corrections, sécurité, avec la PR ou le commit.

**À COMPLÉTER :**

- Publication d'une version après `v0.1.0`
- Extrait commenté d'une version qui contient des correctifs

### C4.3.3 · Collaboration avec le support

**À COMPLÉTER :**

- Un retour d'utilisateur traité de bout en bout : contexte, problème, résolution, rôle de chacun
- Source possible : la bêta de [V3-02](../../roadmap/v3-02-lancement-et-acquisition/README.md)
- À défaut, un cas `[FICTIF]` validé par le candidat
