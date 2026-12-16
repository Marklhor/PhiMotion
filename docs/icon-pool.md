# Réserve d’icônes et effets / Icon pool and effects

## Français

L’option booléenne `interactive` vaut `true` par défaut. Le survol direct à la souris, le glissement, le clic et les gestes tactiles sont alors actifs. Utiliser `engine.setInteractive(false)` pour terminer le geste et couper les interactions sans modifier le choix de lecture. `engine.isInteractive()` indique le réglage actuel. Dans Vue, passer `:interactive="false"` à `TechIconList` pour le mode automatique seul.

Le site affiche une seule rangée avec une case par tranche de 42 px et garde au moins une icône en réserve si possible. Après la cascade d’entrée, `autoplayDelayMs` retarde la lecture automatique de 3 000 ms (0 par défaut dans le moteur). Les gestes restent disponibles pendant ce délai. Avant de créer PhiMotion, il masque les cases de réserve et marque leurs images avec `data-pm-reserve`. Toutes les images doivent être décodées. Recréer le moteur si le nombre de cases change et rétablir le choix de lecture.

Avec deux cases visibles ou plus, chaque cycle automatique choisit une image de la réserve au hasard. La nouvelle texture apparaît à la reconstruction. L’image sortante rejoint la réserve, mais attend la fin du tirage en cours avant de pouvoir revenir. Une pause conserve le tirage. Le mode manuel ne lance aucun nouveau tirage pendant un geste.

- `data-pm-cell` sur le parent étend la zone de contact à la case.
- `data-pm-fit="contain"` sur une image préserve ses proportions dans une case carrée.
- `data-pm-effect` sur une image accepte `spiral` (spirale), `radial` (rayons), `steps` (escalier), `prism` (reflets bleus et violets) ou `float` (suspension). Sans attribut, le mouvement standard s’applique.

### Gestes et jeu libre

Un clic ou un toucher sur une icône déclenche sa décomposition individuelle. Un autre clic inverse ce mouvement. Le délai de 250 ms permet de distinguer le double-clic sur la même cible, qui suspend ou reprend la scène sans la réinitialiser. Un appui de 500 ms sur une icône rembobine la scène en trois secondes. Pour tout réinitialiser, maintenir la commande de lecture pendant 650 ms ou utiliser la touche Début sur ce bouton.

Dans le nuage, le survol repousse les cubes. Une pression brève produit une onde. Faire glisser le bouton principal enfoncé, ou maintenir le doigt 500 ms avant de glisser, pour saisir les fragments. Les rayons de capture `grabRadius` et `touchGrabRadius` valent 85 et 105 px. La capture se limite à 21 cubes à la souris et 13 au doigt. Tourner pour créer une orbite, puis relâcher pour libérer les cubes avec inertie (`throwMs`, 420 ms).

Le bouton cube active `setFreePlay(true)`. Les fragments suivent le tracé du geste. Les effets collectifs de 3 et 5 icônes sont étendus aux niveaux 8 et 13. Sur une petite rangée, parcourir toutes les icônes puis revenir sur ses pas permet de cumuler les passages dans les délais de 5 et 8 secondes.

### Contact, balayage et fluidité

Le site distingue le clic du glissement après 4 px. Une fois le glissement reconnu, toutes les icônes traversées suivent la même règle, sans seuil de vitesse. Le moteur traite les échantillons regroupés, les segments intermédiaires et le point de relâchement. Le geste peut commencer ailleurs dans la page. Seules les cases traversées réagissent. Après la sortie, l’impulsion se prolonge au plus 550 ms. Les cubes reviennent en 0,75 à 5 s selon leur progression. Un nouveau passage reprend chaque cube à sa position courante. Si le navigateur prend en charge le défilement, il peut annuler le geste tactile. Un glissement sur le nuage écarte les cubes détachés dans un rayon de 48 px à la souris ou de 64 px au toucher. La marge supérieure est définie par `--pm-rise` en pixels.

Le moteur échantillonne chaque image locale sur 80 × 80 pixels. La face avant garde sa texture. Chaque côté reprend une couleur dominante de sa case, pondérée par l’opacité. Une case vide emprunte la couleur de la case visible la plus proche. La palette et les trajectoires suivent l’image lors des permutations. Les balayages utilisent des poses de cubes mises en mémoire.

