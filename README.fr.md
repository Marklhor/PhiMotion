# PhiMotion

Version candidate locale avec impacts électriques et surfaces au défilement. La RC.1 historique reste disponible sous le tag `v0.1.0-rc.1`.

Auteur de PhiMotion — Marklhor

**0.1.0-rc.2** · [English](README.md) · [MPL-2.0](LICENSE)

PhiMotion décompose une icône en 25 cubes, puis les ramène à leur place. Balaye une rangée pour en disperser plusieurs, attrape des fragments au vol ou repasse sur une icône pendant sa reconstruction. Le moteur dessine la géométrie 3D avec Canvas 2D et fonctionne en JavaScript natif, sans bibliothèque d’exécution.

Cette version candidate conserve le rendu W26 validé à partir de la référence E. L’archive de distribution contient 14 modules JavaScript, les deux guides, la licence et les métadonnées npm. Le projet complet inclut aussi les tests, les documents et la scène électrique de référence dans `examples/contact-charge`. Pour cette scène, conserver les modules associés du même commit.

Pour la migration, conserver les réglages existants et laisser le moteur calculer la densité. En mode automatique, il dessine directement si la densité est inconnue ou si la capacité du cache est dépassée. Vérifier les empreintes des fichiers après copie et détruire chaque instance au démontage de sa scène.

Avec `orderedCycle: true`, les images gardent leurs cases et se reforment dans l’ordre du DOM. La réserve est ignorée. Par défaut, la permutation reste active.

[Alpha.8 · Distribution](docs/distribution.fr.md)

[Alpha.7 · Prise, pause et reprise](docs/continuity.fr.md)

[Alpha.6 · Rendu, résilience et recette](docs/qualification.fr.md)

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

- Un maintien reconstruit les textures visibles en 3 s. Couper les entrées conserve les voisins en pause. Une seule image reste interactive sans permutation automatique.

## Durée de vie de la rangée

Appelle `engine.destroy()` au démontage de la rangée. La destruction est définitive et peut être répétée. Elle arrête la boucle, annule les temporisations, déconnecte les observateurs et libère les surfaces et les feuilles de balayage de cette instance. La racine et les images HTML appartiennent à l’application. Leurs libellés accessibles sont restaurés.

Après destruction, les commandes restent sans effet, même si elles ont été conservées séparément. `getDisplayOrder()` renvoie `undefined`. `getState()`, `isInteractive()` et `getPerformance()` exposent les dernières valeurs avant destruction. Chaque lecture des performances fournit une copie. Pour rejouer, crée une nouvelle instance. Le navigateur décide du moment où la mémoire graphique redevient disponible.

## Contacts entre nuage et icônes

Active le réglage `cloudInteraction: { enabled: true }` à la création pour jouer avec les cubes capturés. Leur passage décompose les icônes en lecture et en jeu libre. La pause classique reste protégée. Prévois une zone de prise au-dessus de la ligne avec `.pm-active.pm-cloud::before` positionné en absolu, de la hauteur du nuage.

Tu peux repasser avec les cubes sur leur propre icône. Les pièces libres se dispersent et reviennent. Les cases des pièces en main restent transparentes jusqu’à leur restitution. En pause classique, le lâcher rend les cubes à leur pose suspendue.

## Dans le dépôt complet

Exécute `node --test` avec Node.js 22 ou 26. Les tests du moteur ne demandent aucune installation de dépendances. Les mesures locales ne garantissent pas la cadence sur téléphone.

[Conception et API](docs/engineering.fr.md) · [Exigences](docs/requirements.fr.md) · [UML](docs/PhiMotion-gestures.puml) · [Recette](docs/results.md) · [Feuille de route](docs/roadmap.md)

[Modifications](CHANGELOG.md) · [Contribution](CONTRIBUTING.md) · [Sécurité](SECURITY.md) · [Identité graphique](TRADEMARKS.md)

Active `fragmentReturn: { enabled: true }` pour laisser de 987 à 4 181 ms aux cubes relâchés. Appuie sur un cube en retour ou maintiens le contact sur sa trajectoire au-dessus des icônes. Sur écran tactile avec défilement vertical, glisse horizontalement ou maintiens l’appui pour confirmer. Les cubes hors de portée continuent leur trajet.

