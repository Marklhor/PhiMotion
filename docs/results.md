# Lot E · Recette avant partage / Pre-publication checks

16 décembre 2026 · PhiMotion 0.1.0, version locale de travail / local working version · Site PN index-D-FzERGB.js · src-C_-iO57e.js

La version locale comprend des fichiers hors du dernier commit 9270450. Le dépôt distant consulté pendant la recette a pour seule branche main à 213766b. Le code livré doit être identifié par un nouvel état Git complet. Aucun envoi effectué.

The working tree includes files outside commit 9270450. The remote had only main at 213766b at review time. Identify the tested version with a complete new Git snapshot before sharing. No upload took place.

| Contrôle / Check | Preuve locale / Local evidence |
|---|---|
| Tests | 101 moteur / engine · 97 site · 0 échec / failures |
| Q06 | Deux moteurs natifs puis deux composants Vue réels, rôles inversés, comparaison Canvas logiciel / Native pair then real Vue pair, both directions, CPU pixel checks |
| Distribution | Archive npm locale hors ligne de 8 fichiers. Quatre modules, licence, package.json et deux README. Empreintes du code et de la licence identiques au site / Offline local npm archive with 8 files. Four modules, licence, metadata and both guides. Source and licence digests match the site |
| HTML autonome / Standalone HTML | Chrome, deux images de test, import des quatre modules du paquet sans Vue ni Vite, lecture puis pause, perte simulée du contexte, images natives visibles, restauration en pause, destruction sans canevas résiduel / Chrome, two test images, four packaged modules without Vue or Vite, playback and pause, simulated context loss, visible fallback, paused recovery and teardown |
| Affichage / Layout | 320, 390, 800, 1199, 1200, 1201, 1440 px · 1 ligne / row |
| Rendu / Rendering | 19 icônes / icons · 475 fragments · Ultra 60 i/s · p50 16,7 ms · p95 17,1 ms |
| Module dynamique / Dynamic module | 36 060 octets / bytes · gzip Node 15 070 (+70) · Brotli 13 755 · Vite gzip 15,17 kB |
| 100 changements de route / route changes | 4 427 004 → 4 878 456 octets JS après collecte / JS bytes after collection · 61 écouteurs / listeners aux trois relevés / at all samples |
| Sécurité / Security | Aucune violation de la CSP locale de test observée. Le contrôle par motifs du code et de l’historique n’a relevé aucun secret évident. Couverture limitée / No local test CSP violations observed. A limited pattern scan of source and history found no obvious secrets |

## Conclusions et limites / Findings and limits

- SEC-007 · Les configurations invalides pouvaient passer silencieusement. Réglages et performance doivent être des objets simples du même environnement ou sans prototype. Le rappel doit être une fonction. / Invalid settings could be silently accepted. Both settings and performance require plain same-realm or null-prototype records. The callback must be a function.
- SEC-020 · Les deux exemples CSS laissent les images visibles en mode pm-lost. / Both CSS examples expose the images during context loss.
- FC23, FC33, FC35 · Les modules sont autonomes. Git conserve les fins de ligne LF des quatre fichiers et de la licence. Les liens documentaires des guides visent le dépôt complet. / Modules are standalone. Git preserves LF endings for sources and licence. Documentation links in the guides target the full repository.
- FC31 · Le site limite son catalogue à 20 images. L’hôte externe maîtrise la réserve. Le moteur borne les images visibles à 64 mais ne fixe pas de limite indépendante aux images de réserve. Le contrôle mémoire doit être prolongé. / The site has 20 images. External hosts manage the reserve. The engine caps visible images at 64 and has no separate reserve limit. Extend memory testing.
- FC39 · Reste à qualifier sur téléphone physique, au stylet, avec lecteur d’écran et sur le déploiement. La revue d’architecture approfondie et les effets supplémentaires sont différés. / Physical phones, pen, screen reader and deployment remain open. Deeper architecture review and additional effects are deferred.

## Recette reproductible / Reproduction

Dans le moteur, exécuter `node --test` puis `npm pack --offline --ignore-scripts` dans un dossier de destination séparé. Dans le site, exécuter `npm test`, `npm run build -- --outDir dist-phimotion` puis `npm run test:motion`. Comparer les sources du paquet, le moteur, la copie intégrée et les empreintes du manifeste.

