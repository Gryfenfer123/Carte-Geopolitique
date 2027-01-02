// Structure HTML de la arbre généalogique (texte fixe, sans logique) — affichée par src/genealogy.ts.
export const GABARIT_ARBRE = `
    <div id="genealogy-view">
      <div id="genealogy-topbar">
        <button id="genealogy-back" class="btn-small">&larr; Retour au dossier</button>
        <h2 id="genealogy-title"></h2>
        <div id="genealogy-toolbar">
          <button id="genealogy-add-member" class="btn-small edit-control edit-contenu">&#43; Membre</button>
          <button id="genealogy-link-mode" class="btn-small edit-control edit-contenu">&#128279; Lier deux membres</button>
          <!-- Légende de couleurs par arbre (demande de Martin, 2026-10-06 :
               "entourer un membre de la couleur que l'on souhaite avec la
               légende que l'on souhaite" + "créer de nouveaux liens, avec
               la légende, la couleur souhaitée, propre à chaque arbre") —
               voir openLegendManager. -->
          <button id="genealogy-auto-layout" class="btn-small edit-control" title="Range tout l'arbre selon les dates : couples sur une même ligne, enfants centrés sous leurs parents">&#128197; Organiser par dates</button>
          <button id="genealogy-auto-layout-undo" class="btn-small edit-control" style="display:none;">&#8630; Annuler l'organisation</button>
          <button id="genealogy-manage-legend" class="btn-small edit-control">&#127912; L&eacute;gende</button>
          <button type="button" class="btn-small" data-signaler>Signaler</button>
          <span id="genealogy-link-hint" class="muted"></span>
        </div>
        <div id="genealogy-legend">
          <span class="gen-legend-item"><span class="gen-legend-line gen-legend-parent"></span>Ascendant / Descendant</span>
          <span class="gen-legend-item"><span class="gen-legend-line gen-legend-family"></span>Collatéraux</span>
          <span class="gen-legend-item"><span class="gen-legend-line gen-legend-spouse"></span>Mariage</span>
          <span class="gen-legend-item"><span class="gen-legend-dot gen-legend-foreign"></span>Membre d'un autre arbre</span>
          <!-- Entrées de légende personnalisées de cet arbre (couleurs
               anneaux/liens) — remplies dynamiquement, voir
               renderCustomLegendStrip. -->
          <span id="genealogy-legend-custom"></span>
        </div>
      </div>
      <div id="genealogy-canvas-wrap">
        <div id="genealogy-stage">
          <svg id="genealogy-links-svg"></svg>
          <div id="genealogy-nodes"></div>
        </div>
        <div id="genealogy-empty-hint" class="muted">Aucun membre pour le moment. Utilisez "&#43; Membre" pour commencer l'arbre.</div>
      </div>
    </div>

    <div id="gen-member-panel" class="panel side-panel">
      <button class="close-x" id="gen-member-close" aria-label="Fermer">&times;</button>
      <!-- Bandeau "membre d'un autre arbre" (demande de Martin, 2026-10-03) —
           affiché UNIQUEMENT en mode lecture d'un membre étranger (voir
           openForeignMemberPanel), masqué sinon. Son clic ouvre l'arbre
           d'origine via deps.openOwnerTree, au lieu de naviguer directement
           au clic sur la carte comme avant. -->
      <button type="button" id="gen-m-foreign-banner" style="display:none;"></button>
      <!-- Rattachement bidirectionnel membre ↔ fiche/sous-catégorie du même
           nom (demande de Martin, 2026-10-03) — voir renderFicheLinkBanner. -->
      <button type="button" id="gen-m-fiche-link-banner" class="genealogy-link-banner" style="display:none;"></button>
      <h2 id="gen-member-heading">Membre</h2>
      <div id="gen-m-favori" class="fav-zone"></div>
      <label class="field-label">Nom</label>
      <input type="text" id="gen-m-name" maxlength="160">
      <label class="field-label">Photo</label>
      <div id="gen-m-photo-preview" class="gen-photo-preview"></div>
      <div class="dossier-form-actions">
        <button id="gen-m-photo-btn" class="btn-small edit-control edit-contenu">Changer la photo</button>
        <button id="gen-m-photo-recrop-btn" class="btn-small edit-control edit-contenu" style="display:none;">Recadrer</button>
      </div>
      <input type="file" id="gen-m-photo-input" accept="image/*" style="display:none;">
      <div id="gen-m-photo-status" class="muted"></div>
      <label class="field-label">Naissance (année)</label>
      <input type="text" id="gen-m-birth" inputmode="numeric" placeholder="ex. 1515">
      <label class="field-label">Décès (année, optionnel)</label>
      <input type="text" id="gen-m-death" inputmode="numeric" placeholder="ex. 1547">
      <label class="field-label">Titre / fonction</label>
      <input type="text" id="gen-m-title" placeholder="ex. Roi de France">
      <label class="field-label">Dynastie</label>
      <input type="text" id="gen-m-dynasty" placeholder="ex. Valois-Angoulême">
      <label class="gen-m-leader-check"><input type="checkbox" id="gen-m-leader"> A dirigé le pays</label>
      <!-- Statuts CUMULÉS (plusieurs anneaux concentriques) — demande de
           Martin, 2026-10-12 : "il faut que les statuts se cumulent [...]
           si il a un statut qui l'entoure en vert [...] puis 'a gouverné
           le pays', il doit être entouré en vert et autour en rouge".
           Remplace l'ancien <select> à choix unique (gen-m-legend) : un
           membre peut désormais avoir N statuts de la légende de CET
           arbre (genealogy_member_statuses, schema_v24.sql), affichés en
           chips dans l'ordre d'ajout — voir renderMemberStatusChips /
           addMemberStatus / removeMemberStatus. "A dirigé le pays"
           ci-dessus reste un champ séparé (is_leader, inchangé) : son
           anneau rouge est ajouté automatiquement par-dessus, TOUJOURS le
           plus extérieur (voir memberRingColors dans le rendu). -->
      <label class="field-label">Statuts (anneaux cumulables)</label>
      <div id="gen-m-statuses-chips" class="gen-m-statuses-chips"></div>
      <select id="gen-m-status-add"><option value="">+ Ajouter un statut…</option></select>
      <label class="field-label">Notes / biographie</label>
      <textarea id="gen-m-bio" rows="5"></textarea>
      <!-- Bouton "Enregistrer" retiré (demande de Martin, 2026-10-03 :
           "tout doit se faire en temps réel à chaque modification") — voir
           autosaveField()/autoCreateIfNeeded() : chaque champ s'enregistre
           lui-même au blur (au changement pour la case à cocher). -->
      <div id="gen-m-save-status" class="muted"></div>
      <div class="dossier-form-actions" style="margin-top:10px;">
        <button id="gen-m-delete" class="btn-small">Supprimer</button>
        <!-- Retrait "local" d'un membre d'un autre arbre (demande de
             Martin, 2026-10-06 : "Pouvoir supprimer une personne d'un
             autre arbre dans le nouveau sans le supprimer dans l'autre")
             — distinct de #gen-m-delete (qui supprime le membre
             PARTOUT) : ne retire que les liens avec CET arbre, voir
             removeForeignMemberFromThisTree. Affiché uniquement sur le
             panneau d'un membre étranger. -->
        <button id="gen-m-remove-from-tree" class="btn-small" style="display:none;">Retirer de cet arbre</button>
      </div>
      <div id="gen-m-relations">
        <label class="field-label">Liens</label>
        <div id="gen-m-relations-list"></div>
      </div>
      <!-- Bouton "Lier à un membre d'un autre arbre" sorti de #gen-m-relations
           (bug signalé par Martin, 2026-10-16 : "Meinhard III de Bavière est
           membre d'un autre arbre [...] je n'ai pas la possibilité [...] de
           RAJOUTER encore un membre d'un autre arbre lié à lui [...] l'option
           n'apparait pas") — openForeignMemberPanel masque #gen-m-relations
           en entier (display:none, la liste de liens n'a de sens que pour un
           membre LOCAL) puis tentait de réafficher CE bouton seul via son
           propre style.display, sans effet puisqu'un enfant reste masqué
           tant que son parent l'est. Bouton maintenant indépendant : visible
           aussi bien pour un membre local (openMemberPanel) qu'étranger
           (openForeignMemberPanel), voir gen-m-link-foreign plus bas. -->
      <div class="dossier-form-actions">
        <button id="gen-m-link-foreign" class="btn-small">Lier &agrave; un membre d'un autre arbre</button>
      </div>
      <!-- Demande de Martin, 2026-10-22 : faire apparaître, dans l'arbre
           ouvert, les proches d'un membre d'un autre arbre (parents +
           conjoints / enfants) sans recréer de lien. Visibles seulement sur
           le panneau d'un membre étranger (openForeignMemberPanel). -->
      <div class="dossier-form-actions" id="gen-m-show-relatives-row" style="display:none;">
        <button id="gen-m-show-parents" class="btn-small">Afficher ses parents et conjoint(s) ici</button>
        <button id="gen-m-show-children" class="btn-small">Afficher ses enfants ici</button>
      </div>
    </div>

    <div id="gen-relation-modal" class="poi-overlay">
      <div class="poi-overlay-box">
        <h3 id="gen-relation-modal-title">Quel est le lien ?</h3>
        <div id="gen-relation-modal-choices" class="dossier-form-actions" style="flex-direction:column;align-items:stretch;"></div>
        <button id="gen-relation-modal-cancel" class="btn-small" style="margin-top:10px;">Annuler</button>
      </div>
    </div>

    <!-- Choix de la couleur/légende pour un lien "Personnalisé" (demande
         de Martin, 2026-10-06) — second écran après avoir choisi
         "Personnalisé" dans gen-relation-modal, voir
         openCustomLinkLegendModal. -->
    <div id="gen-custom-link-modal" class="poi-overlay">
      <div class="poi-overlay-box">
        <h3>Lien personnalis&eacute;</h3>
        <select id="gen-custom-link-legend"></select>
        <div id="gen-custom-link-hint" class="muted" style="margin-top:6px;"></div>
        <div class="dossier-form-actions" style="margin-top:10px;">
          <button id="gen-custom-link-confirm" class="btn-primary">Valider</button>
          <button id="gen-custom-link-cancel" class="btn-small">Annuler</button>
        </div>
      </div>
    </div>

    <!-- Gestion de la légende de l'arbre (demande de Martin, 2026-10-06) —
         liste des paires (couleur, libellé) de CET arbre, ajout/suppression.
         Voir openLegendManager. -->
    <div id="gen-legend-modal" class="poi-overlay">
      <div class="poi-overlay-box">
        <h3>L&eacute;gende de l'arbre</h3>
        <div id="gen-legend-list"></div>
        <div id="gen-legend-add-row" style="margin-top:10px;">
          <!-- "Statut" (entoure un membre) vs "Lien" (colore une relation)
               — demande de Martin, 2026-10-06 : "il faut différencier la
               création d'un lien [...] et un statut [...], ce n'est pas
               la même chose" (schema_v22.sql). -->
          <div id="gen-legend-kind-row">
            <label><input type="radio" name="gen-legend-kind" value="status" checked> Statut (entoure un membre)</label>
            <label><input type="radio" name="gen-legend-kind" value="link"> Lien (couleur d'une relation)</label>
          </div>
          <div class="dossier-form-actions">
            <input type="color" id="gen-legend-new-color" value="#e63946">
            <input type="text" id="gen-legend-new-label" placeholder="Libell&eacute; (ex. Dirigeants)" maxlength="60">
            <button id="gen-legend-add-btn" class="btn-small">&#43; Ajouter</button>
          </div>
        </div>
        <button id="gen-legend-close" class="btn-small" style="margin-top:10px;">Fermer</button>
      </div>
    </div>

    <div id="gen-foreign-search-modal" class="poi-overlay">
      <div class="poi-overlay-box">
        <h3>Lier &agrave; un membre d'un autre arbre</h3>
        <input type="text" id="gen-foreign-search-input" placeholder="Nom du membre recherch&eacute;…" autocomplete="off">
        <div id="gen-foreign-search-results"></div>
        <button id="gen-foreign-search-cancel" class="btn-small" style="margin-top:10px;">Annuler</button>
      </div>
    </div>

    <div id="gen-photo-crop-modal" class="poi-overlay">
      <div class="poi-overlay-box gen-crop-box">
        <h3>Recadrer la photo</h3>
        <div id="gen-crop-hint">Glissez le cadre pour le déplacer, la poignée (coin) pour le redimensionner.</div>
        <div id="gen-crop-stage">
          <img id="gen-crop-img" alt="">
          <div id="gen-crop-rect"><div id="gen-crop-handle"></div></div>
        </div>
        <div class="dossier-form-actions" style="margin-top:10px;">
          <button id="gen-crop-confirm" class="btn-primary">Valider le cadrage</button>
          <button id="gen-crop-cancel" class="btn-small">Annuler</button>
        </div>
      </div>
    </div>
  `;
