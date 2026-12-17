# Journal des modifications / Changelog

## 0.1.0-alpha.1 · En préparation / Unreleased

Première référence alpha locale. Les mesures datées du lot E concernent la version de travail 0.1.0. Les quatre modules du moteur restent identiques. Les changements de préparation portent sur la distribution, les guides et la recette.

First local alpha candidate. The dated batch E measurements cover the 0.1.0 working version. The four runtime modules are unchanged. Release preparation covers packaging, guides and verification.

### Fonctionnalités / Features

- Décomposition en 25 fragments, trajectoires réversibles, inertie et orbite. / 25 fragments per icon, reversible paths, inertia and orbit.
- Commandes souris et tactiles, pause, jeu libre et reprise. / Mouse and touch controls, pause, free play and resume.
- Réserve d’images, thèmes par instance et niveau de détail adaptatif. / Image pool, per-instance themes and adaptive detail.

### Corrections et contrôles / Fixes and checks

- Continuité de la reconstruction, rangs orbitaux uniques et conservation de l’ordre visible. / Continuous returns, unique orbital ranks and stable display order.
- Validation des options, retour aux images natives et tests d’isolation Q06. / Settings validation, static fallback and Q06 isolation checks.
- Contrôles locaux du paquet et workflow de lecture seule. / Offline package checks and a read-only workflow.

### Limites / Limitations

Les essais sur appareils physiques, au stylet et avec un lecteur d’écran restent ouverts. La cible de 15 000 octets gzip a été dépassée de 70 octets dans le site PN au lot E. Voir [les mesures](docs/results.md).

Physical devices, pen and screen reader checks remain open. The PN site exceeded the 15,000-byte gzip target by 70 bytes in batch E. See [measurements](docs/results.md).
