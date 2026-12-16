# PhiMotion

[Roadmap and residual FMEA](docs/roadmap.md) · [Requirements, design and FMEA tracking](docs/requirements.en.md) · [ADR / SEC / INV / NFR-DOC](docs/PhiMotion-registre.md)

[Français](README.fr.md) · [Engineering record](docs/engineering.en.md) · [UML](docs/motion.puml) · [Measurements](docs/results.md)

Dependency-free JavaScript prototype for reversible icon choreography. Canvas 2D with 3D geometry. Experimental, not a stable release.

The host owns the images, layout and reduced-motion preference. Pass plain configuration objects from the same JavaScript realm or records with a null prototype. A lost canvas context exposes the original images. Use one engine per container.

Run `npm test` with Node 22 or later. In a browser, provide a positioned container with local images and the host CSS below. Call destroy on teardown.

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

[Mozilla Public License 2.0](LICENSE). All rights reserved for logos and brand artwork. MarklhorTheme color settings are part of the covered code.