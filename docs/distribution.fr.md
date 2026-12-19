# Alpha.8 · Livraison hors ligne

[English](distribution.en.md) · [UML 2](distribution.fr.puml) · [FP19](requirements.fr.md) · [AMDEC](roadmap.md#fp19)

## Fabriquer et vérifier

Utiliser Git et Python 3.11 ou ultérieur avec sa bibliothèque standard. Aucun outil de livraison ne s’exécute dans le navigateur. Depuis la racine du dépôt, partir du commit voulu, avec un arbre propre et un dossier de sortie neuf hors du dépôt.

```sh
python -B scripts/test_distribution.py
python -B scripts/distribution.py build ../candidate
python -B scripts/distribution.py verify ../candidate
```

Sous Linux, remplacer python par python3 au besoin. Pour qualifier une version déjà étiquetée, ajouter `--tag v0.1.0-alpha.8` à la commande de vérification uniquement quand cette référence existe localement. Le contrôle exige la version de package.json et le commit HEAD exact. Une candidate peut être vérifiée sans tag. Rien ne crée de tag ni ne publie de fichier.

## Contrat FC43

| Critère | Contrôle |
|---|---|
| FC43-01 | Comparer la version et le commit. Exiger le tag lors de la recette de publication. |
| FC43-02 | Lire les objets Git, indépendamment des conversions de la copie de travail. |
| FC43-03 | Livrer huit fichiers dans package/ pour chaque distribution et tout l’inventaire dans PhiMotion/ pour le projet. |
| FC43-04 | Refuser les chemins supplémentaires, liens, doublons et fichiers manquants. Examiner chaque ajout à scripts/distribution-files.txt. |
| FC43-05 | Imposer LF, y compris pour PlantUML. |
| FC43-06 | Vérifier les empreintes des trois archives et du manifeste. Le manifeste identifie le commit et chaque source. |
| FC43-07 | Le site compare ses cinq fichiers couverts et ses métadonnées à une référence indépendante avant compilation et à l’export. |
| FC43-08 | Reconstruire sans réseau. Les essais Node et npm pack hors ligne restent distincts. |
| FC43-09 | Garder les contrôles hors du moteur et comparer les quatre modules à l’alpha.7. |
| FC43-10 | Une validation technique ne déclenche ni fusion, ni publication GitHub, ni publication npm. |
| FC43-11 | Conserver les anciennes livraisons. Refuser un dossier de sortie existant. |
| FC43-12 | Interrompre la commande à la première divergence. Vérifier le commit et l’inventaire avant toute nouvelle fabrication. |

## Limites et intégration

La commande verify régénère les octets attendus, puis compare les cinq fichiers. Utiliser le même environnement Python et zlib pour la comparaison binaire. Les contenus décompressés doivent rester identiques au commit sur toutes les plateformes. L’empreinte ne prouve pas l’identité de l’auteur. Pour une intégration, partir d’un commit vérifié indépendamment et comparer le manifeste avant de changer la référence locale. Après publication autorisée, vérifier le tag et les empreintes des pièces jointes distantes.

Les huit diagrammes du ZIP complet de l’alpha.7 utilisaient CRLF. Leurs textes normalisés sont identiques aux sources. La livraison historique reste inchangée. Les archives de distribution contiennent les guides, le paquet, la licence et quatre modules. Utiliser le projet complet pour suivre les liens vers la documentation et les tests.
