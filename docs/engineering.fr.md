# PhiMotion 0.1 · Dossier de conception et de recette

Auteur de PhiMotion — Marklhor

[CdCF, CdCT et suivi AMDEC](requirements.fr.md) · [ADR / SEC / INV / NFR-DOC](PhiMotion-registre.md)

[English](engineering.en.md) · [Accueil](../README.fr.md)

[Alpha.6 · Rendu, résilience et recette](qualification.fr.md) · FP16, FP17, FC41, F81–F92

## Objet et périmètre
Un visiteur doit pouvoir lire les compétences sans jouer, puis découvrir qu'il peut disperser et recomposer leurs fragments avec le doigt. Site PN répartit 20 icônes entre une rangée et une réserve. Le moteur ne connaît ni Vue ni ces compétences. Les définitions qui suivent distinguent le contrat cible de la preuve acquise dans le prototype.

## Décisions fonctionnelles A à Y
|Réf.|Règle de gestion ou critère de recette|
|---|---|
|A2, B1|Le clic court anime ou inverse une icône après 250 ms. Sur le nuage, il produit une onde. Voir [le guide des gestes](icon-pool.md).|
|C1, D1|Maintien de 500 ms. Inverser sur 3 s, respecter la dernière intention au relâchement. Maintenir à zéro en fin de retour.|
|E1, F1|Après le balayage, freiner en 550 ms maximum puis revenir selon le degré de décomposition.|
|G1|Revenir sur A pendant son retour inverse le sens à progression inchangée.|
|H3|Depuis la lecture collective, les autres icônes retournent pendant le jeu individuel. Le raccord de 240 ms conserve la pose de la cible pendant la reconstruction.|
|I1, J1|Double appui pour suspendre ou reprendre. Seul le premier pointeur pilote le jeu.|
|K3, T2|Tolérance de 4 px sur le site, 10 px par défaut. En mode normal le défilement vertical prime avant la prise. Dans le nuage, dragMs protège les 180 premières ms. Le bouton cube arme le jeu libre avant le geste.|
|L2, M3|Le maintien sur une icône reconstruit les textures visibles. La prise de fragments entretient leur orbite.|
|N3, P3|Sculpture des fragments figés, influence du geste dans la zone haute pendant la capture.|
|O1|Révision E. Retour individuel de 750 à 5 000 ms, rotation continue dans l’anneau et reprise sur place.|
|Q3, Y3|Reprendre 377 ms après le dernier retour uniquement si la lecture est autorisée. Vue conserve l'intention pendant la navigation interne, jamais les coordonnées.|
|S2|Inverser le cycle et retrouver les cases d'origine. Le prototype interpole les cases, sans historique illimité.|
|U1|Bouton permanent de lecture et pause disponible au clavier lorsque le moteur est actif.|
|V2|Trois et cinq passages distincts produisent une onde et une vague. En jeu libre, huit passages en moins de 5 s ouvrent la spirale. Treize en moins de 8 s donnent la constellation. Délai de 21 s après le niveau exceptionnel.|
|W1|Après une marche arrière commencée en pause, conserver la pause sauf commande explicite ultérieure.|
|X1|Aucun lien dans la zone de jeu. GitHub et LinkedIn sont des icônes sans lien.|

## Modèle de domaine et choix d'architecture
Le temps actif exclut les pauses. Une case est une position géométrique. Une icône conserve son identité lorsqu'elle change de case. Un fragment est un échantillon de texture. Cette distinction permet de permuter des identifiants en conservant le nombre de cases occupées par ligne.

* ADR-01 · DDD et architecture hexagonale. Motion garde la progression et l'unicité de la cible. Interaction transforme les gestes en intentions. Choreography calcule les phases. Ces frontières sont logiques. Le contrôleur du navigateur orchestre encore les deux derniers rôles. Le noyau numérique est testable sans navigateur.
* ADR-02 · ECS léger et données groupées. L'indice est l'identité de rendu. Progressions et vitesses sont des tableaux Float64, les écarts temporaires de sculpture un tableau Float32. Le rendu parcourt 25 fragments par icône. Les allocations des sommets et la profondeur doivent encore être profilées avant de généraliser cette représentation.
* ADR-03 · Façade publique, stratégie de rendu, adaptateur Vue, notification par rappel et état explicite. Éviter un singleton, un bus par fragment, des microservices ou une classe par pixel. L'interface de rendu WebGL complète reste expérimentale.
* ADR-04 · La largeur de 1 200 px concerne la composition du site. La scène suit le conteneur et le type de pointeur. Le site des cours inspire le quadrillage, les accents et les boutons. Studio, publication Web documentaire, API générée et livres sont différés.
* ADR-05 · La MPL-2.0 remplace Apache-2.0 afin de conserver les modifications distribuées des fichiers couverts sous MPL. Les fichiers séparés de l'application peuvent rester sous leur propre licence. Avant diffusion, indiquer aux visiteurs comment obtenir les sources exactes, licence comprise. Logos et créations de marque réservés. Aucun logo tiers dans le paquet moteur.

