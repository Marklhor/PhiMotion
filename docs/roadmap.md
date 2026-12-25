# PhiMotion · Feuille de route / Roadmap

16 décembre 2026 · [CdCF et CdCT](requirements.fr.md) · [Requirements](requirements.en.md) · [AMDEC initiale](PhiMotion-revue.fr.md) · [FMEA](PhiMotion-review.en.md) · [FC](PhiMotion-contraintes.fr.md) · [Constraints](PhiMotion-constraints.en.md)

## H1–H6 · 0.1.0-alpha.2 · 17 décembre 2026

Les cotations historiques restent inchangées en attente de fréquences terrain. Les essais suivants complètent le registre. / Historical scores remain unchanged pending field data. These checks supplement the register.

| AMDEC / FMEA | Défaillance et effet / Failure and effect | Prévention et détection / Prevention and detection |
|---|---|---|
| F01–02, F12, Q06 | Défilement joué ou geste dupliqué / Scroll triggers play or duplicate input | Direction, dernier segment et première rangée / Direction, final segment and first row. H2 + Q06. Recette tactile physique à faire / Physical touch pending. |
| F18, F39–40, Q02 | Échange inattendu ou double tirage / Unexpected swap or double draw | Conserver le côté visible, tests de part et d’autre du milieu / Preserve visible side, test both halves. H1–H2. |
| F43–45 | Voisin réassemblé à la désactivation / Frozen neighbour reset on disable | Dissocier les entrées du reset et comparer les coordonnées / Separate input and reset, compare coordinates. H2. |
| F15, F36 | Surcharge, reprise incohérente, travail à vide / Overload, stale recovery, idle work | Ordre et compteur de dessins / Layout and draw counter. H2 + H4. |
| Q01, Q03, Q07 | Montage incomplet, paramètres instables / Partial mount, unstable settings | Échec injecté, contrôle des seuils et graine / Fault injection, threshold and seed checks. H4. Vérification du déploiement en attente / Deployment checks pending. |

H3 · [UML](motion.puml) · [Conception](engineering.fr.md) · [Design](engineering.en.md). H5–H6 · [Recette / Qualification](results.md). Publication suspendue jusqu’à autorisation / Publication awaits approval.

## Périmètre / Scope

Corrections, robustesse et qualification de l’existant uniquement. Toute nouvelle fonction attend une décision explicite.
Existing behaviour, reliability and qualification only. New features require explicit approval.

## Lots de la revue du 16 décembre / December 16 review batches

A · F39–40. B · F41–42. C · F43–44. D · F45, Q03, Q06. Les anciens lots ci-dessous restent une référence historique / Earlier batches below are historical.

| Lot | Risques / Risks | Critère de sortie / Exit criterion |
|---|---|---|
| A | F04–10 | Ordre stable, geste continu, capture, inertie et récupération reproductibles / Stable order and repeatable gesture, capture, inertia and cooldown |
| B | Q01–06 | Paramètres bornés, instances indépendantes, distribution vérifiable / Bounded settings, isolated instances, verifiable distribution |
| C | F11–14 | Vérifier les gestes, le défilement et les alternatives / Verify gestures, scrolling and alternatives |
| D | F15, Q07 | Mesurer charge et endurance, essayer les défaillances / Measure load and endurance, exercise failures |
| E | F01–40, Q01–07 | Conserver les preuves, actualiser les exigences et le risque résiduel / Record evidence and update requirements and residual risk |

## En attente de validation / Awaiting approval

- Collisions physiques facultatives, sans modifier les croisements naturels actuels / Optional physical collisions, retaining natural crossings today.
- F11 · Nouveaux effets distinctifs des paliers 3, 5, 8 et 13 et éventuel palier 21 / New reward visuals and optional level 21.
- F14 · Aides visuelles, animation des boutons et indications de découverte / Visual hints and animated controls.
- Extension du contrat public par groupes imbriqués, gestes supplémentaires, nouveau rendu WebGL, Studio, site documentaire, référence API générée et livre / Nested public API, extra gestures, WebGL backend, Studio and generated publications.

## Suivi et AMDEC résiduelle / Tracking and residual FMEA

P = vérifié sur scénario local / local scenario passed. R = correction ou preuve partielle / further verification required. D = reporté / deferred. V = décision utilisateur attendue / awaiting approval.
Les scores sont des estimations de conception. Pour F01 à F15, G et E restent ceux de la [revue](PhiMotion-revue.fr.md). Seule la détection D change si un essai couvre le risque. D vaut 1 pour un essai direct, 2 pour une couverture partielle, 3 sans preuve. Le tiret indique une absence de cotation initiale.
Scores are design estimates. Severity and exposure from the [review](PhiMotion-review.en.md) stay fixed. Only detectability changes with evidence. D is 1 for direct coverage, 2 for partial coverage and 3 without evidence. A dash indicates no previous score.