Configuration du cache des icônes et repli SVG dans le [contrat W26](docs/requirements.fr.md).

## W27 · Performance

```js
import { createPerformanceController } from "phimotion/performance";

const controller = createPerformanceController({
  performance: { adaptiveResolution: true },
  budget: { maxPixelRatio: 2, maxPixels: 2400000, maxTextureBytes: 16777216 }
});
const initial = controller.measure(640, 280, 2, 2);
controller.sample(16.7);
controller.setInteraction(true);
controller.setInteraction(false);
if (controller.commitResolution("transition")) {
  const { width, height } = controller.getSnapshot();
  // Apply dimensions to the backing store at the safe boundary.
}
controller.resetMeasurements();
controller.dispose();
```

Le point d’entrée facultatif réutilise la politique W17. En import direct, utiliser `./src/performance.js`. Les plafonds par défaut ci-dessus peuvent être abaissés. Fournir à measure la taille CSS positive, la densité (1 par défaut) et le nombre entier de surfaces identiques (1 par défaut). Le plafond en pixels vaut par surface, la limite en octets couvre leur somme RGBA brute. Chaque axe est limité à 4096 px. Aucun Canvas n’est créé. Les coûts GPU, copies temporaires et textures de tailles différentes ne sont pas mesurés.

Appeler sample une fois par image active avec le délai réel en millisecondes. Déclarer les prises par setInteraction. La scène choisit une transition sûre (« transition » ou « parked ») pour appliquer un palier. Relire le plan après measure ou un changement de palier. Le champ resolution désigne le plafond, effectivePixelRatio le rapport appliqué au plan et estimatedBytes le coût théorique. Réinitialiser les mesures lors des pauses et changements de visibilité. Le profil reste acquis. La destruction est idempotente et les autres appels après destruction échouent. Ni boucle, ni coordination entre scènes, ni règle physique dans ce module.

## W28 · Deux surfaces et un instant sûr

Dans la scène de contact de référence, transmettre un contrôleur W27 neuf à mountScene via renderController. La scène en prend possession et le détruit à son démontage. Sans cette option, elle conserve sa densité historique de 2. Le contrôleur mesure simultanément le Canvas et la texture avec measurePair(width, height, textureWidth, textureHeight, dpr). Le budget porte sur la somme des pixels RGBA arrondis. Aucun tampon réel n'est alloué par le contrôleur.

getRendering() indique les dimensions et le coût théorique des deux surfaces. setPixelRatio(dpr) demande une densité dans les plafonds du contrôleur. null rétablit la densité de l'écran. Pendant une prise, la demande attend le lâcher. Le redimensionnement CSS conserve la topologie, recale les positions relatives et recalcule les limites et itinéraires. Une nouvelle taille peut changer les collisions futures. Aucune coordination globale ou modification de la physique électrique expérimentale.

## Surfaces facultatives · M9–M16

Importer cette entrée uniquement pour des cartes HTML indépendantes et non imbriquées. Les images conservent leur API. Un tableau de cartes partage un canevas. Appeler destroy() avant de remplacer les cartes. Le moteur ne capture aucun geste.

```js
import { createSurfaceMotion } from "phimotion/surfaces";
const scene = createSurfaceMotion(document.querySelectorAll("article"), {
  attraction: "line", bandRatio: 0.18, spread: 49, maxActive: 280,
});
// scene.pause(), scene.play(), scene.status(), scene.destroy()
```

Pour attirer les fragments vers un point, utiliser `attraction: "point"` et `targetX: 0.75` pour viser les trois quarts de la largeur de la fenêtre. La scène utilise le défilement natif et rétablit les cartes HTML au repos. Voir [les options](docs/requirements.fr.md) et ouvrir [le test navigateur](tests/surfaces.html) depuis un serveur HTTP local pour vérifier les deux modes.

Ouvre [la démo interactive](examples/surface-motion/index.html) depuis un serveur local pour comparer les deux attractions. Utilise `scene.configure(options)` pour remplacer les réglages pendant le défilement. Les options omises retrouvent leurs valeurs par défaut.
