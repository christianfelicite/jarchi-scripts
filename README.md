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

Le détail (prérequis, règles, limites) est dans l'en-tête de chaque script.
« Lecture seule » : le modèle n'est pas modifié.

| Script | Sélection | Effet |
|---|---|---|
| `qualite/elements-orphelins.ajs` | un modèle | Lecture seule. Filtre l'arbre du modèle : n'y restent que les éléments sans aucune relation, dans leurs dossiers ; relations et vues masquées. Arbre recalculé après chaque modification, annulation ou rétablissement. Relancer le script retire le filtre. |
| `qualite/concepts-hors-vue.ajs` | un modèle | Lecture seule. Liste dans la console les éléments et relations qui ne figurent dans aucune vue, et filtre l'arbre du modèle sur ces concepts, dans leurs dossiers. Arbre recalculé après chaque modification, annulation ou rétablissement. Relancer le script retire le filtre. |
| `qualite/retirer-filtres-arbre.ajs` | aucune | Lecture seule. Retire de l'arbre du modèle les filtres posés par `elements-orphelins.ajs` et `concepts-hors-vue.ajs`. Le bouton de réinitialisation de la barre de recherche d'Archi ne les retire pas. |
| `consultation/historique-element.ajs` | un seul élément, relation ou vue ; modèle géré par coArchi 1 | Lecture seule. Affiche l'historique Git de l'objet dans un tableau (date, auteur, action, message, commit), avec tri, filtre et détail du commit au double-clic. Demande la commande `git` (variable `GIT` de `lib/git.js`). |
| `consultation/selectionner-par-type.ajs` | une vue dans l'arbre, ou un objet dans une vue ouverte (à défaut : la vue de l'éditeur actif) | Lecture seule. Sélectionne dans la vue tous les objets du ou des types choisis (ex. tous les objets métier). Une fenêtre liste les types présents (éléments, relations, autres objets) avec leur nombre ; saisir un ou plusieurs numéros, ou les précéder de `-` pour tout sélectionner sauf ces types (ex. `-3, 5`). Par défaut : les types des objets déjà sélectionnés. Type du concept, pas la spécialisation. |
| `generation/importer-plantuml.ajs` | un modèle | **Modifie le modèle**, après confirmation. Importe un diagramme PlantUML ArchiMate (fichier choisi au lancement) : crée ses éléments, ses relations et une vue nouvelle, nommée d'après le titre du diagramme. Syntaxes lues : macros de la bibliothèque standard (`Business_Actor(alias, "Nom")`, `Rel_Serving(a, b, "nom")`, suffixes `_Up`, `_r`, `_dir`…), mot-clé natif `archimate #Business "Nom" as alias <<business-actor>>`, groupes (`Grouping`, `Group`, `rectangle`), imbrication par accolades, `!include` local. Flèches natives : `*--` composition, `o--` agrégation, `--\|>` spécialisation, `..\|>` réalisation, autres en association. Élément ou relation déjà présent (même type, même nom, mêmes extrémités) : réutilisé, pas dupliqué ; les jonctions sont toujours créées. Disposition en couches (la cible sous la source), `left to right direction` respecté ; positions PlantUML non reproduites. Relation interdite par ArchiMate, ligne non reconnue : ignorées, listées dans la console avec leur numéro de ligne. |
| `edition/copier-proprietes.ajs` | l'objet source et un ou plusieurs objets cibles, dans l'arbre ou dans une vue | **Modifie le modèle**, après confirmation. Copie les propriétés de la source vers les cibles, clés choisies au lancement. Clé absente : ajoutée à la fin ; valeur différente : le script demande une fois s'il faut écraser ou conserver. Un objet de vue désigne son concept. Si plusieurs objets ont des propriétés, le script demande lequel est la source. Relancer ne duplique rien. |
| `edition/formulaire-vue.ajs` | une ou plusieurs vues, ou un objet dans une vue ouverte | **Modifie le modèle**, après confirmation. Tableau éditable des éléments et relations des vues : nom, spécialisation, documentation, propriétés, attributs de certaines relations (type d'accès, force, sens). Les modifications valent pour toutes les vues où figurent les concepts. |
| `edition/inverser-relations.ajs` | une ou plusieurs relations, dans l'arbre ou dans une vue | **Modifie le modèle et les vues**, après confirmation. Échange source et cible de chaque relation, sur place : identifiant, nom, documentation et propriétés conservés. Dans les vues, la connexion garde son tracé (points de cassure, position du libellé). Sens inverse interdit par ArchiMate : relation ignorée, signalée dans la console. Annulable par Ctrl+Z. |
| `edition/proposer-noms.ajs` | le modèle, ou des dossiers, vues ou éléments (dans l'arbre ou dans une vue) | **Modifie la documentation**, après confirmation ; les noms ne changent pas. Contrôle la formulation des noms des éléments (conventions en français) : espaces, majuscule initiale, ponctuation finale, nom tout en majuscules, type en préfixe ; verbe à l'infinitif pour processus, fonctions, interactions et chaînes de valeur (« Gestion des commandes » → « Gérer les commandes ») ; groupe nominal pour capacités et éléments de structure ; participe passé pour les événements. Liste les écarts dans la console et écrit un nom proposé et les remarques à la fin de la documentation, entre `[Proposition de nom]` et `[Fin de la proposition]`. Relancer remplace le bloc ; un nom devenu correct perd le sien. Refuser la confirmation : simple contrôle, rien n'est modifié. Règles (types par famille, préfixes, noms d'action et leur verbe…) dans `edition/proposer-noms-regles.js`, modifiable sans toucher au script ; mode d'emploi en tête du fichier. Règles propres au modèle : propriétés d'une vue « Règles de nommage », ajoutées à celles du fichier (voir ci-dessous). |
| `edition/restaurer-element.ajs` | un seul élément ou une seule relation ; modèle géré par coArchi 1 | **Modifie le modèle**, après confirmation. Rend à l'élément le nom, la documentation et les propriétés qu'il avait à un commit choisi dans son historique. Le dépôt n'est pas modifié : la restauration est à valider par « Commit » dans coArchi. |
| `export/drawio.ajs` | une ou plusieurs vues, ou un objet dans une vue ouverte | Lecture seule. Écrit un fichier `.drawio`, une page par vue : positions, imbrication, couleurs, libellés, propriétés, points de cassure et images conservés, pictogrammes de la palette draw.io « ArchiMate 3.2 ». |
| `export/export-partiel.ajs` | un modèle enregistré, objets marqués par la propriété `nom_modele_export` | Enregistre le modèle source après confirmation, sans le modifier. Une fenêtre liste les noms de modèle d'export trouvés dans `nom_modele_export` et fait choisir les exports à produire, le dossier de destination et la reprise des relations non dessinées ; elle reprend le dernier choix fait pour ce modèle (mémorisé dans les préférences Java de l'utilisateur, hors du modèle), un export nouveau étant coché. Écrit dans le dossier choisi un fichier `.archimate` autonome par export coché, à importer dans un autre modèle par l'import natif d'Archi. Un objet peut aller dans plusieurs exports. Identifiants conservés : un nouvel import met à jour au lieu de dupliquer. |
| `export/vue-tableau-csv.ajs` | une ou plusieurs vues, ou un objet dans une vue ouverte | Lecture seule. Affiche éléments et relations des vues dans deux onglets (tri, filtre), puis exporte l'onglet actif en CSV (UTF-8 avec BOM, séparateur « ; », lisible par Excel FR). |
| `mise-en-forme/copier-libelles.ajs` | l'objet source et un ou plusieurs objets cibles, dans une vue | **Modifie les vues**, après confirmation. Ajoute le label de la source (onglet *Label*) à la fin du label de chaque cible, après un retour à la ligne ; une cible sans label le reçoit tel quel. Si plusieurs objets sélectionnés ont un label, le script demande lequel est la source. Une cible qui contient déjà ce label n'est pas modifiée. |
| `mise-en-forme/degrade-superposition.ajs` | une ou plusieurs vues, ou un objet dans une vue ouverte | **Modifie les vues**, après confirmation. Rend plus vive la couleur des objets imbriqués selon leur rang d'imbrication (même teinte, saturation renforcée, 4 rangs distincts ; les objets posés sur la vue gardent la couleur de leur couche). Action choisie au lancement : profond vif (rang = profondeur depuis le bord de la vue, toutes couches et groupes comptés), intérieur vif (rang = niveau dans une même couche), ou retour aux couleurs par défaut (efface le dégradé). Les couleurs personnalisées remplacées sont notées dans la propriété `couleur_origine_degrade` de la vue et restaurées au retour. Rang forçable par la propriété `niveau_degrade` (voir ci-dessous). Couleurs de base lues dans un **nuancier** : toute vue dont le nom commence par « Nuancier » ; couleur de remplissage du premier élément de chaque couche qui n'est pas imbriqué dans un élément de la même couche. Plusieurs nuanciers : choix au lancement ; le dernier nuancier choisi pour le modèle est proposé par défaut (mémorisé hors du modèle, dans les préférences de l'utilisateur), à défaut « Nuancier dégradé ». Aucun : « Nuancier dégradé » créé avec les couleurs par défaut (par couche, 5 éléments imbriqués : la base et ses rangs 1 à 4, tous les rangs distincts), à modifier puis relancer. Les nuanciers sont rangés dans le sous-dossier « Paramètres » des vues (créé au besoin, avec la confirmation ; ceux de l'ancien dossier « Nuanciers » y sont déplacés) ; les éléments d'un nuancier créé, dans le sous-dossier « Nuanciers » de leur dossier (Métier, Application…). Dans un nuancier, les éléments imbriqués dans un élément de la même couche sont un aperçu : le script leur donne la teinte de leur rang à chaque dégradé ; rien d'autre n'y est modifié. |
| `mise-en-forme/libelle-propriete.ajs` | des objets dans une vue ouverte, ou une ou plusieurs vues | **Modifie les vues**, après confirmation. Affiche au-dessus du nom la valeur d'une propriété du concept : `${property:clé}` (expression native d'Archi) placé en tête du label, suivi d'un retour à la ligne, le nom à la fin ; valeur modifiée suivie. Clé choisie au lancement parmi celles des objets traités. Objet sans valeur non modifié. Label existant complété, repli `wordwrap` conservé, aucun cumul à la relance. `-` devant le choix retire la propriété du label. Vue sélectionnée : ses éléments et groupes, pas les connexions. |
| `mise-en-forme/replier-libelles.ajs` | des objets dans une vue ouverte, ou une ou plusieurs vues | **Modifie les vues**, après confirmation. Limite la largeur du texte des objets : le label devient `${wordwrap:N:…}` (expression native d'Archi 4.8+), N saisi au lancement ; texte replié aux espaces, renommages suivis. Label existant englobé, repli existant mis à jour sans cumul. `0` retire le repli. Vue sélectionnée : ses éléments et groupes, pas les connexions. |

Les fichiers de `lib/` (`commun.js`, `tableau.js`, `git.js`, `filtre-arbre.js`) sont des
bibliothèques chargées par les scripts, pas des scripts à lancer.

## Propriétés lues par les scripts

Propriétés à poser sur les objets du modèle (onglet *Propriétés* d'Archi).
Le nom est sensible à la casse ; il se change dans la constante en tête du script.

| Propriété | Script | Valeurs | Effet |
|---|---|---|---|
| `nom_modele_export` | `export/export-partiel.ajs` | nom du modèle d'export, ou `-nom` pour l'exclure de cet export ; plusieurs noms séparés par `;`, ou plusieurs propriétés du même nom. Casse, espaces autour et suffixe `.archimate` ignorés | Chaque nom produit le fichier `<nom>.archimate`, dont le modèle s'appelle `<nom>`. Pose possible sur un élément, une relation, une vue ou un dossier. Vue : exportée avec les concepts qu'elle affiche. Relation : exportée avec sa source et sa cible. Élément : exporté seul. Dossier : décision transmise à tout son contenu, sauf marquage propre contraire. Pour un export donné, objet sans marquage le concernant : décision du dossier parent, puis de ses ancêtres ; sans décision, l'objet n'y est pas. `nom` et `-nom` sur le même objet : l'exclusion l'emporte. Un concept exclu reste exporté s'il figure dans une vue exportée ou est l'extrémité d'une relation exportée ; c'est signalé dans la console. Exemple : `Cible A; Cible B` exporte l'objet dans `Cible A.archimate` et `Cible B.archimate`. L'ancienne propriété `export` (`oui`/`non`) n'est plus lue. |
| `niveau_degrade` | `mise-en-forme/degrade-superposition.ajs` | entier ≥ 0, ou `exclu` | Position de l'élément dans l'imbrication, 0 = le plus à l'extérieur. Remplace la position calculée : les éléments d'une même couche à la même position ont la même couleur, dans toutes les vues traitées ensemble. Les éléments imbriqués sans propriété prolongent la position de leur conteneur. `exclu` : l'élément n'est pas teinté. Valeur invalide : position calculée, signalée dans la console. |
| clés de règle (`comportement`, `noms_action`…, `retirer comportement`…) | `edition/proposer-noms.ajs` | une ou plusieurs valeurs séparées par `;` ; `noms_action` et `terminaisons` : `nom = verbe` | **Sur une vue nommée « Règles de nommage »**, rangée dans le dossier « Paramètres » des vues (ailleurs : lue, et signalée dans la console). Règles propres au modèle, ajoutées à celles de `proposer-noms-regles.js` (mêmes clés). `retirer <clé>` : entrées du fichier à ignorer. Un nom d'action de la vue remplace celui du fichier. Clé ou valeur invalide : arrêt avant toute modification. Exemple : `noms_action` = `onboarding = intégrer ; recette = recetter`. |
| `couleur_origine_degrade` | `mise-en-forme/degrade-superposition.ajs` | une valeur `identifiant d'objet=#rrggbb` par objet teinté | **Posée et lue par le script, sur la vue.** Note la couleur personnalisée d'un objet avant de la remplacer par une teinte ; restaurée quand l'objet sort du dégradé ou au retour aux couleurs par défaut, puis retirée. Ne pas modifier à la main. |
| `base_degrade` | `mise-en-forme/degrade-superposition.ajs` | une valeur `couche=#rrggbb` par couche dont la base du nuancier diffère de la couleur par défaut | **Posée et lue par le script, sur la vue.** Note les couleurs de base utilisées au dernier dégradé, pour reconnaître ces teintes après un changement de nuancier. Retirée au retour aux couleurs par défaut. Ne pas modifier à la main. |

## Dossier « Paramètres »

Les vues qui paramètrent les scripts (nuanciers, « Règles de nommage ») vont
dans le sous-dossier **« Paramètres »** du dossier des vues :

```
Vues
 └── Paramètres
      ├── Nuancier dégradé
      └── Règles de nommage
```

Ne pas poser `nom_modele_export` sur ce dossier ni sur le dossier des vues :
les paramètres partiraient dans les exports partiels. Les éléments
des nuanciers restent dans le sous-dossier « Nuanciers » de leur couche (le
dossier des vues n'accepte que des vues). Nom fixé par `DOSSIER_PARAMETRES`
dans `lib/commun.js`.

## Conventions

- Extension `.ajs` pour un script exécutable, `.js` pour une bibliothèque.
- Chaque script commence par un en-tête : objectif, prérequis (sélection,
  modèle ouvert), effets sur le modèle.
- Un script qui modifie le modèle le dit dans son nom ou son en-tête.
- Chargement d'une bibliothèque : `load(__DIR__ + "../lib/commun.js");`
- Juste après ce chargement, un script contrôle la présence des fonctions de
  `commun.js` qu'il appelle, et s'arrête avec un message clair si la copie de
  la bibliothèque est trop ancienne (voir `degrade-superposition.ajs`). Mettre
  à jour le dossier `scripts` en entier, jamais un script seul.
- Aucun modèle `.archimate` ni export dans le dépôt.
