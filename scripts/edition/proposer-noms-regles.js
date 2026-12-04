/*
 * Règles de edition/proposer-noms.ajs, chargées par ce script. Pas un script
 * à lancer. Modifiable sans toucher au script :
 * - texte entre guillemets doubles, virgule entre deux entrées ;
 * - types : ceux de jArchi (business-process, capability…) ;
 * - erreur de syntaxe : le script s'arrête et donne la ligne fautive.
 * Ce fichier fait partie du dossier scripts : le mettre à jour écrase les
 * règles modifiées ici.
 *
 * Règles personnelles, conservées d'une mise à jour à l'autre : fichier
 * <dossier personnel>/jarchi-scripts/proposer-noms-regles.js, hors du dépôt
 * (Windows : C:\Users\<nom>\jarchi-scripts\proposer-noms-regles.js).
 * Toutes les clés sont facultatives ; leurs entrées s'ajoutent à celles
 * d'ici. « retirer » liste les entrées d'ici à ignorer. Exemple :
 *
 *   var REGLES_PROPOSER_NOMS_PERSO = {
 *     "comportement": ["business-service"],
 *     "noms_action": { "onboarding": "intégrer" },
 *     "non_verbes": ["fichier"],
 *     "retirer": { "comportement": ["value-stream"], "noms_action": ["test"] }
 *   };
 */
