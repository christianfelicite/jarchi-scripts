/*
 * Filtre sur l'arbre du modèle (vue « Modèles » d'Archi). Chargement :
 *   load(__DIR__ + "../lib/filtre-arbre.js");
 *
 * Le filtre ne touche pas au modèle : il masque des objets de l'arbre.
 * Il se combine avec la barre de recherche d'Archi et avec les autres filtres
 * posés par cette bibliothèque (clés différentes). Il ne survit pas à la
 * fermeture d'Archi.
 */

var ITreeModelView = Java.type("com.archimatetool.editor.views.tree.ITreeModelView");
var IEditorModelManager = Java.type("com.archimatetool.editor.model.IEditorModelManager");
var ViewerFilter = Java.type("org.eclipse.jface.viewers.ViewerFilter");
var AbstractTreeViewer = Java.type("org.eclipse.jface.viewers.AbstractTreeViewer");
var CommandStack = Java.type("org.eclipse.gef.commands.CommandStack");
var CommandStackEventListener = Java.type("org.eclipse.gef.commands.CommandStackEventListener");
var IArchimateModel = Java.type("com.archimatetool.model.IArchimateModel");
var IArchimateElement = Java.type("com.archimatetool.model.IArchimateElement");
var IArchimateConcept = Java.type("com.archimatetool.model.IArchimateConcept");
var IFolder = Java.type("com.archimatetool.model.IFolder");

/**
 * Pose un filtre sur l'arbre du modèle sélectionné, ou le retire s'il est
 * déjà posé sous la même clé.
 *
 * cle    : identifiant du filtre, propre à chaque script.
 * garder : fonction (objet Archi : élément, relation ou vue) → vrai si l'objet
 *          reste affiché. Les dossiers restent affichés s'ils contiennent, à
 *          une profondeur quelconque, un objet gardé. Les autres modèles
 *          ouverts ne sont pas filtrés.
 *
 * L'arbre est recalculé après chaque modification du modèle, annulation ou
 * rétablissement : Archi ne rafraîchit que le dossier de l'objet modifié, ce
 * qui laisserait le filtre figé (une relation créée ne réévalue pas ses
 * extrémités, un élément ajouté à une vue ne réévalue pas son dossier).
 *
 * Retourne true si le filtre vient d'être posé, false s'il vient d'être retiré.
 */
function basculerFiltreArbre(cle, garder) {
    var arbre = workbenchwindow.getActivePage().showView(ITreeModelView.ID).getViewer();
    var cleFiltre = cle + ".filtre", clePile = cle + ".pile", cleEcouteur = cle + ".ecouteur";

    var actif = arbre.getData(cleFiltre);
    if (actif) {
        arbre.removeFilter(actif);
        arbre.getData(clePile).removeCommandStackEventListener(arbre.getData(cleEcouteur));
        arbre.setData(cleFiltre, null);
        arbre.setData(clePile, null);
        arbre.setData(cleEcouteur, null);
        return false;
    }

    var idModele = String(model.id);

    function contientGarde(dossier) {
        var objets = dossier.getElements();
        for (var i = 0; i < objets.size(); i++) {
            if (garder(objets.get(i))) return true;
        }
        var sousDossiers = dossier.getFolders();
        for (var j = 0; j < sousDossiers.size(); j++) {
            if (contientGarde(sousDossiers.get(j))) return true;
        }
        return false;
    }

    var Filtre = Java.extend(ViewerFilter, {
        select: function (viewer, parent, o) {
            if (o instanceof IArchimateModel) return true;
            var m = o.getArchimateModel ? o.getArchimateModel() : null;
            if (!m || String(m.getId()) !== idModele) return true;
            if (o instanceof IFolder) return contientGarde(o);
            return garder(o);
        }
    });

    var Ecouteur = Java.extend(CommandStackEventListener, {
        stackChanged: function (evenement) {
            if (evenement.isPostChangeEvent() && !arbre.getControl().isDisposed()) {
                arbre.refresh();
            }
        }
    });

    var modeleArchi = null;
    var modeles = IEditorModelManager.INSTANCE.getModels();
    for (var i = 0; i < modeles.size(); i++) {
        if (String(modeles.get(i).getId()) === idModele) modeleArchi = modeles.get(i);
    }

    var filtre = new Filtre();
    var ecouteur = new Ecouteur();
    var pile = modeleArchi.getAdapter(CommandStack.class);
    pile.addCommandStackEventListener(ecouteur);
    arbre.addFilter(filtre);
    arbre.setData(cleFiltre, filtre);
    arbre.setData(clePile, pile);
    arbre.setData(cleEcouteur, ecouteur);
    arbre.expandToLevel(modeleArchi, AbstractTreeViewer.ALL_LEVELS);
    return true;
}
