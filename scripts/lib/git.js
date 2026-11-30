/*
 * Historique Git d'un concept dans un dépôt coArchi 1 : lancement de git,
 * dépôt du modèle, commits d'un concept, fenêtres d'historique et de détail.
 * Lecture seule. Chargement, après commun.js et tableau.js :
 *   load(__DIR__ + "../lib/git.js");
 */

// Chemin de git. Sous Windows ou macOS, mettre le chemin complet si Archi ne
// trouve pas git dans le PATH (ex. "C:/Program Files/Git/bin/git.exe").
var GIT = "git";

var File = Java.type("java.io.File");
var JString = Java.type("java.lang.String");
var ProcessBuilder = Java.type("java.lang.ProcessBuilder");
var JFaceResources = Java.type("org.eclipse.jface.resource.JFaceResources");

var SEP_CHAMP = "\u001f";
var SEP_COMMIT = "\u001e";

var ACTIONS = { A: "Création", M: "Modification", D: "Suppression", R: "Déplacement", C: "Copie" };

// ---------------------------------------------------------------------------
// Git

/** Exécute git dans le dépôt. Retourne la sortie standard ; lève une erreur en cas d'échec. */
function git(depot, args) {
    var commande = [GIT, "-C", depot, "-c", "core.quotepath=off", "-c", "i18n.logOutputEncoding=UTF-8"].concat(args);
    var p;
    try {
        p = new ProcessBuilder(Java.to(commande, "java.lang.String[]")).start();
    } catch (e) {
        throw new Error("Impossible de lancer git (« " + GIT + " ») : " + e +
            "\nInstaller git ou renseigner son chemin complet dans la variable GIT de lib/git.js.");
    }
    var sortie = String(new JString(p.getInputStream().readAllBytes(), "UTF-8"));
    var erreur = String(new JString(p.getErrorStream().readAllBytes(), "UTF-8"));
    if (p.waitFor() !== 0) throw new Error("git " + args.join(" ") + " a échoué :\n" + erreur);
    return sortie;
}

/**
 * Racine du dépôt coArchi du modèle. Avec coArchi 1, le fichier ouvert est
 * <dépôt>/.git/temp.archimate. Retourne null hors d'un dépôt.
 */
function depotDuModele() {
    var chemin = lire(model, "path");
    if (!chemin && typeof model.getPath === "function") chemin = model.getPath();
    if (!chemin) return null;
    var dossier = new File(String(chemin)).getAbsoluteFile().getParentFile();
    while (dossier !== null) {
        if (String(dossier.getName()) === ".git") return dossier.getParentFile();
        if (new File(dossier, ".git").exists()) return dossier;
        dossier = dossier.getParentFile();
    }
    return null;
}

/** Motif Git du fichier d'un concept, où qu'il soit dans model/ et quel que soit son nom de classe. */
function motifFichier(id) {
    var sur = String(id).replace(/[*?\[\]\\]/g, "\\$&");
    return ":(glob)model/**/*_" + sur + ".xml";
}

/** Libellé de l'action ; ajout et suppression dans le même commit = déplacement. */
function action(statuts) {
    if (statuts.A && statuts.D) return ACTIONS.R;
    var codes = Object.keys(statuts);
    if (codes.length === 0) return "Fusion";
    return codes.map(function (c) { return ACTIONS[c] || c; }).join(", ");
}

/**
 * Sortie de git log --name-status : en-tête, ligne vide, puis une ligne par
 * fichier (statut, chemin ancien, chemin nouveau). cheminApres : fichier du
 * concept dans l'arbre du commit, null si le commit le supprime.
 */
function analyserLog(sortie) {
    return sortie.split(SEP_COMMIT).filter(function (b) { return b.trim(); }).map(function (bloc) {
        var lignes = bloc.split("\n");
        var champs = lignes[0].split(SEP_CHAMP);
        var statuts = {}, chemins = [], cheminApres = null;
        lignes.slice(1).forEach(function (l) {
            if (!l.trim()) return;
            var parts = l.split("\t");
            var code = parts[0].charAt(0);
            var chemin = parts[parts.length - 1];
            statuts[code] = true;
            chemins.push(chemin);
            if (code !== "D") cheminApres = chemin;
        });
        return {
            hash: champs[0],
            court: champs[1],
            date: champs[2],
            auteur: champs[3],
            message: champs[4],
            action: action(statuts),
            fichier: chemins.join(SEPARATEUR_VALEURS),
            cheminApres: cheminApres
        };
    });
}

/** Commits de la branche courante qui touchent les fichiers du motif, du plus récent au plus ancien. */
function historique(depot, motif) {
    return analyserLog(git(depot, [
        "log", "--name-status", "--date=format:%Y-%m-%d %H:%M",
        "--format=" + SEP_COMMIT + ["%H", "%h", "%ad", "%an", "%s"].join(SEP_CHAMP),
        "--", motif
    ]));
}

/** Contenu d'un fichier dans l'arbre d'un commit. */
function fichierAuCommit(depot, commit, chemin) {
    return git(depot, ["show", commit.hash + ":" + chemin]);
}

// ---------------------------------------------------------------------------
// Sélection

/**
 * Objet sélectionné (un seul), son dépôt coArchi 1 et ses commits. Arrête le
 * script si une condition manque. Retourne { concept, depot, motif, commits }.
 */