| ID | FC | État / State | Avant → après / Before → after | Preuve et limite / Evidence and limit |
|---|---|---|---|---|
| F01 | FC05 FC13 | P | 27 → 9 | input.test.js · Clic puis balayage immédiat / Click then immediate sweep |
| F02 | FC06 FC13 | P | 27 → 9 | input.test.js · Retour D–A / Re-entry |
| F03 | FC05 | P | 27 → 9 | input.test.js · Pause et effet local / Frozen neighbours |
| F04 | FC05 FC06 | P | 18 → 6 | input.test.js · Comparaison de chaque identité avant et après reprise avec horloge accélérée / Identity across accelerated idle restart |
| F05 | FC06 | R | 18 → 12 | domain.js + render.js · Transfert commun à mi-cycle, 19 × 1 001 phases. Continuité visuelle à vérifier image par image / Shared midpoint, frame continuity still needs visual review |
| F06 | FC06 FC13 | R | 27 → 18 | cloud.test.js + input.test.js · Disque central et quatre bords testés. Vérifier les faces projetées sur matériel / Central hit area and four edges tested, projected faces pending on device |
| F07 | FC13 | P | 18 → 6 | cloud.test.js · Demi-tour et arcs dans les deux sens / Reversal and both arc directions |
| F08 | FC07 FC13 | R | 18 → 12 | cloud.test.js · 240 px en 400 ms, 4 et 400 événements. Refaire sur matériel / Same straight stroke at two rates, hardware pending |
| F09 | FC06 FC31 | P | 12 → 4 | cloud.test.js · Exclusion des textures remplacées pendant la capture / Replaced tiles cannot inherit a grip |
| F10 | FC05 | R | 12 → 8 | cloud.test.js · Paliers 3, 5, 8 et 13 et seuil de 21 s testés. Lisibilité en jeu à confirmer / All four levels and cooldown boundary tested, visual review pending |
| F11 | FC11 | V | 6 → 6 | Effets inchangés / Unchanged effects |
| F12 | FC02 FC03 FC13 | R | 18 → 12 | input.test.js · Direction depuis le contact initial, priorité verticale à égalité. Téléphone et stylet à qualifier / Cumulative direction, physical touch and pen pending |
| F13 | FC01 FC06 | R | 12 → 12 | input.test.js · Six permutations avec étiquettes synchronisées. Lecteur d’écran à vérifier / Six label permutations, screen reader pending |
| F14 | FC01 FC11 | V | 12 → 12 | Découverte sans nouvelle aide / Discovery without new hints |
| F15 | FC07 FC08 FC39 | R | 18 → 12 | check-motion-qualification.mjs · Charge réelle locale, matériel mobile à qualifier / Local load, physical mobile pending |
| F16 | FC05 FC06 | P | — → 3×2×1 = 6 | input.test.js · Icônes masquées après retour en pause. Conserver les cases reconstituées / Keep assembled slots visible on pause |
| F17 | FC05 FC06 | P | — → 3×2×1 = 6 | input.test.js · Nuage résiduel. Retour après balayage partiel ou lâcher en jeu libre / Settle paused fragments after partial sweep or release |
| F18 | FC06 FC07 FC13 | P | 3×3×2 = 18 → 3×3×1 = 9 | domain.test.js, input.test.js · Freinage depuis la pose courante, une seule inversion, retour sans relance / Brake from current pose, single turn and no second impulse |
| F19 | FC06 | P | — | FP11 · Décollage précoce des tuiles visibles / Visible fragments lead |
| F20 | FC06 | P | — | F18 et FP11 · Trajet local borné / Short sweep stays local |
| F21 | FC13 | R | — | Décalage par ordre de passage et temps du segment / Stagger by crossing order and segment time |
| F22 | FC11 | R | — | Spirale bornée, anneau sur survol maintenu / Bounded spiral, sustained hover ring |
| F23 | FC06 | P | — | F18 et streamPhase · Phase monotone / Monotonic phase |
| F24 | FC05 | P | — | Champ limité aux fragments détachés / Detached tiles only |
| F25 | FC31 | P | — | Retour après sortie de l’anneau / Ring release and settlement |
| F26 | FC01 FC02 | R | — | Vérifier les marges sur téléphones / Check physical phone margins |
| F27 | FC07 FC08 | R | — | Charge de rendu à vérifier selon le matériel / Hardware qualification pending |
| F28 | FC31 | P | — | Coordonnées stables sur deux pauses / Stable coordinates across two pauses |
| F29 | FC31 | P | — | Positions conservées au contact pendant le vol et la reconstruction / Positions preserved on contact during flight and rebuild |
| F30 | FC31 | P | — | Reprise depuis la scène courante, réserve comprise / Live pose and reserve preserved on Play |
| F31 | FC06 | P | — | Dispersion sans cône imposé / No forced cone |
| F32 | FC06 | P | — | Le rang ne fixe plus la hauteur / Rank no longer sets height |
| F33 | FC06 | P | — | Explosion locale au balayage / Local burst on swipe |
| F34 | FC06 | P | — | Écarts croissants sur le trajet avec le profil par défaut / Growing path gaps with defaults |
| F35 | FC06 | P | — | Arrivées ordonnées des 25 fragments / Ordered arrivals for all 25 fragments |
| F36 | FC06 FC31 | P | — | F36 · Reprise après le dernier retour en lecture seulement / Resume after final return during playback only |
| F37 | FC06 FC13 | P | — | Prise immobile animée, décalage selon la vitesse et lâcher continu / Stationary animated grip, speed-dependent trail and continuous release |
| F38 | FC06 | P | — | Logo UML en transparence au départ ou au survol répété. geometry.test.js vérifie les cinq niveaux de détail / UML ghost on departure or re-entry. Tested at all five detail levels. |
| F39 | FC06 FC13 | P | 27 → 9 | Reprise en lecture sur cible ou voisine, six phases avec et sans réserve / Handover on target or neighbour across six phases with and without reserve |
| F40 | FC05 | P | 18 → 6 | Dernière intention au relâchement, 16 scénarios / Latest intent after rewind, 16 scenarios |
| F41 | FC11 | P | 18 → 6 | input.test.js · Reprise après les paliers 8 et 13 sur 8, 13 et 19 cases / Resume after tiers 8 and 13 |
| F42 | FC05 | P | 12 → 6 | Lecture continue en attente du clic, fond stable pendant la prise / Playback continues during click resolution, stable background during confirmed grabs |
| F43 | FC05 FC06 | P | 12 → 4 | Retour exact des coordonnées après répulsion et prise en pause / Exact coordinates after paused repulsion and grab |
| F44 | FC13 | P | 12 → 4 | cloud.test.js · Réattribution après retrait et changement de texture, 25 rangs / Reuse after removal and texture change, 25 ranks |
| F45 | FC06 FC28 | P | 12 → 4 | Désactivation et transition Vue 19 → 9 → 19 avec réserve / Disable gestures and resize with reserve |
| Q01 | FC30 | P | — | Commandes tardives neutralisées / Late commands ignored |
| Q02 | FC19 | P | — | Graine explicite, vingt cycles / Explicit seed over twenty cycles |
| Q03 | FC10 FC17 FC25 FC26 FC27 FC28 FC37 | R | — | 46 entrées, 11 sous-clés performance, minimum de retour et décalage vérifiés. API étendue différée / 46 settings, 11 performance keys, return minimum and stagger verified. Extended API deferred |
| Q04 | FC09 FC14 FC16 FC20 FC21 FC22 | P | — | home.content.js, context-map.md, HomePage.spec.js · Limite du contrôle au contexte accueil / Home context only |
| Q05 | FC23 FC33 FC34 FC35 | P | — | motion-source.js + check-motion.mjs · Empreintes locales, déploiement non contrôlé / Local digests only |
| Q06 | FC29 FC30 | P | — | Recette obligatoire à chaque évolution, check-motion-isolation.mjs · Deux moteurs natifs puis deux composants Vue réels, rôles inversés, pose, capture, remontage, contexte et reprise / Required on every change. Two native engines and two real Vue hosts, both directions, frozen pixels, capture, remount, context and resume |
| Q07 | FC04 FC12 FC24 FC31 FC32 | R | — | CSP locale, images et contexte. Vérifier les en-têtes réellement déployés / Local policy and fallback, deployed headers pending |

