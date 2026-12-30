import { NOM_SITE } from "./siteConfig";
import { ANCRE_LEGENDE } from "./portSymbole";
// Structure HTML de la structure principale (texte fixe, sans logique) — affichée par src/main.ts.
export const GABARIT_APPLICATION = `
  <header class="app-header">
    <div class="brand">
      <span class="mark">${NOM_SITE}</span>
      <span class="sub">Relations internationales &middot; territoires &middot; tuiles satellite/plan</span>
    </div>
    <div class="header-right">
      <span class="badge">Preview</span>
      <div id="readonly-toggle">
        <button id="readonly-toggle-btn" title="Passer en mode lecture" aria-label="Basculer entre le mode lecture et le mode édition">Mode lecture</button>
      </div>
      <button id="favorites-toggle-btn" class="btn-small" title="Favoris" aria-label="Voir mes favoris">&#9733; Favoris</button>
      <button id="auth-trigger" class="auth-trigger" type="button">Se connecter</button>
    </div>
  </header>
  <main class="map-wrap" id="stage">
    <div id="map"></div>
    <div id="scale-hint"></div>

    <div id="bottom-panel" class="panel">
      <div id="legend">
        <span class="chip chip-static"><span class="swatch land"></span>Etats reconnus</span>
        <label class="chip chip-toggle"><input type="checkbox" id="toggle-disputed"><span class="swatch disputed"></span>Statut contesté</label>
        <label class="chip chip-toggle"><input type="checkbox" id="toggle-cities"><span class="dot city"></span>Capitales</label>
        <label class="chip chip-toggle"><input type="checkbox" id="toggle-metropoles"><span class="dot metropole-dot"></span>Grandes métropoles</label>
        <label class="chip chip-toggle"><input type="checkbox" id="toggle-ports">${ANCRE_LEGENDE}Grands ports (Top 40)</label>
        <label class="chip chip-toggle"><input type="checkbox" id="toggle-straits"><span class="diamond"></span>Détroits</label>
        <label class="chip chip-toggle" style="display:none" aria-hidden="true"><input type="checkbox" id="toggle-pipelines"><span class="line-swatch"></span>Pipelines</label>
        <label class="chip chip-toggle"><input type="checkbox" id="toggle-bases"><span class="dot" style="background:var(--base-marker);border-color:var(--base-ring);"></span>Bases militaires étrangères</label>
        <label class="chip chip-toggle"><input type="checkbox" id="toggle-natural"><span class="dot" style="background:var(--natural-marker);border-color:var(--natural-ring);"></span>Zones naturelles</label>
        <label class="chip chip-toggle"><input type="checkbox" id="toggle-ressources"><span class="dot" style="background:#8e5bd0;border-color:#fff;"></span>Ressources et énergie</label>
        <label class="chip chip-toggle"><input type="checkbox" id="toggle-cables"><span class="line-swatch" style="border-top-color:var(--cable-line);"></span>Câbles sous-marins</label>
        <label class="chip chip-toggle"><input type="checkbox" id="toggle-rivers-lakes"><span class="line-swatch" style="border-top-color:var(--river-line);"></span>Fleuves &amp; lacs</label>
        <label class="chip chip-toggle"><input type="checkbox" id="toggle-oceans"><span class="line-swatch" style="border-top-color:#6aa6d8;border-top-style:dotted;"></span>Océans</label>
        <label class="chip chip-toggle"><input type="checkbox" id="toggle-lancement"><span class="dot lc-pastille"></span>Bases de lancement spatial</label>
        <label class="chip chip-toggle"><input type="checkbox" id="toggle-pois" checked><span class="dot" style="background:var(--accent);border-color:var(--accent);"></span>Points d'intérêt</label>
        <label class="chip chip-toggle" id="toggle-all-links-row"><input type="checkbox" id="toggle-all-links"><span class="line-swatch accent"></span>Tous les liens (frise chronologique)</label>
        <button type="button" id="legend-collapse-btn" title="Réduire la légende" aria-label="Réduire la légende">&minus;</button>
      </div>
      <div id="timeline-bar">
        <div class="timeline-top">
          <span>Frise chronologique des liens</span>
          <span id="timeline-count" class="muted"></span>
        </div>
        <div class="rs-track" data-rs="track">
          <div class="rs-fill" data-rs="fill"></div>
          <div class="rs-handle rs-handle-start" data-rs="handle-start" tabindex="0"><span class="rs-label" data-rs="label-start"></span></div>
          <div class="rs-handle rs-handle-end" data-rs="handle-end" tabindex="0"><span class="rs-label" data-rs="label-end"></span></div>
        </div>
      </div>
    </div>
    <button type="button" id="legend-expand-btn" class="panel" title="Afficher la légende" aria-label="Afficher la légende">&#43;</button>

    <div id="search" class="panel">
      <input id="search-input" type="text" placeholder="Recherche…" autocomplete="off">
      <div id="search-results"></div>
    </div>

    <div id="controls" class="panel">
      <button id="zoom-in" title="Zoomer" aria-label="Zoomer">+</button>
      <button id="zoom-out" title="D&eacute;zoomer" aria-label="D&eacute;zoomer">&minus;</button>
      <button id="zoom-reset" title="R&eacute;initialiser la vue" aria-label="R&eacute;initialiser">&#8634;</button>
    </div>

    <div id="export-toggle" class="panel">
      <button id="export-png-btn" title="Exporter la carte en image" aria-label="Exporter la carte en image"><svg class="icon-svg" style="width:17px;height:17px;" viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v13"/><path d="m6 11 6 6 6-6"/><path d="M4 20h16"/></svg></button>
    </div>
    <div id="compare-toggle" class="panel">
      <button id="compare-btn" title="Comparer des pays" aria-label="Comparer des pays"><svg class="icon-svg" style="width:17px;height:17px;" viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="7" height="16" rx="1.5"/><rect x="14" y="4" width="7" height="16" rx="1.5"/><path d="M10 12h4"/><path d="m11.5 9.5 2.5 2.5-2.5 2.5"/></svg></button>
    </div>
    <div id="tooltip" class="panel"></div>

    <div id="info-toggle" class="panel">
      <button id="info-btn" title="Sources" aria-label="Sources"><svg class="icon-svg" style="width:17px;height:17px;" viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg></button>
    </div>
    <div id="groups-toggle" class="panel">
      <button id="groups-btn" title="Groupes de pays" aria-label="Groupes de pays"><svg class="icon-svg" style="width:17px;height:17px;" viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg></button>
    </div>
    <div id="indicators-toggle" class="panel">
      <button id="indicators-btn" title="Indicateurs" aria-label="Indicateurs"><svg class="icon-svg" style="width:17px;height:17px;" viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/></svg></button>
    </div>
    <div id="notions-toggle" class="panel">
      <button id="notions-btn" title="Encyclopédie" aria-label="Encyclopédie"><svg class="icon-svg" style="width:17px;height:17px;" viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M2 4.5h7a3 3 0 0 1 3 3v13a2.5 2.5 0 0 0-2.5-2.5H2Z"/><path d="M22 4.5h-7a3 3 0 0 0-3 3v13a2.5 2.5 0 0 1 2.5-2.5H22Z"/></svg></button>
    </div>
    <div id="link-banner"></div>

    <div id="sources-panel" class="panel">
      <button class="close-x" id="sources-panel-close" aria-label="Fermer">&times;</button>
      <h2>Sources</h2>
      <div class="field-label">Sources générales</div>
      <div id="sources-manual-list"></div>
      <div id="sources-manual-add" class="edit-control" style="display:none;">
        <input type="text" id="sources-manual-label" placeholder="Libellé (ex. Our World in Data)">
        <input type="text" id="sources-manual-url" placeholder="URL (optionnel)">
        <button id="sources-manual-add-btn" class="btn-small">&#43; Ajouter une source</button>
      </div>
      <div class="field-label" style="margin-top:14px;">Sources citées dans les dossiers</div>
      <div id="sources-entries-list"></div>
      <div class="field-label" style="margin-top:14px;">Sources des indicateurs</div>
      <div id="sources-indicators-list"></div>
      <div class="field-label" style="margin-top:14px;">Autres sources du site</div>
      <div id="sources-integrees-list"></div>
      <div class="field-label" style="margin-top:14px;">Sources des images et photographies</div>
      <div id="sources-images-list"></div>
    </div>

    <!-- Résumé minimal pour les entités d'infrastructure cliquées (ports,
         détroits, pipelines, bases, câbles, fleuves, capitales) : pas de
         dossier complet comme pour un pays (voir PORT_STATUS.md), même
         habillage que les autres panneaux latéraux (.panel.side-panel). -->
    <div id="infra-panel" class="panel side-panel">
      <button class="close-x" id="infra-panel-close" aria-label="Fermer">&times;</button>
      <h2 id="infra-panel-title">Aucune sélection</h2>
      <div id="infra-panel-body" class="empty">
        Cliquez sur un port, un détroit, un pipeline, une base militaire,
        un câble sous-marin ou une capitale pour afficher un résumé ici.
      </div>
    </div>

    <div id="source">Esri World Imagery &middot; Natural Earth (fronti&egrave;res, capitales, fleuves) &middot; &copy; OpenStreetMap (quelques fleuves, ODbL) &middot; Lloyd's List / World Shipping Council 2024 &middot; Eurostat (&copy; EuroGeographics), ONS, IBGE, US Census, INSEE, Stats NZ (CC BY), Tailte &Eacute;ireann (CC BY), OCHA/BPS (CC BY-IGO), Statistics Korea / admdongkor (CC BY) &middot; GeoNames (CC BY) &middot; Marine Regions (CC BY)</div>

    <div class="auth-panel" id="auth-panel" hidden>
      <button class="auth-close" id="auth-close" type="button" aria-label="Fermer">&times;</button>
      <div id="auth-panel-body"></div>
    </div>
    <div class="tile-fallback-note" id="tile-fallback">
      Les tuiles de fond de carte n'ont pas pu être chargées (réseau
      indisponible). Les frontières restent affichées sur fond sombre.
    </div>
  </main>
`;
