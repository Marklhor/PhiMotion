# PhiMotion O7–O12

## Français

L’API publique reste définie dans src/index.js. Les imports internes historiques de domain.js restent compatibles. Le moteur fonctionne sans Vue.

- O7 — math.js fournit les fonctions numériques déterministes.
- O8 — configuration.js valide les options du moteur. Les réglages électriques restent dans examples/contact-charge/settings.js.
- O9 — motion.js contient les lois de mouvement, dont explosion et flightDistance. quality.js isole la qualité adaptative.
- O10 — projection.js définit les sommets communs et la projection des icônes. cube.js dessine les faces. texture.js analyse les couleurs. La carte conserve sa rotation indépendante.
- O11 — lifecycle.js limite chaque scène à une demande d’image en attente. park autorise une reprise. dispose est définitif. La visibilité et les délais de lecture restent des décisions de la scène.
- O12 — node --test vérifie notamment les contrats internes et l’isolation. La distribution embarque les modules de src et exclut le jeu électrique du paquet npm. Le projet complet conserve la démonstration.

Avant toute adoption par un site, adapter son inventaire des sources et vérifier chaque empreinte contre une référence approuvée. Ne jamais substituer ces fichiers à une version publiée sous le même identifiant.

## English

The public entry point remains src/index.js. Existing internal domain.js imports still work. The engine is independent of Vue.

- O7 — math.js provides deterministic numeric helpers.
- O8 — configuration.js validates engine options. Electrical controls stay in examples/contact-charge/settings.js.
- O9 — motion.js owns motion laws including explosion and flightDistance. quality.js isolates adaptive quality.
- O10 — projection.js defines shared vertices and icon projection. cube.js paints faces. texture.js samples colours. The card retains its own rotation.
- O11 — lifecycle.js allows one pending frame per scene. A parked loop can resume. Disposal is permanent. Each scene owns visibility and reading delays.
- O12 — node --test checks internal contracts and isolation. The npm package includes src modules only alongside metadata, licence and guides. The full project retains the electrical demo.

Before adoption, update the site's source inventory and verify each digest against an approved reference. Never substitute these files under an existing release identifier.

## O13 — Collisions entre cubes

Le module expérimental examples/contact-charge/contacts.js reste optionnel et extérieur à l’API publique. Il dépend uniquement de math.js. Chaque partie crée son propre solveur avec createContacts. Les dimensions sont celles d’un fragment en pixels CSS. Recréer le solveur si elles changent. Le tableau de tri est privé à la partie.

Après chaque déplacement, prepareBody calcule les axes et l’inertie. contactsStep résout les chocs dans l’ordre des identifiants par paire. La scène fournit la prise courante, le rappel d’impact, les contraintes des parois et la règle de dégagement près du bouton. Elle conserve le pas de temps, la restitution des cubes à la carte et les effets électriques. Les options par défaut préservent les réglages O12. Le module ne charge ni Canvas ni Vue.

## O13 — Cube collisions

The experimental examples/contact-charge/contacts.js module is optional and outside the public API. It imports only math.js. Each game creates its own solver with createContacts. Dimensions are fragment sizes in CSS pixels. Recreate the solver if they change. Each game owns its sorting buffer.

After movement, prepareBody computes axes and inertia. contactsStep resolves each pair in ID order. The scene supplies the current grip, impact callback, boundary constraints and clearance rule near the button. The scene owns time stepping, return to the card and electrical effects. Defaults preserve O12 tuning. The module requires neither Canvas nor Vue.

## O14 — Parois et obstacles

Le module expérimental examples/contact-charge/boundaries.js fonctionne sans DOM. La scène fournit ses dimensions et celles des fragments en pixels CSS à createBoundaries. Chaque partie a ses propres limites, ses marges et ses rappels. walls corrige les positions et les vitesses. preferVertical libère le passage étroit à gauche du bouton.

obstacle reçoit un centre, une largeur, une hauteur et un rayon de coin. Un rayon nul donne un rectangle. Pour obtenir un cercle, prendre un carré et un rayon égal au demi-côté. Le bouton utilise un rayon de 14 px, une marge de 2 px et une restitution de 0,18. Les parois conservent 0,50. La résolution des contacts accepte plusieurs obstacles fixes. Le calcul de retour route contourne un obstacle à la fois. Seul le bouton est actif dans la scène actuelle.

Les contrôles de la carte appartiennent au prototype du site. Ils restent indépendants de la gestion des collisions et de la distribution npm.

## O14 — Walls and obstacles

The experimental examples/contact-charge/boundaries.js module runs without a DOM. Pass scene and fragment dimensions in CSS pixels to createBoundaries. Each game owns its bounds, padding and callbacks. walls corrects positions and velocities. preferVertical keeps the narrow gap to the left of the button clear.

obstacle accepts a centre, width, height and corner radius. Zero radius gives a rectangle. For a circle, use a square and half its side as the radius. The button uses a 14 px radius, 2 px margin and 0.18 restitution. Walls retain 0.50. Contact resolution supports several fixed obstacles. The return planner route handles one obstacle at a time. Only the button is active in the current scene.

Card controls belong to the site prototype. They remain independent of collision handling and the npm distribution.
