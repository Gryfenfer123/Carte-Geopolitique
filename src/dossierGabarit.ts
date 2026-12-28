// Structure HTML de la page Dossier (texte fixe, sans logique) — affichée par src/dossier.ts.
export const GABARIT_DOSSIER = `
    <div id="fiche-panel" class="panel side-panel">
      <button class="close-x" id="fiche-close" aria-label="Fermer">&times;</button>
      <h2 id="fiche-title">Pays</h2>
      <div id="fiche-subtitle" class="muted fiche-subtitle"></div>
      <button id="fiche-open-dossier" class="btn-small" style="width:100%;margin-bottom:14px;">
        <svg class="icon-svg" viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" style="width:13px;height:13px;vertical-align:-2px;margin-right:5px;"><path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7Z"/></svg>
        Ouvrir le dossier complet
      </button>
      <div id="fiche-favori" class="fav-zone"></div>
      <label class="field-label">Dirigeants</label>
      <div id="fiche-leaders-list"></div>
      <button type="button" id="fiche-leaders-add" class="btn-small edit-control">&#43; Ajouter un dirigeant</button>
      <div id="fiche-extra-poi"></div>
      <label class="field-label">Infos clés</label>
      <textarea id="fiche-keyinfo" rows="3" placeholder="Résumé court"></textarea>
      <div id="fiche-extra-indicator"></div>
      <div id="fiche-extra-groups"></div>

      <label class="field-label">Notes</label>
      <textarea id="fiche-notes" rows="7" placeholder="Notes libres, plus détaillées"></textarea>
      <div id="fiche-save-status"></div>
      <div id="fiche-extra-links"></div>
    </div>

    <div id="dossier-view">
      <div id="dossier-inner">
        <button id="dossier-back" class="btn-small">&larr; Retour à la carte</button>
        <h1 id="dossier-title"><span id="dossier-title-flag" style="margin-right:8px;"></span><span id="dossier-title-text">Pays</span></h1>
        <div id="dossier-subtitle" class="muted">Dossier complet</div>
        <div id="dossier-favori" class="fav-zone"></div>

        <div id="dossier-summary">
          <div id="dossier-summary-themes"></div>
        </div>

        <div id="dossier-theme-view" style="display:none;">
          <button id="dossier-summary-back" class="btn-small">&larr; Sommaire</button>
          <button id="dossier-reading-toggle" class="btn-small" style="float:right;">Mode lecture</button>
          <h2 id="dossier-theme-heading"></h2>
          <button type="button" id="dossier-genealogy-link-banner" class="genealogy-link-banner" style="display:none;"></button>

          <div class="dossier-add-bar edit-control">
            <select id="dossier-entry-category" class="dossier-cat-select" title="Catégorie pour les nouvelles entrées"></select>
            <select id="dossier-entry-section" class="dossier-cat-select" title="Sous-section (optionnel)"></select>
            <button id="dossier-add-text-btn" class="btn-small">&#43; Texte</button>
            <button id="dossier-add-photo-btn" class="btn-small">&#43; Photo</button>
            <button id="dossier-add-link-btn" class="btn-small">&#43; Lien</button>
            <button id="dossier-add-hemicycle-btn" class="btn-small">&#43; H&eacute;micycle</button>
            <button id="dossier-add-genealogy-btn" class="btn-small">&#43; G&eacute;n&eacute;alogie</button>
            <button id="dossier-add-frise-btn" class="btn-small">&#43; Frise</button>
            <input type="file" id="dossier-photo-input" accept="image/*" style="display:none;">
            <input type="file" id="dossier-category-image-input" accept="image/*" style="display:none;">
            <input type="file" id="dossier-section-image-input" accept="image/*" style="display:none;">
          </div>
          <div id="dossier-photo-status" class="muted"></div>

          <div id="dossier-text-form" class="dossier-form">
            <input type="text" id="dossier-text-title" placeholder="Titre (optionnel)">
            <div class="dossier-rt-toolbar" id="dossier-rt-toolbar">
              <div class="rt-group">
                <button type="button" data-action="undo" title="Annuler">&#8630;</button>
                <button type="button" data-action="redo" title="Rétablir">&#8631;</button>
              </div>
              <span class="rt-sep"></span>
              <div class="rt-group">
                <button type="button" data-cmd="bold" title="Gras (Ctrl+B)"><b>G</b></button>
                <button type="button" data-cmd="italic" title="Italique (Ctrl+I)"><i>I</i></button>
                <button type="button" data-cmd="underline" title="Souligné (Ctrl+U)"><u>U</u></button>
                <button type="button" data-cmd="strikeThrough" title="Barré">S&#772;</button>
                <button type="button" data-cmd="superscript" title="Exposant">x&sup2;</button>
                <button type="button" data-cmd="subscript" title="Indice">x&#8322;</button>
                <button type="button" data-action="inline-code" title="Code (en ligne)">&lt;/&gt;</button>
              </div>
              <span class="rt-sep"></span>
              <div class="rt-group">
                <span class="rt-color-wrap" title="Couleur du texte">
                  <button type="button" data-action="text-color" class="rt-color-btn" id="dossier-rt-color-btn">A</button>
                  <input type="color" id="dossier-rt-color-input" class="rt-color-input-hidden" value="#e8b34a">
                </span>
                <span class="rt-color-wrap" title="Couleur de surlignage">
                  <button type="button" data-action="hi-color" class="rt-color-btn rt-hi-btn" id="dossier-rt-hicolor-btn">H</button>
                  <input type="color" id="dossier-rt-hicolor-input" class="rt-color-input-hidden" value="#fff59d">
                </span>
                <select id="dossier-rt-fontsize" class="rt-fontsize-select" title="Taille du texte">
                  <option value="">Taille…</option>
                  <option value="rt-fs-sm">Petit</option>
                  <option value="rt-fs-md">Normal</option>
                  <option value="rt-fs-lg">Grand</option>
                  <option value="rt-fs-xl">Très grand</option>
                </select>
              </div>
              <span class="rt-sep"></span>
              <div class="rt-group">
                <button type="button" data-block="h2" title="Titre 2">H2</button>
                <button type="button" data-block="h3" title="Titre 3">H3</button>
                <button type="button" data-block="p" title="Paragraphe normal">P</button>
                <button type="button" data-block="blockquote" title="Citation">&#8220;&#8221;</button>
                <button type="button" data-block="pre" title="Bloc de code">{ }</button>
                <button type="button" data-action="hr" title="Ligne de séparation">&#8213;</button>
              </div>
              <span class="rt-sep"></span>
              <div class="rt-group">
                <button type="button" data-cmd="justifyLeft" title="Aligner à gauche">&#8676;</button>
                <button type="button" data-cmd="justifyCenter" title="Centrer">&#8596;</button>
                <button type="button" data-cmd="justifyRight" title="Aligner à droite">&#8677;</button>
                <button type="button" data-cmd="justifyFull" title="Justifier">&#9776;</button>
                <button type="button" data-cmd="outdent" title="Diminuer le retrait">&#8676;&#9642;</button>
                <button type="button" data-cmd="indent" title="Augmenter le retrait">&#8677;&#9642;</button>
              </div>
              <span class="rt-sep"></span>
              <div class="rt-group">
                <button type="button" data-cmd="insertUnorderedList" title="Liste à puces">&bull; Liste</button>
                <button type="button" data-cmd="insertOrderedList" title="Liste numérotée">1. Liste</button>
                <button type="button" data-action="checklist" title="Liste à cocher">&#9745; Cases</button>
              </div>
              <span class="rt-sep"></span>
              <div class="rt-group">
                <button type="button" data-action="table" title="Insérer un tableau">&#8862; Tableau</button>
                <button type="button" data-action="table-row" title="Ajouter une ligne au tableau">+Ligne</button>
                <button type="button" data-action="table-col" title="Ajouter une colonne au tableau">+Col.</button>
                <button type="button" data-action="internal-link" title="Insérer un lien interne vers un pays">&#128279; Lien</button>
                <button type="button" data-action="internal-link-entity" title="Insérer un lien vers une fiche, une catégorie ou un membre d'un arbre généalogique">&#128279; Fiche/membre</button>
              </div>
              <span class="rt-sep"></span>
              <div class="rt-group">
                <button type="button" data-action="find" title="Rechercher / remplacer" id="dossier-rt-find-btn">&#128269;</button>
              </div>
            </div>
            <div class="dossier-rt-findbar" id="dossier-rt-findbar">
              <input type="text" id="dossier-rt-find-input" placeholder="Rechercher…">
              <input type="text" id="dossier-rt-replace-input" placeholder="Remplacer par…">
              <button type="button" class="btn-small" id="dossier-rt-replace-one">Remplacer</button>
              <button type="button" class="btn-small" id="dossier-rt-replace-all">Tout remplacer</button>
              <span id="dossier-rt-find-status" class="muted"></span>
              <button type="button" class="btn-small" id="dossier-rt-find-close">&times;</button>
            </div>
            <div id="dossier-text-body" class="dossier-rt-editor" contenteditable="true" data-placeholder="Texte…"></div>
            <div id="dossier-text-wordcount" class="dossier-rt-wordcount"></div>
            <select id="dossier-text-category"></select>
            <select id="dossier-text-section"></select>
            <div id="dossier-text-tags-wrap">
              <span class="dossier-sources-label">Étiquettes (optionnel)</span>
              <div id="dossier-text-tags-chips" class="dossier-tags-chips-edit"></div>
              <input type="text" id="dossier-text-tags-input" placeholder="Ajouter une étiquette (Entrée ou virgule)…">
            </div>
            <div id="dossier-text-sources-wrap">
              <span class="dossier-sources-label">Sources / citations (optionnel)</span>
              <div id="dossier-text-sources-list"></div>
              <button type="button" id="dossier-text-source-add" class="btn-small">&#43; Source</button>
            </div>
            <div class="dossier-form-actions">
              <label class="dossier-draft-toggle"><input type="checkbox" id="dossier-text-draft">Brouillon</label>
              <button id="dossier-text-save" class="btn-primary">Ajouter</button>
              <button id="dossier-text-cancel" class="btn-small">Annuler</button>
            </div>
          </div>

          <div id="dossier-link-form" class="dossier-form">
            <input type="text" id="dossier-link-label" placeholder="Libellé (ex. Wikipedia)">
            <input type="text" id="dossier-link-url" placeholder="https://…">
            <select id="dossier-link-category"></select>
            <select id="dossier-link-section"></select>
            <div class="dossier-form-actions">
              <button id="dossier-link-save" class="btn-primary">Ajouter</button>
              <button id="dossier-link-cancel" class="btn-small">Annuler</button>
            </div>
          </div>

          <div id="dossier-hemicycle-form" class="dossier-form">
            <input type="text" id="dossier-hemicycle-title" placeholder="Titre (ex. Assembl&eacute;e nationale — composition 2024)">
            <p class="hemicycle-order-hint">L&rsquo;ordre des partis ci-dessous correspond &agrave; leur position de gauche &agrave; droite dans l&rsquo;h&eacute;micycle (le premier de la liste = le plus &agrave; gauche). Utilisez les fl&egrave;ches &#9664; &#9654; pour les r&eacute;ordonner.</p>
            <div id="dossier-hemicycle-parties"></div>
            <button type="button" id="dossier-hemicycle-add-party" class="btn-small">&#43; Parti</button>
            <input type="text" id="dossier-hemicycle-president" placeholder="Pr&eacute;sident(e) de l&rsquo;assembl&eacute;e (optionnel)">
            <div class="dossier-hemicycle-row-fields">
              <input type="text" id="dossier-hemicycle-total" placeholder="Total si&egrave;ges (optionnel, sinon = somme)">
              <input type="text" id="dossier-hemicycle-source" placeholder="Source / date (optionnel)">
            </div>
            <select id="dossier-hemicycle-category"></select>
            <select id="dossier-hemicycle-section"></select>
            <div id="dossier-hemicycle-preview"></div>
            <div class="dossier-form-actions">
              <button id="dossier-hemicycle-save" class="btn-primary">Ajouter</button>
              <button id="dossier-hemicycle-cancel" class="btn-small">Annuler</button>
            </div>
          </div>

          <div id="dossier-genealogy-entry-form" class="dossier-form">
            <input type="text" id="dossier-genealogy-entry-title" placeholder="Titre de l'arbre (ex. Dynastie des Valois)">
            <select id="dossier-genealogy-entry-category"></select>
            <select id="dossier-genealogy-entry-section"></select>
            <div class="dossier-form-actions">
              <button id="dossier-genealogy-entry-save" class="btn-primary">Ajouter</button>
              <button id="dossier-genealogy-entry-cancel" class="btn-small">Annuler</button>
            </div>
          </div>

          <div id="dossier-frise-entry-form" class="dossier-form">
            <input type="text" id="dossier-frise-entry-title" placeholder="Titre de la frise (ex. Histoire du Saint Empire)">
            <select id="dossier-frise-entry-category"></select>
            <select id="dossier-frise-entry-section"></select>
            <div class="dossier-form-actions">
              <button id="dossier-frise-entry-save" class="btn-primary">Ajouter</button>
              <button id="dossier-frise-entry-cancel" class="btn-small">Annuler</button>
            </div>
          </div>

          <div id="dossier-section-bar" style="display:none;">
            <button id="dossier-add-section-btn" class="btn-small edit-control">&#43; Sous-section dans cet onglet</button>
          </div>

          <div id="dossier-entries"></div>

          <div id="dossier-theme-nav" style="display:none;">
            <button type="button" id="dossier-theme-prev" class="dossier-theme-nav-btn dossier-theme-nav-prev" title="Thème précédent" aria-label="Thème précédent">&#8249;</button>
            <button type="button" id="dossier-theme-next" class="dossier-theme-nav-btn dossier-theme-nav-next" title="Thème suivant" aria-label="Thème suivant">&#8250;</button>
          </div>
        </div>

        <div id="dossier-entry-read-view">
          <div class="dossier-read-topbar">
            <button id="dossier-read-back" class="btn-small">&larr; Retour</button>
            <button id="dossier-read-frise" class="btn-small" style="display:none;">Voir sur la frise</button>
            <button id="dossier-read-place-frise" class="btn-small" style="display:none;">Placer sur une frise</button>
            <span id="dossier-read-favori"></span>
            <button id="dossier-read-edit" class="btn-small">&#9998; Modifier</button>
          </div>
          <div id="dossier-read-card" class="dossier-entry text">
            <div class="entry-title" id="dossier-read-title"></div>
            <button type="button" id="dossier-read-genealogy-link-banner" class="genealogy-link-banner" style="display:none;"></button>
            <div class="entry-body" id="dossier-read-body" style="display:block;"></div>
            <div class="entry-wordcount" id="dossier-read-wordcount" style="display:none;"></div>
            <!-- Date de création : en bas de la fiche, discrète (demande de Martin, 2026-12-28). -->
            <div id="dossier-read-meta"></div>
          </div>
        </div>
      </div>
    </div>

    <div id="dossier-lightbox">
      <button id="dossier-lightbox-close" aria-label="Fermer">&times;</button>
      <div id="dossier-lightbox-img-wrap">
        <img id="dossier-lightbox-img" src="" alt="">
      </div>
      <div id="dossier-lightbox-zoom-hint">Molette ou pincement pour zoomer · glisser pour déplacer · double-clic pour réinitialiser</div>
      <div id="dossier-lightbox-caption"></div>
    </div>

    <div id="dossier-entity-picker">
      <div id="dossier-entity-picker-box">
        <button id="dossier-entity-picker-close" class="close-x" aria-label="Fermer">&times;</button>
        <p id="dossier-entity-picker-label">Choisir un pays…</p>
        <input type="text" id="dossier-entity-picker-input" placeholder="Rechercher…" autocomplete="off">
        <div id="dossier-entity-picker-results"></div>
      </div>
    </div>

    <div id="dossier-history-modal">
      <div id="dossier-history-box">
        <button id="dossier-history-close" class="close-x" aria-label="Fermer">&times;</button>
        <h2>Historique des modifications</h2>
        <div id="dossier-history-list"></div>
      </div>
    </div>

    <div id="custom-dialog-overlay">
      <div id="custom-dialog-box">
        <p id="custom-dialog-message"></p>
        <input type="text" id="custom-dialog-input" style="display:none;">
        <div id="custom-dialog-actions">
          <button id="custom-dialog-cancel" class="btn-small">Annuler</button>
          <button id="custom-dialog-ok" class="btn-primary" style="margin-top:0;">OK</button>
        </div>
      </div>
    </div>
  `;
