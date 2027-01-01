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
        <div id="dossier-favori" class="fav-zone"></div>

        <div id="dossier-summary">
          <div id="dossier-summary-themes"></div>
        </div>

        <div id="dossier-theme-view" style="display:none;">
          <button id="dossier-summary-back" class="btn-small">&larr; Sommaire</button>
          <h2 id="dossier-theme-heading"></h2>
          <button type="button" id="dossier-genealogy-link-banner" class="genealogy-link-banner" style="display:none;"></button>

          <div class="dossier-add-bar edit-control edit-contenu">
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
            <section class="ed-redaction" aria-label="Rédaction">
              <div class="ed-barre">
                <div class="dossier-rt-toolbar" id="dossier-rt-toolbar" role="toolbar" aria-label="Mise en forme"><div class="rt-group" role="group" aria-label="Actions"><button type="button" class="ed-btn" data-action="undo" data-tip="Annuler (Ctrl+Z)" aria-label="Annuler (Ctrl+Z)"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 14 4 9l5-5"/><path d="M4 9h11a5 5 0 0 1 0 10h-3"/></svg></button><button type="button" class="ed-btn" data-action="redo" data-tip="Rétablir (Ctrl+Y)" aria-label="Rétablir (Ctrl+Y)"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m15 14 5-5-5-5"/><path d="M20 9H9a5 5 0 0 0 0 10h3"/></svg></button></div><span class="rt-sep"></span><div class="rt-group" role="group" aria-label="Mise en forme"><button type="button" class="ed-btn" data-cmd="bold" data-tip="Gras (Ctrl+B)" aria-label="Gras (Ctrl+B)"><b>G</b></button><button type="button" class="ed-btn" data-cmd="italic" data-tip="Italique (Ctrl+I)" aria-label="Italique (Ctrl+I)"><i class="ed-i">I</i></button><button type="button" class="ed-btn" data-cmd="underline" data-tip="Souligné (Ctrl+U)" aria-label="Souligné (Ctrl+U)"><u>S</u></button><button type="button" class="ed-btn" data-cmd="strikeThrough" data-tip="Barré" aria-label="Barré"><s>S</s></button><span class="rt-color-wrap"><button type="button" class="ed-btn rt-color-btn" data-action="hi-color" id="dossier-rt-hicolor-btn" data-tip="Surlignage" aria-label="Surlignage"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9 11-4 4v3h3l4-4"/><path d="m9 11 7-7 4 4-7 7z"/></svg></button><input type="color" id="dossier-rt-hicolor-input" class="rt-color-input-hidden" value="#fff59d" tabindex="-1" aria-hidden="true"></span><span class="rt-color-wrap"><button type="button" class="ed-btn rt-color-btn" data-action="text-color" id="dossier-rt-color-btn" data-tip="Couleur du texte" aria-label="Couleur du texte">A</button><input type="color" id="dossier-rt-color-input" class="rt-color-input-hidden" value="#1b2447" tabindex="-1" aria-hidden="true"></span><div class="ed-menu"><button type="button" class="ed-btn ed-ouvre" data-tip="Autres mises en forme" aria-label="Autres mises en forme" aria-haspopup="true" aria-expanded="false">&hellip;<span class="ed-chevron">&#9662;</span></button><div class="ed-liste"><button type="button" class="ed-item" data-cmd="superscript">Exposant</button><button type="button" class="ed-item" data-cmd="subscript">Indice</button><button type="button" class="ed-item" data-action="inline-code">Code dans une phrase</button><select id="dossier-rt-fontsize" class="ed-taille" aria-label="Taille du texte"><option value="">Taille du texte…</option><option value="rt-fs-sm">Petit</option><option value="rt-fs-md">Normal</option><option value="rt-fs-lg">Grand</option><option value="rt-fs-xl">Très grand</option></select><div class="ed-titre-menu">Alignement</div><button type="button" class="ed-item" data-cmd="justifyLeft">À gauche</button><button type="button" class="ed-item" data-cmd="justifyCenter">Centré</button><button type="button" class="ed-item" data-cmd="justifyRight">À droite</button><button type="button" class="ed-item" data-cmd="justifyFull">Justifié</button><button type="button" class="ed-item" data-cmd="outdent">Diminuer le retrait</button><button type="button" class="ed-item" data-cmd="indent">Augmenter le retrait</button></div></div></div><span class="rt-sep"></span><div class="rt-group" role="group" aria-label="Structure"><button type="button" class="ed-btn" data-block="p" data-tip="Paragraphe" aria-label="Paragraphe">&para;</button><button type="button" class="ed-btn" data-block="h2" data-tip="Titre de partie (H2)" aria-label="Titre de partie (H2)">H2</button><button type="button" class="ed-btn" data-block="h3" data-tip="Sous-titre (H3)" aria-label="Sous-titre (H3)">H3</button><button type="button" class="ed-btn" data-block="blockquote" data-tip="Citation" aria-label="Citation"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 17c2-1 3-3 3-5H4V7h5v5"/><path d="M15 17c2-1 3-3 3-5h-4V7h5v5"/></svg></button><button type="button" class="ed-btn" data-cmd="insertUnorderedList" data-tip="Liste à puces" aria-label="Liste à puces"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 6h11M9 12h11M9 18h11M4 6h.01M4 12h.01M4 18h.01"/></svg></button><button type="button" class="ed-btn" data-cmd="insertOrderedList" data-tip="Liste numérotée" aria-label="Liste numérotée"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10 6h10M10 12h10M10 18h10M4 4h1v5M4 9h2M4 14h2v2l-2 3h2"/></svg></button><div class="ed-menu"><button type="button" class="ed-btn ed-ouvre" data-tip="Autres blocs" aria-label="Autres blocs" aria-haspopup="true" aria-expanded="false">&hellip;<span class="ed-chevron">&#9662;</span></button><div class="ed-liste"><button type="button" class="ed-item" data-action="checklist">Liste à cocher</button><button type="button" class="ed-item" data-block="pre">Bloc de code</button></div></div></div><span class="rt-sep"></span><div class="rt-group" role="group" aria-label="Insertion"><div class="ed-menu"><button type="button" class="ed-btn ed-ouvre" data-tip="Tableau" aria-label="Tableau" aria-haspopup="true" aria-expanded="false"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="1.5"/><path d="M3 10h18M3 15h18M9 4v16M15 4v16"/></svg><span class="ed-chevron">&#9662;</span></button><div class="ed-liste"><button type="button" class="ed-item" data-action="table">Insérer un tableau…</button><button type="button" class="ed-item" data-action="table-row">Ajouter une ligne</button><button type="button" class="ed-item" data-action="table-col">Ajouter une colonne</button></div></div><div class="ed-menu"><button type="button" class="ed-btn ed-ouvre" data-tip="Lien" aria-label="Lien" aria-haspopup="true" aria-expanded="false"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10 14a4 4 0 0 0 6 0l3-3a4 4 0 0 0-6-6l-1 1"/><path d="M14 10a4 4 0 0 0-6 0l-3 3a4 4 0 0 0 6 6l1-1"/></svg><span class="ed-chevron">&#9662;</span></button><div class="ed-liste"><button type="button" class="ed-item" data-action="web-link">Adresse web…</button><button type="button" class="ed-item" data-action="internal-link">Vers un pays…</button><button type="button" class="ed-item" data-action="internal-link-entity">Vers une fiche ou une personne…</button></div></div><button type="button" class="ed-btn" data-action="image" data-tip="Insérer une image" aria-label="Insérer une image"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="1.5"/><circle cx="8.5" cy="9.5" r="1.5"/><path d="m4 18 5-5 4 4 3-3 4 4"/></svg></button><button type="button" class="ed-btn" data-action="hr" data-tip="Ligne de séparation" aria-label="Ligne de séparation"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 12h18"/></svg></button></div><span class="rt-sep"></span><div class="rt-group" role="group" aria-label="Recherche"><button type="button" class="ed-btn" data-action="find" id="dossier-rt-find-btn" data-tip="Rechercher et remplacer" aria-label="Rechercher et remplacer"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="6"/><path d="m20 20-4.5-4.5"/></svg></button></div></div>
                <div class="dossier-rt-findbar" id="dossier-rt-findbar">
              <input type="text" id="dossier-rt-find-input" placeholder="Rechercher…">
              <input type="text" id="dossier-rt-replace-input" placeholder="Remplacer par…">
              <button type="button" class="btn-small" id="dossier-rt-replace-one">Remplacer</button>
              <button type="button" class="btn-small" id="dossier-rt-replace-all">Tout remplacer</button>
              <span id="dossier-rt-find-status" class="muted"></span>
              <button type="button" class="btn-small" id="dossier-rt-find-close">&times;</button>
            </div>
              </div>
              <div class="ed-feuille">
                <textarea id="dossier-text-title" rows="1" placeholder="Titre (optionnel)" aria-label="Titre (optionnel)"></textarea>
                <div id="dossier-text-body" class="dossier-rt-editor" contenteditable="true" role="textbox" aria-multiline="true" aria-label="Texte" data-placeholder="Commencez à écrire…"></div>
              </div>
              <div class="ed-pied">
                <span id="dossier-text-etat" role="status"></span>
                <span id="dossier-text-wordcount" class="dossier-rt-wordcount"></span>
              </div>
            </section>
            <section class="ed-carte">
              <h3>Classement</h3>
              <div class="ed-grille">
                <label class="ed-champ">Dossier<select id="dossier-text-category"></select></label>
                <label class="ed-champ">Sous-catégorie<select id="dossier-text-section"></select></label>
              </div>
              <div id="dossier-text-tags-wrap">
                <span class="dossier-sources-label">Étiquettes (optionnel)</span>
                <div id="dossier-text-tags-chips" class="dossier-tags-chips-edit"></div>
                <input type="text" id="dossier-text-tags-input" placeholder="Ajouter une étiquette (Entrée ou virgule)…">
              </div>
            </section>
            <section class="ed-carte" id="dossier-text-sources-wrap">
              <h3>Sources et citations <span>(optionnel)</span></h3>
              <div id="dossier-text-sources-list"></div>
              <button type="button" id="dossier-text-source-add" class="btn-small">&#43; Source</button>
            </section>
            <div class="dossier-form-actions">
              <label class="dossier-draft-toggle"><input type="checkbox" id="dossier-text-draft">Brouillon</label>
              <button id="dossier-text-cancel" class="btn-small">Annuler</button>
              <button id="dossier-text-save" class="btn-primary">Ajouter</button>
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
            <input type="text" id="dossier-hemicycle-date" placeholder="Date de r&eacute;f&eacute;rence de la composition (ex. janvier 2027)" hidden>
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
        <button type="button" class="sig-lien sig-bas" data-signaler>Signaler une erreur ou un contenu</button>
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
