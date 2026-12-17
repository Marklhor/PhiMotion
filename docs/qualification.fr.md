# PhiMotion 0.1.0-alpha.6 · Dossier de qualification

Auteur de PhiMotion — Marklhor · 17 décembre 2026 · Version locale en préparation

[English](qualification.en.md) · [CdCF et CdCT](requirements.fr.md) · [Contraintes](PhiMotion-contraintes.fr.md) · [AMDEC et feuille de route](roadmap.md) · [Architecture](engineering.fr.md) · [Essais antérieurs](results.md)

## Décision de rendu

La proposition E est validée pour la reconstruction automatique. L’utilisateur doit pouvoir suivre les cubes dès leur retour par le bas et retrouver les couleurs de l’icône avant son assemblage complet. Le départ conserve son explosion locale, son étirement et son point de fuite. Le retour après un glissement manuel garde sa trajectoire. Les 25 cellules restent associées à leur texture.

Pour chaque cellule, la progression locale p évolue de 0 à 1 après le décalage de sa rangée. Avec u = 1 − p, l’opacité appliquée vaut 1 − u². Elle atteint 43,75 % au quart, 75 % à mi-course et 100 % à l’arrivée. La transparence propre au SVG se combine avec cette valeur. Le déplacement vertical de base vaut u × min(h, max(0, H − y − 0,18h)), où h désigne la hauteur ajustée de l’icône, H celle de la scène et y le centre final de la cellule. Le rebond et la trajectoire de la rangée supérieure s’ajoutent ensuite. La marge protège les premières faces dans les tailles éprouvées, sans agrandir le Canvas.

La variation de marge par fragment a détourné un balayage vers une prise, avec deux cibles sur quatre à l’image 210. La marge commune rétablit les quatre cibles. Les décalages de départ restent individuels. Ces constantes sont internes. Aucune option publique de reconstruction n’a été ajoutée.

## Architecture et responsabilités

| Limite | Responsabilité | Vérification |
|---|---|---|
| [Domaine](../src/domain.js) | Progression, rangs et réglages. Le vocabulaire métier distingue case, fragment, prise et restitution. | [Règles](../tests/domain.test.js) |
| [Nuage](../src/cloud.js) | Identités et masques de propriété, positions et rayons en tableaux. Une cellule capturée ne se dessine pas deux fois. | [Prises](../tests/cloud.test.js) |
| [Orchestration](../src/index.js) | Une instance possède ses observateurs, horloges, gestes, état de lecture et ressources. | [Entrées et incidents](../tests/input.test.js) |
| [Rendu Canvas 2D](../src/render.js) | Projeter les faces et préparer les textures à la demande. | [Géométrie](../tests/geometry.test.js) |
| Hôte PN | Charger les images, décrire les compétences, gérer les commandes, la réduction des mouvements et la navigation. | Q06 en JavaScript natif et sous Vue |

L’approche DDD fixe le vocabulaire. La séparation hexagonale guide la frontière avec l’hôte. L’orchestrateur dépend encore du DOM. Les tableaux de données et les traitements par cellule reprennent des principes de conception orientée données et d’ECS léger. Le moteur ne charge ni Vue ni framework ECS.

### Contrat de lecture et cycle de vie

Créer une instance avec `createPhiMotion` après décodage des images et protéger le montage par un traitement d’erreur. Garder les images lisibles tant que la première peinture n’a pas réussi. L’hôte peut utiliser `.pm-active:not(.pm-lost)` pour les masquer. En repli, PN masque ses commandes sans modifier la géométrie. Un échec au montage libère les ressources acquises et remonte à l’hôte. Un échec de dessin après montage impose le repli pour cette instance.

`play()`, `pause()`, `stop()`, `reverse()` et `release()` commandent la lecture. `setInteractive(boolean)` règle la réponse au pointeur. `setFreePlay(boolean)` choisit le jeu libre. `getState()`, `getDisplayOrder()`, `isInteractive()` et `getPerformance()` exposent des vues de l’état. Le dernier choix de lecture reste distinct de la disponibilité du rendu. Une perte annule la prise et réassemble la disposition visible. Une restauration admissible redessine selon le choix conservé, sans promesse de retrouver les coordonnées en vol. Appeler `destroy()` au démontage.

