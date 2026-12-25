# PhiMotion · Cahier fonctionnel, cahier technique et suivi AMDEC

Auteur de PhiMotion — Marklhor

[English](requirements.en.md) · [Décisions A à Y](engineering.fr.md) · [43 contraintes et paramètres](PhiMotion-contraintes.fr.md) · [Registre des décisions et invariants](PhiMotion-registre.md) · [AMDEC initiale](PhiMotion-revue.fr.md) · [UML 2](PhiMotion-gestures.puml)

[Alpha.6 · Rendu, résilience et recette](qualification.fr.md)

## CdCF et CdCT du lot du 16 décembre 2026

Le plaisir recherché vient de la possibilité de faire un geste, d’en reconnaître immédiatement l’effet puis de le modifier. Les FP ci-dessous servent à la traçabilité de cette synthèse. Les décisions actées priment sur les pistes de la revue. Les deux annexes d’analyse conservent les observations avant correction.

| Fonction de service | Réponse technique et critère de recette | Risques |
|---|---|---|
| FP01 Lire les compétences | Une rangée mobile, images locales avec alternatives. Lire sans Canvas et avec réduction des mouvements. | F12–14, F45 |
| FP02 Découvrir la scène | Attendre la fin de l’entrée puis 3 s au premier démarrage. Présenter la nouvelle texture après le milieu du cycle et valider le tirage une fois lorsque cette disposition est conservée. | F04–05, Q02 |
| FP03 Jouer à plusieurs vitesses | Parcourir chaque segment dans les deux sens, y compris depuis l’extérieur. Un seul contrôle direct, plusieurs retours. Aucun seuil de vitesse. | F01–02 |
| FP04 Reprendre un mouvement | Au retour sur A, repartir de sa progression. Inertie de 550 ms maximum puis retour individuel de 0,75 à 5 s selon la décomposition. Chaque portion de texture reste à sa place ou suit son cube. Aucun logo complet en transparence pendant un nouveau survol. | F02, F05, F38–39 |
| FP05 Choisir la cible | Le clic simple agit localement. Un second clic proche sur la même case sous 250 ms bascule la lecture. Sortir valide le premier clic. | F01, F03, F42 |
| FP06 Découvrir des récompenses | Répéter des contacts sur une petite rangée. Distinguer visuellement les paliers et vérifier le délai après arrêt. | F10–11, F41 |
| FP07 Sculpter le nuage | Le passage repousse les cubes. Par défaut une prise transporte les fragments seuls. FP12 définit les contacts facultatifs. Même immobiles, souris et doigt entretiennent une orbite, une respiration et une rotation individuelle. La traînée se resserre au repos et le lâcher conserve l’élan. | F06–09, F37, F43–44 |
| FP08 Garder la main | Pause, geste local sur D, retour à la pose de A et B. Le maintien sur une icône inverse sur 3 s puis respecte la dernière commande explicite. | F03, F28–30, F40, Q06 |
| FP09 Réinitialiser | Maintenir la commande de lecture 650 ms ou utiliser Début. Toutes les icônes doivent être entières et la lecture arrêtée. | F13–14 |
| FP10 Rejouer sans rupture | En lecture, relancer le cycle 377 ms après la dernière reconstruction sans modifier la disposition. Respecter la pause après navigation. | F04, F15, F36, F41, F45, Q01 |
| FP11 Décomposer puis étirer les fragments | Explosion locale puis attraction progressive. Les premiers cubes partis arrivent les premiers. Centre invisible au repos. Survol maintenu ou glissement immobilisé pour l’anneau. Appui immobile pour le retour arrière. | F19–27, F31–35 |
| FP12 Décomposer par contact indirect | Le trajet des cubes capturés sur une cellule visible provoque une explosion progressive puis un retour individuel. Respecter les modes et les textures visibles. | F47–56, Q06 |
| FP13 Reconstruire une icône incomplète | Chaque case disponible revient indépendamment. Les emplacements des cubes capturés ou en restitution restent libres jusqu’à leur retour effectif. | F57–66, Q06 |
| FP14 Restituer les cubes | Départ inertiel, vol incurvé, arrivée freinée dans la cellule courante. | F67–68, F72–73, F76, F80 |
| FP15 Intercepter les cubes | Prise précise au contact ou sur passage sous un appui maintenu dans le nuage. | F69–71, F74–75, F77–79, Q06 |
| FP16 Garder les icônes lisibles | FC41. Premier dessin réussi avant masquage. Repli SVG et reprise bornée. Respecter le choix de lecture. | F81–88, Q06 |
| FP17 Suivre le retour automatique | FC06, FC07, FC41. Proposition E. Opacité de 75 % à mi-course, marge commune de 18 % de la hauteur. Préserver FP11 et le retour manuel. | F89–92 |
| FP18 [Alpha.7 · Prise, pause et reprise](continuity.fr.md) | FC42. Pendant la prise, conserver l’ordre et laisser rentrer les cubes libres. En pause, isoler les gestes. | F93–114, Q06 |
| FP19 [Distribution](distribution.fr.md) | FC43. Identifier, intégrer et vérifier une version hors ligne. | F115–128 |