Les gestes restent accessibles à tous les niveaux de détail. Après cinq images de démarrage, le contrôleur mesure la cadence par fenêtres de 500 ms. Les limites de baisse sont 50, 40, 30 et 25 images/s. La baisse intervient après une seconde ou une fenêtre sous 25 images/s. Une remontée d’un niveau demande trois secondes stables, avec une marge de 5 images/s adaptée à la cadence observée. Sous 15 images/s pendant deux secondes, seule la lecture automatique peut se mettre en attente. Elle redevient disponible après trois secondes à 20 images/s ou plus, sans annuler une pause volontaire. Les réglages sont dans `settings.performance` et les mesures dans `getPerformance()`.

## English

The boolean option `interactive` defaults to `true`. Direct mouse hover, drags, clicks and touch input are enabled. Call `engine.setInteractive(false)` to end a gesture and disable input without changing the playback preference. Read the setting with `engine.isInteractive()`. In Vue, pass `:interactive="false"` to `TechIconList` for autoplay only.

The site displays a single row with one slot per 42 px and keeps at least one icon in reserve when possible. After the entrance animation, `autoplayDelayMs` delays autoplay by 3,000 ms (engine default 0). Gestures remain available during this delay. Before creating PhiMotion, hide reserve cells and mark their images with `data-pm-reserve`. Decode all images first. When the visible slot count changes, recreate the engine and restore the playback preference.

With at least two visible slots, each automatic cycle picks a random reserve image. Its texture appears during reconstruction. The outgoing image joins the reserve and becomes eligible after the current draw pool is exhausted. Pause preserves the selection. Manual gestures do not start a new draw.

- Add `data-pm-cell` to a parent to use the whole cell as a touch target.
- Add `data-pm-fit="contain"` to fit an image proportionally inside a square slot.
- Set `data-pm-effect` on an image to `spiral`, `radial`, `steps`, `prism` (blue and purple reflections) or `float`. Omit it for standard motion.

### Gestures and free play

Click or tap an icon to animate it independently. Tap again to reverse it. A 250 ms interval distinguishes a double tap on the same target, which pauses or resumes the scene in place. Hold an icon for 500 ms to rewind over three seconds. Hold the playback button for 650 ms or press Home while it has focus to reset.

Hover or swipe to repel loose cubes. Tap the cloud for a wave. Drag with the primary mouse button, or hold for 500 ms before dragging with a finger, to collect up to 21 or 13 cubes respectively. Capture radii are 85 and 105 px (`grabRadius`, `touchGrabRadius`). Move in circles to orbit, then release with inertia (`throwMs`, 420 ms).

The cube button enables `setFreePlay(true)`. Fragments follow the drawn path. Group effects for 3 and 5 icons expand to include levels 8 and 13. On short rows, cross every icon and sweep back to accumulate passes within 5 and 8 seconds.

### Contact, sweeps and frame timing

The site distinguishes taps from drags after 4 px. All crossed icons react the same way regardless of speed. Coalesced samples, intermediate intersections and the release point are processed. The gesture may begin elsewhere on the page. Only crossed icons react. On departure, the impulse lasts up to 550 ms. Fragments return in 0.75 to 5 s according to their progress. A new sweep resumes each fragment at its current position. Native scrolling may cancel touch input. Swiping through the cloud pushes detached cubes away within 48 px for a mouse or 64 px for touch. Set the top allowance with `--pm-rise` in pixels.

Each local texture is sampled at 80 × 80 pixels. Front faces retain the original artwork. Sides use a dominant source colour weighted by opacity, borrowing from the nearest visible tile for fully transparent cells. Colours and trajectories follow the image during swaps. Row sweeps reuse cached shaded poses.

Input remains available at every detail level. After five startup frames, the controller samples 500 ms windows. Downgrade boundaries are 50, 40, 30 and 25 fps. Quality drops after one second or one window below 25 fps. Upgrades require three stable seconds per level with a 5 fps margin adjusted to observed cadence. Only autoplay can park after two seconds below 15 fps. It becomes available after three seconds at 20 fps or more without overriding a deliberate pause. Configure `settings.performance` and inspect `getPerformance()`.
