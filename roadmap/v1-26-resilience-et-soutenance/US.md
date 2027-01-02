# V1-26 · Résilience et soutenance — User stories

> Sources : README racine : Fiabilité (résilience, observabilité, sécurité), Démo et soutenance, roadmap mois 12.

## Point de départ

| Couche | Existant | Manque |
| --- | --- | --- |
| `apps/backtest-engine/consumers/` | Consumer `backtest.requested` avec garde de statut (rejeu idempotent, MVP). | Tests de reprise sous charge. |
| `packages/kafka/src/kafka.consumer.ts` | Un handler qui lève est rejoué sans limite (TD-58) ; connexion au broker sans identifiant. | File des messages en échec ; SASL facultatif. |
| `deploy/charts/` | PostgreSQL (deux bases) et Kafka (listener `plain`, dix topics sur onze) par opérateurs, un cluster local. | Sauvegarde, ACL, `user.data.reset`. |
| `apps/web/e2e/stack.ts` | Stack jetable avec les vrais services. | Arrêt et reprise d'un worker pendant une exécution. |
| `apps/core-backend/prisma/` | Schéma et migrations ; aucun seed. | Seed fixe. |
| `.github/workflows/` | Trivy bloque les failles HIGH et CRITICAL et les secrets committés. | — |
| `audit/` | `web.md` seulement. | Résultats d'audit de base. |
| `docs/` | `adr/` seulement. | Démo et architecture. |

## Hors périmètre

- Chaos testing aléatoire programmé (COULD).
- Multi-région.
- Audit de sécurité externe.
- Haute disponibilité avec plusieurs réplicas de Kafka.
- Plusieurs instances de core-backend : les limites de débit sont en mémoire (TD-21). À régler avant de passer `replicas` au-dessus de 1.

## Décisions à valider

| # | Sujet | Proposition | Raison |
| --- | --- | --- | --- |
| D1 | Charge | k6, script versionné | Outil standard, scripts en JavaScript ; nouvelle dépendance d'outil seulement, pas de code applicatif. |
| D2 | Sauvegarde | CronJob `pg_dump` ou sauvegarde CloudNativePG, restauration testée. **À trancher avant T-03** ; proposition : `pg_dump` vers un volume | Une sauvegarde non restaurée ne prouve rien ; le test de restauration est le critère. La sauvegarde CloudNativePG demande un stockage objet ou des instantanés de volume, que le cluster kind n'a pas. |
| D3 | Pannes | Arrêt de Kafka et de PostgreSQL, arrêt du worker | Couvre les trois composants avec état ; pas de chaos aléatoire (COULD). |
| D4 | Audit | Revue des dix catégories OWASP, `bun audit` et scan de secrets, pas d'audit externe | Compétence éliminatoire du titre ; un audit externe est hors périmètre. |

---

## User stories

### Lot 1 — Résilience

#### US-01 · Garder un résultat fiable quand un service tombe — MUST

**En tant que** mainteneur, **je veux** des pannes contrôlées avec un comportement mesuré **afin de** démontrer la reprise sans perte ni doublon.

Critères d’acceptation :
- [ ] Un worker arrêté puis redémarré rattrape son retard sans doubler de résultat.
- [ ] Les pannes Kafka et PostgreSQL sont documentées avec un délai de reprise.
- [ ] Un message impossible à traiter ne bloque pas les suivants ; il est mis de côté avec sa cause.

Tâches : T-01, T-02, T-04, T-09 (détail dans `TASKS.md`).

---

### Lot 2 — Données

#### US-02 · Restaurer les données — MUST

**En tant que** mainteneur, **je veux** restaurer la base à partir d'une sauvegarde **afin de** prouver que les données ne sont pas perdues.

Critères d’acceptation :
- [ ] Une restauration testée reproduit les données des deux bases (`trading`, `notifications`).

Tâches : T-03 (détail dans `TASKS.md`).

---

### Lot 3 — Charge

### Lot 4 — Sécurité

#### US-04 · Connaître les failles de l'application — MUST

**En tant que** mainteneur, **je veux** une revue des dix catégories de l'OWASP **afin de** montrer que chaque risque a été regardé, avec sa mesure ou son manque.

Critères d’acceptation :
- [ ] Le résultat est écrit pour les dix catégories, avec les points restants.

Tâches : T-05 (détail dans `TASKS.md`).

---

#### US-05 · Réserver Kafka aux services — SHOULD

**En tant que** mainteneur, **je veux** que chaque service s'identifie auprès de Kafka **afin de** empêcher un autre pod de lire ou de publier un message.

Critères d’acceptation :
- [ ] Un pod sans identifiant ne peut ni publier ni consommer.

Tâches : T-08, T-10, T-11, T-12 (détail dans `TASKS.md`).

---

### Lot 5 — Démo

#### US-03 · Rejouer la démo à l'identique — MUST

**En tant que** mainteneur, **je veux** un jeu de données et un script de démo fixes **afin de** présenter le projet sans surprise.

Critères d’acceptation :
- [ ] Le seed crée le même jeu ; le script suit le parcours du README.

Tâches : T-06, T-07 (détail dans `TASKS.md`).

---

## Récapitulatif

| US | Titre | Priorité | Lot | Couches |
| --- | --- | --- | --- | --- |
| US-01 | Garder un résultat fiable quand un service tombe | MUST | 1 | packages/kafka, infra |
| US-02 | Restaurer les données | MUST | 2 | infra |
| US-03 | Rejouer la démo à l'identique | MUST | 5 | core-backend, docs |
| US-04 | Connaître les failles de l'application | MUST | 4 | docs |
| US-05 | Réserver Kafka aux services | SHOULD | 4 | infra, packages/kafka |
