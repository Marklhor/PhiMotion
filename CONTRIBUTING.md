# Contribuer / Contributing

## Français

1. Crée une branche de travail. Décris le comportement attendu et le scénario de reproduction. Pour un problème sensible, suis [SECURITY.md](SECURITY.md).
2. Ajoute un test de régression. Garde des identifiants anglais, des unités explicites et des paramètres propres à chaque instance. Évite les dépendances d’exécution. Conserve les notices MPL-2.0.
3. Exécute `node --test` à la racine avec Node.js 22 ou 26. Actualise les deux langues, les exigences et le risque concerné dans la [feuille de route](docs/roadmap.md).
4. Décris les résultats et les cas non essayés. Pour la recette Q06, vérifie deux scènes natives et deux composants Vue réels dans le projet d’intégration en inversant les rôles. Ces essais navigateur restent distincts des tests unitaires du moteur.

Les branches de travail permettent les expérimentations. Les contrôles automatisés ne donnent aucune autorisation de fusion ou de publication. Les changements de rendu ou de gestes demandent une validation fonctionnelle.

## English

1. Create a working branch. Describe the expected behaviour and reproduction steps. Follow [SECURITY.md](SECURITY.md) for sensitive reports.
2. Add a regression test. Use English identifiers, explicit units and per-instance settings. Avoid runtime dependencies. Preserve MPL-2.0 notices.
3. Run `node --test` at the repository root with Node.js 22 or 26. Update both languages, the requirements and the affected risk in the [roadmap](docs/roadmap.md).
4. Report results and untested cases. Q06 acceptance covers two native scenes and two real Vue components in the integration project, swapping roles. Run browser checks separately from engine unit tests.

Working branches allow experiments. Passing automation grants no permission to merge or publish. Rendering and gesture changes require functional review.
