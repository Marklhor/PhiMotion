# Réserve d’icônes et effets / Icon pool and effects

## Français

Le composant hôte calcule le nombre de cases avec la largeur disponible. Avant de créer PhiMotion, il masque les cases de réserve et marque leurs images avec `data-pm-reserve`. Toutes les images doivent être décodées. Recréer le moteur si le nombre de cases change et rétablir le choix de lecture.

Avec deux cases visibles ou plus, chaque cycle automatique choisit une image de la réserve au hasard. La nouvelle texture apparaît à la reconstruction. L’image sortante rejoint la réserve, mais attend la fin du tirage en cours avant de pouvoir revenir. Une pause conserve le tirage. Le mode manuel ne lance aucun nouveau tirage pendant un geste.

- `data-pm-cell` sur le parent étend la zone de contact à la case.
- `data-pm-fit="contain"` sur une image préserve ses proportions dans une case carrée.
- `data-pm-effect` sur une image accepte `spiral` (spirale), `radial` (rayons), `steps` (escalier), `prism` (reflets bleus et violets) ou `float` (suspension). Sans attribut, le mouvement standard s’applique.

### Contact, balayage et fluidité

Le site reconnaît le glissement dès 4 px. Deux icônes de la même rangée traversées à au moins 420 px/s déclenchent une montée en 155 ms. La hauteur dépend de l’espace libre au-dessus de chaque case. Le site indique la marge supérieure avec `--pm-rise` en pixels. Le retour dure cinq secondes par défaut.

Le moteur échantillonne chaque image locale sur 80 × 80 pixels. La face avant garde sa texture. Chaque côté reprend une couleur dominante de sa case, pondérée par l’opacité. Une case vide emprunte la couleur de la case visible la plus proche. La palette et les trajectoires suivent l’image lors des permutations. Les balayages utilisent des poses de cubes mises en mémoire.

Les gestes sont actifs dès le chargement du module et le décodage des images. Le moteur ignore les cinq premières images pour mesurer la cadence. En dessous de 50 images/s pendant deux secondes ou de 30 images/s sur une fenêtre d’environ 500 ms, le rendu se suspend. Une pression reste visible sur le logo statique. La première tentative de reprise commence après cinq secondes et nécessite cinq secondes à au moins 55 images/s. Les attentes successives sont de 5, 8, 13, 21, 34 puis 55 secondes.

## English

The host sizes the grid from its available width. Before creating PhiMotion, hide reserve cells and mark their images with `data-pm-reserve`. Decode all images first. When the visible slot count changes, recreate the engine and restore the playback preference.

With at least two visible slots, each automatic cycle picks a random reserve image. Its texture appears during reconstruction. The outgoing image joins the reserve and becomes eligible after the current draw pool is exhausted. Pause preserves the selection. Manual gestures do not start a new draw.

- Add `data-pm-cell` to a parent to use the whole cell as a touch target.
- Add `data-pm-fit="contain"` to fit an image proportionally inside a square slot.
- Set `data-pm-effect` on an image to `spiral`, `radial`, `steps`, `prism` (blue and purple reflections) or `float`. Omit it for standard motion.

### Contact, sweeps and frame timing

The site recognises a drag after 4 px. Crossing two icons in the same row at 420 px/s or faster triggers a 155 ms lift. Each lane uses the available clearance above the icons. Set the top allowance with `--pm-rise` in pixels. The default return takes five seconds.

Each local texture is sampled at 80 × 80 pixels. Front faces retain the original artwork. Sides use a dominant source colour weighted by opacity, borrowing from the nearest visible tile for fully transparent cells. Colours and trajectories follow the image during swaps. Row sweeps reuse cached shaded poses.

Input becomes available when the module and decoded images are ready. The governor skips the first five frames. It suspends rendering after two seconds below 50 fps or one approximately 500 ms window below 30 fps. A static press response remains available. The first retry begins after five seconds and requires five seconds at 55 fps or more. Retry delays are 5, 8, 13, 21, 34 and then 55 seconds.
