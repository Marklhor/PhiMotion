# Journal des modifications / Changelog

## 0.1.0-rc.2 · Candidate locale / Local release candidate

- Depuis la RC.1, cette version réunit les impacts électriques, la récupération du contexte Canvas et Surface Motion. Les deux démos utilisent des feuilles de style locales et une politique de sécurité renforcée. La politique de signalement précise les versions suivies.
- Since RC.1, this version brings together electric impacts, Canvas context recovery and Surface Motion. Both demos use local stylesheets and stricter content security policies. The security policy identifies supported versions.

## 0.1.0-rc.1 · Candidate locale / Local release candidate

- W17, W21 et W26 regroupent la résolution adaptative, la libération des ressources et le cache de textures par instance. API publique inchangée par rapport à W26.
- W17, W21 and W26 combine adaptive resolution, resource disposal and per-instance texture caching. Public API unchanged from W26.
- La scène de contact de référence reste dans le projet complet. Le rythme expérimental est exclu.
- The full project retains the baseline contact scene. Experimental pacing is excluded.

## 0.1.0-alpha.9 · L · Candidate locale / Local candidate

- Palette facultative par instance, y compris en détail réduit. / Optional per-instance palette at all detail levels.
- Cycle ordonné facultatif sans permutation. Trajectoires de la Home conservées.
- Optional ordered cycle without swaps. Existing default paths preserved.

## 0.1.0-alpha.8 · J11 · Candidate locale / Local candidate

- Fabrication hors ligne depuis Git. Vérification des deux ZIP, du TGZ et du manifeste. Rendu inchangé.
- Offline builds from Git. Verify both ZIPs, the TGZ and the manifest. Rendering unchanged.

## 0.1.0-alpha.7 · K1–K10 · 2026-12-17

- Pendant la prise, les cubes libres rentrent et les cases restent fixes. La pause protège les voisins en jeu libre.
- During a grip, free cubes return while slots stay locked. Pause protects neighbours in free play.

## 0.1.0-alpha.6 · J7–J10 · En développement / In development

- Réutilisation de la surface d’analyse pour dessiner les fragments. Les SVG intacts restent disponibles en cas de perte du contexte ou d’erreur de dessin. Une seconde perte en moins de 30 secondes suspend le rendu pour cette instance.
- Reuse the analysis surface for fragment crops. Native SVGs stay available on context loss or drawing failure. A second loss within 30 seconds parks the renderer for this instance.
- Proposition E validée. Retour automatique plus visible, hauteur adaptée au Canvas. Trajectoires de départ et retour manuel préservés. Documentation bilingue et recette FP16, FP17 et FC41.
- Approved option E. More visible automatic return with canvas-aware travel. Departure and manual return paths preserved. Bilingual documentation and acceptance checks for FP16, FP17 and FC41.

## 0.1.0-alpha.5 · Candidate locale / Local candidate

- FP14 et FP15 · Le retour des cubes relâchés s’adapte à la distance. Une nouvelle prise intercepte uniquement les cubes à portée. Le site PN active fragmentReturn. Les réglages historiques restent disponibles.
- FP14 and FP15 · Released cubes return according to distance. A new press intercepts only pieces within reach. PN enables fragmentReturn. Existing settings remain available.

## 0.1.0-alpha.4 · Candidate locale / Local candidate

- FP12 et FP13 · Les cubes transportés peuvent déclencher leur propre icône. Les cellules absentes restent transparentes pendant la prise et la restitution. Une reprise en vol conserve une seule identité. Les réglages publics de l’alpha.3 restent valides.
- FP12 and FP13 · Held cubes can trigger their own icon. Missing cells stay transparent during transport and return. Re-grabbing preserves a single identity. Existing alpha.3 public settings remain valid.

## 0.1.0-alpha.3 · Candidate locale / Local candidate

- FP12 · Les cubes transportés peuvent décomposer les icônes par contact. Le site PN active cette option en lecture et en jeu libre. La pause classique reste protégée. Les retours progressent pendant la prise. Les formules d’explosion et d’étirement sont conservées.
- FP12 · Held fragments can trigger icons by contact. The PN site enables this during playback and free play. Ordinary pause stays protected. Returns advance during transport. Explosion and stretch formulas are unchanged.

## 0.1.0-alpha.2 · Candidate locale / Local candidate

### Français

- Le maintien reconstruit les textures visibles dans leur case. La suspension de sécurité conserve la disposition et la réserve. La désactivation des gestes préserve les voisins figés.
- Le défilement vertical est prioritaire en mode normal. La première instance qui reçoit un balayage extérieur conserve le geste.
- Une image seule et un nuage vide évitent les dessins inutiles. Le moteur libère les ressources en cas d’échec au montage et signale une fois un rappel d’état défaillant.
- Les seuils de performance suivent une priorité explicite. La graine est fixée au montage. Les positions de référence du geste de l’alpha.1 sont contrôlées par les tests.
- Auteur du paquet et des guides harmonisé sous Marklhor. Licence MPL-2.0 et droits sur l’identité inchangés.

### English

- Holding restores the visible textures in place. Emergency parking preserves the layout and pool. Disabling gestures keeps frozen neighbours intact.
- Normal mode prioritises vertical scrolling. The first instance entered owns an outside sweep.
- Single images and empty clouds avoid unnecessary painting. Failed mounts release resources and a faulty state callback is reported once.
- Performance settings have explicit precedence. Seed selection is fixed at mount. Tests check the alpha.1 gesture coordinates.
- Package and guide authorship aligned under Marklhor. MPL-2.0 and brand rights remain unchanged.

## 0.1.0-alpha.1 · Référence / Baseline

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
