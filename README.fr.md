# PhiMotion

[Feuille de route et AMDEC résiduelle](docs/roadmap.md) · [CdCF, CdCT et suivi AMDEC](docs/requirements.fr.md) · [ADR / SEC / INV / NFR-DOC](docs/PhiMotion-registre.md)

[English](README.md) · [Dossier de conception](docs/engineering.fr.md) · [UML](docs/motion.puml) · [Mesures](docs/results.md)

Moteur JavaScript sans dépendance de production, interactif, réversible et adaptatif, inspiré du nombre d’or et de la suite de Fibonacci. Prototype Canvas 2D avec géométrie 3D.

L’hôte gère les images, la mise en page et la préférence de réduction des mouvements. Fournir des objets de configuration simples du même environnement JavaScript ou des objets sans prototype. En cas de perte du contexte Canvas, les images d’origine restent visibles. Utiliser une instance par conteneur.

Exécuter `npm test` avec Node 22 ou plus récent. Préparer un conteneur positionné et des images locales. Appeler destroy au démontage.

```js
import { createPhiMotion } from './src/index.js'
const root = document.querySelector('.skills')
await Promise.all([...root.querySelectorAll('img')].map(img => img.decode()))
const animation = createPhiMotion(root, { seed: 42 })
```
```css
.skills {position:relative;touch-action:pan-y pinch-zoom}
.skills.pm-active:not(.pm-lost) img {opacity:0}
```

[Mozilla Public License 2.0](LICENSE). Logos et créations graphiques de marque réservés. Les paramètres de couleur MarklhorTheme font partie du code couvert.