## Champ gravitationnel

Les cubes visibles proches du contact partent en premier. La phase de vol détermine la courbe dans les deux sens. La rotation finale de l’anneau est indépendante de la spirale. Le réglage visuel facultatif renforce uniquement la visibilité des cubes. La direction vaut −1 ou 1.

| Clé | Défaut | Bornes |
|---|---|---|
| `gravityEnabled` | true | true / false |
| `gravityStrength` | 1 | 0–2 |
| `gravityFalloff` | 1.6 | 1–3 |
| `gravitySoftening` | 0.15 | 0.05–0.6 |
| `orbitalStrength` | 0.18 | 0–0.5 |
| `orbitalDirection` | 1 | −1 / 1 |
| `streamCurvature` | 0.65 | 0–1 |
| `streamLift` | 0.8 | 0–1 |
| `streamSpread` | 0.25 | 0–1 |
| `fragmentStaggerMs` | 220 | 0–500 |
| `absorptionRadius` | 0.08 | 0.02–0.25 |
| `gravityVisualEffect` | false | true / false |

## Réglages complémentaires par instance

| Clé | Défaut | Bornes incluses |
|---|---|---|
| `dragRate` | 0.65 | 0.1–2 |
| `coastMs` | 550 | 50–3000 |
| `minReturnMs` | 750 | 50–120000 |
| `tapRiseMs` | 1400 | 180–5000 |
| `rewardCooldownMs` | 21000 | 0–120000 |
| `repelRadius` | 48 | 8–180 |
| `touchRepelRadius` | 64 | 8–180 |
| `grabCount` | 21 | 1–25 |
| `touchGrabCount` | 13 | 1–25 |
| `inertia` | 1 | 0–2 |
| `spinScale` | 1 | 0–2 |
| `rewardStrength` | 1 | 0–1 |

Durées en ms, rayons en pixels CSS, nombres de fragments entiers, autres valeurs sans unité. La poursuite est aussi plafonnée au tiers de returnMs. Le contrat contient 51 entrées dont performance avec 14 sous-clés. Une valeur explicite de minReturnMs supérieure à returnMs est refusée. Si le minimum est omis, il est limité à returnMs. Le décalage effectif de fragmentStaggerMs ne dépasse pas 14 % de durationMs.

## Recette des lots B, C et D

- B · Une fois les icônes reformées, le délai de reprise de 377 ms s’applique même si le palier 8 ou 13 aurait duré plus longtemps. Le délai entre récompenses reste de 21 s par défaut. La distinction clic simple ou double laisse avancer la scène. Une prise confirmée garde son fond stable.
- C · En pause classique, après répulsion ou lâcher, les décalages locaux reviennent à zéro. Un rang orbital libéré peut être réutilisé sans déplacer les autres rangs. Les trajectoires peuvent se croiser.
- D · Dès que la capacité change, l’hôte Vue lit une copie des sources visibles avec getDisplayOrder(). La rangée conserve les premières icônes dans leur ordre, puis récupère celles qui ont été masquées avant de compléter depuis la réserve. Le moteur recrée la scène assemblée en respectant la commande de lecture et le mode de jeu. Aucun transfert des positions en vol entre deux capacités. Couper les gestes conserve la permutation.

