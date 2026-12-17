# PhiMotion — Registre historique / Historical register

16 décembre 2026 · [Contraintes FR](PhiMotion-contraintes.fr.md) · [Requirements EN](PhiMotion-constraints.en.md)

Les références et les statuts historiques viennent du fil Reprendre le travail sur le site PN. Les intitulés EN et les rattachements FC sont des ajouts de cette revue. Un statut du fil décrit la décision de l’époque et ne prouve ni validation individuelle par l’auteur ni conformité du produit. Le mot « obligatoire » désigne le classement proposé au dossier de sécurité.

The identifiers and original statuses come from the project conversation. English descriptions and constraint mappings were added in this review. A historical label is neither a separate sign-off nor evidence of product compliance. “Obligatoire” reflects the proposed security checklist.

**Correspondance / Crosswalk.** ADR-01 à ADR-05 du dossier actuel et ADR-001 à ADR-028 du fil appartiennent à deux séries distinctes. Conserver leur origine lors de toute migration. The mapping below is by subject, not a renumbering.

| Dossier actuel / Current file | Fil d’origine / Conversation | Sujet / Subject |
|---|---|---|
| ADR-01 | ADR-003, 008, 026 | Domaine et orchestration / Domain and orchestration |
| ADR-02 | ADR-004, 005, 027 | Données et fragments / Data and fragments |
| ADR-03 | ADR-008, 009, 028 | Façade et rendu / Facade and rendering |
| ADR-04 | ADR-013, 016, 021, 024 | Adaptation et phases / Adaptation and phases |
| ADR-05 | ADR-017, 018, 022 | Licence et distribution / Licensing and distribution |

## Architecture

| ID | Français | English | Historique / Historical status | FC |
|---|---|---|---|---|
| ADR-001 | JavaScript natif | Native JavaScript | Acceptée | FC23 |
| ADR-002 | Absence de dépendances de production supplémentaires | No added production dependencies | Acceptée | FC23 |
| ADR-003 | Architecture hybride DDD et hexagonale | Hybrid DDD and hexagonal design | Acceptée | FC20 |
| ADR-004 | Data-Oriented Design | Data-oriented design | Acceptée, optimisation à mesurer | FC20 |
| ADR-005 | ECS léger | Lightweight ECS | Acceptée | FC20 |
| ADR-006 | Cœur mathématique déterministe | Deterministic mathematical core | Retenue | FC19 |
| ADR-007 | Moteur temporel réversible | Reversible time model | Acceptée | FC19 |
| ADR-008 | Séparation des interactions et du rendu | Separate input and rendering | Retenue | FC21 |
| ADR-009 | Choix Canvas ou WebGL | Canvas or WebGL | Expérimentale | FC39 |
| ADR-010 | Rendu instancié | Instanced rendering | À évaluer | FC39 |
| ADR-011 | Adaptation dynamique aux performances | Adaptive performance | Acceptée | FC07 |
| ADR-012 | Gestion des seuils avec hystérésis | Hysteresis | Acceptée | FC07 |
| ADR-013 | Adaptation aux périphériques | Device adaptation | Acceptée | FC13 |
| ADR-014 | Configuration hiérarchique | Layered settings | Acceptée | FC25 |
| ADR-015 | Personnalisation des thèmes | Custom themes | Acceptée | FC26 |
| ADR-016 | MarklhorTheme | MarklhorTheme | Acceptée | FC26 |
| ADR-017 | Licence MPL 2.0 | MPL 2.0 | Acceptée | FC33 |
| ADR-018 | Réservation des droits de marque | Reserved brand rights | Acceptée | FC34 |
| ADR-019 | Développement piloté par les tests | Test-driven development | Recommandée | FC18 |
| ADR-020 | Documentation UML 2.5.1 | UML 2.5.1 documentation | Acceptée | FC38 |
| ADR-021 | Chargement conditionnel | Conditional loading | Acceptée | FC24 |
| ADR-022 | Distribution et versionnement du moteur | Distribution and versioning | Retenue | FC35 |
| ADR-023 | Respect des préférences utilisateur | User preferences | Acceptée | FC05 |
| ADR-024 | Séparation de PhiMotion Studio | Separate Studio | Acceptée | FC40 |
| ADR-025 | Budget de poids | Size budget | Acceptée comme objectif | FC08 |
| ADR-026 | Gestion centralisée des commandes | Centralised command handling | Retenue | FC21 |
| ADR-027 | Réduction des allocations pendant le rendu | Reduce rendering allocations | Retenue | FC31 |
| ADR-028 | Isolation des instances | Isolate instances | Retenue | FC29 |

