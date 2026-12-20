# PhiMotion — Complément au CdCF et au CdCT

> État avant correction. Les constats et numéros de ligne sont historiques. [CdCF, CdCT et suivi AMDEC](requirements.fr.md)

16 décembre 2026 · Revue de l’existant · [English](PhiMotion-constraints.en.md) · [Registre des références](PhiMotion-registre.md)

[Alpha.6 · Rendu, résilience et recette](qualification.fr.md)

## Portée et lecture

Le visiteur doit pouvoir improviser puis reproduire son geste. Cette exigence de plaisir justifie la reproductibilité, les tests de continuité et la séparation entre lecture et interaction. Les règles de licence, de sécurité, de qualité et de maintenance valent pour toute utilisation du moteur.

Le classement FC01 à FC15 reprend les thèmes de la première revue et les précise. FC16 à FC40 sont des identifiants proposés pour rendre les autres décisions vérifiables. La formulation et les critères de recette de cette version restent à examiner. La colonne « Origine » distingue les choix validés dans les échanges, les règles issues des documents du projet et les orientations retenues ou recommandées dans l’analyse. Les pratiques de tes cours apportent des arguments de conception. Elles ne valent pas automatiquement engagement contractuel.

Le CdCF exprime les résultats attendus. Le CdCT, les règles de contribution et la politique de diffusion portent les moyens et les obligations transversales. Les lignes ci-dessous les relient pour éviter d’imposer une technologie au visiteur. Un état « Observé » ne concerne que le contrôle décrit. Un état « À éprouver » demande un essai complémentaire.

## Arbitrages qui remplacent une ancienne décision

- Le clic individuel et le double-clic sans remise à zéro remplacent le clic qui arrêtait tout. La commande de lecture permet la remise à zéro.
- Une rangée avec réserve remplace les variantes à deux lignes. Le seuil sous 1 200 px du premier fil ne limite plus le moteur.
- L’adaptation de la qualité remplace l’arrêt systématique sous 50 i/s. La suspension de secours du cycle automatique est une règle distincte.
- MPL-2.0 remplace Apache-2.0. Logo et identité originale restent réservés. La palette du thème codée dans le moteur reste couverte par la licence logicielle.
- L’activation de Studio et la génération documentaire sont différées. Les sources Markdown et les spécifications d’API restent prévues en phase 1.

## Matrice des contraintes

