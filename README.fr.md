# PhiMotion

**0.1.0-alpha.1** · [English](README.md) · [MPL-2.0](LICENSE)

PhiMotion décompose une icône en 25 cubes, puis les ramène à leur place. Balaye une rangée pour en disperser plusieurs, attrape des fragments au vol ou repasse sur une icône pendant sa reconstruction. Le moteur dessine la géométrie 3D avec Canvas 2D et fonctionne en JavaScript natif, sans bibliothèque d’exécution.

Cette alpha est en préparation. L’API peut évoluer. Le dépôt contient les tests et la documentation. L’archive de distribution contient les quatre modules, les deux guides, la licence et les métadonnées npm.

## Essai dans une page HTML

Place le dossier `src` à côté de la page, fournis deux images locales et sers le dossier en HTTP. Charge le CSS depuis ta feuille de style. Le bouton permet de suspendre et de reprendre la lecture au clavier.

```html
<div class="skills">
  <img src="./a.svg" alt="Premier outil" width="56" height="56">
  <img src="./b.svg" alt="Second outil" width="56" height="56">
</div>
<button type="button" id="toggle" hidden>Pause</button>
<script type="module" src="./demo.js"></script>
```

```css
.skills { position: relative; display: flex; gap: 12px; touch-action: pan-y pinch-zoom; }
.skills.pm-active:not(.pm-lost) img { opacity: 0; }
```

`demo.js`

```js
import { createPhiMotion } from "./src/index.js";

const root = document.querySelector(".skills");
const toggle = document.querySelector("#toggle");
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
if (!reduced.matches) {
  await Promise.all([...root.querySelectorAll("img")].map(img => img.decode()));
  if (!reduced.matches) {
    const engine = createPhiMotion(root, { interactive: true }, state => {
      toggle.textContent = state === "playing" ? "Pause" : "Lecture";
    });
    toggle.hidden = false;
    toggle.onclick = () => engine.getState() === "playing" ? engine.pause() : engine.play();
    reduced.addEventListener("change", () => {
      engine.destroy();
      toggle.hidden = true;
      toggle.onclick = null;
    }, { once: true });
  }
}
```

Remplace les textes alternatifs par les vrais noms des images. L’exemple revient à l’affichage statique quand la préférence change. Recharge la page pour réactiver le mouvement. Dans une application, appelle `destroy()` au démontage.

## Intégration

- Utilise un conteneur par instance et 1 à 64 images visibles décodées. L’hôte limite le nombre d’images de réserve marquées `data-pm-reserve`.
- Passe des objets de configuration simples du même environnement JavaScript ou sans prototype. Le premier démarrage est immédiat sauf si `autoplayDelayMs` est défini.
- Le double appui bascule la lecture. La pause autorise encore le jeu local. `setInteractive(false)` coupe les gestes. `stop()` réassemble les images.

## Dans le dépôt complet

Exécute `node --test` avec Node.js 22 ou 26. Les tests du moteur ne demandent aucune installation de dépendances. Les mesures locales ne garantissent pas la cadence sur téléphone.

[Conception et API](docs/engineering.fr.md) · [Exigences](docs/requirements.fr.md) · [UML](docs/PhiMotion-gestures.puml) · [Recette](docs/results.md) · [Feuille de route](docs/roadmap.md)

[Modifications](CHANGELOG.md) · [Contribution](CONTRIBUTING.md) · [Sécurité](SECURITY.md) · [Identité graphique](TRADEMARKS.md)