## Mathématiques et direction artistique
La divergence vaut π(3 − √5) radians. Le déplacement interpolé utilise 3t² − 2t³. Le rayon du tourbillon se resserre pendant la montée. Les centres des cases sont mesurés après décodage. La reconstruction part du bas et les débuts de ligne suivent les cumuls 0, 1, 2, 4, 7 divisés par 13. Les fragments se décalent selon une graine reproductible. Les dominantes sont réparties en 8, 5, 5, 3, 2, 1, 1. Les faces sont projetées orthographiquement, les faces cachées écartées par orientation. Biseaux et reflets sont simulés. Le rendu cible inclut une perspective, un éclairage satiné et une modulation plus fine des phases.

## API et paramètres
Appeler `createPhiMotion(root, settings, onState)` avec 1 à 64 images locales décodées. Le conteneur positionné reçoit une surface sans capture du pointeur. Garder les images dans l'arbre d'accessibilité. Méthodes disponibles : `play()`, `pause()`, `stop()`, `reverse()`, `release()`, `getState()`, `getDisplayOrder()`, `getPerformance()`, `setInteractive(boolean)`, `isInteractive()`, `setFreePlay(boolean)`, `destroy()`. Le rappel reçoit l'intention et le drapeau de suspension technique. Détruire l'instance au démontage. Les exports MarklhorTheme et MarklhorPreset sont immuables. Fournir des surcharges par instance. getDisplayOrder() renvoie une copie des attributs src dans l’ordre visible. Seuls setInteractive et setFreePlay changent les modes à chaud. Une autre configuration demande une nouvelle instance. Les réglages et performance acceptent un objet simple du même environnement JavaScript ou sans prototype. Le rappel doit être une fonction. Un type ou une clé incorrects provoquent une TypeError, une limite numérique invalide une RangeError. Les images visibles doivent être décodées et Canvas disponible avant le montage. La réserve est facultative et l’hôte en borne la taille. L’hôte applique les préférences de réduction du mouvement et laisse les images visibles en mode pm-lost.

## AMDEC et confidentialité
|Défaillance|Effet|Mesure et preuve attendue|
|---|---|---|
|Décodage impossible|Contenu illisible|Conserver les images natives avant initialisation. Tester une image absente.|
|Deux contacts|Deux cibles|Contrôler le pointeur actif. Vérifier la perte de capture sur appareil.|
|Cadence instable|Interruption du jeu|Détail adaptatif sur cinq niveaux. Les gestes restent disponibles. Voir [le réglage de la fluidité](icon-pool.md).|
|Navigation répétée|Fuite de ressources|Annuler les temporisateurs et la boucle, désabonner les observateurs et événements. Mesurer la mémoire après 100 passages.|
|Configuration erronée|Calcul incohérent|Contrôler bornes et couleurs, refuser les options inconnues avant création de surface.|

Aucune télémétrie, persistance de gestes, dépendance de production, interprétation de code ou requête du moteur. L'hôte contrôle les ressources et sa politique de sécurité. Ce bilan de conception ne constitue pas un audit.

## Recette
UC-018. Précondition : A revient à 42 % et B avance. Le doigt revient sur A. À la détection du changement, B repart en retour et A devient l'unique cible. Si A est déjà complète, repartir de zéro. Si le navigateur annule le geste, libérer la cible et terminer le retour. Vérifier la progression à l'instant de l'inversion et à l'image suivante.

Les tests Node couvrent le modèle A-B-A, les paramètres, la reproductibilité, les fenêtres de détection et l'hystérésis. Les essais Chrome du site vérifient la géométrie à sept largeurs, le retour de navigation, les appuis et la réduction des mouvements. Voir [mesures et limites](results.md). Restent à qualifier les gestes physiques, la continuité après permutation, les effets avancés, la stabilité sous charge et les commandes alternatives pour toutes les interactions.