function historiqueDeLaSelection() {
    var choix = exigerSelection();
    if (choix.size() > 1) {
        console.error("Sélectionner un seul élément (" + choix.size() + " sélectionnés).");
        exit();
    }
    var objet = choix.first();
    var concept = lire(objet, "concept") || objet;

    var depot = depotDuModele();
    if (!depot) {
        console.error("Le modèle n'est pas dans un dépôt Git. Ce script exige un modèle géré par coArchi 1.");
        exit();
    }
    depot = String(depot.getAbsolutePath());
    if (!new File(depot, "model").isDirectory()) {
        console.error("Pas de dossier model/ dans " + depot + " : ce n'est pas un dépôt coArchi 1.");
        exit();
    }

    var motif = motifFichier(concept.id);
    var commits;
    try {
        commits = historique(depot, motif);
    } catch (e) {
        console.error(e.message);
        exit();
    }
    console.log(texte(lire(concept, "name")) + " (" + libelleType(concept.type) + ") : " +
        commits.length + " commit(s) dans " + depot);
    if (commits.length === 0) {
        console.log("Aucun commit : élément jamais validé, ou objet enregistré dans le fichier de sa vue.");
        exit();
    }
    return { concept: concept, depot: depot, motif: motif, commits: commits };
}

// ---------------------------------------------------------------------------
// Fenêtres

/** Détail d'un commit, limité au fichier du concept. */
function afficherDetail(parent, depot, motif, commit) {
    var texteDetail = git(depot, ["show", "--stat", "--patch", "--format=fuller", commit.hash, "--", motif]);
    var d = new Shell(parent, SWT.DIALOG_TRIM | SWT.RESIZE | SWT.APPLICATION_MODAL);
    d.setText("Commit " + commit.court + " — " + commit.message);
    d.setLayout(new GridLayout(1, false));
    var zone = new Text(d, SWT.MULTI | SWT.BORDER | SWT.READ_ONLY | SWT.H_SCROLL | SWT.V_SCROLL);
    zone.setFont(JFaceResources.getTextFont());
    zone.setText(texteDetail);
    var gd = new GridData(SWT.FILL, SWT.FILL, true, true);
    gd.widthHint = 900;
    gd.heightHint = 600;
    zone.setLayoutData(gd);
    var fermer = new Button(d, SWT.PUSH);
    fermer.setText("Fermer");
    fermer.setLayoutData(new GridData(SWT.END, SWT.CENTER, false, false));
    ecouter(fermer, SWT.Selection, function () { d.close(); });
    d.setDefaultButton(fermer);
    d.pack();
    d.open();
    attendreFermeture(d);
}

/**
 * Fenêtre de l'historique d'un concept : tableau des commits, détail au
 * double-clic. h : résultat de historiqueDeLaSelection().
 * choix, facultatif : { libelle, refus(commit) } ajoute un bouton qui ferme la
 * fenêtre en retenant le commit sélectionné ; refus retourne un message si le
 * commit ne convient pas, sinon null.
 * Retourne le commit retenu, ou null.
 */
function fenetreHistorique(h, choix) {
    var retenu = null;
    var fenetre = new Shell(shell, SWT.DIALOG_TRIM | SWT.RESIZE | SWT.APPLICATION_MODAL);
    fenetre.setText("Historique — " + texte(lire(h.concept, "name")) + " (" + libelleType(h.concept.type) + ")");
    fenetre.setLayout(new GridLayout(choix ? 4 : 3, false));

    var dossier = new TabFolder(fenetre, SWT.NONE);
    dossier.setLayoutData(new GridData(SWT.FILL, SWT.FILL, true, true, choix ? 4 : 3, 1));
    var o = onglet(dossier, "Commits", [
        colonne("Date", "date"), colonne("Auteur", "auteur"), colonne("Action", "action"),
        colonne("Message", "message"), colonne("Commit", "court"), colonne("Fichier", "fichier")
    ], h.commits);

    var etat = new Label(fenetre, SWT.NONE);
    etat.setText("Dépôt : " + h.depot + " — double-clic sur une ligne : détail du commit.");
    etat.setLayoutData(new GridData(SWT.FILL, SWT.CENTER, true, false));
    var detail = new Button(fenetre, SWT.PUSH);
    detail.setText("Détail du commit…");
    var boutonChoix = null;
    if (choix) {
        boutonChoix = new Button(fenetre, SWT.PUSH);
        boutonChoix.setText(choix.libelle);
    }
    var fermer = new Button(fenetre, SWT.PUSH);
    fermer.setText("Fermer");

    function commitSelectionne() {
        var i = o.tableau.getSelectionIndex();
        if (i < 0) {
            window.alert("Sélectionner un commit dans le tableau.");
            return null;
        }
        return o.affichees()[i];
    }
    function ouvrirDetail() {
        var c = commitSelectionne();
        if (c) afficherDetail(fenetre, h.depot, h.motif, c);
    }
    ecouter(o.tableau, SWT.DefaultSelection, ouvrirDetail);
    ecouter(detail, SWT.Selection, ouvrirDetail);
    if (choix) {
        ecouter(boutonChoix, SWT.Selection, function () {
            var c = commitSelectionne();
            if (!c) return;
            var refus = choix.refus(c);
            if (refus) {
                window.alert(refus);
                return;
            }
            retenu = c;
            fenetre.close();
        });
    }
    ecouter(fermer, SWT.Selection, function () { fenetre.close(); });

    fenetre.setDefaultButton(fermer);
    fenetre.pack();
    fenetre.open();
    attendreFermeture(fenetre);
    return retenu;
}
