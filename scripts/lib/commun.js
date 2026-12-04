/*
 * Bibliothèque commune. Chargement :
 *   load(__DIR__ + "../lib/commun.js");
 */

/** Arrête le script si aucun modèle n'est ouvert ou sélectionné. */
function exigerModele() {
    if (!model || !model.isSet()) {
        console.error("Aucun modèle sélectionné. Ouvrir et sélectionner un modèle.");
        exit();
    }
}

/** Arrête le script si la sélection est vide. Retourne la sélection. */
function exigerSelection() {
    if ($(selection).size() === 0) {
        console.error("Sélection vide. Sélectionner au moins un élément.");
        exit();
    }
    return $(selection);
}

/**
 * Arrêt avec message dans la console ET dans une fenêtre : la console jArchi
 * n'est pas toujours ouverte, un arrêt silencieux passerait pour un échec.
 */
function arreter(message) {
    console.log(message);
    window.alert(message);
    exit();
}

/** Affiche un titre de section dans la console. */
function titre(texte) {
    console.log("");
    console.log("== " + texte + " ==");
}

/** Lit une propriété jArchi sans planter si elle n'existe pas pour ce type. */
function lire(o, nom) {
    try {
        var v = o[nom];
        return (v === null || v === undefined || v === "") ? undefined : v;
    } catch (e) {
        return undefined;
    }
}

/**
 * Vues ArchiMate de la sélection, sans doublon : vues de l'arbre du modèle
 * ou vue contenant l'objet sélectionné dans un diagramme.
 */
function vuesSelectionnees() {
    var vues = [], vus = {};
    $(selection).each(function (o) {
        var v = o.type === "archimate-diagram-model" ? o : lire(o, "view");
        if (v && v.type === "archimate-diagram-model" && !vus[v.id]) {
            vus[v.id] = true;
            vues.push(v);
        }
    });
    return vues;
}

/** Description d'un objet pour les messages : nom, type et vue s'il est dans une vue. */
function libelleObjet(o) {
    var nom = lire(o, "name") || "(sans nom)";
    var vue = lire(o, "view");
    return nom + " [" + o.type + "]" + (vue ? " — vue « " + vue.name + " »" : "");
}

/** Vrai si l'objet est une vue (ArchiMate, esquisse ou canevas). */
function estVue(o) {
    return o.type === "archimate-diagram-model" || o.type === "sketch-model" || o.type === "canvas-model";
}

/**
 * Préférences de l'utilisateur, hors du modèle : préférences Java, nœud
 * jarchi-scripts/<script>. Servent à mémoriser un choix d'un lancement à
 * l'autre, sans modifier le modèle.
 */
function noeudPreferences(script) {
    return Java.type("java.util.prefs.Preferences").userRoot().node("jarchi-scripts/" + script);
}

/** Valeur mémorisée (chaîne) pour la clé, null si absente ou illisible. */
function lirePreference(script, cle) {
    try {
        return noeudPreferences(script).get(cle, null);
    } catch (e) {
        console.log("Préférence illisible, ignorée : " + e);
        return null;
    }
}

/** Mémorise la valeur (chaîne) pour la clé ; faux si elle n'a pas pu l'être. */
function ecrirePreference(script, cle, valeur) {
    var max = Java.type("java.util.prefs.Preferences").MAX_VALUE_LENGTH;
    if (valeur.length > max) {
        console.log("Valeur trop longue pour être mémorisée (" + valeur.length + " caractères).");
        return false;
    }
    try {
        var noeud = noeudPreferences(script);
        noeud.put(cle, valeur);
        noeud.flush();
        return true;
    } catch (e) {
        console.log("Valeur non mémorisée : " + e);
        return false;
    }
}

/** Dossier qui contient l'objet (concept, vue ou dossier), null s'il n'est pas dans un dossier. */
function dossierParent(o) {
    var p = $(o).parent();
    if (p.size() === 0) return null;
    var d = p.first();
    return d && d.type === "folder" ? d : null;
}

/** Dossier racine (Métier, Vues…) qui contient l'objet, null s'il n'est dans aucun. */
function dossierRacine(o) {
    var d = dossierParent(o);
    while (d && dossierParent(d)) d = dossierParent(d);
    return d;
}

// Sous-dossier du dossier racine des vues qui reçoit les vues de paramètres des
// scripts (nuanciers, règles de nommage…). À laisser sans nom_modele_export.
var DOSSIER_PARAMETRES = "Paramètres";

/**
 * Sous-dossier « nom » du dossier racine (Vues, Métier…) qui contient l'objet ;
 * créé si creer est vrai, sinon null s'il n'existe pas.
 */
function sousDossierRacine(o, nom, creer) {
    var racine = dossierRacine(o), trouve = null;
    if (!racine) return null;
    $(racine).children("folder").each(function (d) {
        if (!trouve && String(d.name).trim() === nom) trouve = d;
    });
    return trouve || (creer ? racine.createFolder(nom) : null);
}