| ID | Résultat ou règle | Origine | Contrôle du CdCT ou critère proposé | État | Trace |
|---|---|---|---|---|---|
| FC01 | Lisibilité du site professionnel | Projet | Lecture sans interaction et sans masquage du texte. Comparer les thèmes clair et sombre. | À éprouver | SEC-020 |
| FC02 | Mobile first | Validé | Une rangée, capacité du conteneur, réserve et absence de débordement à sept largeurs. Le seuil 1 200 px concerne la composition. | Partiel | ADR-013 INV-009 |
| FC03 | Défilement et zoom | Validé | Préserver le défilement vertical et le zoom. Essayer aussi le jeu libre sur deux téléphones. | À éprouver | ADR-013 INV-017 |
| FC04 | Réduction des animations | Retenu | Sans mouvement, accès aux compétences. Changer la préférence pendant un maintien et vérifier le retour statique. | Partiel | ADR-023 SEC-020 |
| FC05 | Intention de lecture | Validé | Une pause survit à la navigation interne et au délestage. Isoler la manipulation locale des progressions figées. F03. | Écart | ADR-023 INV-011 |
| FC06 | Géométrie et identité | Validé | Grille 5 × 5 pour Fibonacci Cubes. Aucun soulèvement, voile, déformation du logo ni doublon. Contrôler permutation et redimensionnement. | Partiel | INV-001 INV-002 INV-003 INV-006 INV-007 INV-008 INV-009 INV-018 |
| FC07 | Fluidité et LOD | Validé | 50 i/s guide le détail. Garder les gestes disponibles et documenter le secours extrême. Mesurer sous charge texturée. | Partiel | ADR-011 ADR-012 |
| FC08 | Budget du moteur | Validé | Cible 15 Ko gzip, vigilance 20 Ko. Rapport séparé des images et de Vue. Alpha.6 PN après E, 18 552 octets gzip. | Observé | ADR-025 |
| FC09 | Indépendance de Vue | Validé | Le moteur fonctionne avec un hôte JS natif. Aucun import de Vue, du routeur ou du domaine du site. | Observé | ADR-001 ADR-003 |
| FC10 | Personnalisation | Validé | Personnaliser un effet pour une instance sans modifier la source ni les voisines. Détaillé en FC25 à FC28. | Partiel | ADR-014 ADR-015 ADR-016 |
| FC11 | Sobriété | Retenu | Aucune boucle inutile au repos ou hors écran. Mesurer CPU, mémoire et énergie sur appareil réel. | À éprouver | INV-016 ADR-027 |
| FC12 | Sécurité et confidentialité | Validé | Conserver SEC-001 à SEC-020. Pas de collecte ou de transmission propre au moteur. Contrôler configuration et ressources. | Partiel | SEC-001–020 INV-015 |
| FC13 | Périphériques | Validé | Souris et tactile, un contact principal. Tester stylet, appareils hybrides, perte de capture et annulation. | À éprouver | ADR-013 INV-004 INV-005 INV-017 |
| FC14 | Maintenabilité et réemploi | Validé | Installer le même moteur dans un second hôte sans copier le contenu PN. Remplacer un effet sans réécrire les gestes. | Partiel | ADR-003 ADR-008 ADR-022 |
| FC15 | Traçabilité | Retenu | Relier besoin, FC, règle, risque, décision, code, test, preuve et version. Identifiants identiques en français et anglais. | Écart | NFR-DOC-007 NFR-DOC-008 |
| FC16 | Qualité de conception | Retenu | Responsabilité claire, cohésion forte, couplage faible. Justifier SOLID et les patterns par une variation réelle. Revoir index.js, 902 lignes, sans plafond arbitraire. | Partiel | ADR-003 ADR-008 |
| FC17 | Identifiants et unités | Validé | Identifiants anglais, termes métier stables et explicites. Distinguer slot, icon, fragment, offset et progress. Documenter ms, px, radians et ratios. | Partiel | NFR-DOC-003 NFR-DOC-004 NFR-DOC-005 NFR-DOC-011 |
| FC18 | Tests et non-régression | Retenu | Un cas reproductible par anomalie, puis tests du domaine, de l’intégration et du rendu. TDD recommandé. Aucun quota de couverture validé. | Partiel | ADR-019 |
| FC19 | Reproductibilité | Retenu | Rejouer les mêmes événements horodatés avec la même graine et les mêmes entrées. Injecter aussi le tirage de réserve et l’horloge de test. | Écart | ADR-006 ADR-007 INV-010 |
| FC20 | Architecture hybride | Validé | DDD et hexagonal pour les frontières, données groupées et ECS léger pour les fragments. Vérifier la direction des dépendances. | Partiel | ADR-003 ADR-004 ADR-005 |
| FC21 | Séparation des responsabilités | Retenu | Séparer gestes, arbitrage, temps, simulation, dessin et intégration. Le domaine reste testable sans navigateur. | Partiel | ADR-008 ADR-026 |
| FC22 | Règles DDD du site | Projet | app → contexts → core. Aucun import entre contextes. Contenus, titres et noms accessibles dans le domaine. Tests proches des contextes. | Écart | ARCHITECTURE.md |
| FC23 | Dépendances et autonomie | Validé | JavaScript natif, sans nouvelle bibliothèque de production. Aucun chargement de code depuis GitHub ou un CDN à l’exécution. | Observé | ADR-001 ADR-002 SEC-001 SEC-002 |
| FC24 | Chargement conditionnel | Retenu | Décodage des ressources locales et activation selon visibilité, capacités et préférences. Différencier téléchargement du module et des images. | Partiel | ADR-021 SEC-014 |
| FC25 | Hiérarchie de configuration | Validé | Défauts → site → animation → instance. Tester les surcharges contradictoires. Aucune variable globale mutable partagée. | Écart | ADR-014 ADR-028 |
| FC26 | Thème et préréglages | Validé | MarklhorTheme et MarklhorPreset distincts. Préserver les couleurs originales. Réserver Fibonacci et la variation lumineuse aux accents. Vérifier la cohérence intersites. | Partiel | ADR-015 ADR-016 |
| FC27 | Catalogue des paramètres | Retenu | Chaque clé publique comporte nom, type, unité, défaut, bornes, dépendances, exemple et mode d’application. Tester le rejet des valeurs invalides. | Écart | SEC-007 NFR-DOC-010 NFR-DOC-011 |
| FC28 | Modification à chaud | Retenu | Classer les changements en immédiats, différés au cycle ou structurels. interactive=false coupe les gestes sans imposer un changement de lecture. | Partiel | ADR-014 ADR-023 |
| FC29 | Isolation des instances | Retenu | Deux moteurs simultanés doivent garder leurs états, thèmes, temporisateurs et commandes propres. Tester aussi deux composants Vue. | À éprouver | ADR-028 SEC-019 INV-014 |
| FC30 | Cycle de vie | Retenu | Après destroy(), aucun rappel ni dessin, même si une commande tardive arrive. Tester le double démontage et 100 navigations. | Écart | SEC-012 INV-012 INV-016 INV-017 |
| FC31 | Ressources bornées | Retenu | Borner icônes, réserve, historique, surfaces et captures. Mesurer les allocations et la mémoire retenue. Ne pas imposer de pool sans mesure. | Partiel | SEC-008 SEC-009 SEC-010 ADR-027 |
| FC32 | Dégradation maîtrisée | Retenu | Tester module indisponible, image de réserve absente et canevas indisponible. Maintenir les compétences lisibles. | À éprouver | SEC-011 SEC-020 INV-013 |
| FC33 | Licence du moteur | Validé | MPL-2.0. Vérifier LICENSE, notices existantes et correspondance entre version livrée et sources accessibles de chaque fichier couvert. | Partiel | ADR-017 |
| FC34 | Marque et créations | Validé | Logo et identité originale réservés. Distinguer code du thème, ressources de marque et logos tiers. Tenir un inventaire de provenance. | Partiel | ADR-018 |
| FC35 | Distribution et version | Retenu | Versionner le moteur et identifier exactement la copie locale du site. Vérifier les quatre modules, la licence et le manifeste avant diffusion. | Écart | ADR-022 |
| FC36 | Documentation bilingue | Validé | Markdown FR et EN en phase 1. Documents liés, glossaire commun, mêmes décisions, état et identifiants. Vérifier les deux index. | Partiel | NFR-DOC-001–009 |
| FC37 | Contrat public | Retenu | Documenter API, unités, effets des commandes, erreurs et cycle de vie. Préparer JSDoc anglais. Aucun outillage documentaire dans le moteur livré. | Partiel | NFR-DOC-010–012 |
| FC38 | Architecture et UML | Validé | Sources UML 2, décisions ADR et règles d’arbitrage à tenir en phase avec le code. Mettre à jour UC-018 et les états de pause. | Écart | ADR-020 ADR-026 |
| FC39 | Qualification du rendu | Retenu | Comparer Canvas 2D et WebGL 2 à contenu et qualité équivalents, avec textures et gestes sur appareils réels. Publier mesures et limites. | À éprouver | ADR-009 ADR-010 |
| FC40 | Phasage et périmètre | Validé | Phase 1 moteur, Fibonacci Cubes, site et Markdown. Phase 2 Studio, documentation Web, référence générée, livres et démonstrations. | Observé | ADR-024 NFR-DOC-012 |
| FC41 | Stabilité de l’hôte | Validé | Conserver les SVG jusqu’au succès. À la perte, libérer la prise et les caches. Seconde perte en moins de 30 s ou exception après montage, repli pour cette instance. | Recette locale, mobiles à qualifier | FP16 FP17 F81–92 Q06 |
| FC42 | Continuité temporelle | Validé | Une boucle par instance. Verrouiller la permutation pendant la prise. En pause, conserver les poses indépendantes sans rattrapage. | Recette locale | FP18 F93–114 Q06 |
| FC43 | Intégrité et traçabilité | Validé | Vérifier les fichiers, la version, le commit et le tag de publication. | [12 critères](distribution.fr.md) | FP19 F115–128 |

