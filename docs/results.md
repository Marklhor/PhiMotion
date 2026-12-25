# PhiMotion · Recette locale / Local qualification

## M9–M16 · Surface Motion · Local

- Sur la base de `4f3d989`, les 20 200 poses (50 cellules × 101 instants × 2 attractions × 2 formats) concordent avec `483dae8` et le moteur de l’alpha.9. Le fichier `src/surfaces.js` seul, compressé avec gzipSync sous Node 26, passe de 4 678 à 4 921 octets. Les modules existants du moteur restent inchangés.
- Edge 159 sous Windows, sans interface. `tests/surfaces.html` vérifie le défilement dans les deux sens, le dessin, le retour HTML et une perte simulée du contexte Canvas. Formats testés 1280×800, 390×844, 320×568 et 844×390, plus 390×844 avec mouvement réduit. Le risque R-M16-01 de latence au premier défilement reste à mesurer sur mobile physique et Safari.
- On top of `4f3d989`, all 20,200 poses (50 cells × 101 samples × 2 attractions × 2 layouts) matched `483dae8` with the alpha.9 engine. Node 26 gzipSync measured 4,678 vs 4,921 bytes for `src/surfaces.js` alone. Existing engine modules are unchanged.
- Windows headless Edge 159 passed `tests/surfaces.html` at 1280×800, 390×844, 320×568 and 844×390, plus reduced motion at 390×844. Checks covered scrolling both ways, drawing, HTML restoration and simulated Canvas loss. Cold scroll latency on physical mobile devices and Safari remains open (R-M16-01).

## 0.1.0-alpha.9 · L13–L22 · Local

- 178 tests moteur, 138 tests PN. Q06 natif et Vue. Les commandes Canvas suivies et les pixels échantillonnés de la Home restent identiques aux densités 1 et 2, en automatique et au glissé. Module gzipSync de 18 731 octets (+149).
- 178 engine tests, 138 PN tests. Native and Vue Q06. Tracked Canvas calls and sampled Home pixels match at DPR 1 and 2 for autoplay and swipes. gzipSync module size 18,731 bytes (+149).
- Fibonacci sous Chrome et Edge 159 à 320 et 1 366 px, tactile émulé. Firefox 162 reprend avec 41 rafraîchissements en 700 ms en comptant les effacements du canevas, les faces unies ne sollicitant pas drawImage. Chrome, 360 intervalles, p95 de 16,8 ms. Repli SVG contrôlé. Safari, appareils physiques et surveillance longue durée restent ouverts.
- Fibonacci in Chrome and Edge 159 at 320 and 1366 px with emulated touch. Firefox 162 resumed with 41 canvas clears in 700 ms. Solid faces can skip drawImage. Chrome, 360 intervals, p95 16.8 ms. SVG fallback verified. Safari, physical devices and long runs remain open.

## 0.1.0-alpha.9 · L1–L12 · Local

- 177 tests Node et 138 tests PN. Q06 natif et Vue. Sur Home, géométrie identique à 320, 390 et 1 366 px. Aucun écart sur les commandes Canvas suivies et les pixels échantillonnés des scénarios de référence aux densités 1 et 2. Module gzipSync de 18 582 octets.
- 177 Node and 138 PN tests. Native and Vue Q06. Home geometry unchanged at 320, 390 and 1366 px. No differences in tracked Canvas calls or sampled pixels for reference scenarios at DPR 1 and 2. gzipSync module size 18,582 bytes.
- Chrome et Edge 159 sous Windows, tactile émulé. Firefox 162 sans interface graphique. Activation, pause, jeu, reprise, sortie de fenêtre et changement de route. Chrome, 360 intervalles, p95 16,8 ms. À 20, 40 et 60 retours après stabilisation, un canevas, 1 059 nœuds et 73 écouteurs. Perte de contexte simulée puis repli SVG vérifié. R-J9-01, Safari et essais physiques restent ouverts.
- Chrome and Edge 159 on Windows with emulated touch. Headless Firefox 162. Activation, pause, game mode, resume, offscreen and route changes. Chrome, 360 intervals, p95 16.8 ms. After settling at 20, 40 and 60 returns, one canvas, 1,059 nodes and 73 listeners. Simulated context loss and SVG fallback verified. R-J9-01, Safari and physical devices remain open.