var REGLES_PROPOSER_NOMS = {
  // Types dont le nom commence par un verbe à l'infinitif (« Gérer les commandes »).
  "comportement": [
    "business-process", "business-function", "business-interaction", "application-process",
    "application-function", "application-interaction", "technology-process",
    "technology-function", "technology-interaction", "value-stream"
  ],

  // Types dont le nom est un état atteint, nom + participe passé (« Commande reçue »).
  "evenement": [
    "business-event", "application-event", "technology-event", "implementation-event"
  ],

  // Types dont le nom est un groupe nominal ; un verbe de noms_action en tête reçoit une proposition.
  "capacite": [
    "capability"
  ],

  // Types dont le nom est un groupe nominal ; remarque seulement.
  // Type absent des quatre listes : règles communes seulement.
  "structure": [
    "business-actor", "business-role", "business-collaboration", "business-interface",
    "business-object", "contract", "representation", "product", "application-component",
    "application-collaboration", "application-interface", "data-object", "node", "device",
    "system-software", "technology-collaboration", "technology-interface", "path",
    "communication-network", "artifact", "equipment", "facility", "distribution-network",
    "material", "location", "stakeholder", "resource", "deliverable", "plateau"
  ],

  // Préfixes de type retirés du nom : « Processus : X », « Composant applicatif - X ».
  "prefixes_type": [
    "processus", "fonction", "interaction", "service", "événement", "evenement", "acteur",
    "rôle", "role", "objet", "composant", "application", "interface", "donnée", "donnee",
    "capacité", "capacite", "nœud", "noeud", "équipement", "equipement", "artefact", "livrable"
  ],

  // Mots qui peuvent suivre un préfixe de type (« Composant applicatif »).
  "qualificatifs_type": [
    "métier", "applicatif", "applicative", "technique", "technologique", "de données"
  ],

  // Nom d'action → verbe, en minuscules. Prioritaire sur les terminaisons.
  // Sens inverse pour les capacités : la première entrée d'un verbe l'emporte.
  "noms_action": {
    "gestion": "gérer",
    "saisie": "saisir",
    "suivi": "suivre",
    "contrôle": "contrôler",
    "calcul": "calculer",
    "envoi": "envoyer",
    "analyse": "analyser",
    "paiement": "payer",
    "collecte": "collecter",
    "édition": "éditer",
    "achat": "acheter",
    "vente": "vendre",
    "recherche": "rechercher",
    "demande": "demander",
    "maintenance": "maintenir",
    "surveillance": "surveiller",
    "livraison": "livrer",
    "ouverture": "ouvrir",
    "fermeture": "fermer",
    "clôture": "clôturer",
    "lecture": "lire",
    "écriture": "écrire",
    "signature": "signer",
    "connexion": "se connecter",
    "déploiement": "déployer",
    "règlement": "régler",
    "acquisition": "acquérir",
    "définition": "définir",
    "réception": "recevoir",
    "production": "produire",
    "inscription": "inscrire",
    "souscription": "souscrire",
    "conception": "concevoir",
    "transmission": "transmettre",
    "émission": "émettre",
    "résolution": "résoudre",
    "publication": "publier",
    "communication": "communiquer",
    "exécution": "exécuter",
    "distribution": "distribuer",
    "diffusion": "diffuser",
    "sélection": "sélectionner",
    "correction": "corriger",
    "protection": "protéger",
    "description": "décrire",
    "instruction": "instruire",
    "application": "appliquer",
    "retour": "retourner",
    "relance": "relancer",
    "transfert": "transférer",
    "tri": "trier",
    "choix": "choisir",
    "accueil": "accueillir",
    "audit": "auditer",
    "test": "tester",
    "import": "importer",
    "export": "exporter",
    "accès": "accéder",
    "dépôt": "déposer",
    "mesure": "mesurer",
    "revue": "revoir",
    "rédaction": "rédiger",
    "rejet": "rejeter",
    "refus": "refuser",
    "ajout": "ajouter",
    "suppression": "supprimer",
    "établissement": "établir",
    "remplissage": "remplir",
    "approbation": "approuver",
    "facturation": "facturer",
    "validation": "valider",
    "création": "créer",
    "planification": "planifier",
    "vérification": "vérifier",
    "pilotage": "piloter",
    "traitement": "traiter",
    "enregistrement": "enregistrer",
    "archivage": "archiver",
    "consultation": "consulter",
    "modification": "modifier",
    "réservation": "réserver",
    "évaluation": "évaluer",
    "organisation": "organiser",
    "mise à jour": "mettre à jour",
    "mise en place": "mettre en place",
    "mise en œuvre": "mettre en œuvre",
    "prise en charge": "prendre en charge"
  },

  // Nom d'action → verbe par terminaison, mots de plus de 6 lettres, dans l'ordre.
  "terminaisons": [
    ["ification", "ifier"],
    ["isation", "iser"],
    ["ation", "er"],
    ["ement", "er"],
    ["age", "er"]
  ],

  // Mots qui ressemblent à un infinitif ou à un nom d'action sans en être.
  "non_verbes": [
    "message", "événement", "équipement", "département", "logement", "village", "image", "page",
    "étage", "garage", "stage", "visage", "langage", "personnage", "dossier", "fichier",
    "registre", "centre", "courrier", "avenir", "titre", "ordre", "offre", "livre", "lettre",
    "calendrier", "cahier", "pilier", "membre", "chiffre", "filtre", "cadre", "nombre",
    "numéro", "partenaire", "fournisseur", "utilisateur", "client", "serveur", "routeur",
    "capteur", "acteur", "secteur", "facteur", "moteur", "pouvoir", "savoir", "devoir",
    "rapport", "support", "portail", "référentiel", "dispositif", "salaire", "inventaire",
    "formulaire", "annuaire", "glossaire", "répertoire", "territoire", "trajectoire",
    "histoire", "mémoire", "victoire", "ministère", "critère", "caractère", "matière",
    "frontière", "carrière", "filière", "lumière", "barrière", "manière", "chaire",
    "commentaire", "dictionnaire", "questionnaire", "gestionnaire", "bénéficiaire",
    "destinataire", "propriétaire", "prestataire", "mandataire", "signataire", "secrétaire",
    "notaire", "horaire", "tarif", "atelier", "chantier", "métier", "quartier", "papier",
    "panier", "entier", "premier", "dernier", "particulier", "foyer", "loyer", "danger",
    "hiver", "cancer", "laser", "poster", "master", "manager", "leader", "cluster", "router",
    "docker", "server", "container", "player", "loader", "reader", "writer", "viewer",
    "scheduler", "broker", "tracker", "worker", "connecteur", "air", "désir", "plaisir",
    "loisir", "soir", "miroir", "tiroir", "couloir", "espoir", "comptoir", "trottoir",
    "réservoir", "dortoir", "terroir", "laboratoire", "observatoire", "conservatoire",
    "auditoire", "accessoire", "itinéraire", "calcaire", "dentaire", "sanitaire", "budgétaire",
    "comptable", "théâtre", "spectre", "sceptre", "mètre", "paramètre", "périmètre",
    "kilomètre", "diamètre", "fenêtre", "être", "maître", "prêtre", "cloître", "désordre",
    "poudre", "foudre", "coudre", "zèbre", "arbre", "marbre", "sabre", "fibre", "libre",
    "équilibre", "timbre", "chambre", "ombre", "concombre", "octobre", "novembre", "décembre",
    "septembre", "sucre", "ocre", "cercle", "socle", "article", "véhicule", "contre", "entre",
    "autre", "notre", "votre", "outre", "quatre", "vitre"
  ],

  // Petits mots laissés en minuscules quand un nom tout en majuscules est corrigé.
  "mots_outils": [
    "à", "au", "aux", "d", "de", "des", "du", "en", "et", "l", "la", "le", "les", "ou", "par",
    "pour", "sur", "un", "une", "avec", "dans", "sans", "vers"
  ]
};
