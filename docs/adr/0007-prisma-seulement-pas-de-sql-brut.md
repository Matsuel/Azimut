---
status: accepted
date: 2026-10-27
---

# Prisma Client uniquement, jamais de SQL écrit à la main

Pas de `$queryRaw`, `$executeRaw` ni `Prisma.sql`. Une requête que Prisma ne sait pas exprimer se règle par le modèle (relation ou champ dénormalisé maintenu dans le repository). Seule exception : le SQL des fichiers de migration. La règle garde les requêtes vérifiables par le typage et évite les injections ; elle est bloquée par `bun run verify`.

Trace : `AGENTS.md` (« Conventions communes »).
