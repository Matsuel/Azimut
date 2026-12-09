---
name: figma-ecran
description: Implémenter un écran ou un composant depuis une maquette Figma dans le code existant. Use when un lien figma.com/design accompagne une demande d'écran, de composant ou de responsive.
---

# figma-ecran

Traduire une maquette en code qui **réutilise** les composants du projet et tient à toutes les largeurs.

## Étapes

1. **Charger** le skill `figma-design-to-code` (workflow MCP obligatoire), puis `create_session` et `get_design_context` sur le `node-id` du lien. Un lien sans `node-id` : demande le nœud de l'écran.
2. **Inventorier l'existant** avant d'écrire : composants UI (shadcn ou maison), composants de formulaire, tableaux, graphiques, layouts, tokens. Lis le catalogue de composants du projet s'il existe (pointé par `AGENTS.md`). Terminé quand chaque bloc de la maquette est associé à un composant existant ou marqué « nouveau ».
3. **Implémenter** :
   - un bloc qui existe : réutilise le composant, étends-le par props si besoin ;
   - un bloc nouveau et générique (champ, carte, état vide, chargement, erreur) : crée un composant réutilisable dans le dossier prévu par les conventions, exporte-le depuis l'`index.ts` du dossier ;
   - données : passe par la couche d'appels API existante de la feature, jamais de `fetch` direct dans un composant de page ;
   - éléments demandés hors maquette par l'utilisateur (« sans ratio de sharpe ») : la demande prime sur la maquette.
4. **Responsive** : vérifie la mise en page à 375, 768, 1024, 1280 et 1440 px (capture via le navigateur ou `get_screenshot` comparé). Terminé quand aucun débordement ni chevauchement n'apparaît à ces largeurs, en particulier juste au-dessus de 1024 px.
5. **Vérifier** : lance le `verify` du projet s'il existe, sinon typecheck + lint.

Résumé final : composants réutilisés, composants créés (chemin), largeurs vérifiées, écarts volontaires avec la maquette.