Run the engine tests and pack offline into a separate destination. Run the site tests, build and motion suite in the order above. Compare the archived sources, engine, vendored copy and manifest digests.

## Lots B–D · Recette locale / Local acceptance · 2026-12-16

Lots B–D · Site PN · index-DSmos2gM.js · src-CeHYhY76.js · MPL-2.0. Les quatre sources et la licence correspondent au site, manifeste SHA-256 généré. / Four source files and licence match the site, SHA-256 manifest generated.

| Contrôle / Check | Résultat local / Local outcome |
|---|---|
| PhiMotion · node --test | 98 / 98 |
| Site PN · npm test | 97 / 97 |
| Q06 · check-motion-isolation.mjs | Deux passages Canvas logiciel et un avec les réglages Chrome habituels. Deux moteurs natifs puis deux composants Vue réels, inversion des rôles, capture, destruction, remontage, comparaison des pixels et reprise. / Two CPU runs and one Chrome default run. Native and real Vue pairs, both directions, capture, destruction, remount, pixel comparison and resume. |
| F45 | Vue 19 → 9 → 19, ordre et pause conservés / order and pause preserved |
| check-motion.mjs | 320, 390, 800, 1199, 1200, 1201, 1440 px · une ligne / one row |
| check-motion-qualification.mjs | 475 fragments, Ultra 60 i/s · p50 16,7 ms · p95 19,3 ms · 100 changements de route / route changes · 61 écouteurs / listeners aux trois relevés / at all three samples |
| Module dynamique / Dynamic module | 35 963 octets / bytes · gzip Node 15 034 (+34) · Brotli 13 671 · Vite gzip 15,12 kB |
| CSP de test / Test CSP | 0 violation · contexte restauré et repli natif vérifiés / context recovery and native fallback verified |

Après compilation dans dist-phimotion, exécuter `npm run test:motion` côté site. Le contrôle pixel utilise le rendu logiciel pour la reproductibilité. Pendant le diagnostic, Chrome a perdu et restauré le contexte d’une scène en pause. Le contrôleur ne doit annuler qu’une interaction existante. Refaire le test avec PHIMOTION_DEFAULT_CANVAS=1 pour inclure les réglages habituels. Les pertes spontanées du contexte restent à surveiller. Le tas JavaScript après collecte est passé de 4,37 à 4,88 Mo. Ce relevé court ne suffit pas à conclure sur les fuites. Téléphone physique, stylet, lecteur d’écran et déploiement restent à qualifier.

After building dist-phimotion, run `npm run test:motion` in the site project. Pixel checks use CPU rendering for repeatability. Chrome lost and restored a paused canvas context during diagnosis. Only existing interactions should be cancelled. Repeat with PHIMOTION_DEFAULT_CANVAS=1 for default settings. Monitor unexpected context loss. Collected JS heap went from 4.37 to 4.88 MB. This short run cannot establish leak freedom. Physical phone, pen, screen reader and deployment checks remain open.

## Mesures locales / Local measurements · 2026-12-15

Chrome sans interface, Windows. Microbenchmark de géométrie, canevas 640 × 360, 8 échauffements et 36 mesures, lecture synchrone d'un pixel. Les carrés sont plats et sans texture. Ce test ne permet pas de choisir le rendu 3D définitif ni de prédire une cadence sur téléphone.

Headless Chrome on Windows. Geometry microbenchmark, 640 × 360 surface, 8 warm-ups, 36 timed frames, synchronous single-pixel readback. Flat untextured squares. These measurements cannot establish a full 3D backend winner or predict mobile frame rate.

|Mode|N|p50 ms|p95 ms|
|---|---:|---:|---:|
|Canvas|200|0.60|1.10|
|WebGL 2|200|1.50|2.10|
|Canvas|325|1.10|1.20|
|WebGL 2|325|1.40|2.00|

[Source](../benchmarks/geometry.js) · `compare()`  
Site PN · `npm run build -- --outDir dist-phimotion` puis / then `node check-motion.mjs` (Chrome, playwright-core, Vite, adjacent PhiMotion checkout). 320, 390, 800, 1199, 1200, 1201, 1440 px. Module dynamique seul / dynamic module only 11.79 kB, gzip 5.55 kB. Target / cible 15 kB, vigilance 20 kB. Further work / à compléter : textured cubes, representative physical devices, p99, energy, memory and sustained input.