# jarchi-scripts

Scripts [jArchi](https://github.com/archimatetool/archi-scripting-plugin) pour
automatiser la modélisation ArchiMate dans [Archi](https://www.archimatetool.com/).

## Installation

1. Installer le plugin jArchi dans Archi.
2. Cloner ce dépôt.
3. Dans Archi : *Préférences → Scripting → Scripts Manager*, pointer le dossier
   des scripts vers `scripts/` de ce clone.
4. Les scripts apparaissent dans le *Scripts Manager*. Double-clic pour exécuter.

## Organisation

| Dossier | Rôle |
|---|---|
| `scripts/lib/` | fonctions partagées, chargées par `load()`. Jamais exécutées seules. |
| `scripts/generation/` | création d'éléments, relations et vues |
| `scripts/qualite/` | contrôles de cohérence du modèle, en lecture seule |
| `scripts/consultation/` | affichage d'informations sur le modèle, en lecture seule, sans fichier produit |
| `scripts/edition/` | modification des concepts par formulaire, après confirmation |
| `scripts/export/` | sorties CSV, Markdown, rapports |
| `scripts/mise-en-forme/` | apparence des vues : couleurs, styles |

## Scripts

| Script | Sélection | Effet |
|---|---|---|
| `mise-en-forme/copier-libelles.ajs` | l'objet source et un ou plusieurs objets cibles, dans une vue | **Modifie les vues**, après confirmation. Ajoute le label de la source (onglet *Label*) à la fin du label de chaque cible, après un retour à la ligne ; une cible sans label le reçoit tel quel. Si plusieurs objets sélectionnés ont un label, le script demande lequel est la source. Une cible qui contient déjà ce label n'est pas modifiée. |

## Propriétés lues par les scripts

Propriétés à poser sur les éléments du modèle (onglet *Propriétés* d'Archi).
Le nom est sensible à la casse ; il se change dans la constante en tête du script.

| Propriété | Script | Valeurs | Effet |
|---|---|---|---|
| `niveau_degrade` | `mise-en-forme/degrade-superposition.ajs` | entier ≥ 0, ou `exclu` | Position de l'élément dans l'imbrication, 0 = le plus à l'extérieur. Remplace la position calculée : les éléments d'une même couche à la même position ont la même couleur, dans toutes les vues traitées ensemble. Les éléments imbriqués sans propriété prolongent la position de leur conteneur. `exclu` : l'élément n'est pas teinté. Valeur invalide : position calculée, signalée dans la console. |

## Conventions

- Extension `.ajs` pour un script exécutable, `.js` pour une bibliothèque.
- Chaque script commence par un en-tête : objectif, prérequis (sélection,
  modèle ouvert), effets sur le modèle.
- Un script qui modifie le modèle le dit dans son nom ou son en-tête.
- Chargement d'une bibliothèque : `load(__DIR__ + "../lib/commun.js");`
- Aucun modèle `.archimate` ni export dans le dépôt.