## Constats concrets et AMDEC complémentaire

Les références Q ci-dessous complètent les risques fonctionnels F01 à F15 de la revue précédente. Elles n’ont pas de fréquence mesurée. Chaque ligne donne une cause, un effet, une action et une preuve attendue.

| Risque | Constat et conséquence | Correction proposée et preuve |
|---|---|---|
| Q01 · FC30 | Dans le montage à quatre icônes avec le moteur réel, douze pas après destruction n’ont rien dessiné. Un appel explicite à stop() après destroy() a encore produit quatre appels drawImage sur le canevas retiré. INV-012 est donc incomplet. | Neutraliser les commandes tardives ou renvoyer une erreur documentée. Vérifier zéro dessin, zéro notification et double destruction sans effet. |
| Q02 · FC19 | La graine détermine des trajectoires mais src/index.js ligne 88 tire les remplacements avec Math.random(). Un essai ne peut pas retrouver sa distribution à partir de la seule graine. | Injecter un générateur de tirage reproductible pour la recette. Conserver la variété en usage normal. Rejouer vingt cycles et comparer les identités. |
| Q03 · FC25–28 | Plusieurs réglages ludiques sont enfouis dans le code. Modifier la sensation d’un glissé oblige encore à retoucher le moteur. | Documenter les paramètres publics, injecter les réglages pertinents par instance et vérifier deux profils simultanés. Garder les constantes mathématiques et les invariants internes. |
| Q04 · FC22 | Le site exige les textes dans son domaine. TechIconList.vue lignes 194–225 contient titres, noms accessibles et aide. context-map.md décrit shared/data au lieu de core/domain. | Centraliser les textes dans home.content.js, tester leurs valeurs depuis le domaine et actualiser les deux cartes d’architecture. |
| Q05 · FC35 | vendor/phimotion/README.md mentionne trois fichiers et 9270450. Quatre modules sont intégrés. Un futur remplacement manuel peut perdre cloud.js. | Générer ou vérifier un manifeste des quatre fichiers, de la licence et de leurs empreintes à la compilation. Conserver l’origine de chaque ADR. |
| Q06 · FC29 | Le composant Vue conserve l’intention de lecture au niveau du module pour la navigation. Deux composants distincts pourraient partager cette préférence lors du montage. | Distinguer identité de scène et préférence de navigation. Monter deux scènes, en suspendre une puis recréer l’autre. |
| Q07 · FC12/32 | SEC-013 vise une CSP restrictive. Le moteur écrit des styles en ligne. Le décodage collectif inclut la réserve. Ces observations appellent des essais, elles ne constituent pas une preuve de vulnérabilité. | Tester la politique réellement déployée et une image de réserve cassée. Vérifier contenu statique, console, absence de boucle orpheline et récupération. |