FC15, FC18, FC36, FC38 et FC40 · [Tests documentaires](../tests/requirements.test.js), [UML](PhiMotion-gestures.puml), versions FR/EN et périmètre ci-dessus / Documentation checks, UML, bilingual scope above.
Les Q n’avaient pas de cotation initiale. Conserver la distinction entre preuve locale et conformité en production / Q items had no numeric baseline. Local checks do not certify production.

## Essais locaux / Local checks

Exécuter `node --test` dans PhiMotion. Dans le site PN, utiliser `npm test`, `npm run build -- --outDir dist-phimotion`, `npm run test:motion`. Chrome local requis.
Run the engine and site commands above in their respective projects. All three browser scripts require local Chrome.

### Référence historique avant les lots B à E / Historical baseline before batches B–E

[Derniers résultats par lot / Latest results by batch](results.md)

| Mesure / Measurement | Résultat / Result |
|---|---|
| Module compilé gzip / Compiled module gzip | 14,47 Ko / 14.47 kB (Vite) |
| Chrome local, 1 440 px, 2,2 s / Local Chrome, 1,440 px, 2.2 s | 19 textures, pic de 475 dessins de fragments sur une image / 475 tile draws in one frame |
| Intervalles rAF, médiane et 95e centile / Frame intervals, median and p95 | 16,7 ms / 17,0 ms |
| 10, 50, 100 changements de route / Route changes | 4 335 116, 4 744 868, 4 848 960 octets JS après collecte / JS bytes after forced collection |
| Nœuds et écouteurs / Nodes and listeners | 506–660 nœuds, 61 écouteurs / 506–660 nodes, 61 listeners |
| Sécurité et repli / Policy and fallback | Aucune violation CSP locale relevée. Réserve absente ignorée, image visible invalide avec repli natif, perte et restauration du contexte simulées / No local CSP violations observed. Missing reserve skipped, invalid foreground falls back, simulated context recovery |

