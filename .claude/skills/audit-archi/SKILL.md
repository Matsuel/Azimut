---
name: audit-archi
description: Audit d'architecture d'une feature ou d'un dossier par rapport aux conventions du projet, puis corrections. Use when l'utilisateur demande une revue, un audit, une refacto, de « rendre propre » ou signale des responsabilités mélangées.
---

# audit-archi

La **référence** est l'`AGENTS.md` / `CLAUDE.md` du projet et de chaque sous-projet touché, plus le code écrit au démarrage du projet. Sans règles écrites, propose d'abord `init-conventions`.

## Étapes

1. **Périmètre** : la feature ou le dossier nommé ; tracer son flux complet (front → API → service → base / bus d'événements).
2. **Relever** chaque écart, avec `fichier:ligne`, dans ces classes :
   - **responsabilité** : calcul ou règle métier au mauvais endroit (front qui calcule, service qui écrit dans une base qui n'est pas la sienne) ;
   - **rangement** : fichier hors de son dossier conventionnel, code de plusieurs features mélangé ;
   - **duplication** : logique ou composant déjà existant ailleurs ;
   - **règle explicite violée** (SQL brut hors Prisma, `process.env` direct, etc.) ;
   - **lisibilité** : fonction trop longue, nom trompeur, absence de doc sur une API publique ;
   - **code mort**.
   Terminé quand chaque fichier du périmètre a été lu.
3. **Rapport** : tableau trié par gravité (bloquant, important, mineur), correction proposée pour chacun. Arrête-toi pour l'accord de l'utilisateur.
4. **Corriger** les points retenus par lots cohérents, un commit par lot, en lançant `verify` du projet (sinon typecheck + tests) après chaque lot.
5. **Règle manquante** : un écart qu'aucune règle écrite ne couvrait mène à une proposition de ligne dans `AGENTS.md`, ou d'un contrôle mécanique dans `verify` si le motif est détectable par script.

Terminé quand chaque point retenu est corrigé et vérifié, et que la liste des points non traités est rendue.