## Références de conception
Cours de conception logicielle sur les agrégats, le langage omniprésent, les ports et les tests d'abord. Cours d'analyse du besoin et de diagrammes UML de comportement. Architecture, chapitres 11 à 13, 20 et 21. [Licence officielle](https://www.mozilla.org/MPL/2.0/) · [Distribution JavaScript](https://www.mozilla.org/en-US/MPL/2.0/FAQ/#minified-js).

## MarklhorPreset

[MarklhorPreset & PerformanceDefaults](../src/domain.js) · [CdCF, CdCT et suivi AMDEC](requirements.fr.md)

## Alpha.2 · Contrat d’intégration

Chaque instance gère ses horloges, ses tableaux de progression, son stock et ses observateurs. Les événements initiaux déjà attribués à une rangée sont marqués dans un WeakSet qui ne conserve aucune référence forte. Le contrôleur décide de la disposition au moment d’une interruption. Le rendu consomme le pas de temps une seule fois. Aucun changement de la formule d’explosion ou d’étirement.

Les propriétés explicites de performance priment sur les alias suspendFps et resumeFps. Le premier désigne le seuil de vigilance. Le second fixe une reprise absolue si hysteresisFps est absent. Les bornes individuelles restent contrôlées et le couple effectif doit être cohérent. La graine est capturée à la création. coastMs règle le freinage, la référence de 550 ms préserve l’amplitude du geste.

Une erreur au montage déclenche le nettoyage avant propagation. Une exception dans onState désactive ce rappel pour cette instance et est signalée via reportError ou la console. L’hôte conserve la responsabilité du décodage, des limites de réserve, du repli HTML et des préférences de mouvement. Recréer l’instance si une source change sur le même élément image.

## Alpha.3 · Transport et progression indépendante

Le rendu fournit la case ajustée à chaque texture, ses cellules visibles et les centres des fragments. Cloud conserve les positions précédentes par prise. Il teste chaque segment contre les cases puis les cellules de la grille 5 × 5 élargies du rayon du cube. La détection est une approximation géométrique. Si le profil est indisponible, la boîte de l’image sert de repli. Aucun calcul de collision physique ni nouvelle lecture de pixels à chaque image.

Le contrôleur accepte une ou deux cibles simultanées. Les traversées brèves suivent leur ordre de contact. Une absence inférieure à 96 ms entre deux fragments limite les redémarrages orbitaux. Une nouvelle cible effective peut remplacer une cible déjà quittée. Les retours restent indépendants de cette limite. L’horloge de fond est gelée pendant la prise. Seules les origines touchées avancent. Le lâcher réutilise le freinage normal. Les réglages sont validés et figés par instance. Seul le mode visibleCells est accepté. Le moteur générique conserve son comportement antérieur sauf activation explicite.

## Alpha.4 · Appartenance par cellule

Cloud associe un masque Uint32 à chaque texture, avec 25 bits utiles. La clé de chaque pièce est 25 × indice de texture + indice de cellule. Une table locale conserve la pose de la pièce et le temps de restitution. Chaque nouvelle prise remplace seulement les entrées concernées. Le dessin des fragments libres conserve les formules existantes. Le rendu assemblé utilise les plages de cellules revenues quand le masque est non nul.

La restitution suit la destination recalculée par le rendu, avec une durée de 82 à 100 % de throwMs selon le rang orbital. Une nouvelle prise annule le retour précédent de la même pièce. La progression automatique ne peut pas permuter une texture engagée. Les commandes de remise à zéro et le démontage gardent leur priorité.

## Alpha.5 · FP14 et FP15

Le module Cloud calcule au lâcher la distance d à la pose courante et la diagonale D du canevas en pixels CSS. La durée nominale vaut 987 + 3194 × min(1, d/D)^0,75 en ms. La variation sinusoïdale par identifiant et angle d’or reste dans ±5 % avant bornage. Les 233 ms de départ et 377 ms de freinage encadrent une vitesse de progression constante. L’impulsion suit le geste amorti. Une courbure latérale et une rotation résiduelle individualisent les retours. La cible suit la scène, y compris sa pose suspendue.

Le pointeur teste la distance au segment parcouru depuis la dernière image. Un appui initial teste la position présente seule. Chaque prise fixe les identifiants par distance dans la limite de grabCount ou touchGrabCount. Un geste vertical sous pan-y rend les pièces à leur trajet. Le masque et l’horloge de chaque pièce restent locaux. Avec fragmentReturn désactivé, la règle alpha.4 de throwMs reste en vigueur. L’activation de fragmentReturn seule ne déclenche aucun impact sur les icônes.