## Règles de réalisation

- Utiliser des noms anglais explicites et le vocabulaire du domaine. Les exemples PascalCase, camelCase, préfixes is/has et variables CSS --pm- sont des conventions proposées. Aucun seuil arbitraire de lignes, de complexité ou de couverture n’a été retrouvé comme décision imposée.
- Documenter unités, valeurs limites, transitions et effets de bord. Maintenir les fonctions de calcul indépendantes des entrées du navigateur. Tester les calculs avec une horloge contrôlée et des événements horodatés.
- Avant de clore une évolution, relier besoin, critère, test et résultat. Vérifier lisibilité, sécurité, historique et documentation FR/EN. Actualiser le catalogue si une clé change, l’UML si le comportement change et l’ADR si la décision est structurante. Mesurer les coûts si le rendu est affecté.
- Pour chaque modification, conserver la possibilité de reproduire les gestes agréables déjà acquis. Recettes prioritaires de jeu : clic puis balayage immédiat, D→A sur une icône cliquée en retour, pause suivie d’une capture et transport au-dessus de la rangée.

## Configuration relevée

La configuration actuelle expose 50 entrées de premier niveau, dont performance qui contient 14 propriétés. Les valeurs sont figées et validées à la création. Le site remplace tolerancePx par 4 et autoplayDelayMs par 3 000 au premier démarrage. setInteractive et setFreePlay existent. Les méthodes génériques setOptions et setTheme des anciennes maquettes ne figurent pas dans l’API actuelle.