Le banc accélère les transitions de navigation. La hausse de 513 844 octets exige un contrôle plus long. Les intervalles rAF mesurent la cadence du navigateur, sans isoler le coût GPU. Le test des 475 dessins charge les modules sources locaux. Les tests de navigation utilisent le site compilé. Aucun résultat ne vaut qualification d’un téléphone physique ou audit de production.
The harness accelerates navigation transitions. The 513,844-byte increase warrants a longer run. Frame intervals do not isolate GPU time. The 475-draw test loads the local source modules. Navigation exercises the compiled site. Physical phones and production security remain outside this evidence.

F18 · Premier survol de 64 ms depuis la gauche après chargement dans Chrome. Abscisse maximale mesurée sur les dessins de fragments, 18,8 % de la rangée à 390 px et 12,4 % à 1 440 px. Les 8 et 19 icônes sont revenues sans nuage. 505 combinaisons de progression contrôlées dans le domaine. Cache de textures utilisé pour les retours simultanés, puis image originale à l’assemblage.
F18 · First 64 ms hover on the left after load in Chrome. Maximum tile drawing x was 18.8% of row width at 390 px and 12.4% at 1,440 px. All 8 and 19 icons recovered without a cloud. 505 progress combinations tested. Concurrent returns use cached textures until full assembly.

### FP11 · Anneau et flux / Ring and streams

Essais Chrome locaux, 390 et 1 200 px pour les balayages, 800 px pour le survol en pause, 480 px pour le glissement tactile simulé. Le maintien après déplacement de 11 px dans une icône de 36 px produit un anneau. À 19 px du centre le doigt quitte la case et le retour commence. Un appui immobile conserve la marche arrière à 500 ms. Le centre ne comporte aucun élément graphique indépendant. Préserver la rotation pour un futur usage à définir. Avec le profil par défaut, fragmentStaggerMs échelonne les départs individuels. Le rang agit sur le temps de vol. Le test mesure les écarts de progression le long du trajet avant la première arrivée. La dispersion peut rapprocher deux cubes à l’écran.

Local Chrome checks at 390 and 1,200 px for sweeps, 800 px for paused hover, 480 px for simulated touch. Holding after an 11 px drag inside a 36 px icon forms the ring. At 19 px from the centre the pointer leaves the icon and triggers return. A stationary hold rewinds after 500 ms. No standalone centre graphic. Keep the rotating ring for future reuse. With default settings, fragmentStaggerMs staggers individual releases. Rank affects flight time. The test measures gaps in path progress before the first arrival. Scattering can bring two cubes closer on screen.

## Jeu des icônes · Révision E / Icon play · Revision E

Le test E de tests/domain.test.js vérifie le départ bref, le retour immédiat de chaque fragment après le demi-tour et la reprise en cours de trajet. Avec le profil par défaut, le plafond par icône vaut 750 + 4250 × pic^0,9 en ms. La durée individuelle dépend ensuite de la progression et du rang. Un balayage très bref atteint un pic de 0,16 et se termine en environ 2,12 s, inertie comprise.

The E test covers brief bursts, immediate return after turning and re-entry. The default per-icon ceiling is 750 + 4250 × peak^0.9 ms. Individual timings also depend on phase and rank. A brief sweep peaks at 0.16 and settles in about 2.12 s including inertia.

| Priorité / Priority | Travail restant / Remaining work | Critère / Acceptance |
|---|---|---|
| 1 | Difficulté et fluidité / Difficulty and smoothness | Balayer toute la ligne puis faire des allers-retours sur 7 à 19 icônes. Vérifier la difficulté de maintien, les demi-tours et les marges sur téléphone / Verify sustained play, turns and phone margins with 7 to 19 icons. |
| 2 | Prise au vol · Essai sur téléphone / Grip on physical phone | Contrôler la visibilité sous le doigt, la trajectoire aux bords et le lancer / Check finger occlusion, edge motion and throw. |
| 3 | F05–06, F08, F12–13, F15, F21–22, F26–27 | Contrôler les transitions, la prise des cubes en bordure, le défilement, le stylet, la lecture vocale et les performances réelles / Check transitions, edge grips, scrolling, pen, screen reader and device load. |
| 4 | F10 · Enchaînements / Combos | Apprécier visuellement chaque palier en jeu libre / Review each level visually during free play. |
| À valider / Approval needed | F11, F14 et anneau / F11, F14 and ring | Nouveaux effets, palier 21, indices de découverte, usage futur de l’anneau / New effects, level 21, hints and future ring use. |

## Lot A de la revue du jeu / Gameplay review, batch A