## Sécurité / Security

| ID | Français | English | Historique / Historical status | FC |
|---|---|---|---|---|
| SEC-001 | Aucun chargement de bibliothèque distante | No remote libraries | Obligatoire | FC23 |
| SEC-002 | Aucune dépendance supplémentaire en production | No additional production dependencies | Obligatoire | FC23 |
| SEC-003 | Aucune exécution dynamique de chaînes de caractères | No dynamic string execution | Obligatoire | FC12 |
| SEC-004 | Aucune construction de contenu HTML à partir de données non fiables | No HTML built from untrusted input | Obligatoire | FC12 |
| SEC-005 | Aucune collecte de données personnelles | No personal data collection | Obligatoire | FC12 |
| SEC-006 | Aucune transmission réseau propre au moteur | No engine-originated network traffic | Obligatoire | FC12 |
| SEC-007 | Validation stricte des paramètres de configuration | Strict configuration checks | Obligatoire | FC27 |
| SEC-008 | Limitation des ressources graphiques | Bound graphic resources | Obligatoire | FC31 |
| SEC-009 | Limitation du nombre d'objets actifs | Cap active objects | Obligatoire | FC31 |
| SEC-010 | Limitation des historiques temporels | Limit history | Obligatoire | FC31 |
| SEC-011 | Gestion déterministe des erreurs | Deterministic error handling | Obligatoire | FC32 |
| SEC-012 | Libération des ressources lors de la destruction | Release resources on teardown | Obligatoire | FC30 |
| SEC-013 | Compatibilité avec une politique CSP restrictive | Compatibility with strict CSP | Obligatoire | FC12 |
| SEC-014 | Ressources graphiques locales et maîtrisées | Controlled local assets | Obligatoire | FC24 |
| SEC-015 | Aucun secret dans le code ou sa configuration | No embedded secrets | Obligatoire | FC12 |
| SEC-016 | Aucun stockage permanent des gestes | No permanent gesture storage | Obligatoire | FC12 |
| SEC-017 | Aucun journal contenant des données personnelles | No personal information in logs | Obligatoire | FC12 |
| SEC-018 | Absence de droits ou permissions inutiles | No unnecessary permissions | Obligatoire | FC12 |
| SEC-019 | Isolation des instances du moteur | Isolate engine instances | Obligatoire | FC29 |
| SEC-020 | Fonctionnement statique de secours en cas d'erreur | Static fallback on failure | Obligatoire | FC32 |

## Invariants