Mise à jour E · Les réglages publics comprennent la répulsion souris/doigt de 48/64 px, la capture de 21/13 fragments, la vitesse relative de glissé de 0,65, la poursuite plafonnée à 550 ms par défaut, le départ individuel de 1 400 ms et la récupération de 21 000 ms. Les limites de ressources doivent rester bornées. L’appui de réinitialisation de 650 ms appartient au site. La grille 5 × 5 est un invariant de Fibonacci Cubes.

| Clé | Défaut du moteur |
|---|---|
| `interactive` | true |
| `orderedCycle` | false |
| `fragmentPalette` | null |
| `durationMs` | 2584 |
| `returnMs` | 5000 |
| `reverseMs` | 3000 |
| `idleMs` | 377 |
| `autoplayDelayMs` | 0 |
| `grabRadius` | 85 |
| `touchGrabRadius` | 105 |
| `throwMs` | 420 |
| `holdMs` | 500 |
| `doubleMs` | 250 |
| `dragMs` | 180 |
| `tolerancePx` | 10 |
| `targetX` | 0.8571428571428571 |
| `targetY` | 0.08 |
| `spread` | 1 |
| `bevel` | 0.08 |
| `seed` | 42 |
| `suspendFps` | 50 |
| `resumeFps` | 55 |
| `theme` | #e98232 · #8dbcf4 · #b19be8 · #ffab65 · #afca91 · #e5e8ef · #1c2029 |
| `performance.adaptiveQuality` | true |
| `performance.adaptiveResolution` | true |
| `performance.resolutionDownMs` | 2000 |
| `performance.resolutionUpMs` | 8000 |
| `performance.targetFps` | 60 |
| `performance.warningFps` | 50 |
| `performance.criticalFps` | 25 |
| `performance.minimumFps` | 15 |
| `performance.downgradeDelayMs` | 1000 |
| `performance.upgradeDelayMs` | 3000 |
| `performance.hysteresisFps` | 5 |
| `performance.prioritizeInteraction` | true |
| `performance.allowInteractionSuspension` | false |
| `performance.allowAutoplaySuspension` | true |

## Sources et limites

- Fil d’origine Site PN et décisions de reprise. Les 78 références ne sont pas 78 validations indépendantes.
- [Dossier moteur](engineering.fr.md), [gestes](icon-pool.md), [code du moteur](../src), `Site PN/ARCHITECTURE.md`, `Site PN/src/contexts/home/ui/components/TechIconList.vue`.
- Cours de conception logicielle et architecture, chapitres 11 à 13 et 21. Les chapitres sur la cohésion, les tests, les contextes et les ports éclairent les recommandations.
- [MPL 2.0, sections 2.3 et 3](https://www.mozilla.org/en-US/MPL/2.0/) et [FAQ Mozilla, Q16](https://www.mozilla.org/en-US/MPL/2.0/FAQ/#minified-js). Lors de la distribution du JavaScript minifié couvert, informer les destinataires de la manière d’obtenir la source correspondante. Le site prévoit un lien de licence et des sources locales. Vérifier leur accessibilité après déploiement. La réserve des droits de marque est distincte du code. Les documents facultatifs de marque ne sont pas présentés comme des obligations de la MPL.
- Contrôles sur fichiers et simulations locales. Ni audit de sécurité complet, ni certification de conformité, ni qualification physique sur téléphone. Aucun code de production changé pendant cette revue.

fragmentPalette accepte null par défaut ou quatre couleurs #RRGGBB en deux paires clair/foncé. Les fragments alternent de dominante selon la case et retrouvent la texture source au retour.