## Contrat et qualité

Le domaine pur porte les règles, les tableaux typés portent les données des fragments. Le contrôleur adapte le navigateur et orchestre le rendu Canvas. Vue possède le contenu, le chargement et la préférence de la page. Cette architecture hybride reprend les principes DDD, hexagonaux et orientés données. L’ECS léger ne requiert aucun framework supplémentaire.

Utiliser les valeurs de la matrice FC pour les options de création. Le site remplace tolerancePx par 4 et autoplayDelayMs par 3 000 au premier lancement. interactive désactive les gestes lorsqu’il vaut false. Une graine explicite pilote aussi la réserve, une graine omise conserve la variété. Le seuil de 50 images/s guide le niveau de détail. Vérifier le module gzip face à la cible de 15 Ko et à l’alerte de 20 Ko.

Pour chaque évolution, identifier la FP, la FC et le risque, écrire le test de reproduction puis vérifier les deux projets. Utiliser des noms anglais avec unités, garder les états par instance, valider les entrées, libérer les ressources et mettre à jour les deux langues. Préserver [la licence MPL 2.0](../LICENSE) et la distinction entre code et identité graphique réservée. Livrer le texte source correspondant et contrôler les empreintes après compilation. Aucun chargement de code depuis GitHub à l’exécution.

### Q06 · Isolation des instances à chaque recette

Pour chaque évolution, lancer deux instances A et B avec des réglages distincts. Mettre A en pause, jouer sur B, puis détruire et recréer B pendant une interaction. Vérifier que A conserve sa pose, ses réglages et ses commandes. Inverser les rôles et vérifier aussi que la lecture de l’autre instance se poursuit. Contrôler que chaque geste et chaque événement restent attribués à leur instance et que l’ancienne instance ne réagit plus.

Exécuter le scénario avec deux moteurs natifs puis deux composants Vue utilisant le moteur réel. Consigner la version, les résultats et les cas non exécutés dans le bilan de recette. Toute interférence bloque la validation. Une couverture incomplète laisse Q06 en attente.

## FP04 · Invariant de trajectoire F18

À la fin du survol ou du glissement, la progression de chaque fragment reste continue. L’élan se dissipe sans destination imposée. Pour un passage très court, une impulsion locale rend le geste perceptible. Une fois le retour engagé, la progression décroît jusqu’à la reconstruction. La vitesse de retour augmente progressivement puis diminue jusqu’à zéro. Aucune seconde impulsion vers le point de fuite ou vers l’origine ne peut survenir sans nouvelle interaction explicite. Cet invariant porte sur la progression le long du trajet, indépendamment de la rotation et de la dispersion artistique.

## Suivi et arbitrages

La [feuille de route et AMDEC résiduelle](roadmap.md) conserve les 65 risques fonctionnels et une entrée réservée, les 7 points techniques et les conditions de reprise. Elle remplace le bilan initial. Les mesures de la revue historique ne décrivent pas la version courante.

FP08 · En pause classique, les voisins restent figés. Une icône manipulée reste visible après reconstruction. En pause avec jeu libre, seules les icônes touchées et celles dont on libère les cubes reviennent. La lecture reste en pause. Lecture reprend la scène courante, y compris les gestes réalisés pendant la pause. La transition des fragments automatiques vers le geste dure 240 ms.

FP02 et FP04 · Un changement de texture a lieu après le milieu du cycle. Les départs et arrivées restent décalés. La capture exclut les fragments revenus et les textures remplacées. FP06 utilise le temps monotone pour les fenêtres de contacts et de récupération. Les effets visuels supplémentaires attendent validation.