## 0.1.0-alpha.8 · J11 · Candidate locale / Local candidate

[Procédure](distribution.fr.md) · [Procedure](distribution.en.md) · [AMDEC / FMEA](roadmap.md#fp19)

- J11.3–7 · Tests hors ligne des ZIP et du TGZ, chemins, doublons, liens, inventaire et contenu. La comparaison binaire concerne le même environnement de fabrication.
- J11.3–7 · Offline ZIP and TGZ checks cover paths, duplicates, links, inventory and contents. Binary comparison assumes the same build environment.
- J11.8 · PN conserve la référence publiée alpha.7. 134 tests réussis, Q06 dans les deux sens en natif et Vue. Module gzipSync de 18 517 octets. Les quatre sources de la candidate sont identiques.
- J11.8 · PN retains the published alpha.7 reference. 134 tests passed, native and Vue Q06 both ways. gzipSync bundle size 18,517 bytes. All four candidate modules are identical.
- J11.9–12 · Workflow en lecture seule, exécution distante en attente. / Read-only workflow, remote checks pending.

## 0.1.0-alpha.7 · K1–K10 · 2026-12-17

[Continuité](continuity.fr.md) · [Continuity](continuity.en.md) · [AMDEC / FMEA](roadmap.md#fp18)

| Contrôle / Check | Résultat local / Local result |
|---|---|
| Moteur / Engine | 175/175 · node --test |
| Site PN · copie isolée / isolated snapshot | 129/129 · build · test:motion · Q06 natif et Vue, deux sens / native and Vue both ways |
| Prise / Grip | 1 cellule, 7 icônes, 2 en réserve, 2100 × 16 ms. Cases complètes avant / après correction · Complete slots before / after fix · 5 → 6 |
| Balayage / Sweep | 19 cases, deux sens, souris et tactile simulé / slots, both directions, mouse and emulated touch |
| Alpha.6 → alpha.7 | Chrome Canvas logiciel / software · DPR 1 & 2 · 355 images manuelles + 550 automatiques par densité / manual + automatic frames per density · 0 écart de commandes suivies / logged command differences · 0 écart sur les échantillons de pixels / sampled pixel differences |
| Intégration / Integration | 320–1440 px · 7–19 cases sur une ligne / slots on one row · 40 SVG · 475 dessins de fragments au pic / peak tile draws · p95 17 ms · 0 violation CSP observée / observed |
| 100 navigations / route changes | 47 documents · 1484 nœuds / nodes · 65 écouteurs / listeners · tas JS / heap 4 597 120 → 5 086 480 octets / bytes |
| Module de production / Production chunk | 46 232 octets / bytes · gzipSync 18 517 · cible / target 15 Ko · vigilance / watch 20 Ko |

Chrome 159, essai complémentaire sur la version intermédiaire avant le dernier ajustement de Pause pendant la prise. Quatre fenêtres de 45 s, lecture puis deux pauses puis lecture. 59,93 à 60 images/s en lecture, aucun dessin de fragment détecté en pause au repos. Intervalle maximal 66,7 ms. Les mesures mémoire et la durée ne permettent pas d’exclure une fuite lente ou une récidive de R-J9-01.

Chrome 159, additional run on the intermediate build before the final pause-during-grip adjustment. Four 45 s windows, playing, paused twice, then playing. 59.93–60 fps during playback, no tile draws detected at paused idle. Maximum interval 66.7 ms. Memory samples and duration cannot rule out a slow leak or recurrence of R-J9-01.

## 0.1.0-alpha.6 · J7–J10

[Résultats et limites](qualification.fr.md) · [Results and limits](qualification.en.md)

## 0.1.0-alpha.5 · Historique / Historical record

17 décembre 2026 · Marklhor · MPL-2.0 · Candidate locale sans tag / Untagged local candidate

## Français

- I1 et I3 · Les archives extraites des alpha.4 et alpha.5 produisent 12 images PNG identiques sur le geste de référence dans Chrome à horloge contrôlée. Dix vues distinctes et retour à l’état initial. La comparaison couvre l’explosion et l’étirement hors transport.
- I2 · Le site PN active fragmentReturn. Durée de 987 à 4 181 ms de simulation, selon la distance et la pièce. Les phases de 233 et 377 ms sont incluses. Le moteur générique conserve par défaut la restitution historique.
- I4 · Dans une scène de sept icônes en pause avec jeu libre, sept cubes JavaScript sont relâchés. Une nouvelle prise après 688 ms en récupère deux à la souris et quatre au tactile émulé. Les autres poursuivent leur retour. À la fin, sept textures assemblées et aucun fragment. Sous pan-y, le geste vertical a fait défiler la page de 65 px. Les simulations couvrent aussi l’attente sur la trajectoire, 50 reprises, la déviation pendant la réservation, la pause classique et la reprise de lecture.
- I5 · 159 tests moteur réussis sous Node 26 et 101 tests du site. Couverture des lignes, branches et fonctions de 96,67 %, 91,58 % et 92,55 %. Q06 dans les deux sens en natif et sous Vue. Une rangée aux sept largeurs de 320 à 1 440 px. Mouvement réduit, récupération simulée du contexte et repli HTML contrôlés. Aucune violation de la politique de sécurité locale observée.
- Module de 45 382 octets, gzip Node de 18 187 octets (+1 236), gzip Vite de 18,32 ko et Brotli de 16 521 octets. Dépassement de la cible de 2 187 octets et marge de 1 813 octets avant le seuil de vigilance.
- Sur 19 icônes, jusqu’à 475 dessins de fragments, 60 i/s en qualité ultra, intervalles p50 de 16,7 ms et p95 de 16,9 ms. Sur 100 changements de route, les trois relevés indiquent 66 écouteurs, 664 nœuds et 22 documents. Mémoire JS après collecte de 4 478 532, 4 896 308 puis 4 922 404 octets. Cette série ne suffit pas pour statuer sur l’endurance.
- I6 · Documentation bilingue, FP14–15, INV-R01–10, AMDEC F67–80 et UML. La validation sur appareil physique, le ressenti du joueur, Node 22 et les contrôles distants restent ouverts. Aucune publication.

## English

I1–I3 · All 12 reference PNGs from the extracted alpha.4 and alpha.5 packages matched in fixed-clock Chrome, including the burst and stretch outside transport. Ten distinct frames and full return to rest. PN enables the optional 987–4,181 ms flight including its 233 and 377 ms phases.

I4 · In paused free play, a new press after 688 ms caught two of seven JavaScript pieces with the mouse and four with emulated touch. The other pieces continued home. All seven icons assembled with zero remaining fragments. Vertical panning scrolled by 65 px. Simulations include waiting on the path, 50 re-grabs, touch cancellation, ordinary pause and resumed playback.

I5–I6 · 159 engine tests on Node 26 and 101 site tests passed. Line, branch and function coverage reached 96.67%, 91.58% and 92.55%. Bidirectional native and Vue Q06 checks passed. Seven widths from 320 to 1,440 px retained one row. Reduced motion, simulated context recovery and HTML fallback checked. No observed local CSP violations. Compiled module 45,382 bytes, Node gzip 18,187 (+1,236), Vite gzip 18.32 kB, Brotli 16,521. Target exceeded by 2,187 bytes with 1,813 bytes remaining to the warning level. Local 19-icon run reached 475 tile draws and 60 fps with 16.7/16.9 ms median/p95 frame intervals. Across 100 route changes three readings showed stable counts of 66 listeners, 664 nodes and 22 documents. Post-GC JS heap rose from 4,478,532 to 4,922,404 bytes. Longer endurance, hardware touch, play feel, Node 22 and remote checks remain open. No publication.

---

# PhiMotion 0.1.0-alpha.4 · Recette locale / Local qualification

17 décembre 2026 · Marklhor · MPL-2.0 · Candidate locale sans tag / Untagged local candidate

## Français

FP13 remplace la protection de la source entière. En lecture et en jeu libre, le nuage peut déclencher une nouvelle décomposition de sa propre icône. Chaque pièce tenue ou en restitution reste exclue du dessin assemblé. La pause classique conserve la pose de départ. Le site PN utilise le réglage cloudInteraction.enabled déjà présent en alpha.3.

- 146 tests du moteur réussis sous Node 26. Couverture de 96,45 % des lignes, 91,15 % des branches et 92,70 % des fonctions. Les 97 tests du site passent également.
- Contrôles sur les cellules absentes, cinq emplacements transparents, la reprise en vol, plusieurs textures, le nettoyage et les passages successifs avant et après permutation. Le scénario de pause classique retrouve ses coordonnées suspendues.
- En Chrome sur sept images locales avec horloge contrôlée, la souris puis un appui tactile émulé ont transporté sept pièces de JavaScript. Deux passages ont déclenché les départs. Les 18 pièces disponibles sont revenues entre les passages. Après libération, les sept images sont complètes. L’essai tactile synchronise les événements du navigateur avant chaque avance de simulation.
- Les douze images du geste de référence sont identiques au pixel près entre les paquets alpha.3 et alpha.4 extraits, option activée. La référence numérique à onze instants est également respectée.
- Compilation du site en copie isolée, Q06 dans les deux sens en natif et sous Vue, sept largeurs de 320 à 1 440 px sur une seule rangée, mouvement réduit, contexte simulé et repli HTML contrôlés. Aucune violation de la CSP locale de contrôle observée.
- Module de 41 585 octets. Gzip Node de 16 951 octets (+469), Brotli de 15 425 octets et gzip Vite de 17,06 ko. Écart de +1 951 octets avec la cible et marge de 3 049 octets avant le seuil de vigilance.
- Qualification locale sur 19 images, jusqu’à 475 dessins de fragments, qualité ultra à 60 i/s, p50 de 16,7 ms et p95 de 17,1 ms. Sur 100 changements de route, les trois relevés indiquent 66 écouteurs, 664 nœuds et 22 documents. Mémoire JS après collecte de 4 436 552, 4 865 532 et 4 902 716 octets. Le nombre d’écouteurs observé est supérieur aux 61 de la précédente recette et stable sur cette série. Ces données seules ne permettent pas de conclure sur l’endurance.

Restent hors de cette recette les téléphones physiques, l’évaluation humaine du jeu, Node 22 et les contrôles distants. La restitution rejoint la pose courante de la cellule. Lors d’un changement de capacité, le site recrée la scène assemblée. Le dépôt volontaire et l’attraction magnétique sont différés.

## English

FP13 supersedes whole-source protection. During playback and free play the cloud can trigger its own icon. Held and returning pieces remain excluded from assembled drawing. Ordinary pause preserves the original suspended pose. The PN site uses the existing alpha.3 cloudInteraction.enabled setting.

- Node 26 passed 146 engine tests with 96.45% line, 91.15% branch and 92.70% function coverage. All 97 site tests passed.
- Checks cover missing cells, five transparent slots, mid-return re-grab, multiple textures, cleanup, repeated passes before and after a swap, and restored coordinates in ordinary pause.
- Chrome with seven local images and controlled time tested mouse and emulated touch transport of seven JavaScript pieces. Two passes triggered bursts and the 18 available cells returned between passes. Release restored all seven images. Touch events were dispatched before advancing simulated time.
- Twelve reference frames matched pixel for pixel between unpacked alpha.3 and alpha.4 packages with contact enabled. The eleven numerical checkpoints also matched.
- The isolated build, native and Vue Q06 checks in both directions, seven widths from 320 to 1,440 px on one row, reduced motion, simulated context recovery and HTML fallback passed. No local test CSP violations were observed.
- Dynamic module size was 41,585 bytes, Node gzip 16,951 (+469), Brotli 15,425 and Vite gzip 17.06 kB. Node gzip exceeded the target by 1,951 bytes and remained 3,049 bytes below the warning threshold.
- On 19 images with up to 475 fragment draws, the test machine reported Ultra at 60 fps, p50 16.7 ms and p95 17.1 ms. Across 100 route changes all three samples recorded 66 listeners, 664 nodes and 22 documents. Collected JS heap was 4,436,552, 4,865,532 and 4,902,716 bytes. Listener count exceeded the previous 61 but remained stable within this run. Longer monitoring remains useful.

Physical devices, subjective game feel, Node 22 and remote checks remain outside this run. Pieces return to their current cell pose. Capacity changes remount an assembled scene. Selective drop and magnetic attraction remain deferred.

---

# PhiMotion 0.1.0-alpha.3 · Recette locale / Local qualification

17 décembre 2026 · Marklhor · MPL-2.0 · Candidate locale sans tag / Untagged local candidate

## Français

FP12 ajoute les contacts indirects de la proposition E. Le moteur générique conserve cette option désactivée. Le site PN l’active en lecture et en jeu libre, y compris pendant une pause avec jeu libre. En pause classique, la prise laisse les autres icônes intactes. Les icônes sources restent protégées tant que leurs cubes sont tenus. La prise conserve sa composition. Les nouveaux fragments suivent leur propre trajectoire.

- 139 tests du moteur sous Node 26 et 97 tests du site réussis. Couverture du moteur de 96,33 % des lignes, 90,98 % des branches et 92,66 % des fonctions.
- Tests ciblés sur les quatre modes, le maintien tactile simulé, la reprise des retours, la limite de une ou deux cibles, les cellules transparentes, les traversées rapides dans les deux sens, la pause en cours de transport, la permutation et l’arrêt.
- Comparaison Chrome des deux paquets extraits avec l’option active en alpha.3. Les douze images du geste de référence sont identiques à l’alpha.2, y compris l’explosion, l’étirement et le retour. Le contrôle numérique à onze instants de l’alpha.1 reste valide.
- Essai de prise à la souris en Chrome sur sept images locales avec horloge contrôlée. Dans les trois modes actifs, la cible se fragmente puis se reforme avant le lâcher. En pause classique elle reste intacte. Aucune erreur de page relevée pendant cet essai.
- Compilation du site en copie isolée et Q06 réussies dans les deux sens, en natif et sous Vue. Une rangée aux sept largeurs contrôlées de 320 à 1 440 px. Repli HTML, réduction des mouvements et restauration simulée du contexte vérifiés. Aucune violation de la CSP locale de contrôle observée.
- Qualification graphique du site sur 19 images, jusqu’à 475 dessins de fragments, qualité ultra à 60 i/s, p50 de 16,7 ms et p95 de 17 ms. Cette mesure ne garantit pas la cadence d’une prise sur téléphone.
- Module dynamique de 40 234 octets. Gzip Node de 16 482 octets, Brotli de 15 024 octets et gzip Vite de 16,59 ko. Évolution gzip Node de +1 095 octets par rapport à l’alpha.2. Dépassement de la cible de 1 482 octets et marge de 3 518 octets avant le seuil de vigilance.
- Cent changements de route. Trois relevés à 61 écouteurs, mémoire JS après collecte de 4 456 000, 4 791 240 et 4 890 880 octets. Une observation plus longue reste utile.

La zone de contact utilise des cellules 5 × 5 et une enveloppe géométrique des cubes. Le délai de 96 ms limite les redémarrages entre deux passages orbitaux. Les effets d’absorption et l’influence directionnelle sont différés. Il reste à qualifier les sensations de jeu et le toucher sur téléphones physiques. Les essais ne couvrent pas les vérifications distantes ni Node 22.

## English

FP12 adds proposal E, with contact disabled by default in the generic engine. The PN site enables contact during playback and free play, including paused free play. Ordinary pause protects neighbours. Held fragments retain their membership and source icons are protected.

- 139 engine tests on Node 26 and 97 site tests passed. Engine coverage reached 96.33% of lines, 90.98% of branches and 92.66% of functions.
- Checks cover all four modes, simulated touch hold, re-entry, one and two targets, transparent cells, rapid crossings in both directions, mid-grab pause, texture swaps and stop.
- Comparing the two unpacked packages in Chrome with contact enabled in alpha.3 produced identical pixels for all twelve alpha.2 reference frames, including burst, stretch and recovery. The eleven alpha.1 coordinate checkpoints still pass.
- A Chrome mouse grab on seven local images with a controlled clock triggered breakup and recovery before release in all three active modes. Ordinary pause preserved the target. No page errors were observed in that test.
- The isolated site build and bidirectional Q06 checks passed with both native and Vue instances. Seven widths from 320 to 1,440 px retained one row. HTML fallback, reduced motion and simulated context restoration passed with no observed local test CSP violations.
- The 19-image site check reported up to 475 fragment draws at Ultra, 60 fps, p50 16.7 ms and p95 17 ms. This does not predict phone performance during capture.
- Dynamic module size was 40,234 bytes, 16,482 bytes Node gzip, 15,024 bytes Brotli and 16.59 kB Vite gzip. Node gzip increased 1,095 bytes over alpha.2, exceeding the target by 1,482 bytes with 3,518 bytes left before the warning threshold.
- Three samples across 100 route changes showed 61 listeners each. Collected JS heap was 4,456,000, 4,791,240 and 4,890,880 bytes. Longer monitoring remains useful.

Contact approximates the fragment footprint against a 5 × 5 mask. A 96 ms grace period bridges orbital gaps. Absorption and directional bias remain deferred. Human game feel, physical touch devices, remote checks and Node 22 remain unverified.

---

# PhiMotion 0.1.0-alpha.2 · Recette locale / Local qualification

17 décembre 2026 · Marklhor · MPL-2.0 · Candidate locale sans tag ni publication / Untagged local candidate

## Français

Les lots H1 à H6 couvrent la continuité des gestes, la réserve, la robustesse, l’intégration et la préparation hors ligne. Les fonctionnalités futures restent à valider. Les archives de l’alpha.1 restent inchangées.

| Contrôle | Constat |
|---|---|
| Moteur JavaScript avec Node 26.15.0 | 128 tests réussis. Couverture des lignes 95,94 %, branches 90,21 %, fonctions 92,26 %. |
| Site PN dans une copie isolée | 97 tests réussis dans 18 fichiers, compilation de production réussie. Dépendances locales déjà installées recopiées. Aucun dépôt moteur voisin nécessaire. |
| Q06 | Deux instances natives puis deux composants Vue avec rôles inversés, capture, geste extérieur, désactivation et remontage. Comparaisons de pixels réussies dans Chrome avec Canvas logiciel. |
| Référence alpha.1 | Onze relevés des coordonnées arrondies au centième de pixel. Même empreinte. Chrome compare le paquet extrait au tag de référence sur 4 images, 390 px, horloge contrôlée. Image initiale et 9 images en mouvement identiques. Les 2 dernières images diffèrent volontairement. L’éclaircissement résiduel en pause a disparu et la dernière image retrouve exactement celle du départ. |
| Tactile émulé | Dans une page de contrôle avec pan-y et pinch-zoom, un geste vertical défile sans détacher de fragment. Le balayage horizontal extérieur anime la rangée sans défilement. |
| Mise en page | 320, 390, 800, 1 199, 1 200, 1 201 et 1 440 px donnent une rangée de 7, 8, 17, 19, 19, 19 et 19 icônes. Aucun canevas en mouvement réduit. |
| Charge de la candidate | 19 icônes, jusqu’à 475 dessins de fragments, qualité ultra, 60 i/s, p50 de 16,7 ms et p95 de 17,5 ms sur le poste de test. |
| Module dynamique src-BOJcHfCv.js | 36 938 octets, gzip Node 15 387, Brotli 13 969, gzip Vite 15,48 ko. Dépassement de 387 octets de la cible gzip Node. Marge de 4 613 octets avant le seuil de vigilance. |
| 100 changements de route | 61 écouteurs, 660 nœuds et 22 documents aux trois relevés. Mémoire JS après collecte de 4 422 136, 4 750 136 et 4 870 368 octets. Ces relevés seuls ne démontrent pas l’absence de fuite. |
| Robustesse | Échec de montage, erreur du rappel hôte, contexte perdu puis restauré, image invalide et repli HTML contrôlés. Aucune violation de la CSP locale de test observée. |
| Paquet | 8 fichiers contrôlés par empreintes. Quatre sources et licence identiques au site PN. Le manifeste local laisse tag et commit à null en attendant une révision définitive. |

L’endurance de dix minutes sur une version intermédiaire du lot H a couvert 277 séquences de balayage, prise et retour avec 19 images. Un canevas et 17 écouteurs pendant l’essai, zéro de chaque après destruction. Aucune erreur de page. La sélection du premier contact et la fin de la pulsation ont évolué ensuite. La candidate finale a été contrôlée séparément sur les transitions, le rendu et les 100 changements de route.

Restent hors de cette recette les téléphones physiques iOS et Android, l’appréciation humaine de la difficulté, Node 22, les en-têtes HTTP déployés et les contrôles GitHub distants. La copie du site valide l’intégration locale avec ses dépendances disponibles. Elle ne constitue pas un essai d’installation depuis un registre vierge.

## English

H1–H6 cover input continuity, image selection, lifecycle, site integration and offline packaging. New features remain pending. The alpha.1 archives are unchanged.

- Node 26.15.0 passed 128 engine tests with 95.94% line, 90.21% branch and 92.26% function coverage. An isolated site copy using existing dependencies passed 97 tests across 18 files and built successfully without a neighbouring engine checkout.
- Q06 passed in both directions for native pairs and Vue pairs, including outside input, capture, disable and remount. Chrome used software Canvas for pixel comparison.
- Eleven coordinate checkpoints match alpha.1 to 0.01 px. For four images at 390 px under a controlled clock, the extracted package matches the initial frame and nine moving frames exactly. The last two frames intentionally differ as the paused highlight now fades. The final image equals the starting image.
- Chrome touch emulation with pan-y and pinch-zoom preserved vertical scrolling and outside horizontal sweeps. Seven widths from 320 to 1,440 px retained one row of 7 to 19 icons. Reduced motion removed the canvas.
- At 19 icons and up to 475 fragment draws, the test machine reported Ultra at 60 fps, p50 16.7 ms and p95 17.5 ms. The 36,938-byte dynamic module compressed to 15,387 bytes with Node gzip and 13,969 with Brotli. Vite reported 15.48 kB gzip. Node gzip exceeded the target by 387 bytes and remained 4,613 bytes below the warning threshold.
- Across 100 route changes, the three samples held at 61 listeners, 660 nodes and 22 documents. Collected JS heap increased from 4,422,136 through 4,750,136 to 4,870,368 bytes. A longer trend is needed to rule out leaks.
- A ten-minute intermediate H build run completed 277 sweep, capture and return sequences without page errors. One canvas and 17 listeners dropped to zero on destroy. First contact and pulse completion were refined afterwards. The final candidate passed separate visual, transition and navigation checks.
- Fault injection, simulated context recovery, invalid image fallback and local CSP checks passed. The eight package files were verified and the four sources and licence matched the host. Local tag and commit fields remain null until release references exist.
- Physical iOS and Android devices, human assessment of game difficulty, Node 22, fresh registry installation, deployed headers and remote GitHub checks remain unverified.

---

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