F39 · Dans tests/input.test.js, quatre cases et graine 17. Aux images 100, 140, 170, 210, 250 et 284, comparer à temps nul les coordonnées des fragments et les libellés, puis vérifier les quatre identités après retour. Le geste conserve les voisins sur leur trajectoire automatique. Seule la cible rejoint la trajectoire manuelle sur 240 ms. Vérifier également la perception sur appareil physique.

F39 · Four slots, seed 17. Compare coordinates and labels without advancing time at frames 100, 140, 170, 210, 250 and 284, then verify all four identities after settlement. Neighbours keep their automatic geometry. Only the target transitions to manual flight over 240 ms. Physical review remains open.

F40 · Lecture ou pause initiale, retour partiel ou complet, aucune commande ou commande Lecture, Pause ou Arrêt. La dernière commande explicite prime. / Initial playback or pause, partial or full reverse, no command or Play, Pause or Stop. The latest explicit command wins.

[Bilan de recette des lots B à D / B–D acceptance report](results.md)

## Lot E · Contrôles de livraison / Distribution checks

[Recette E](results.md) · [Contrôles automatisés](../tests/distribution.test.js). FC12, FC23, FC27, FC32, FC33, FC36 et FC37. Comparer les sources du moteur, la copie du site et le manifeste avant diffusion. Q03 reste partiel pour le catalogue détaillé et la hiérarchie. Les extensions d’API restent à valider.

Compare engine sources, site copy and manifest before distribution. Q03 remains partial for catalogue detail and configuration hierarchy. API extensions still require approval.

## Développement, qualité et publication / Development, quality and publication

Les branches de travail restent libres pour les essais. Les contrôles automatisés renseignent la recette et Q06 reste obligatoire pour la validation. Un résultat favorable ne donne aucune autorisation de publication. L’envoi sur GitHub, la fusion et la diffusion d’une version nécessitent un accord explicite couvrant ces opérations.

Development branches remain open for experiments. Automated checks inform acceptance and Q06 remains mandatory for sign-off. Passing checks do not authorize publication. Pushing to GitHub, merging and distributing a release require explicit approval covering those operations.

## G0-11 · GitHub Actions

[Workflow](../.github/workflows/quality.yml) · [Contrôle du paquet](../scripts/verify-package.mjs)

Sur les demandes de fusion vers main, les mises à jour de main et le lancement manuel, exécuter les tests sous Node 22 et 26. Vérifier le contenu et les empreintes des fichiers du paquet hors ligne. Permissions de lecture. Aucune publication automatique. La qualification graphique Q06 et le poids du module compilé restent contrôlés dans le site PN. Le premier passage sur GitHub reste à vérifier après envoi.

Run the suite under Node 22 and 26 on pull requests targeting main, pushes to main and manual dispatch. Verify the offline package inventory and file digests. Read-only permissions, no automatic publication. The PN site retains Q06 browser checks and compiled size monitoring. Confirm the first hosted run after pushing.

## G0 · 0.1.0-alpha.1

| Étape / Step | Périmètre / Scope |
|---|---|
| G0-01–03 | Inventaire, historique, contrôle ciblé des données privées / Inventory, history, targeted privacy checks |
| G0-04–09 | Exclusions Git, guides FR et EN, journal, sécurité, contribution, identité graphique / Git exclusions, bilingual guides, changes, security, contribution and branding |
| G0-10–11 | Version alpha et recette en lecture seule. Exécution hébergée à vérifier après envoi / Alpha metadata and read-only workflow. Hosted run pending upload |
| G0-12–14 | Copie Git locale propre, tests, empreintes des archives et commits locaux / Clean local Git copy, tests, archive digests and local commits |
| G0-15–17 | En attente d’autorisation. Envoi, demande de fusion, fusion, tag et publication / Awaiting approval. Push, pull request, merge, tag and release |

Les mesures du lot E restent celles du moteur avant préparation documentaire. Les archives de travail restent hors du dépôt. Le bilan local de G0 précise le commit testé et les empreintes des archives.

Batch E measurements describe the engine before release documentation. Working archives stay outside the repository. The local G0 report identifies the tested commit and archive digests.

## Reprise / Next review

1. Refaire F05, F06, F08 et F12 sur téléphone et stylet, puis F13 avec lecteur d’écran / Repeat on hardware, then with a screen reader.
2. Examiner les objets retenus après une session longue et comparer le rendu complet si nécessaire / Inspect retained objects over longer sessions and compare full renderers if needed.
3. Vérifier la CSP déployée et la publication des sources lors de la mise en ligne / Verify deployed CSP and corresponding sources on release.
4. Recueillir une décision sur F11 et F14 avant tout nouvel effet / Obtain approval before adding effects or hints.

## Alpha.3 · FP12 · AMDEC / FMEA