[UML 2 · Séquence de récupération](recovery.fr.puml) · [UML 2 · États du rendu](renderer.fr.puml) · [Gestes](PhiMotion-gestures.puml)

### Ressources et sécurité

Chaque scène conserve un profil par élément image dans une WeakMap. Le raster de 80 × 80 sert à analyser la palette puis passe à 160 × 160 au premier besoin de découpe. Une planche de faces distincte peut exister. Une nouvelle valeur de `currentSrc || src` invalide le profil et la planche associés. Le raster de 160 × 160 représente 100 Kio en RGBA brut, hors copies, planches et mémoire du navigateur. Les références aux caches sont retirées au repli et au démontage.

Privilégier des SVG locaux maîtrisés. Borner la réserve et valider les options côté hôte. Si la lecture de pixels lève `SecurityError`, le moteur renonce à la palette extraite. Le navigateur conserve ses restrictions sur la surface. Q06 vérifie l’indépendance fonctionnelle dans le contexte de sécurité partagé de la page. Voir la [politique de sécurité](../SECURITY.md), la [licence MPL-2.0](../LICENSE) et les [droits réservés sur le logo et l’identité](../TRADEMARKS.md). Les ressources tierces conservent leurs propres conditions.

## Matrice de traçabilité

Les lignes suivantes complètent les risques F01 à F80. La feuille de route détaille leurs effets et contrôles. Les cotations historiques restent séparées. La fréquence terrain de ces nouveaux risques est inconnue.

| Risque | Fonction | Contrôle | Vérification | Lot |
|---|---|---|---|---|
| F81 | FP16 · FC41 | Activer après succès. Tester contexte absent et premier dessin en échec | [input](../tests/input.test.js) | J7 |
| F82 | FP16 · FC41 | Découper le raster. Compter les appels SVG à neuf arguments sur le Canvas principal | [geometry](../tests/geometry.test.js) | J8 |
| F83 | FP16 · FC41 | Comparer la source résolue, recalculer le profil et invalider la planche | [geometry](../tests/geometry.test.js) | J7 |
| F84 | FP16 · FC41 | Réutiliser la surface par image et par scène. Compter allocations et images séparément | [geometry](../tests/geometry.test.js) | J8 |
| F85 | FP16 · FC41 | Libérer le geste, rétablir les libellés, vérifier les SVG et la pause | [input](../tests/input.test.js) | J9 |
| F86 | FP16 · FC41 | Après montage, arrêter le rendu défaillant et tester l’absence de relance | [input](../tests/input.test.js) | J7 |
| F87 | FP16 · FC41 | Tester les deux côtés de la fenêtre de 30 s et le maintien du repli | [input](../tests/input.test.js) | J7 |
| F88 | FP16 · FC41 | Vérifier Q06 dans les deux sens, y compris après remontage | PN · `check-motion-isolation.mjs` | J9 |
| F89 | FP17 · FC41 | Mesurer l’opacité à mi-course et comparer les mêmes images | [geometry](../tests/geometry.test.js) | J9.2 |
| F90 | FP17 · FC41 | Borner la course et examiner la dernière ligne de pixels | [geometry](../tests/geometry.test.js) | J9.3 |
| F91 | FP17 · FC41 | Marge commune. Vérifier les quatre cibles aux images 100 et 210 | [input](../tests/input.test.js) | J9.5 |
| F92 | FP17 · FC41 | Comparer départs et glissements à deux densités. Suivre séparément les ralentissements longs | [geometry](../tests/geometry.test.js) | J9.5 |

## Preuves et limites

