# Sécurité / Security

## Français

La version candidate locale suivie est **0.1.0-rc.2** sur `main`. Le tag historique `v0.1.0-rc.1` reste disponible. Les correctifs visent la version en développement, sans garantie de rétroportage ni de délai. Pour identifier une copie antérieure portant le numéro RC.1, joins si possible le commit ou le manifeste de distribution.

Les démos utilisent des scripts et des feuilles de style de même origine. Pour les héberger, appliquer l’en-tête HTTP `Content-Security-Policy: frame-ancestors 'self'` en complément des politiques HTML. Il permet le test de récupération Canvas dans un cadre de même origine. Le fichier `_headers` cible les deux démos pour les hébergeurs compatibles servant le dépôt à la racine. Ailleurs, adapter les chemins et vérifier l’en-tête dans la réponse HTTP. Ne pas appliquer ces règles à l’ensemble du site hôte.

Pour signaler un problème sensible, utilise le signalement privé de vulnérabilité du dépôt GitHub si cette option est disponible. Sinon, demande au responsable un canal privé sans décrire publiquement le problème. Indique la version ou le commit, le navigateur, les conditions d’apparition et l’impact constaté. Retire les données personnelles, les jetons et les images confidentielles. Ne publie aucun détail sensible dans une issue, une demande de fusion ou un journal de CI.

L’hôte choisit les images, borne la réserve et gère sa politique de sécurité. Utilise des ressources locales maîtrisées et des options de confiance. Appelle `destroy()` au démontage. L’isolation des instances protège leur état fonctionnel. Les instances partagent le contexte de sécurité de la page.

## English

The current local release candidate is **0.1.0-rc.2** on `main`. Historical tag `v0.1.0-rc.1` remains available. Fixes target the development version with no guaranteed backports or response time. For older builds labelled RC.1, include the commit or distribution manifest when available.

The demos use same-origin scripts and stylesheets. Serve them with the HTTP header `Content-Security-Policy: frame-ancestors 'self'` alongside the HTML policies. This permits the same-origin Canvas recovery test. The `_headers` file covers both demos on compatible hosts serving the repository at the root. Elsewhere, adjust paths and verify the HTTP response header. Keep these rules scoped to the demos.

Use private vulnerability reporting on the GitHub repository if available. Otherwise ask the maintainer for a private channel without disclosing details publicly. Include the version or commit, browser, conditions and observed impact. Remove personal data, tokens and confidential images. Keep sensitive details out of public issues, pull requests and CI logs.

The host selects images, bounds the reserve and sets its security policy. Use trusted local assets and settings. Call `destroy()` on unmount. Isolation separates instance state. Instances share the page’s security context.