| Risque / Risk | Prévention et contrôle / Mitigation and check |
|---|---|
| F46 · Réservé / Reserved | Évolution différée, hors FP12 / Deferred work outside FP12 |
| F47 · Contact anticipé / Premature trigger | Cellules visibles et position des fragments / Visible cells and fragment positions |
| F48 · Traversée manquée / Missed sweep | Segments continus dans les deux sens / Continuous segments both ways |
| F49 · Redémarrage orbital / Repeated starts | Contact maintenu et tolérance de 96 ms / Sustained contact with 96 ms grace |
| F50 · Trop de cibles / Excess targets | Une ou deux en progression directe / One or two driven targets |
| F51 · Doublons / Duplicates | Exclusion des sources de la prise / Exclude captured sources |
| F52 · Perte du nuage / Lost cloud | Progression locale et groupe stable / Local time and stable membership |
| F53 · Déclenchement en pause / Unexpected paused input | Quatre modes testés / Four modes tested |
| F54 · Charge / Load | Préfiltrage et niveau de détail / Broad phase and adaptive quality |
| F55 · Permutation / Swap | Transfert à la pose visible avant et après le milieu / Visible handover on both sides |
| F56 · Interférence / Interference | Q06 natif et Vue / Native and Vue Q06 |

Cotation terrain à compléter. Absorption, influence directionnelle et collisions physiques différées. / Field scoring pending. Absorption, directional bias and physical collisions deferred.

## Alpha.4 · FP13 · AMDEC / FMEA

Cette évolution remplace l’exclusion globale F51 par une réservation individuelle. / Per-cell ownership supersedes the blanket exclusion in F51.

| Risque / Risk | Maîtrise et preuve / Mitigation and evidence |
|---|---|
| F57 · Doublon / Duplicate | Masque et dessin exclusif par cellule / Mask and single draw per cell |
| F58 · Logo complet prématuré / Early full logo | Plages assemblées testées pendant la restitution / Landed runs tested during return |
| F59 · Source bloquée / Blocked source | Deux passages avant et après permutation / Repeated passes on either side of swap |
| F60 · Fragment orphelin / Orphan | Nettoyage des retours et reprise en vol / Return cleanup and re-grab |
| F61 · Mauvaise destination / Wrong destination | Verrouillage de l’ordre visible / Visible order held |
| F62 · Saut à la réentrée / Re-entry jump | Origine courante et règles F18 / Current pose and F18 rules |
| F63 · Case durablement vide / Stale hole | Libération individuelle et retour complet / Per-piece release and full rebuild |
| F64 · Redimensionnement / Resize | Destination recalculée ou remontage contrôlé / Live destination or controlled remount |
| F65 · Charge graphique / Rendering cost | Plages de cellules et qualification du site / Tile runs and site qualification |
| F66 · Concurrence / Overlap | Priorité de la prise, masques locaux et Q06 / Capture priority, local masks and Q06 |

Cotation terrain à compléter. Le dépôt volontaire et l’attraction magnétique restent différés. / Field scoring pending. Selective drop and magnetic attraction remain deferred.

## Alpha.5 · FP14–15 · AMDEC / FMEA

| Risque / Risk | Réponse et contrôle / Mitigation and check |
|---|---|
| F67 Retour trop rapide / Short flight | Minimum 987 ms, FP14 |
| F68 Retour interminable / Long flight | Maximum 4181 ms, FP14 |
| F69 Prise tardive / Late pickup | Pression immédiate / Immediate press |
| F70 Prise trop large / Broad catch | Rayon distinct du groupe / Separate catch radius |
| F71 Passage manqué / Miss | Segment balayé / Swept segment |
| F72 Sortie / Escape | Centre borné au canevas / Centre clamped to canvas |
| F73 Courbe excessive / Excessive curve | Déviation limitée / Bounded offset |
| F74 Défilement / Scroll | Réservation révocable / Revocable touch reservation |
| F75 Doublon / Duplicate | Identité unique et masque / Unique key and mask |
| F76 Mauvaise cible / Wrong target | Cellule courante / Live destination |
| F77 Gel du groupe / Group freeze | Horloges indépendantes / Independent clocks |
| F78 Surcharge / Overhead | Profilage PN et gzip / PN profiling and gzip |
| F79 Saut / Jump | Pose affichée et compensation / Displayed pose and compensation |
| F80 Temps mort / Stall | Phases incluses et test de progression / Inclusive phases and progress test |

I1–I6 · Recette locale dans [results.md](results.md). Cotation terrain et essai sur appareil physique à compléter. Absorption, score, collisions physiques et Studio restent différés. / Local evidence in results.md. Field scoring and physical device checks pending. Absorption, scoring, physical collisions and Studio remain deferred.

## J10 · 0.1.0-alpha.6 · FC41

[Qualification FR](qualification.fr.md) · [Qualification EN](qualification.en.md)

F81–F88 concernent FP16, F89–F92 concernent FP17. FC41 s’applique aux deux séries. L’impact détermine la priorité de recette en l’absence de fréquences terrain. / F81–F88 cover FP16, F89–F92 cover FP17. FC41 applies to both. Impact drives test priority pending field frequency data.

