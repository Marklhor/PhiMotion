# Réserve d’icônes et effets / Icon pool and effects

## Français

Le composant hôte calcule le nombre de cases avec la largeur disponible. Avant de créer PhiMotion, il masque les cases de réserve et marque leurs images avec `data-pm-reserve`. Toutes les images doivent être décodées. Recréer le moteur si le nombre de cases change et rétablir le choix de lecture.

Avec deux cases visibles ou plus, chaque cycle automatique choisit une image de la réserve au hasard. La nouvelle texture apparaît à la reconstruction. L’image sortante rejoint la réserve, mais attend la fin du tirage en cours avant de pouvoir revenir. Une pause conserve le tirage. Le mode manuel ne lance aucun nouveau tirage pendant un geste.

- `data-pm-cell` sur le parent étend la zone de contact à la case.
- `data-pm-fit="contain"` sur une image préserve ses proportions dans une case carrée.
- `data-pm-effect` sur une image accepte `spiral` (spirale), `radial` (rayons), `steps` (escalier), `prism` (reflets bleus et violets) ou `float` (suspension). Sans attribut, le mouvement standard s’applique.

## English

The host sizes the grid from its available width. Before creating PhiMotion, hide reserve cells and mark their images with `data-pm-reserve`. Decode all images first. When the visible slot count changes, recreate the engine and restore the playback preference.

With at least two visible slots, each automatic cycle picks a random reserve image. Its texture appears during reconstruction. The outgoing image joins the reserve and becomes eligible after the current draw pool is exhausted. Pause preserves the selection. Manual gestures do not start a new draw.

- Add `data-pm-cell` to a parent to use the whole cell as a touch target.
- Add `data-pm-fit="contain"` to fit an image proportionally inside a square slot.
- Set `data-pm-effect` on an image to `spiral`, `radial`, `steps`, `prism` (blue and purple reflections) or `float`. Omit it for standard motion.