## Alpha.2 · Contrat de continuité

| Besoin | Règle technique et recette |
|---|---|
| FP02, FP04, FP08 | Avant ou au milieu du cycle, conserver les textures sortantes. Ensuite, conserver les entrantes. Le maintien de 3 s reconstruit dans les cases visibles. Un relâchement partiel garde la progression et la dernière intention. Stop reste la remise à zéro volontaire. |
| FP03, Q06 | Arbitrer le segment tactile final même sans mouvement intermédiaire. En mode normal laisser défiler verticalement. Un balayage horizontal extérieur appartient à la première rangée qui l’accepte. |
| **FP08** | Désactiver les entrées libère le geste en cours. Les retours locaux engagés se terminent. Les voisins figés restent à leur place en pause classique. Le jeu libre respecte aussi les voisins figés. |
| **FP10** | En surcharge, assembler directement la disposition visible. Ne pas attendre la reprise pour restaurer un ordre précédent. Avec une seule case, mettre la permutation au repos et conserver le jeu local. |

Voir les [risques résiduels H](roadmap.md) et les [transitions UML](motion.puml).

## Alpha.4 · Contrat de contact FP12

Le site PN active cloudInteraction.enabled. Le jeu libre prime sur la lecture et la pause. La première prise détermine les fragments transportés. Seules les cellules capturées ou en retour sont réservées. Toutes les icônes, même les sources et celles en reconstruction, reprennent depuis leur progression visible. Après éloignement, elles terminent leur inertie et rentrent même si le geste se poursuit. Les contacts indirects ne déclenchent aucune récompense supplémentaire.

| Réglage | Défaut du moteur |
|---|---|
| `cloudInteraction.enabled` | false |
| `cloudInteraction.duringPlayback` | true |
| `cloudInteraction.duringPause` | false |
| `cloudInteraction.duringFreePlay` | true |
| `cloudInteraction.maxAffectedIcons` | 2 |
| `cloudInteraction.contactMode` | visibleCells |

## Alpha.4 · Intégrité FP13

- Une cellule garde son indice de texture, sa couleur et son emplacement. Son dessin appartient soit à l’image au repos, soit à un fragment unique. Une prise peut regrouper plusieurs textures.
- Le contact indirect FP12 inclut la source en lecture et en jeu libre. Une cellule absente ne déclenche aucun nouveau départ. Si toutes les cellules utiles sont absentes, la case attend le retour des cubes.
- Au lâcher, chaque pièce rejoint sa propre destination courante en conservant de l’élan. En pause classique, les poses suspendues sont restaurées. En pause libre, la reconstruction se termine sans réactiver la lecture.
- Un nouveau contact peut reprendre une pièce en restitution. Le stock reste stable jusqu’à libération. Stop réinitialise volontairement la scène. Un changement de capacité du site recrée la scène assemblée dans l’ordre visible selon FP10.

## Alpha.5 · Retour et interception

Le site PN active fragmentReturn. Les rayons en pixels CSS s’ajoutent au rayon visible de la pièce. Les phases de départ et de freinage font partie de la durée totale. Les coefficients sont sans unité.

| Réglage | Défaut moteur |
|---|---|
| `fragmentReturn.enabled` | false |
| `fragmentReturn.minDurationMs` | 987 |
| `fragmentReturn.maxDurationMs` | 4181 |
| `fragmentReturn.releaseMs` | 233 |
| `fragmentReturn.landingMs` | 377 |
| `fragmentReturn.distanceExponent` | 0.75 |
| `fragmentReturn.inertia` | 0.65 |
| `fragmentReturn.curvature` | 0.18 |
| `fragmentReturn.orbitalInfluence` | 0.12 |
| `fragmentReturn.durationVariation` | 0.05 |
| `fragmentReturn.interception` | true |
| `fragmentReturn.mouseCatchRadius` | 12 |
| `fragmentReturn.touchCatchRadius` | 24 |