| AMDEC / FMEA | Défaillance et effet / Failure and effect | Prévention et détection / Prevention and detection |
|---|---|---|
| F81 | Premier dessin impossible, rangée vide / Failed first paint leaves an empty row | Activer après succès. Tester contexte absent et premier dessin en échec / Activate after success. Test missing context and first paint failure |
| F82 | Découpes SVG répétées, perte de contexte possible / Repeated SVG crops may trigger context loss | Découper le raster. Compter les appels SVG à neuf arguments sur le Canvas principal / Crop the raster. Count nine-argument SVG calls on the main canvas |
| F83 | Ancienne texture après remplacement / Stale texture after source change | Comparer la source résolue, recalculer le profil et invalider la planche / Compare the resolved source, refresh the profile and invalidate the sheet |
| F84 | Multiplication des surfaces et pression mémoire / Surface growth and memory pressure | Réutiliser la surface par image et par scène. Compter allocations et images séparément / Reuse a surface per image per scene. Count allocations and images separately |
| F85 | Perte en jeu, capture bloquée ou icônes cachées / Loss during play leaves capture stuck or icons hidden | Libérer le geste, rétablir les libellés, vérifier les SVG et la pause / Release the gesture, restore labels, check SVG visibility and pause |
| F86 | Erreur de dessin répétée, écran instable / Repeated draw errors cause flicker | Après montage, arrêter le rendu défaillant et tester l’absence de relance / After mount, park the failed renderer and test for retries |
| F87 | Pertes rapprochées, boucle de reprise / Repeated losses cause a recovery loop | Tester les deux côtés de la fenêtre de 30 s et le maintien du repli / Test both sides of the 30 s window and sustained fallback |
| F88 | Incident propagé à la scène voisine / Failure propagates to a neighbouring scene | Vérifier Q06 dans les deux sens, y compris après remontage / Check Q06 both ways, including after remount |
| F89 | Retour trop transparent, impression d’arrêt / Faint return looks stalled | Mesurer l’opacité à mi-course et comparer les mêmes images / Check midpoint opacity and compare matching frames |
| F90 | Premières faces coupées en bas / First faces clipped at the lower edge | Borner la course et examiner la dernière ligne de pixels / Bound travel and inspect the bottom pixel row |
| F91 | Un cube détourne le balayage en pause / A cube intercepts a paused sweep | Marge commune. Vérifier les quatre cibles aux images 100 et 210 / Use a shared margin. Check four targets at frames 100 and 210 |
| F92 | Régression des trajectoires ou du rythme / Trajectory or cadence regression | Comparer départs et glissements à deux densités. Suivre séparément les ralentissements longs / Compare departures and sweeps at two densities. Track long stalls separately |

R-J9-01 · Surveillance différée des intervalles longs, cause inconnue. Aucun blocage de J10. / Long intervals remain on watch, cause unknown. No J10 blocker.

La distribution et les ressources graphiques des intégrateurs sont suivies séparément. / Distribution and host artwork are tracked separately.

## FP18

Alpha.7 · K1–K10 · FC42 · [Français](continuity.fr.md) · [English](continuity.en.md)

| AMDEC / FMEA | Risque / Risk | Contrôle / Control | Référence / Reference |
|---|---|---|---|
| F93 | Blocage des cubes libres / Frozen free cubes | Prise de 33,6 s / Hold for 33.6 s | tests/input.test.js |
| F94 | Retour interrompu / Interrupted return | Six cases complètes sur sept / Six complete slots out of seven | tests/input.test.js |
| F95 | Pause involontaire / Accidental pause | Contrôler la commande / Check playback intent | tests/input.test.js |
| F96 | Texture remplacée / Replaced texture | Comparer les ordres / Compare layouts | tests/input.test.js |
| F97 | Cellule dupliquée / Duplicate cell | Vérifier le masque / Check cell mask | tests/input.test.js |
| F98 | Orbite résiduelle / Stray orbit | Restituer et recompter / Release and recount | tests/input.test.js |
| F99 | Saut à la reprise / Resume jump | Comparer les centres / Compare centres | tests/input.test.js |
| F100 | Temps accumulé / Time debt | Reprendre sans rattrapage / Resume without catch-up | tests/input.test.js |
| F101 | Fuite entre instances / Cross-instance leak | Q06 dans les deux sens / Q06 both ways | check-motion-isolation.mjs |
| F102 | Surcharge / Overload | Cadence et repos / Cadence and idle | results.md |
| F103 | Explosion altérée / Burst regression | Comparer les départs / Compare departures | tests/geometry.test.js · results.md |
| F104 | Étirement modifié / Changed stretching | Comparer les vols / Compare flight | tests/geometry.test.js · results.md |
| F105 | Permutation en pause / Swap during pause | Maintenir les cases / Lock slots | tests/input.test.js |
| F106 | Retour collectif / Collective return | Balayage partiel / Partial sweep | tests/input.test.js |
| F107 | Retour fantôme / Ghost return | Relire après reconstruction / Resume after reassembly | tests/input.test.js |
| F108 | Reprise interrompue / Interrupted resume | Achever les voisins / Finish neighbours | tests/input.test.js |
| F109 | Capture involontaire / Accidental capture | Annuler le tactile provisoire / Cancel provisional touch | tests/input.test.js |
| F110 | Bord tronqué / Clipped edge | Contrôler les deux densités / Check both densities | tests/geometry.test.js · results.md |
| F111 | Départ excessif / Excessive edge burst | Conserver la courbe / Preserve curve | tests/geometry.test.js · results.md |
| F112 | Chevauchement dense / Dense overlap | Balayer 19 cases / Sweep 19 slots | tests/input.test.js |
| F113 | Voisin déplacé / Moved neighbour | Comparer les poses / Compare poses | tests/input.test.js |
| F114 | Relance au lâcher / Release restarts playback | Vérifier la pause / Assert paused | tests/input.test.js |

