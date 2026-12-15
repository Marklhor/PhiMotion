# PhiMotion
[English](README.md) · [Dossier de conception](docs/engineering.fr.md) · [UML](docs/motion.puml) · [Mesures](docs/results.md)

Moteur JavaScript sans dépendance de production, interactif, réversible et adaptatif, inspiré du nombre d’or et de la suite de Fibonacci. Prototype Canvas 2D avec géométrie 3D.

Exécuter `npm test` avec Node 22 ou plus récent. Préparer un conteneur positionné et des images locales. Appeler destroy au démontage.

```js
import { createPhiMotion } from './src/index.js'
const root = document.querySelector('.skills')
await Promise.all([...root.querySelectorAll('img')].map(img => img.decode()))
const animation = createPhiMotion(root, { seed: 42 })
```
```css
.skills {position:relative;touch-action:pan-y pinch-zoom}
.skills.pm-active img {opacity:0}
```

[Mozilla Public License 2.0](LICENSE). Logos et créations graphiques de marque réservés. Les paramètres de couleur MarklhorTheme font partie du code couvert.