/** Vrai si l'objet est directement dans le sous-dossier « nom » de son dossier racine. */
function estDansSousDossierRacine(o, nom) {
    var d = dossierParent(o);
    var parent = d ? dossierParent(d) : null;
    return !!(d && parent && !dossierParent(parent) && String(d.name).trim() === nom);
}

/** Nom de fichier sûr, dérivé d'un libellé. */
function nomDeFichier(libelle, extension) {
    return String(libelle).replace(/[\\\/:*?"<>|]/g, "_") + "." + extension;
}

// Couleurs par défaut d'Archi, par couche.
var COULEURS = {
    strategie: "#F5DEAA",
    metier: "#FFFFB5",
    application: "#B5FFFF",
    technologie: "#C9E7B7",
    motivation: "#CCCCFF",
    implementation: "#FFE0E0",
    localisation: "#FBB875",
    autre: "#FFFFFF"
};

// Une règle par couche plutôt qu'une table par type.
var COUCHES = [
    ["metier", /^(business-.*|contract|representation|product)$/],
    ["application", /^(application-.*|data-object)$/],
    ["technologie", /^(technology-.*|node|device|system-software|communication-network|path|artifact|equipment|facility|distribution-network|material)$/],
    ["motivation", /^(stakeholder|driver|assessment|goal|outcome|principle|requirement|constraint|meaning|value)$/],
    ["strategie", /^(resource|capability|value-stream|course-of-action)$/],
    ["implementation", /^(work-package|deliverable|implementation-event|plateau|gap)$/],
    ["localisation", /^location$/]
];

/** Couche ArchiMate d'un type d'élément ; « autre » si aucune règle ne s'applique. */
function couche(type) {
    for (var i = 0; i < COUCHES.length; i++) {
        if (COUCHES[i][1].test(type)) return COUCHES[i][0];
    }
    return "autre";
}

/**
 * Propriétés d'un objet : [[clé, valeur]], clés dans l'ordre d'Archi, valeurs
 * d'une clé répétée regroupées sous sa première occurrence.
 */
function proprietesDe(o) {
    var proprietes = [], vues = {};
    var cles = o.prop() || [];
    for (var i = 0; i < cles.length; i++) {
        var cle = String(cles[i]);
        if (vues[cle]) continue;
        vues[cle] = true;
        var valeurs = o.prop(cle, true) || [];
        for (var j = 0; j < valeurs.length; j++) {
            proprietes.push([cle, valeurs[j] === null || valeurs[j] === undefined ? "" : String(valeurs[j])]);
        }
    }
    return proprietes;
}

/** Remplace toutes les propriétés d'un objet par la liste [[clé, valeur]], dans l'ordre. */
function remplacerProprietes(o, proprietes) {
    var cles = o.prop() || [];
    for (var i = 0; i < cles.length; i++) o.removeProp(String(cles[i]));
    proprietes.forEach(function (p) { o.prop(p[0], p[1], true); });
}

/**
 * Objet désigné par l'utilisateur parmi des candidats, proposés un par un :
 * null si aucun n'est accepté. Sert quand l'ordre de sélection compte, car
 * jArchi ne le restitue pas de façon fiable.
 */
function designer(candidats, question, decrire) {
    for (var i = 0; i < candidats.length; i++) {
        if (window.confirm(question + "\n\n" + decrire(candidats[i]))) return candidats[i];
    }
    return null;
}

/**
 * Objets de vue à mettre en forme, sans doublon : objets sélectionnés dans une
 * vue tels quels ; pour une vue sélectionnée, ses éléments et groupes (pas les
 * connexions).
 */
function objetsDeVueCibles() {
    var objets = [], vus = {};
    function ajouter(o) {
        if (vus[o.id]) return;
        vus[o.id] = true;
        objets.push(o);
    }
    exigerSelection().each(function (o) {
        if (estVue(o)) {
            $(o).find().each(function (enfant) {
                if (enfant.type === "diagram-model-group" || (lire(enfant, "concept") && !lire(enfant, "source"))) ajouter(enfant);
            });
        } else if (lire(o, "view")) {
            ajouter(o);
        }
    });
    return objets;
}

/**
 * Label découpé autour du repli posé par mise-en-forme/replier-libelles.ajs :
 * { enveloppe: "${wordwrap:N:" ou "", interieur: texte replié ou label entier }.
 * Label absent : interieur undefined.
 */
function decouperRepli(label) {
    if (label === undefined) return { enveloppe: "", interieur: undefined };
    var m = /^(\$\{wordwrap:\d+:)([\s\S]*)\}$/.exec(String(label));
    return m ? { enveloppe: m[1], interieur: m[2] } : { enveloppe: "", interieur: String(label) };
}