## FP19

Alpha.8 · J11.3–J11.12 · FC43 · [Français](distribution.fr.md) · [English](distribution.en.md)

| AMDEC / FMEA | Risque / Risk | Contrôle / Control |
|---|---|---|
| F115 | Version différente / Wrong version | Comparer package.json et référence / Compare package.json and reference |
| F116 | Mauvais tag / Wrong tag | Vérifier le commit ciblé / Verify target commit |
| F117 | Archive incomplète / Missing file | Inventaire exact / Exact inventory |
| F118 | Fichier étranger / Unexpected file | Refuser tout ajout / Reject extra paths |
| F119 | Fins de ligne / Line endings | LF et objets Git / LF and Git blobs |
| F120 | ZIP et TGZ divergents / Different packages | Comparer les huit fichiers / Compare eight files |
| F121 | Reconstruction différente / Rebuild drift | Comparer les cinq sorties / Compare five outputs |
| F122 | Référence altérée / Altered reference | Valider indépendamment le commit / Independently approve the commit |
| F123 | Modification locale / Local edit | Contrôle de compilation PN / PN build check |
| F124 | Échec ignoré / Ignored failure | Vérifier les deux tâches sur main / Check both jobs on main |
| F125 | Publication involontaire / Accidental release | Workflow en lecture seule / Read-only workflow |
| F126 | Divulgation / Disclosure | Revoir la liste et les contenus / Review inventory and contents |
| F127 | Téléchargement divergent / Different download | Comparer les empreintes après publication / Compare digests after release |
| F128 | Surcoût client / Client overhead | Comparer les modules et le paquet compilé / Compare modules and bundle |

## L1–L12 · Alpha.9 · Fibonacci

- L1–L3 · L’étude F5 demandait une activation volontaire. Aucun composant animé antérieur retrouvé dans Git. Conserver les cinq SVG, y compris au second incident Canvas. / F5 required opt-in playback. No historical animated component was found in Git. Retain all five SVGs even after repeated canvas loss.
- L4–L6 · `orderedCycle` désactivé par défaut. Activé pour Fibonacci, il exclut la réserve, conserve les cases et échelonne les arrivées selon l’ordre du DOM. / Off by default. When enabled for Fibonacci it ignores the reserve, keeps slots fixed and staggers landings in DOM order.
- L7–L9 · Jeu libre explicite, défilement vertical et zoom disponibles. Suspendre hors écran, détruire au démontage et en mouvement réduit. Vérifier Q06 dans les deux sens. / Explicit free play, vertical scrolling and zoom. Park offscreen and destroy on unmount or reduced motion. Check Q06 in both directions.
- L10–L12 · [Recette / Checks](results.md). Garder la timeline et les effets supplémentaires des commandes pour plus tard. / Timeline and extra control effects remain deferred.

## L13–L22 · Alpha.9 · Fibonacci

- L13–L15 · Palette de quatre couleurs validée et figée, propre à chaque instance. / Validate and freeze four colors per instance.
- L16–L18 · Risques de fragments noirs, de variation de couleur lors des changements de détail et de résidu à la pose. Conserver la dominante par case et fragment et restaurer le SVG. / Prevent dark fragments, LOD hue changes and landing artifacts with stable per-fragment hues and source restoration.
- L19–L20 · Amplitude et durée réglées dans la scène Fibonacci du site. / Scope amplitude and timing to the host's Fibonacci scene.
- L21–L22 · Vérifier les bords, les commandes, la réduction des animations et les trajectoires de la Home. / Check edges, controls, reduced motion and Home paths.

## M9–M16 · Surfaces au défilement / Scroll surfaces

- M9–10 · Destination ponctuelle ou ligne basse. Défilement natif et progression réversible. / Point or bottom line. Native scrolling and reversible progress.
- M11–13 · Cartes non imbriquées, texture locale, budget commun et cinq niveaux de détail. / Non-nested cards, local texture, shared budget and five detail levels.
- M14–15 · Restitution HTML, réduction des animations, sélection et isolation. / Restore native HTML on rest, reduced motion and selection. Check isolation.
- M16 · Comparer la géométrie et la taille du module avec le prototype, puis contrôler le premier défilement sur mobile physique et Safari. / Compare geometry and module size against the prototype, then check cold scrolling on physical devices and Safari.