| ID | Français | English | Historique / Historical status | FC |
|---|---|---|---|---|
| INV-001 | Une icône contient exactement 25 cubes logiques dans Fibonacci Cubes | 25 logical cubes per Fibonacci Cubes icon | Invariant | FC06 |
| INV-002 | Chaque cube appartient à une seule icône | One owner per cube | Invariant | FC06 |
| INV-003 | Chaque icône possède un identifiant unique dans son instance | Unique identity per icon and instance | Invariant | FC06 |
| INV-004 | Une seule icône individuelle peut progresser en marche avant par glissement | One directly driven forward icon per drag | Invariant | FC13 |
| INV-005 | Plusieurs icônes peuvent se reconstruire simultanément | Concurrent returns allowed | Invariant | FC13 |
| INV-006 | Une progression reste comprise entre 0 et 1 | Progress in [0,1] | Invariant | FC06 |
| INV-007 | Une opacité reste comprise entre 0 et 1 | Opacity in [0,1] | Invariant | FC06 |
| INV-008 | Une permutation conserve toutes les icônes sans duplication | No duplicates after permutation | Invariant | FC06 |
| INV-009 | Une permutation conserve les emplacements occupés et le nombre d'icônes par ligne | Preserve occupied slots and row counts | Invariant | FC06 |
| INV-010 | Une inversion conserve la continuité de la position | Continuous reversal | Invariant | FC19 |
| INV-011 | Une pause volontaire ne peut pas être annulée par une reprise automatique | Never automatically override an explicit pause | Invariant | FC05 |
| INV-012 | Un objet détruit ne produit plus aucun rendu | No rendering after destruction | Invariant | FC30 |
| INV-013 | Une ressource graphique indisponible ne rend pas les compétences illisibles | Unreadable image must not hide skills | Invariant | FC32 |
| INV-014 | Une instance ne modifie pas les données d'une autre instance | No state changes across instances | Invariant | FC29 |
| INV-015 | Le moteur n'effectue aucune transmission de données personnelles | No personal data transmission | Invariant | FC12 |
| INV-016 | Une animation statique au repos ne conserve aucune boucle graphique inutile | No unnecessary idle drawing | Invariant | FC30 |
| INV-017 | Une interaction annulée ne laisse aucun pointeur actif | No active pointer after cancellation | Invariant | FC30 |
| INV-018 | Un redimensionnement ne modifie pas l'identité des icônes | Preserve icon identity on resize | Invariant | FC06 |
| INV-019 | Un seul fragment par rang dans une prise, croisements visuels permis | One fragment per grip rank, visual crossings allowed | Invariant | FC13 |

## Documentation

| ID | Français | English | Historique / Historical status | FC |
|---|---|---|---|---|
| NFR-DOC-001 | Documentation principale en français et en anglais | French and English main docs | Validée | FC36 |
| NFR-DOC-002 | Documentation au format Markdown | Markdown | Validée | FC36 |
| NFR-DOC-003 | Identifiants du code en anglais | English identifiers | Validée | FC17 |
| NFR-DOC-004 | Vocabulaire stable, explicite et cohérent | Stable explicit vocabulary | Validée | FC17 |
| NFR-DOC-005 | Glossaire bilingue commun | Shared bilingual glossary | Retenue | FC17 |
| NFR-DOC-006 | Navigation entre les traductions | Translation links | Retenue | FC36 |
| NFR-DOC-007 | Conservation de l'historique des décisions | Decision history | Retenue | FC15 |
| NFR-DOC-008 | Traçabilité indépendante de la langue | Language-independent traceability | Retenue | FC15 |
| NFR-DOC-009 | Contrôle de cohérence documentaire | Documentation consistency checks | Retenue | FC36 |
| NFR-DOC-010 | Documentation de toutes les interfaces publiques | Document all public interfaces | Retenue | FC37 |
| NFR-DOC-011 | Unités de mesure explicites | Explicit units | Retenue | FC17 |
| NFR-DOC-012 | Absence de documentation embarquée inutilement en production | No unnecessary docs in the runtime bundle | Retenue | FC37 |

## Révisions à conserver / Revisions to preserve

- INV-004 concerne la commande directe. Plusieurs retours ou animations autonomes restent possibles. / Direct control is exclusive. Autonomous effects and concurrent returns remain possible.
- INV-008 doit distinguer permutation et remplacement par une image de réserve. / A swap and a reserve substitution require different identity checks.
- INV-018 · Conserver le début de la rangée dans son ordre visible. / Retain the leading icons in display order.
- ADR-009 et ADR-010 restent des questions de qualification. / Backend qualification and instancing remain open.
- ADR-019 est une recommandation. / TDD was recommended.