| ID | Invariant |
|---|---|
| INV-R01 | Une reprise annule l’ancienne arrivée |
| INV-R02 | Un dessin par cellule |
| INV-R03 | Reprise depuis la position affichée |
| INV-R04 | Vitesse de progression continue aux transitions |
| INV-R05 | Aucun seuil de vitesse |
| INV-R06 | Durée bornée |
| INV-R07 | Cellule arrivée exclue de la prise précise |
| INV-R08 | Texture réservée pendant le vol |
| INV-R09 | Défilement ou annulation libère la réservation tactile |
| INV-R10 | État isolé par instance |

fragmentPalette accepte null par défaut ou quatre couleurs #RRGGBB en deux paires clair/foncé. Les fragments alternent de dominante selon la case et retrouvent la texture source au retour.

## W17 · Résolution stable

W17 dissocie le détail de la résolution. Les paramètres de performance appartiennent à chaque instance. adaptiveResolution à false garde le plafond initial tout en permettant le LOD graphique. Les redimensionnements réels de la zone restent actifs. En mode adaptatif, la résolution peut baisser après 2 000 ms sous 25 i/s et remonter après 8 000 ms régulières à au moins 55 i/s, par palier à la transition automatique ou à la mise au repos de secours. Une fenêtre de mesure de plus d’une seconde interrompt la série. getPerformance().resolution indique le plafond de qualité, la taille effective dépend aussi de l’écran et du budget en pixels. Le choix des icônes est indépendant du détail.

## W26 · Textures des icônes

Le profil E de W25 garde la superposition d’origine. La surface de préparation est réutilisée par scène. Les dimensions et marges sont en pixels physiques entiers. Le cache est local et borné.

| Paramètre | Défaut | Valeurs |
|---|---|---|
| `rendering.textures.strategy` | auto | auto, adaptive, direct |
| `rendering.textures.maxEntries` | 24 | 1–64 |
| `rendering.textures.stagingSize` | 192 | 64–256 px |
| `rendering.textures.padding` | 4 | 0–8 px |

Le mode `direct` dessine le SVG. Le mode `auto` utilise le cache si la densité est connue et si toutes les icônes visibles y tiennent. Le mode `adaptive` permet aussi une rotation au-delà du nombre maximal. Le plus ancien élément est évincé en premier. La préparation est ignorée si la texture et ses deux marges dépassent la surface. En cas d’échec de préparation, le dessin direct prend le relais pour le reste de la scène.

La source, la taille, la densité et la position sous-pixel invalident une entrée. La destruction libère aussi les surfaces internes. Tests dans `tests/geometry.test.js`.

```js
createPhiMotion(root, { rendering: { textures: { strategy: "auto" } } })
```

## M9–M16 · phimotion/surfaces

Contrat propre à createSurfaceMotion. Le préréglage des images reste indépendant. Une scène possède de 1 à 100 cartes non imbriquées, un canevas et une boucle au défilement. Les lecteurs peuvent suspendre, reprendre ou détruire la scène via pause(), play() et destroy(). status() expose active, level, failed, paused et destroyed.

| Option | Défaut | Domaine |
|---|---|---|
| attraction | line | line, point |
| targetX | 0.5 | 0–1 (point) |
| bandRatio | 0.18 | 0.08–0.30 (80–220 px) |
| spread | 49 | 0–100 px |
| maxActive | 280 | 1–400 |
| restMs | 155 | 50–400 ms |
| settleMs | 210 | 50–500 ms |

Plafond de 120 fragments sous 600 px. Le rendu associe texture, rotation, couleur, explosion, étirement et absorption au bord inférieur. La première image de la carte peut fournir la texture si elle est chargée, centrée, sans bordure et de même origine ou embarquée. Les autres éléments utilisent la palette. data-pm-tone="blue" inverse la dominante. Aucun texte rasterisé. Les sauts dépassant 65 % de la hauteur en un événement rétablissent directement le HTML. La densité et les effets baissent sous charge. Suspendre et détruire avant de remplacer les cartes. Éviter les conteneurs transformés et les masques concurrents.
