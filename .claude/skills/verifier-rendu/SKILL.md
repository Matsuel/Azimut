---
name: verifier-rendu
description: Prouver par mesure qu'un rendu UI correspond à la maquette Figma ou tient en responsive. Use when l'utilisateur signale un écart visuel (espacement, gap, débordement, « pas comme sur le figma », « cassé au-dessus de X px ») ou avant de conclure une correction d'interface.
---

# verifier-rendu

Un correctif visuel n'est fini que mesuré dans un navigateur. `tsc` et lint ne prouvent pas le rendu.

## Étapes

1. **Cibler** : l'écran, la frame Figma (`node-id`) et la zone en cause. Sans frame, demande le lien. Récupère ses valeurs via `get_design_context` : tailles, gaps, paddings, line-heights.
2. **Mesurer le code** : lance le serveur de dev (ou réutilise celui qui tourne), puis Playwright ou le navigateur à 393, 768, 1024, 1280 et 1440 px. Relève par `getBoundingClientRect` / styles calculés les mêmes grandeurs que Figma, et prends une capture par largeur.
3. **Comparer** : tableau grandeur × largeur, valeur Figma, valeur mesurée, écart. Terminé quand chaque écart de plus de 1 px est expliqué ou corrigé.
4. **Corriger à la source** : token, variant ou composant partagé plutôt qu'un style local ; vérifie les autres usages du composant touché.
5. **Remesurer** après chaque correctif. Terminé quand le tableau est à zéro écart aux 5 largeurs, sans débordement horizontal.

Résumé final : tableau final, fichiers modifiés, largeurs et navigateur testés, ce qui n'a pas été testé (autres navigateurs).
