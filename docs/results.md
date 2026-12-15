# Mesures locales / Local measurements · 2026-12-15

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