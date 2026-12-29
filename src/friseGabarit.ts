// Structure HTML de la frise chronologique (texte fixe, sans logique) — affichée par src/frise.ts.
export const GABARIT_FRISE = `
    <div id="timeline-view">
      <div id="timeline-chrome">
      <div id="timeline-topbar">
        <button id="timeline-back" class="btn-small">Retour au dossier</button>
        <nav id="timeline-breadcrumb" aria-label="Frises parentes"></nav>
        <div id="timeline-search-wrap">
          <input id="timeline-search" type="search" placeholder="Chercher un point…" autocomplete="off" aria-label="Chercher un point">
          <div id="timeline-search-results"></div>
        </div>
        <div id="timeline-toolbar">
          <div class="tl-tgroup" role="group" aria-label="Navigation">
            <button id="timeline-zoom-out" class="btn-small" aria-label="Dézoomer" title="Dézoomer (−)">&minus;</button>
            <button id="timeline-zoom-in" class="btn-small" aria-label="Zoomer" title="Zoomer (+)">&#43;</button>
            <button id="timeline-zoom-reset" class="btn-small" title="Vue d'ensemble (touche 0)">Vue d'ensemble</button>
          </div>
          <div class="tl-tgroup" role="group" aria-label="Affichage">
            <button id="timeline-fullscreen" class="btn-small" title="Plein &eacute;cran du navigateur">Plein &eacute;cran</button>
            <button id="timeline-export-img" class="btn-small" title="T&eacute;l&eacute;charger toute la frise en image">Image</button>
            <button id="timeline-export-pdf" class="btn-small" title="T&eacute;l&eacute;charger la frise en PDF">Exporter en PDF</button>
          </div>
          <div class="tl-tgroup tl-tgroup-edit edit-control" role="group" aria-label="&Eacute;dition">
            <span class="tl-tgroup-label">&Eacute;dition</span>
            <button id="timeline-add-point" class="btn-small">&#43; Point</button>
            <button id="timeline-add-period" class="btn-small">&#43; P&eacute;riode</button>
            <button id="timeline-add-reign" class="btn-small">&#43; R&egrave;gne</button>
            <button id="timeline-manage-cats" class="btn-small">Cat&eacute;gories</button>
          </div>
        </div>
      </div>
      <div id="timeline-subbar">
        <button id="timeline-prev" class="btn-small" style="display:none;" aria-label="Frise mère" title="Revenir à la frise mère">&larr; <span id="timeline-prev-label"></span></button>
        <div id="timeline-subtitle"></div>
      </div>
      </div>
      <div id="timeline-main">
        <div id="timeline-scroll">
          <div id="timeline-stage"></div>
          <p id="timeline-empty-hint" class="muted" style="display:none;"></p>
        </div>
        <aside id="tl-side" aria-label="Sommaire"></aside>
        <aside id="tl-point-card" aria-label="Détail" style="display:none;"></aside>
      </div>
      <div id="timeline-legend" role="group" aria-label="Légende des catégories"></div>
      <div id="tl-hover-card" style="display:none;"></div>
    </div>

    <div id="tl-period-overlay">
      <div id="tl-period-box" role="dialog" aria-modal="true">
        <h3 id="tl-period-heading">Nouvelle p&eacute;riode</h3>
        <label class="tl-field" id="tl-period-source-row">Sous-cat&eacute;gorie
          <select id="tl-period-source"></select>
        </label>
        <label class="tl-field">Nom
          <input type="text" id="tl-period-name" maxlength="120" placeholder="ex. Antiquit&eacute;">
        </label>
        <p id="tl-period-gapinfo"></p>
        <div id="tl-period-dates">
          <fieldset class="tl-date" id="tl-start-fields">
            <legend>D&eacute;but</legend>
            <input type="text" inputmode="numeric" id="tl-start-year" placeholder="Ann&eacute;e" aria-label="Ann&eacute;e de d&eacute;but">
            <label class="tl-inline"><input type="checkbox" id="tl-start-bc"> av. J.-C.</label>
            <input type="text" inputmode="numeric" id="tl-start-month" placeholder="Mois" aria-label="Mois de d&eacute;but">
            <input type="text" inputmode="numeric" id="tl-start-day" placeholder="Jour" aria-label="Jour de d&eacute;but">
            <label class="tl-inline"><input type="checkbox" id="tl-start-circa"> vers</label>
          </fieldset>
          <fieldset class="tl-date" id="tl-end-fields">
            <legend>Fin</legend>
            <input type="text" inputmode="numeric" id="tl-end-year" placeholder="Ann&eacute;e" aria-label="Ann&eacute;e de fin">
            <label class="tl-inline"><input type="checkbox" id="tl-end-bc"> av. J.-C.</label>
            <input type="text" inputmode="numeric" id="tl-end-month" placeholder="Mois" aria-label="Mois de fin">
            <input type="text" inputmode="numeric" id="tl-end-day" placeholder="Jour" aria-label="Jour de fin">
            <label class="tl-inline"><input type="checkbox" id="tl-end-circa"> vers</label>
            <label class="tl-inline tl-open-end"><input type="checkbox" id="tl-end-open"> &Eacute;poque actuelle (pas de fin, jusqu'&agrave; aujourd'hui)</label>
          </fieldset>
        </div>
        <div class="tl-field">Couleur
          <div class="tl-swatches" id="tl-period-colors"></div>
        </div>
        <p id="tl-period-error" class="tl-error" role="alert"></p>
        <div class="tl-actions">
          <button type="button" class="btn-small" id="tl-period-remove">Retirer de la frise</button>
          <span class="tl-spacer"></span>
          <button type="button" class="btn-small" id="tl-period-cancel">Annuler</button>
          <button type="button" class="btn-small tl-primary" id="tl-period-save">Enregistrer</button>
        </div>
      </div>
    </div>

    <div id="tl-point-overlay">
      <div id="tl-point-box" role="dialog" aria-modal="true">
        <h3 id="tl-point-heading">Nouveau point</h3>
        <label class="tl-field">Titre
          <input type="text" id="tl-point-title" maxlength="160" placeholder="ex. Trait&eacute; de Verdun">
        </label>
        <fieldset class="tl-date">
          <legend id="tl-point-start-legend">Date</legend>
          <input type="text" inputmode="numeric" id="tl-point-year" placeholder="Ann&eacute;e" aria-label="Ann&eacute;e">
          <label class="tl-inline"><input type="checkbox" id="tl-point-bc"> av. J.-C.</label>
          <input type="text" inputmode="numeric" id="tl-point-month" placeholder="Mois" aria-label="Mois">
          <input type="text" inputmode="numeric" id="tl-point-day" placeholder="Jour" aria-label="Jour">
          <label class="tl-inline"><input type="checkbox" id="tl-point-circa"> vers</label>
        </fieldset>
        <label class="tl-inline tl-end-toggle"><input type="checkbox" id="tl-point-duration"> Avec dur&eacute;e (barre entre deux dates)</label>
        <fieldset class="tl-date" id="tl-point-end-fields" style="display:none;">
          <legend>Date de fin</legend>
          <input type="text" inputmode="numeric" id="tl-pend-year" placeholder="Ann&eacute;e" aria-label="Ann&eacute;e de fin">
          <label class="tl-inline"><input type="checkbox" id="tl-pend-bc"> av. J.-C.</label>
          <input type="text" inputmode="numeric" id="tl-pend-month" placeholder="Mois" aria-label="Mois de fin">
          <input type="text" inputmode="numeric" id="tl-pend-day" placeholder="Jour" aria-label="Jour de fin">
          <label class="tl-inline"><input type="checkbox" id="tl-pend-circa"> vers</label>
        </fieldset>
        <div class="tl-field">Cat&eacute;gorie
          <div class="tl-catpick" id="tl-point-categories"></div>
        </div>
        <div class="tl-field">Position
          <div class="tl-sides">
            <button type="button" class="btn-small" id="tl-side-up">&uarr; Au-dessus</button>
            <button type="button" class="btn-small" id="tl-side-down">&darr; En dessous</button>
          </div>
        </div>
        <div class="tl-field" id="tl-point-fiche-block">Fiche
          <label class="tl-inline"><input type="radio" name="tl-fiche-mode" id="tl-fiche-new" checked> Cr&eacute;er une fiche vide (rang&eacute;e dans la p&eacute;riode du point)</label>
          <label class="tl-inline"><input type="radio" name="tl-fiche-mode" id="tl-fiche-link"> Relier une fiche existante</label>
          <div id="tl-fiche-search-block" style="display:none;">
            <input type="text" id="tl-fiche-search" placeholder="Chercher une fiche par titre…" autocomplete="off">
            <div id="tl-fiche-results" class="tl-results"></div>
            <div id="tl-fiche-chosen" class="tl-note"></div>
          </div>
        </div>
        <p id="tl-point-error" class="tl-error" role="alert"></p>
        <div class="tl-actions">
          <button type="button" class="btn-small" id="tl-point-delete">Supprimer le point</button>
          <span class="tl-spacer"></span>
          <button type="button" class="btn-small" id="tl-point-cancel">Annuler</button>
          <button type="button" class="btn-small tl-primary" id="tl-point-save">Enregistrer</button>
        </div>
      </div>
    </div>

    <div id="tl-cat-overlay">
      <div id="tl-cat-box" role="dialog" aria-modal="true">
        <h3>Cat&eacute;gories de points</h3>
        <p class="tl-note">Chaque cat&eacute;gorie a une couleur fixe. Elles servent &agrave; colorer les points et &agrave; filtrer la l&eacute;gende.</p>
        <div id="tl-cat-list"></div>
        <button type="button" class="btn-small" id="tl-cat-add">&#43; Ajouter une cat&eacute;gorie</button>
        <p id="tl-cat-error" class="tl-error" role="alert"></p>
        <div class="tl-actions">
          <span class="tl-spacer"></span>
          <button type="button" class="btn-small" id="tl-cat-cancel">Annuler</button>
          <button type="button" class="btn-small tl-primary" id="tl-cat-save">Enregistrer</button>
        </div>
      </div>
    </div>

    <div id="tl-fiches-overlay">
      <div id="tl-fiches-box" role="dialog" aria-modal="true">
        <h3 id="tl-fiches-heading">Fiches de l'&eacute;v&eacute;nement</h3>
        <div id="tl-fiches-list"></div>
        <div id="tl-fiches-admin">
          <div class="tl-field">Relier une fiche existante
            <input type="text" id="tl-fiches-search" placeholder="Chercher une fiche par titre…" autocomplete="off">
            <div id="tl-fiches-results" class="tl-results"></div>
          </div>
          <div class="tl-field">Cr&eacute;er la fiche d'un autre pays
            <div class="tl-sides">
              <select id="tl-fiches-country"></select>
              <button type="button" class="btn-small" id="tl-fiches-create">Cr&eacute;er sa fiche</button>
            </div>
          </div>
        </div>
        <p id="tl-fiches-error" class="tl-error" role="alert"></p>
        <div class="tl-actions">
          <span class="tl-spacer"></span>
          <button type="button" class="btn-small" id="tl-fiches-close">Fermer</button>
        </div>
      </div>
    </div>
  `;
