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