| Lot | Résultat et portée |
|---|---|
| J7–J8 | Le découpage direct des SVG était associé aux pertes sur Intel Iris Xe. Avec raster, zéro découpe SVG à neuf arguments sur le Canvas principal dans la comparaison. Le pilote reste une cause possible. |
| J9 | Avant E, Windows sans fenêtre visible. Chrome 159 pendant 60 min, Edge 159 et Firefox 162 pendant 15 min chacun. Aucune perte détectée. Accélération Canvas vérifiée sur Chrome et Edge. 325 captures en 90 s sans page blanche, écart maximal 321 ms. Un flash bref ou extérieur à la page reste possible. |
| J9 · Q06 | Avant E, 1 151 contrôles sur 20 min avec rendu logiciel, cinq minutes par sens et par type d’hôte. Sur PN, 334 balayages en lecture et 337 en pause libre. 100 redimensionnements et 100 changements de thème. Les pertes injectées vérifient le repli. |
| J9.1–J9.3 | Scène de huit icônes, pas de 16 ms. Gain de 300 pixels équivalents opaques atteint à 144 ms contre 464 ms. Sur les images 162 à 229, le nombre d’images avec un pixel de la dernière ligne au-dessus de 32/255 d’alpha passe de 30 à 0. Mesure propre à cette scène. |
| J9.4 | Après E, Chrome 159 accéléré, 4 × 45 s en lecture, pause, pause, lecture. Environ 60 rappels par seconde dans les deux états. Maximum 18,4 ms en lecture, 17,4 ms en pause. Aucun intervalle supérieur à 100 ms. La cadence des rappels ne garantit pas la présentation de chaque image. |
| J9.5 | Après E, 22 000 translations identiques, 36 paires de captures identiques au départ et pendant le geste. Sept icônes entières après rattrapage souris et tactile simulé. Q06 court et 100 changements de route réussis. 168 tests moteur et 128 site avant J10. L’endurance longue précède E. |
| FC08 | Module PN final de 46 377 octets, 18 552 octets avec gzipSync de Node, soit +22 octets. Cible 15 000 dépassée, vigilance 20 000 respectée. Images et Vue exclus. |

### Protocole de reprise

1. Dans le moteur, lancer `npm test`. Dans une copie du site PN avec ses dépendances et les mêmes quatre modules, lancer `npm test`, `npm run build -- --outDir dist-phimotion` puis `npm run test:motion`. Les scripts du site restent dans son projet. Le contrôle synthétique laisse deux rafraîchissements au montage avant de mesurer les cases.
2. Sur deux instances, figer A, jouer sur B, comparer les pixels et libellés de A, puis inverser. Répéter en natif et sous Vue. Inclure perte simulée, destruction et remontage. Q06 fait partie de chaque recette.
3. Pour comparer le rendu, fixer graine, horloge, textures et dimensions. Rejouer départ et glissement aux densités 1 et 2. Examiner séparément le bord inférieur pendant le retour, puis la pose finale et le rattrapage. Pour la cadence, alterner deux séquences actives et deux en pause sur une page inchangée.
4. Distinguer une perte réelle d’un événement injecté. Relever moteur, navigateur, accélération, durée, gestes, temps de trame et erreurs. Les comparaisons prolongées et les captures sont des relevés locaux complémentaires. La suite standard ne les rejoue pas automatiquement.

## Suivi différé

R-J9-01 reste en observation. Deux intervalles de plus de 100 ms après démarrage sont apparus aux minutes 51 et 58, avec un maximum de 800 ms. Aucune perte de contexte associée. Origine indéterminée. À la prochaine occurrence, conserver le contexte matériel et la chronologie avant toute modification du LOD. Aucune nouvelle investigation prévue dans J10.

Restent à éprouver sur appareils physiques Chrome Android, Samsung Internet et Safari iOS, ainsi que Safari macOS et une fenêtre de bureau visible. La réduction des mouvements, le défilement natif et la lisibilité des SVG doivent être vérifiés même sans événement de restauration. Le stock élargi, Studio et les collisions physiques restent différés. La qualification ne couvre pas les archives de distribution de J11.
