---
status: accepted
date: 2026-11-17
---

# notification-service possède sa base, exception au « core-backend seul écrivain »

Les notifications vivent dans une base `notifications` écrite uniquement par `notification-service`, alimenté par `notification.requested` et par SSE. C'est l'unique exception à la règle « core-backend seul écrivain de la base `trading` » : le volume, la purge à 90 jours et le flux temps réel ne justifiaient pas de charger la base du domaine. Chaque base a un seul propriétaire en écriture ; une troisième base (`fx`, ADR 0008) suit la même règle.

Trace : `roadmap/v1-15-notification-service/`.
