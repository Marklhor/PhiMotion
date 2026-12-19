# PhiMotion · N14.16.27

## Français

Démonstration expérimentale indépendante de la distribution npm. Depuis la racine du dépôt, lance un serveur statique local, puis ouvre `/examples/contact-charge/`. La scène importe les fonctions de mouvement de PhiMotion depuis `src/domain.js`.

Clique sur **Six cubes**. À la souris, maintiens un cube contre une paroi ou le bouton. Les arêtes se chargent puis le groupe est projeté. Relâche avant la décharge et lance le cube sur un autre. Dans **Énergie en mouvement**, règle la durée résiduelle en temps de simulation (0 ms pour désactiver), la fraction conservée au lâcher, le transfert de la différence de charge pondéré par les matériaux et plafonné à 50 %, la rétention sur paroi et bouton, le seuil électrique et la lueur. **Réglages → Matériaux** permet de modifier les coefficients artistiques, la durée de charge, la poussée et la projection. Une valeur de conductivité nulle isole le support. Les gestes tactiles restent à valider et à implémenter.

Frappe un cube chargé pour provoquer une surcharge. Les réglages de la réaction en chaîne et de l’éventail sont indépendants des rayons des chocs ordinaires. Par défaut, la chaîne atteint au maximum quatre voisins.

## English

Experimental demo outside the npm distribution. Serve the repository root with a local static server and open `/examples/contact-charge/`. This scene imports PhiMotion motion functions from `src/domain.js`.

Click **Six cubes**. Use the mouse to press a cube against a wall or the button. The edges light up until the group launches. Release early and throw the cube at another. Under **Énergie en mouvement** configure residual lifetime in simulation time (0 ms disables it), release retention, material-weighted transfer of charge difference capped at 50%, wall and button retention, impact threshold and glow. **Réglages → Matériaux** controls artistic material coefficients, charge time, pressure and launch strength. Zero conductivity insulates the support. Touch input is not implemented.

Strike a charged cube to trigger an overload. Chain reactions and the fan of sparks are configurable independently of ordinary impact rays. The default chain reaches up to four neighbors.

MPL-2.0 · Marklhor
