# PhiMotion 0.1 · Dossier de conception et de recette
[English](engineering.en.md) · [Accueil](../README.fr.md)

## Objet et périmètre
Un visiteur doit pouvoir lire les compétences sans jouer, puis découvrir qu'il peut disperser et recomposer leurs fragments avec le doigt. La première scène utilise les 16 icônes de Site PN. Le moteur ne connaît ni Vue ni ces compétences. Les définitions qui suivent distinguent le contrat cible de la preuve acquise dans le prototype.

## Décisions fonctionnelles A à Y
|Réf.|Règle de gestion ou critère de recette|
|---|---|
|A2, B1|Le contact fige. Après 250 ms sans deuxième appui, restaurer et rester arrêté.|
|C1, D1|Maintien de 500 ms. Inverser sur 3 s, repartir au relâchement si la lecture était active. Maintenir à zéro en fin de retour.|
|E1, F1|Au départ de la case, même dans le vide ou au lever du doigt, revenir en 5 s.|
|G1|Revenir sur A pendant son retour inverse le sens à progression inchangée.|
|H3|Depuis la lecture collective, les autres icônes retournent pendant le jeu individuel. La transition en plein réassemblage reste à lisser.|
|I1, J1|Double appui pour suspendre ou reprendre. Seul le premier pointeur pilote le jeu.|
|K3, T2|Tolérance 10 px, délai cible 180 ms. Le navigateur peut réserver le défilement dès le contact. Le bouton cube arme le glissement libre avant le geste. Désactivé, le défilement vertical est prioritaire.|
|L2, M3|L'icône tenue disparaît et laisse un petit tourbillon. La case reste sensible.|
|N3, P3|Sculpture des fragments figés, influence du geste dans la zone haute pendant la capture.|
|O1|Durée de retour fixe de 5 s quelle que soit la distance.|
|Q3, Y3|Reprendre après 21 s sans interaction uniquement si la lecture est autorisée. Vue conserve l'intention pendant la navigation interne, jamais les coordonnées.|
|S2|Inverser le cycle et retrouver les cases d'origine. Le prototype interpole les cases, sans historique illimité.|
|U1|Bouton permanent de lecture et pause disponible au clavier lorsque le moteur est actif.|
|V2|Trois et cinq passages distincts produisent une onde et une vague. Huit en moins de 5 s ouvrent la spirale. Treize en moins de 8 s donnent la constellation. Délai de 21 s après le niveau exceptionnel.|
|W1|Après une marche arrière commencée en pause, conserver la pause.|
|X1|Aucun lien dans la zone de jeu. GitHub supprimé, LinkedIn conservé en commande distincte.|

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
Appeler `createPhiMotion(root, settings, onState)` avec 1 à 64 images locales décodées. Le conteneur positionné reçoit une surface sans capture du pointeur. Garder les images dans l'arbre d'accessibilité. Méthodes disponibles : `play()`, `pause()`, `stop()`, `reverse()`, `release()`, `getState()`, `destroy()`. Le rappel reçoit l'intention et le drapeau de suspension technique. Détruire l'instance au démontage. Les exports MarklhorTheme et MarklhorPreset sont immuables. Fournir des surcharges par instance. Les réglages dynamiques et l'import/export ne sont pas livrés.

## AMDEC et confidentialité
|Défaillance|Effet|Mesure et preuve attendue|
|---|---|---|
|Décodage impossible|Contenu illisible|Conserver les images natives avant initialisation. Tester une image absente.|
|Deux contacts|Deux cibles|Contrôler le pointeur actif. Vérifier la perte de capture sur appareil.|
|Cadence instable|Reprises répétées|Suspendre sous 50 FPS pendant 2 s ou sous 30 pendant 500 ms. Essais après 5, 8, 13, 21, 34, 55 s. Mesurer 55 FPS pendant 5 s avant reprise.|
|Navigation répétée|Fuite de ressources|Annuler les temporisateurs et la boucle, désabonner les observateurs et événements. Mesurer la mémoire après 100 passages.|
|Configuration erronée|Calcul incohérent|Contrôler bornes et couleurs, refuser les options inconnues avant création de surface.|

Aucune télémétrie, persistance de gestes, dépendance de production, interprétation de code ou requête du moteur. L'hôte contrôle les ressources et sa politique de sécurité. Ce bilan de conception ne constitue pas un audit.

## Recette
UC-018. Précondition : A revient à 42 % et B avance. Le doigt revient sur A. À la détection du changement, B repart en retour et A devient l'unique cible. Si A est déjà complète, repartir de zéro. Si le navigateur annule le geste, libérer la cible et terminer le retour. Vérifier la progression à l'instant de l'inversion et à l'image suivante.

Les tests Node couvrent le modèle A-B-A, les paramètres, la reproductibilité, les fenêtres de détection et l'hystérésis. Les essais Chrome du site vérifient la géométrie à sept largeurs, le retour de navigation, les appuis et la réduction des mouvements. Voir [mesures et limites](results.md). Restent à qualifier les gestes physiques, la continuité après permutation, les effets avancés, la stabilité sous charge et les commandes alternatives pour toutes les interactions.

## Références de conception
Cours de conception logicielle sur les agrégats, le langage omniprésent, les ports et les tests d'abord. Cours d'analyse du besoin et de diagrammes UML de comportement. Architecture, chapitres 11 à 13, 20 et 21. [Licence officielle](https://www.mozilla.org/MPL/2.0/) · [Distribution JavaScript](https://www.mozilla.org/en-US/MPL/2.0/FAQ/#minified-js).

## MarklhorPreset

|Option|Default / Défaut|Min|Max|
|---|---:|---:|---:|
|durationMs|2584|50|120000|
|returnMs|5000|50|120000|
|reverseMs|3000|50|120000|
|idleMs|21000|50|120000|
|holdMs|500|50|120000|
|doubleMs|250|50|120000|
|dragMs|180|50|120000|
|tolerancePx|10|1|50|
|targetX|6/7|0|1|
|targetY|0.08|0|1|
|spread|1|.1|2|
|bevel|0.08|0|.2|
|seed|42|0|1000000|
|suspendFps|50|31|59|
|resumeFps|55|32|60|

`dragMs < holdMs` · `suspendFps < resumeFps` · `theme = [#e98232, #8dbcf4, #b19be8, #ffab65, #afca91, #e5e8ef, #1c2029]`
