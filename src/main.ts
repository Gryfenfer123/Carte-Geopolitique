import "./style.css";
import L from "leaflet";
import { installTileSeamFix } from "./tileSeamFix";
import * as d3 from "d3";
import * as topojson from "topojson-client";
import { supabase } from "./supabase";
import type { Session } from "@supabase/supabase-js";
import { createGeoBridge } from "./geobridge";
import { initFicheDossierSystem, type CountryRef, type DossierOwnerKind } from "./dossier";
import { initGroupsSystem } from "./groups";
import { initIndicatorsSystem, type SovFeatureLike } from "./indicators";
import { initLinksSystem, type LinkEntityKind } from "./links";
import { ensureEncyclopedieSeed } from "./encyclopedie";
import { initSearchSystem, normalizeSearch, type StaticSearchEntry } from "./search";
import { frenchCountryName, loadCountryNames } from "./countryNames";
import { initPoiSystem } from "./poi";
import { initCompareSystem, exportWorldAsPng } from "./compareExport";
import "./stylesDifferes";
import { uneSeuleFois } from "./chargementDiffere";
import { friseOfFiche } from "./friseEvents";
import type { initGenealogySystem } from "./genealogy";
import type { initTimelineSystem } from "./frise";
import { initFriseAutoPlace } from "./friseAutoPlace";
import { initTheme, initShell } from "./design";
import { createSelectionLayer, hoverStroke } from "./design/mapHighlight";
import { initCountryCard } from "./design/countryCard";

// ---------------------------------------------------------------------------
// App shell
// ---------------------------------------------------------------------------

initTheme(); // thème Jour/Nuit enregistré (src/design/theme.ts)
const app = document.querySelector<HTMLDivElement>("#app")!;
// ---------------------------------------------------------------------------
// Coquille HTML — reconstruite pour reprendre, ID pour ID et classe pour
// classe, la structure de l'artifact source (Project Hailperry :
// #stage/header/#bottom-panel+#legend/#controls/#style-switch/#search/
// rangée d'icônes bas-droite/#tooltip/#source/#link-banner). Les panneaux
// latéraux complexes (#fiche-panel, #groups-panel, #indicators-panel,
// #appearance-panel, #chronologie-panel, #notions-panel, #link-editor,
// #dossier-view, #custom-dialog-overlay...) ne sont PAS ici : ils sont
// déjà injectés dans document.body par src/dossier.ts/groups.ts/
// indicators.ts/links.ts (voir leurs root.innerHTML respectifs), sur le
// même principe que l'artifact — rien à dupliquer. Seule différence
// volontaire avec l'artifact : <header> reste un élément de flux normal
// (pas absolute) au-dessus de la carte, comme dans le reste de ce portage
// (Supabase/auth n'existe pas dans l'artifact d'origine) — tout le reste
// (légende, contrôles, bascule de fond de carte, rangée d'icônes) est
// positionné en absolu PAR RAPPORT À .map-wrap avec les mêmes décalages
// que l'artifact, puisque .map-wrap commence sous le header au lieu de
// couvrir tout le viewport.
app.innerHTML = `
  <header class="app-header">
    <div class="brand">
      <span class="mark">Carte Géopolitique</span>
      <span class="sub">Relations internationales &middot; territoires &middot; tuiles satellite/plan</span>
    </div>
    <div class="header-right">
      <span class="badge">Preview</span>
      <div id="readonly-toggle">
        <button id="readonly-toggle-btn" title="Mode lecture" aria-label="Basculer le mode lecture">Mode lecture</button>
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
        <label class="chip chip-toggle"><input type="checkbox" id="toggle-ports"><span class="dot"></span>Grands ports (Top 40)</label>
        <label class="chip chip-toggle"><input type="checkbox" id="toggle-straits"><span class="diamond"></span>Détroits</label>
        <label class="chip chip-toggle"><input type="checkbox" id="toggle-pipelines"><span class="line-swatch"></span>Pipelines</label>
        <label class="chip chip-toggle"><input type="checkbox" id="toggle-bases"><span class="dot" style="background:var(--base-marker);border-color:var(--base-ring);"></span>Bases militaires étrangères</label>
        <label class="chip chip-toggle"><input type="checkbox" id="toggle-natural"><span class="dot" style="background:var(--natural-marker);border-color:var(--natural-ring);"></span>Zones naturelles</label>
        <label class="chip chip-toggle"><input type="checkbox" id="toggle-cables"><span class="line-swatch" style="border-top-color:var(--cable-line);"></span>Câbles sous-marins</label>
        <label class="chip chip-toggle"><input type="checkbox" id="toggle-rivers-lakes"><span class="line-swatch" style="border-top-color:var(--river-line);"></span>Fleuves &amp; lacs</label>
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
      <button id="compare-btn" title="Comparer deux pays" aria-label="Comparer deux pays"><svg class="icon-svg" style="width:17px;height:17px;" viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="7" height="16" rx="1.5"/><rect x="14" y="4" width="7" height="16" rx="1.5"/><path d="M10 12h4"/><path d="m11.5 9.5 2.5 2.5-2.5 2.5"/></svg></button>
    </div>
    <div id="tooltip" class="panel"></div>

    <div id="style-switch" class="panel">
      <button id="style-photo" class="active" title="Toujours l'imagerie satellite">Satellite</button>
      <button id="style-vector" title="Toujours le plan vectoriel">Vectoriel</button>
    </div>

    <div id="info-toggle" class="panel">
      <button id="info-btn" title="Sources" aria-label="Sources"><svg class="icon-svg" style="width:17px;height:17px;" viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg></button>
    </div>
    <div id="groups-toggle" class="panel">
      <button id="groups-btn" title="Groupes de pays" aria-label="Groupes de pays"><svg class="icon-svg" style="width:17px;height:17px;" viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg></button>
    </div>
    <div id="indicators-toggle" class="panel">
      <button id="indicators-btn" title="Indicateurs (Our World in Data)" aria-label="Indicateurs"><svg class="icon-svg" style="width:17px;height:17px;" viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/></svg></button>
    </div>
    <div id="appearance-toggle" class="panel">
      <button id="appearance-btn" title="Apparence (couleurs, dégradés)" aria-label="Apparence"><svg class="icon-svg" style="width:17px;height:17px;" viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="13.5" cy="6.5" r="0.6" fill="currentColor"/><circle cx="17.5" cy="10.5" r="0.6" fill="currentColor"/><circle cx="8.5" cy="7.5" r="0.6" fill="currentColor"/><circle cx="6.5" cy="12.5" r="0.6" fill="currentColor"/><path d="M12 2a10 10 0 1 0 0 20c1.1 0 2-.9 2-2 0-.5-.2-1-.5-1.3-.3-.4-.5-.8-.5-1.3 0-1.1.9-2 2-2h2.3c1.8 0 3.2-1.4 3.2-3.2A9.7 9.7 0 0 0 12 2Z"/></svg></button>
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

    <div id="source">Esri World Imagery / World Dark Gray &middot; Natural Earth (fronti&egrave;res, capitales) &middot; Lloyd's List / World Shipping Council 2024</div>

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
initShell(); // menu de gauche, recherche, légende… (src/design/shell.ts) — range les éléments ci-dessus sans changer leurs identifiants

// #fiche-panel et les autres panneaux latéraux (.panel.side-panel) sont
// injectés directement dans document.body par dossier.ts/groups.ts/
// indicators.ts/links.ts/genealogy.ts (voir leur commentaire plus haut),
// PAS dans .map-wrap — leur `position: absolute; top: 16px` (style.css) se
// positionne donc par rapport au viewport entier, pas par rapport au bas du
// header, et chevauchait le bandeau du haut (demande de Martin, 2026-10-03 :
// "La fiche pays empiète sur le haut de la page, sur le bandeau"). On
// mesure la hauteur réelle du header dans une variable CSS (--header-h),
// que style.css utilise pour décaler ces panneaux sous le header — tenue à
// jour au redimensionnement (le header peut passer sur deux lignes en
// mobile/fenêtre étroite).
function syncHeaderHeightVar() {
  const header = document.querySelector("header.app-header") as HTMLElement | null;
  if (!header) return;
  document.documentElement.style.setProperty("--header-h", header.offsetHeight + "px");
}
syncHeaderHeightVar();
window.addEventListener("resize", syncHeaderHeightVar);

// Boutons/panneaux non (encore) implémentés côté TS — présents pour la
// fidélité visuelle de la rangée d'icônes (voir PORT_STATUS.md) mais sans
// fonctionnalité derrière : on le signale par un court message dans le
// bandeau #link-banner plutôt que de laisser le clic silencieusement sans
// effet.
function announcePlaceholder(label: string) {
  const banner = document.getElementById("link-banner");
  if (!banner) return;
  banner.textContent = label + " — fonctionnalité pas encore portée.";
  banner.classList.add("open");
  setTimeout(() => banner.classList.remove("open"), 2200);
}
// poi-add-btn/export-png-btn/compare-btn : câblés plus bas,
// une fois la carte/les calques/les systèmes groupes-indicateurs créés (voir
// initPoiSystem/initCompareSystem/exportMapAsPng, importés de
// src/poi.ts et src/compareExport.ts). `announcePlaceholder` reste utilisé ailleurs (aucun
// bouton ne l'utilise plus directement, mais la fonction est conservée pour
// signaler une éventuelle future fonctionnalité non portée).
void announcePlaceholder;
document.getElementById("sources-panel-close")!.addEventListener("click", () => {
  document.getElementById("sources-panel")!.classList.remove("open");
});
document.getElementById("info-btn")?.addEventListener("click", () => {
  const panel = document.getElementById("sources-panel")!;
  const nowOpen = !panel.classList.contains("open");
  panel.classList.toggle("open", nowOpen);
  if (nowOpen) void searchSystem.renderSourcesPanel();
});

// --- Repli de la légende (#bottom-panel ⇄ #legend-expand-btn) --------------
document.getElementById("legend-collapse-btn")!.addEventListener("click", () => {
  document.getElementById("bottom-panel")!.classList.add("legend-collapsed");
  document.getElementById("legend-expand-btn")!.classList.add("visible");
});
document.getElementById("legend-expand-btn")!.addEventListener("click", () => {
  document.getElementById("bottom-panel")!.classList.remove("legend-collapsed");
  document.getElementById("legend-expand-btn")!.classList.remove("visible");
});

// Surligne en couleur accent la puce d'une case cochée (générique, comme
// dans l'artifact : `#legend .chip-toggle` → `.active` au survol de l'état
// `checked` de sa case).
document.querySelectorAll<HTMLElement>("#legend .chip-toggle").forEach((chip) => {
  const input = chip.querySelector("input[type=checkbox]") as HTMLInputElement | null;
  if (!input) return;
  input.addEventListener("change", () => chip.classList.toggle("active", input.checked));
});

// ---------------------------------------------------------------------------
// Auth
// ---------------------------------------------------------------------------

type Profile = { id: string; username: string | null; role: string };

let currentSession: Session | null = null;
let currentProfile: Profile | null = null;
let authMode: "signin" | "signup" = "signin";

const authTrigger = document.getElementById("auth-trigger")! as HTMLButtonElement;
const authPanel = document.getElementById("auth-panel")! as HTMLDivElement;
const authPanelBody = document.getElementById("auth-panel-body")! as HTMLDivElement;
const authClose = document.getElementById("auth-close")! as HTMLButtonElement;

function frenchAuthError(message: string): string {
  const m = message.toLowerCase();
  if (m.includes("invalid login credentials")) {
    return "Adresse e-mail ou mot de passe incorrect.";
  }
  if (m.includes("user already registered") || m.includes("already registered")) {
    return "Un compte existe déjà avec cette adresse e-mail.";
  }
  if (m.includes("password should be at least") || m.includes("at least 6")) {
    return "Le mot de passe doit contenir au moins 6 caractères.";
  }
  if (m.includes("unable to validate email") || m.includes("invalid email")) {
    return "Adresse e-mail invalide.";
  }
  if (m.includes("email not confirmed")) {
    return "Adresse e-mail non confirmée. Vérifiez votre boîte de réception.";
  }
  return "Une erreur est survenue. Veuillez réessayer.";
}

function renderAuthPanel() {
  if (currentSession) {
    const label = currentProfile?.username || currentSession.user.email || "Compte";
    authPanelBody.innerHTML = `
      <h3>Connecté</h3>
      <p class="auth-user">${label}${
      currentProfile ? ` <span class="role-tag">${currentProfile.role}</span>` : ""
    }</p>
      <button id="auth-signout" class="auth-submit" type="button">Se déconnecter</button>
    `;
    document.getElementById("auth-signout")!.addEventListener("click", async () => {
      await supabase.auth.signOut();
    });
    return;
  }

  const isSignup = authMode === "signup";
  authPanelBody.innerHTML = `
    <h3>${isSignup ? "Créer un compte" : "Se connecter"}</h3>
    <form id="auth-form" class="auth-form">
      <label>
        E-mail
        <input type="email" name="email" required autocomplete="email" />
      </label>
      <label>
        Mot de passe
        <input type="password" name="password" required autocomplete="${
          isSignup ? "new-password" : "current-password"
        }" minlength="6" />
      </label>
      <div class="auth-error" id="auth-error" hidden></div>
      <button type="submit" class="auth-submit">${
        isSignup ? "Créer le compte" : "Se connecter"
      }</button>
    </form>
    <button type="button" class="auth-switch" id="auth-switch">${
      isSignup
        ? "Déjà un compte ? Se connecter"
        : "Pas de compte ? Créer un compte"
    }</button>
  `;

  document.getElementById("auth-switch")!.addEventListener("click", () => {
    authMode = isSignup ? "signin" : "signup";
    renderAuthPanel();
  });

  const form = document.getElementById("auth-form") as HTMLFormElement;
  const errorBox = document.getElementById("auth-error")! as HTMLDivElement;

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    errorBox.hidden = true;
    const data = new FormData(form);
    const email = String(data.get("email") || "").trim();
    const password = String(data.get("password") || "");
    const submitBtn = form.querySelector("button[type=submit]") as HTMLButtonElement;
    submitBtn.disabled = true;
    submitBtn.textContent = "Patientez…";

    const { error } = isSignup
      ? await supabase.auth.signUp({ email, password })
      : await supabase.auth.signInWithPassword({ email, password });

    if (error) {
      errorBox.textContent = frenchAuthError(error.message);
      errorBox.hidden = false;
      submitBtn.disabled = false;
      submitBtn.textContent = isSignup ? "Créer le compte" : "Se connecter";
    }
    // On success, the onAuthStateChange listener updates the UI.
  });
}

async function loadProfile(userId: string) {
  const { data, error } = await supabase
    .from("profiles")
    .select("id, username, role")
    .eq("id", userId)
    .maybeSingle();
  if (error) {
    console.error("Failed to load profile:", error);
    currentProfile = null;
    return;
  }
  currentProfile = data as Profile | null;
}

function updateAuthTrigger() {
  if (currentSession) {
    const label = currentProfile?.username || currentSession.user.email || "Compte";
    authTrigger.textContent = label;
    authTrigger.classList.add("is-authed");
  } else {
    authTrigger.textContent = "Se connecter";
    authTrigger.classList.remove("is-authed");
  }
}

function openAuthPanel() {
  authPanel.hidden = false;
  renderAuthPanel();
}
authTrigger.addEventListener("click", () => {
  authPanel.hidden = !authPanel.hidden;
  if (!authPanel.hidden) renderAuthPanel();
});
authClose.addEventListener("click", () => {
  authPanel.hidden = true;
});

supabase.auth.onAuthStateChange(async (_event, session) => {
  currentSession = session;
  if (session) {
    await loadProfile(session.user.id);
  } else {
    currentProfile = null;
  }
  updateAuthTrigger();
  renderAuthPanel();
  applyReadOnlyState();
  // Refresh the selected country panel so the write form appears/disappears.
  if (selectedCountry) showCountry(selectedCountry);
});

supabase.auth.getSession().then(async ({ data }) => {
  currentSession = data.session;
  if (data.session) {
    await loadProfile(data.session.user.id);
  }
  updateAuthTrigger();
  applyReadOnlyState();
});

// ---------------------------------------------------------------------------
// Mode lecture GLOBAL (point 4b, 2026-10-03) — toute la carte, pas
// seulement l'intérieur d'un dossier. Un compte non-admin (pas connecté, OU
// connecté mais rôle ≠ "admin") est TOUJOURS en lecture seule (pas de
// notion de choix pour lui) ; un compte admin démarre en mode édition et
// peut activer ce mode lui-même, pour prévisualiser l'expérience d'un
// visiteur. L'état vit sur `document.body.classList.contains("read-only-
// mode")` — chaque module (dossier.ts/groups.ts/indicators.ts/links.ts/
// poi.ts/genealogy.ts) relit cette classe à l'intérieur de sa propre
// fonction isAdmin() (voir leurs commentaires respectifs), donc TOUT ce qui
// décide d'afficher un contrôle d'édition se recalcule correctement dès que
// cette classe change — à condition que le composant concerné soit
// RE-RENDU : readonlyChangeListeners ci-dessous laisse chaque module
// s'abonner pour rafraîchir ce qu'il affiche déjà à l'écran (panneau
// ouvert, dossier déjà affiché…) sans attendre une prochaine ouverture.
let globalReadOnlyPreview = false; // choix explicite d'un compte admin (off par défaut)
const readonlyChangeListeners: (() => void)[] = [];
function onReadOnlyModeChanged(fn: () => void) {
  readonlyChangeListeners.push(fn);
}
const readonlyBtn = document.getElementById("readonly-toggle-btn") as HTMLButtonElement;
function applyReadOnlyState() {
  const isAdminUser = currentProfile?.role === "admin";
  const active = !isAdminUser || globalReadOnlyPreview;
  document.body.classList.toggle("read-only-mode", active);
  if (!isAdminUser) {
    // Rien à éditer de toute façon pour un visiteur : le bouton reste
    // visible mais désactivé, avec une info-bulle explicite plutôt que de
    // disparaître (un bouton qui disparaît brutalement surprend davantage
    // qu'un bouton clairement inactif).
    readonlyBtn.disabled = true;
    readonlyBtn.textContent = "Mode lecture";
    readonlyBtn.title = "Lecture seule — tu n'as pas les droits d'édition.";
    readonlyBtn.classList.remove("active");
  } else {
    readonlyBtn.disabled = false;
    readonlyBtn.textContent = active ? "Quitter le mode lecture" : "Mode lecture";
    readonlyBtn.title = active
      ? "Revenir au mode édition"
      : "Prévisualiser l'atlas comme un visiteur en lecture seule";
    readonlyBtn.classList.toggle("active", active);
  }
  readonlyChangeListeners.forEach((fn) => fn());
}
readonlyBtn.addEventListener("click", () => {
  if (currentProfile?.role !== "admin") return;
  globalReadOnlyPreview = !globalReadOnlyPreview;
  applyReadOnlyState();
});
applyReadOnlyState();

// ---------------------------------------------------------------------------
// Map init
// ---------------------------------------------------------------------------

installTileSeamFix(); // joints entre tuiles (voir tileSeamFix.ts) — doit précéder la création des couches
const map = L.map("map", {
  center: [20, 10],
  zoom: 3,
  minZoom: 2,
  // Demande de Martin (2026-10-27) : plus de niveaux de zoom -> plafond relevé de 12 à 16
  // (= dernier niveau du fond vectoriel Esri). Zoom en niveaux ENTIERS (zoomSnap 1) : un
  // essai à 0,5 laissait voir les joints entre tuiles (retour de Martin, 2026-10-27).
  maxZoom: 16,
  zoomSnap: 1,
  zoomDelta: 1,
  worldCopyJump: true,
  // Bornes verticales du pan (retour de Martin, 2026-10-06 : "bordures de
  // carte à limiter, éviter qu'on puisse aller à l'infini en haut et en
  // bas"). On garde `worldCopyJump` (défilement horizontal infini autour
  // du globe, confortable sur un planisphère) mais on borne le pan
  // vertical aux pôles — au-delà il n'y a plus de données à montrer. Marge
  // de part et d'autre de ±180° en longitude (plutôt que pile ±180) pour
  // ne pas gêner worldCopyJump près de la ligne de changement de date.
  // Longitude : bornes très larges (±540°). Avec ±200° le bord de l'écran ne pouvait pas
  // dépasser 200°E, donc quand une fiche (jusqu'à 420 px à droite) était ouverte, le Japon
  // et tout l'Extrême-Orient restaient cachés derrière elle (demande de Martin, 2026-10-27).
  // `worldCopyJump` ramène de toute façon le centre dans [-180 ; 180], donc on ne se perd pas.
  maxBounds: L.latLngBounds(L.latLng(-85, -540), L.latLng(85, 540)),
  maxBoundsViscosity: 0.8,
  // Pas de contrôle Leaflet natif : les boutons +/-/réinitialiser et le
  // sélecteur de fond de carte sont les nôtres (#controls, #style-switch),
  // câblés plus bas, pour reprendre exactement le même habillage/placement
  // que l'artifact source plutôt que les contrôles par défaut de Leaflet.
  zoomControl: false,
});

// Deux fonds de carte, tous deux en tuiles Esri (gratuit, sans clé API) :
// - "Vectoriel" : fond vectoriel gris sombre SANS libellés intégrés (Canvas
//   World_Dark_Gray_Base) — un fond à libellés (OSM, Voyager...) les
//   afficherait dans leur langue d'origine et on ne peut pas en changer la
//   langue sans clé.
// - "Satellite" : imagerie aérienne/satellite (World_Imagery), également
//   sans libellés.
// Les deux boutons #style-photo/#style-vector (câblés plus
// bas) reprennent la sémantique Satellite/Vectoriel de l'artifact (le
// troisième mode "Auto" — bascule satellite automatique au-delà d'un
// certain zoom — a été retiré à la demande de Martin, 2026-10-02).
// `crossOrigin: "anonymous"` : nécessaire pour que l'export PNG de la carte
// (#export-png-btn, voir compareExport.ts::exportMapAsPng) puisse lire les
// pixels de #map sans que le canvas ne soit "tainted" par ces tuiles
// cross-origin — ça ne fonctionne que si Esri répond avec un en-tête
// Access-Control-Allow-Origin permissif sur ces tuiles (ce qui est
// documenté comme le cas pour ces services REST publics, mais non vérifié
// dans un navigateur réel ici — voir PORT_STATUS.md).
// Couture visible entre tuiles à l'export PNG (demande de Martin,
// 2026-10-03 : "quand on exporte la carte en image c'est bug", voir
// compareExport.ts/exportMapAsPng ; l'export ne passe plus par html2canvas
// depuis le 2026-10-21, la couture est gérée à l'assemblage) : l'export rastérise chaque tuile
// <img> séparément, et leur positionnement en sous-pixel par Leaflet
// (translate3d non entier) laisse un fin liseré/grille visible entre
// tuiles adjacentes une fois aplati en PNG — invisible à l'écran (le
// navigateur lisse l'affichage live) mais flagrant à l'export. Correctif
// (surdimensionner chaque tuile de 1px pour qu'elle chevauche très
// légèrement ses voisines) appliqué directement en CSS sur .leaflet-tile
// — voir style.css : un className passé ici à L.tileLayer() atterrit sur
// le <div> conteneur de toute la couche, pas sur chaque <img> de tuile,
// donc ne sert à rien ici (pas besoin de l'option className).
const vectorLayer = L.tileLayer(
  "https://services.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Base/MapServer/tile/{z}/{y}/{x}",
  {
    attribution:
      '&copy; <a href="https://www.esri.com">Esri</a> — Esri, HERE, Garmin, © OpenStreetMap contributors, GIS User Community',
    maxZoom: 16,
    crossOrigin: "anonymous",
  }
);
const satelliteLayer = L.tileLayer(
  "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",
  {
    attribution:
      '&copy; <a href="https://www.esri.com">Esri</a> — Esri, Maxar, Earthstar Geographics, GIS User Community',
    maxZoom: 19,
    crossOrigin: "anonymous",
  }
);
satelliteLayer.addTo(map);

// --- Boutons de zoom (#controls) --------------------------------------------
document.getElementById("zoom-in")!.addEventListener("click", () => map.zoomIn());
document.getElementById("zoom-out")!.addEventListener("click", () => map.zoomOut());
document.getElementById("zoom-reset")!.addEventListener("click", () => map.setView([20, 10], 3, { animate: true }));

// --- Bascule de fond de carte (#style-switch) : Satellite / Vectoriel ------
// Le mode "Auto" (bascule satellite automatique au-delà d'un certain zoom)
// a été retiré (demande de Martin, 2026-10-02) : seuls Satellite et
// Vectoriel restent, chacun choisi explicitement par le bouton correspondant.
type MapStyleMode = "satellite" | "vector";
// Mode de base au chargement : satellite, pas vectoriel (demande de Martin,
// 2026-10-03 : "Le mode de base quand on arrive sur la carte c'est
// vectorielle, passe en satellite de base") — voir aussi satelliteLayer
// ajoutée directement à la carte ci-dessus (au lieu de vectorLayer) et le
// bouton "Satellite" marqué .active par défaut dans le HTML du header.
let styleMode: MapStyleMode = "satellite";
function isSatelliteActive(): boolean {
  return styleMode === "satellite";
}
// Opacité du remplissage des pays (calque SVG gLand, voir redrawBorders) :
// dans l'artifact source, ce remplissage EST le rendu du fond de carte
// (il n'y a pas de tuiles dessous). Ici, avec de vraies tuiles, le garder
// semi-opaque en permanence recouvrait l'imagerie satellite d'un voile
// terne (signalé par Martin). On ne le garde donc semi-opaque qu'en mode
// Vectoriel (où il remplace visuellement l'absence de relief des tuiles
// Esri Dark Gray) ; en Satellite, les pays n'ont plus que leur contour.
function currentLandFillOpacity(): number {
  return isSatelliteActive() ? 0 : 0.5;
}
function applyStyleMode() {
  const wantSatellite = isSatelliteActive();
  if (wantSatellite) {
    if (!map.hasLayer(satelliteLayer)) satelliteLayer.addTo(map);
    if (map.hasLayer(vectorLayer)) map.removeLayer(vectorLayer);
  } else {
    if (!map.hasLayer(vectorLayer)) vectorLayer.addTo(map);
    if (map.hasLayer(satelliteLayer)) map.removeLayer(satelliteLayer);
  }
  gLand.selectAll<SVGPathElement, unknown>("path:not(:hover)").attr("fill-opacity", currentLandFillOpacity());
}
const STYLE_BUTTON_IDS: Record<MapStyleMode, string> = {
  satellite: "style-photo",
  vector: "style-vector",
};
document.querySelectorAll<HTMLButtonElement>("#style-switch button").forEach((btn) => {
  btn.addEventListener("click", () => {
    const mode = (Object.keys(STYLE_BUTTON_IDS) as MapStyleMode[]).find((m) => STYLE_BUTTON_IDS[m] === btn.id);
    if (!mode) return;
    styleMode = mode;
    document.querySelectorAll("#style-switch button").forEach((b) => b.classList.toggle("active", b === btn));
    applyStyleMode();
  });
});

// Detect tile load failures (e.g. sandboxed / offline environments) and show
// a small notice instead of failing silently — the country layer underneath
// still renders on the plain dark background either way. Wired to whichever
// base layer is currently active.
let tileErrorCount = 0;
let tileLoadedOk = false;
function watchTileLayer(layer: L.TileLayer) {
  layer.on("tileerror", () => {
    tileErrorCount += 1;
    if (tileErrorCount > 3 && !tileLoadedOk) {
      const note = document.getElementById("tile-fallback");
      if (note) note.style.display = "block";
    }
  });
  layer.on("tileload", () => {
    tileLoadedOk = true;
    const note = document.getElementById("tile-fallback");
    if (note) note.style.display = "none";
  });
}
watchTileLayer(vectorLayer);
watchTileLayer(satelliteLayer);
map.on("baselayerchange", () => {
  tileErrorCount = 0;
  tileLoadedOk = false;
});

// ---------------------------------------------------------------------------
// Country borders overlay
// ---------------------------------------------------------------------------

type CountryProps = {
  name: string;
  admin: string;
  iso_a3: string;
  continent: string;
};

const panelTitle = document.getElementById("infra-panel-title")!;
const panelBody = document.getElementById("infra-panel-body")!;
document.getElementById("infra-panel-close")!.addEventListener("click", () => {
  document.getElementById("infra-panel")!.classList.remove("open");
});

let selectedCountry: CountryProps | null = null;

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

// ---------------------------------------------------------------------------
// Fiche pays + dossier complet — porté de l'artifact source dans
// src/dossier.ts (openFiche/closeFiche/flushFicheSave, catégories/sections/
// entrées texte-photo-lien, éditeur riche, mode lecture). Remplace
// l'ancienne mini-fiche/liste d'entrées ci-dessus pour un pays.
// ---------------------------------------------------------------------------
function slugifyLocal(s: string): string {
  return (
    (s || "")
      .normalize("NFD")
      .replace(/[̀-ͯ]/g, "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 120) || "x"
  );
}
function countryPropsToRef(props: CountryProps, iso2: string | null): CountryRef {
  return {
    isoA3: props.iso_a3,
    slug: slugifyLocal(props.name || props.admin),
    name: props.name || props.admin,
    continent: props.continent,
    iso2,
  };
}

let refsPays: CountryRef[] = [];
let refsPaysSource: unknown = null;
function getAllCountryRefs(): CountryRef[] {
  if (refsPaysSource !== sovFeatures) {
    refsPaysSource = sovFeatures;
    refsPays = sovFeatures.map((f) => {
      const p = f.properties as CountryProps & { ISO_A2?: string };
      return countryPropsToRef(p, (p.ISO_A2 as string) || null);
    });
  }
  return refsPays;
}

// deps est un objet mutable : renderFicheIndicator/renderFicheGroups/
// onFicheClose sont branchés APRÈS coup, une fois les modules groupes/
// indicateurs créés plus bas (qui ont eux-mêmes besoin de
// ficheDossier.openGroupDossier) — dossier.ts relit deps.xxx à chaque appel
// (jamais destructuré en variable locale), donc cette affectation tardive
// est bien prise en compte.
const ficheDeps: Parameters<typeof initFicheDossierSystem>[0] = {
  supabase,
  getSession: () => currentSession,
  getProfile: () => currentProfile,
  getAllCountries: getAllCountryRefs,
};
const ficheDossier = initFicheDossierSystem(ficheDeps);
// Petite carte « timbre » du pays cliqué : range la fiche existante dans un volet « Fiche rapide » (src/design/countryCard.ts).
const countryCard = initCountryCard({
  getFeature: (iso) => isoA3ToFeature.get(iso) as unknown as GeoJSON.Feature<GeoJSON.Geometry, Record<string, unknown>> | undefined,
});

async function showCountry(props: CountryProps) {
  selectedCountry = props;
  selectionLayer.select((isoA3ToFeature.get(props.iso_a3) as unknown as Parameters<typeof selectionLayer.select>[0]) ?? null);
  closeOtherSidePanels("fiche-panel");
  const iso2 = ((props as unknown as Record<string, unknown>).ISO_A2 as string) || null;
  // La partie synchrone d'openFiche (titre, région) s'exécute tout de suite : la carte timbre se met à jour ensuite.
  const ouverture = ficheDossier.openFiche(countryPropsToRef(props, iso2));
  countryCard?.show({ isoA3: props.iso_a3, continent: props.continent });
  await ouverture;
}

function getComputedCssVar(name: string): string {
  return getComputedStyle(document.documentElement).getPropertyValue(name).trim();
}

const LAND_FILL = getComputedCssVar("--land-fill") || "#aebcd4";
const LAND_FILL_HOVER = getComputedCssVar("--land-fill-hover") || "#8fa1c2";
const LAND_BORDER = getComputedCssVar("--land-border") || "#1a1714";
// Le contour de survol suit le thème Jour/Nuit : voir hoverStroke() dans src/design/mapHighlight.ts.

// ---------------------------------------------------------------------------
// Frontières — pont D3/Leaflet (voir geobridge.ts)
//
// Ceci remplace le calque GeoJSON simplifié du prototype par les données
// SOURCE de l'artifact (SOV = sovereignty_50m, mêmes tracés au mètre près),
// rendues via D3 sur une couche SVG superposée aux tuiles Leaflet et
// resynchronisée à chaque zoom/déplacement — exactement le même principe
// que le zoom `d3.zoom()` de l'artifact, piloté cette fois par Leaflet.
// ---------------------------------------------------------------------------
const { projection: projectLonLat, path: geoPath } = createGeoBridge(map);
// `projectLonLat` sera utilisé par les prochains calques ponctuels (ports,
// villes, câbles, POI...) — voir la suite du portage.
void projectLonLat;

const overlaySvg = d3
  .select(map.getPanes().overlayPane)
  .append("svg")
  .attr("class", "geo-overlay-svg");
const overlayG = overlaySvg.append("g").attr("class", "leaflet-zoom-hide");
// Calque de coloration choroplèthe (indicateurs OWID) — sous gLand, comme
// gIndicator dans l'artifact (g, gImage, gLandFill, gIndicator, gLand...).
const gIndicatorLayer = overlayG
  .append("g")
  .attr("id", "indicator-layer")
  .style("pointer-events", "none")
  .style("display", "none");
const gLand = overlayG.append("g").attr("id", "land-layer");
// Contours des pays membres des groupes géopolitiques visibles — au-dessus
// de gLand, comme gGroups dans l'artifact.
const gGroupsLayer = overlayG.append("g").attr("id", "group-highlights").style("pointer-events", "none");
// Pays sélectionné : « découpe de papier » soulevée, au-dessus des contours de groupes (src/design/mapHighlight.ts).
const selectionLayer = createSelectionLayer(overlayG, (f) => geoPath(f));

// Callbacks de redessin pour les modules groupes/indicateurs (branchés
// juste en dessous, une fois ces modules créés) : une variable mutable
// évite toute dépendance d'ordre d'initialisation avec resetOverlay()
// (définie plus bas, mais seulement APPELÉE une fois la carte prête).
let groupsRedraw: (() => void) | null = null;
let indicatorsRedraw: (() => void) | null = null;
// Assigné plus bas, une fois src/links.ts initialisé (après la création du
// calque gLinksLayer, positionné au-dessus de tous les autres calques —
// voir sa déclaration près de gLakes).
let linksRedraw: (() => void) | null = null;
// Assigné plus bas, une fois src/poi.ts initialisé (après la création du
// calque gPoiLayer, positionné au-dessus de tous les autres calques).
let poiRedraw: (() => void) | null = null;

// ---------------------------------------------------------------------------
// Groupes géopolitiques + Indicateurs OWID + Encyclopédie — src/groups.ts,
// src/indicators.ts, src/encyclopedie.ts (voir ces fichiers pour le détail
// du portage). Câblés ici avec la carte (calques SVG définis ci-dessus) et
// la fiche pays (widgets injectés via ficheDeps, mutable — voir sa
// définition plus haut).
// ---------------------------------------------------------------------------
// Référence mutable vers src/links.ts, créé plus bas : groupsSystem a
// besoin de quelques points d'extension liés au système de liens (mode
// création déclenché depuis un groupe, coordination des modes "clic sur
// la carte"), mais src/links.ts a lui-même besoin de groupsSystem
// (membres d'un groupe pour l'ancre de son tracé) — même schéma que
// ficheDeps plus haut : les callbacks ci-dessous ne sont appelés qu'après
// l'initialisation complète du module (clics utilisateur), donc lire
// `linksSystem` par closure (jamais destructuré) suffit.
let linksSystem: ReturnType<typeof initLinksSystem> | null = null;

const groupsSystem = initGroupsSystem({
  supabase,
  getSession: () => currentSession,
  getProfile: () => currentProfile,
  getAllCountries: getAllCountryRefs,
  gGroupsLayer,
  geoPath: (f) => geoPath(f),
  getFeatureByIsoA3: () => isoA3ToFeature,
  openGroupDossier: (id, name, color) => ficheDossier.openGroupDossier(id, name, color),
  fitToCountries: (isos) => fitToCountries(isos),
  setMapAddCursor: (active) => document.querySelector(".map-wrap")!.classList.toggle("group-add-cursor", active),
  onBeforeMapAddMode: () => linksSystem?.exitLinkMode(),
  resolveGroupClickForLink: (id, name) => linksSystem?.handleGroupClick(id, name) ?? false,
  renderGroupLinks: (container, groupId, name) => linksSystem?.renderFicheLinksWidget(container, "group", groupId, name),
  onEditorClosed: () => linksSystem?.clearEntityLinks(),
});
const indicatorsSystem = initIndicatorsSystem({
  supabase,
  getSession: () => currentSession,
  getProfile: () => currentProfile,
  gIndicatorLayer,
  geoPath: (f) => geoPath(f),
  getSovFeatures: () => sovFeatures as unknown as SovFeatureLike[],
});
groupsRedraw = groupsSystem.redrawHighlights;
indicatorsRedraw = indicatorsSystem.redrawOnMapChange;
// Branché tardivement comme renderFicheGroups/onFicheClose ailleurs dans ce
// fichier : groupsSystem n'existe qu'à partir d'ici, mais dossier.ts relit
// toujours deps.getGroups() au moment de l'appel (jamais destructuré), donc
// cette affectation après coup suffit — sert à l'auto-lien de texte (un nom
// de groupe mentionné devient un lien), voir dossier.ts/linkIndex.ts.
ficheDeps.getGroups = () => groupsSystem.getGroupsList().map((g) => ({ id: g.id, name: g.name }));
ficheDeps.onOwnerOpened = (type, id) => groupsSystem.onOwnerOpened(type, id);
ficheDeps.renderFicheIndicator = (container, country) => indicatorsSystem.renderFicheIndicator(container, country);
ficheDeps.renderFicheGroups = (container, country) => groupsSystem.renderFicheGroups(container, country);
ficheDeps.renderFicheLinks = (container, country) => linksSystem?.renderFicheLinksWidget(container, "country", country.isoA3, frenchCountryName(country.name));
ficheDeps.renderFichePoi = (container, country) => poiSystem.renderFichePoiWidget(container, country);
ficheDeps.onFicheClose = () => {
  indicatorsSystem.onFicheClose();
  linksSystem?.clearEntityLinks();
};

// Les panneaux latéraux (groupes/indicateurs/apparence) partagent le même
// emplacement à l'écran (haut-droite) : un seul ouvert à la fois, comme
// closeOtherSidePanels() dans l'artifact (~8308).
function closeOtherSidePanels(exceptId: string) {
  ["groups-panel", "indicators-panel", "appearance-panel", "infra-panel", "fiche-panel", "compare-panel"].forEach((id) => {
    if (id !== exceptId) document.getElementById(id)?.classList.remove("open");
  });
}
document.getElementById("groups-btn")!.addEventListener("click", () => {
  closeOtherSidePanels("groups-panel");
  groupsSystem.openPanel();
});
document.getElementById("indicators-btn")!.addEventListener("click", () => {
  closeOtherSidePanels("indicators-panel");
  indicatorsSystem.openPanel();
});
document.getElementById("appearance-btn")!.addEventListener("click", () => {
  closeOtherSidePanels("appearance-panel");
  indicatorsSystem.openAppearancePanel();
});
document.getElementById("notions-btn")!.addEventListener("click", async () => {
  await ensureEncyclopedieSeed(supabase, () => currentSession);
  await ficheDossier.openEncyclopedieDossier();
});

// `redrawInfraLayers` (fonction déclarée plus bas, une fois les calques
// d'infrastructure — territoires contestés, ports, détroits, pipelines,
// bases, câbles, fleuves/lacs, capitales — créés) est appelée ici : les
// déclarations `function` étant hoistées, l'appel ci-dessous fonctionne
// même si sa définition apparaît plus loin dans le fichier — voir
// `redrawBorders` pour le même principe appliqué aux frontières.

type SovFeature = GeoJSON.Feature<GeoJSON.Geometry, CountryProps & Record<string, unknown>>;

let sovFeatures: SovFeature[] = [];
// iso_a3 -> feature, pour le calque de surlignage des groupes (src/groups.ts).
let isoA3ToFeature = new Map<string, SovFeature>();

// Pays "spéciaux" (territoires au statut particulier / non universellement
// reconnus) — reprend isSpecial() de l'artifact à l'identique : sert à
// distinguer leur tracé (pointillé de la couleur "contesté") quand la case
// "Statut contesté" est cochée.
const SPECIAL_NAMES = new Set(["Taiwan", "Somaliland", "N. Cyprus"]);
function isSpecialCountry(props: Record<string, unknown>): boolean {
  return (
    SPECIAL_NAMES.has(props.name as string) ||
    ["Disputed", "Indeterminate", "Breakaway"].includes(props.TYPE as string)
  );
}

// Reflète l'état de la case "Statut contesté" (voir toggle-disputed
// plus bas) — appliqué à chaque redessin de gLand pour ne pas perdre
// l'état "special" en cours de route (resetOverlay redessine à chaque
// zoom/déplacement).
let disputedShown = false;

function redrawBorders() {
  gLand
    .selectAll<SVGPathElement, SovFeature>("path")
    .data(sovFeatures)
    .join("path")
    .attr("d", (d) => geoPath(d as unknown as GeoJSON.GeoJSON) || "")
    .attr("class", (d) =>
      isSpecialCountry(d.properties)
        ? "special-eligible" + (disputedShown ? " special" : "")
        : null
    )
    .attr("fill", LAND_FILL)
    .attr("fill-opacity", currentLandFillOpacity())
    .attr("stroke", LAND_BORDER)
    .attr("stroke-width", 0.7)
    .style("cursor", "pointer")
    .on("mouseover", function () {
      d3.select(this)
        .attr("fill", LAND_FILL_HOVER)
        .attr("fill-opacity", Math.max(0.35, currentLandFillOpacity() + 0.35))
        .attr("stroke", hoverStroke())
        .attr("stroke-width", 1.4);
    })
    .on("mousemove", (event, d) => showEntityTip(event, frenchCountryName(d.properties.name)))
    .on("mouseout", function (_event, d) {
      d3.select(this)
        .attr("fill", LAND_FILL)
        .attr("fill-opacity", currentLandFillOpacity())
        .attr("stroke", LAND_BORDER)
        .attr("stroke-width", 0.7);
      hideEntityTip();
      void d;
    })
    .on("click", (_event, d) => {
      // Mode "ajouter pays sur la carte" (édition d'un groupe, src/groups.ts) :
      // consomme le clic pour basculer l'appartenance au groupe plutôt que
      // d'ouvrir la fiche du pays — porté de resolveEntitySelection() (~8417).
      if (poiSystem.isPlacementActive()) return;
      if (linksSystem?.handleMapCountryClick(d.properties.iso_a3)) return;
      if (groupsSystem.handleMapCountryClick(d.properties.iso_a3)) return;
      showCountry(d.properties);
    })
    // Double-clic (point 7, 2026-10-03) : ouvre directement le dossier
    // complet du pays, sans passer par la fiche latérale — même garde-fous
    // que le simple clic (modes de placement POI/lien/groupe actifs).
    .on("dblclick", (_event, d) => {
      // Mêmes garde-fous que le simple clic ci-dessus : un mode de
      // placement/sélection actif (POI/lien/groupe) a déjà consommé les
      // deux clics qui précèdent ce double-clic — ne pas ouvrir le dossier
      // en plus dans ce cas.
      if (poiSystem.isPlacementActive()) return;
      if (linksSystem?.handleMapCountryClick(d.properties.iso_a3)) return;
      if (groupsSystem.handleMapCountryClick(d.properties.iso_a3)) return;
      const c = getAllCountryRefs().find((x) => x.isoA3 === d.properties.iso_a3);
      if (c) void ficheDossier.openDossier(c);
    });
  selectionLayer.redraw();
}

// Repositionne le SVG de superposition pour qu'il couvre le viewport courant
// (même logique que l'exemple classique Leaflet + D3 : le SVG est réancré à
// chaque `moveend`/`zoom` sur l'origine du pane pour éviter les décalages
// d'arrondi à fort zoom).
// Deux niveaux (optimisation du 2026-12-25) : pendant un simple glissement de la
// carte, les coordonnées des tracés ne changent pas, il suffit de replacer le
// calque SVG. Tout n'est recalculé qu'au changement de zoom (ou de repère).
function placerOverlay() {
  const bounds = map.getBounds();
  const topLeft = map.latLngToLayerPoint(bounds.getNorthWest());
  const bottomRight = map.latLngToLayerPoint(bounds.getSouthEast());
  const pad = 200; // marge pour ne pas couper les tracés proches du bord
  overlaySvg
    .attr("width", bottomRight.x - topLeft.x + pad * 2)
    .attr("height", bottomRight.y - topLeft.y + pad * 2)
    .style("left", topLeft.x - pad + "px")
    .style("top", topLeft.y - pad + "px");
  overlayG.attr("transform", `translate(${-(topLeft.x - pad)},${-(topLeft.y - pad)})`);
}

function resetOverlay() {
  placerOverlay();
  redrawBorders();
  redrawInfraLayers();
  groupsRedraw?.();
  indicatorsRedraw?.();
  linksRedraw?.();
  poiRedraw?.();
  redrawSubdivisions();
}

map.on("move", placerOverlay);
map.on("zoom viewreset", resetOverlay);

// Chargé en parallèle avec les frontières : les libellés de pays (dessinés
// dès le premier resetOverlay() ci-dessous) ont besoin de FR_NAMES.json
// (chargé par loadCountryNameData(), déjà appelé indépendamment par
// src/dossier.ts — l'appel ici est sans effet de bord supplémentaire, la
// promesse est mise en cache au premier appel). Sans ce `Promise.all`, un
// premier resetOverlay() pouvait s'exécuter avant la fin du chargement des
// noms français et affichait alors les noms anglais (Natural Earth) le
// temps d'un prochain zoom/déplacement — repéré en vérifiant le site en
// conditions réelles (réseau plus lent qu'en local).
// Correctif ISO_A3 "-99" (bug Natural Earth) — le jeu de données
// "sovereignty_50m" renvoie ISO_A3 = "-99" (chaîne non vide, donc
// *truthy* : le `||` juste en dessous ne retombait jamais sur
// ADM0_A3) pour 16 pays à la fois : France, États-Unis, Royaume-Uni,
// Chine, Norvège, Pays-Bas, Danemark, Israël, Géorgie, Finlande,
// Australie, Nouvelle-Zélande, Kosovo, Chypre du Nord, Somaliland et
// le glacier de Siachen (territoire disputé, pas un pays). Résultat :
// ces 16 pays partageaient TOUS le même identifiant "-99", donc le
// même dossier/sous-sections/entrées en base (signalé par Martin,
// 2026-10-03 : "les USA ont le même dossier que la France"). Les
// géométries elles-mêmes (frontières dessinées) n'étaient jamais
// affectées — uniquement cet identifiant utilisé pour tout le reste
// (dossiers, recherche, fiche, comparateur...). Correctif : pour ces
// 16 cas précis, on utilise le vrai code ISO 3166-1 alpha-3 standard
// (ou, pour les 4 territoires sans code ISO officiel — Kosovo,
// Chypre du Nord, Somaliland, Siachen —, le code ADM0_A3 du jeu de
// données, unique par construction, simplement pour ne plus entrer
// en collision avec un pays reconnu).
const SOV_ISO_A3_FIX: Record<string, string> = {
  France: "FRA",
  "United States of America": "USA",
  "United Kingdom": "GBR",
  China: "CHN",
  Norway: "NOR",
  Netherlands: "NLD",
  Denmark: "DNK",
  Israel: "ISR",
  Georgia: "GEO",
  Finland: "FIN",
  Australia: "AUS",
  "New Zealand": "NZL",
};
Promise.all([
  fetch(import.meta.env.BASE_URL + "data/raw/SOV.json").then((r) => {
    if (!r.ok) throw new Error(`HTTP ${r.status}`);
    return r.json();
  }),
  loadCountryNames(),
])
  .then(([sovTopo]) => {
    const geo = topojson.feature(
      sovTopo,
      sovTopo.objects.sovereignty_50m
    ) as unknown as GeoJSON.FeatureCollection<GeoJSON.Geometry, Record<string, unknown>>;
    sovFeatures = geo.features.map((f) => {
      const props = f.properties as Record<string, unknown>;
      const name = (props.NAME as string) || (props.ADMIN as string) || "";
      const rawIso = props.ISO_A3 as string;
      const iso_a3 =
        rawIso && rawIso !== "-99" ? rawIso : SOV_ISO_A3_FIX[name] || (props.ADM0_A3 as string) || "";
      return {
        ...f,
        properties: {
          name,
          admin: (props.ADMIN as string) || "",
          iso_a3,
          continent: (props.CONTINENT as string) || "",
          ...props,
        },
      } as SovFeature;
    });
    isoA3ToFeature = new Map(sovFeatures.filter((f) => f.properties.iso_a3).map((f) => [f.properties.iso_a3, f]));
    resetOverlay();
  })
  .catch((err) => {
    console.error("Failed to load country borders:", err);
    panelBody.innerHTML = `<span style="color:#e8734a">Erreur de chargement des frontières : ${err.message}</span>`;
  });

// ---------------------------------------------------------------------------
// Calques d'infrastructure portés de l'artifact — territoires contestés,
// ports, détroits, pipelines, bases militaires, câbles sous-marins,
// fleuves/lacs (fusionnés en une seule entrée de légende) et capitales.
//
// Même principe que gLand ci-dessus : un groupe SVG par calque dans
// `overlayG`, recalculé à chaque `resetOverlay()` via `redrawInfraLayers()`,
// avec des positions dérivées de `projectLonLat`/`geoPath` (le pont
// D3/Leaflet). Contrairement à l'artifact original — où tout le groupe `g`
// est mis à l'échelle par le zoom D3 (`g.attr('transform', e.transform)`),
// ce qui oblige à diviser les rayons/tailles par `k` pour compenser — ici
// aucune transformation d'échelle n'est appliquée : chaque position est
// reprojetée en pixels écran réels à chaque zoom, donc les tailles ci-
// dessous sont déjà les tailles finales (pas de `/k`).
// ---------------------------------------------------------------------------

type LonLat = { lon: number; lat: number };
type PortEntry = LonLat & { name: string; country: string; teu: number };
type StraitEntry = LonLat & { name: string; note: string };
type PipelineEntry = { name: string; kind: "gaz" | "petrole"; note: string; points: [number, number][] };
type BaseEntry = LonLat & { name: string; power: string; type: string; note: string };
type CableEntry = { name: string; owner: string; note: string; points: [number, number][] | [number, number][][] };
type RiverEntry = { name: string; scalerank: number; points: [number, number][] };
type LakeEntry = { name: string; type: string; coordinates: unknown };
type CityEntry = LonLat & { n: string; note?: string };
// Zones naturelles — public/data/raw/NATURAL_FEATURES.json, généré par
// scripts/gen_natural_zones.py (refonte du 2026-10-28). `geometry` est un
// VRAI contour Natural Earth (domaine public) pour les déserts et chaînes de
// montagnes ; les sommets (volcans) n'ont pas de `geometry` et s'affichent
// comme un point. Chaque entrée porte sa `source`. Rien n'est affiché sans
// source (voir docs/chantiers/carte.md pour ce qui reste à sourcer).
type NaturalFeatureEntry = LonLat & {
  name: string;
  type: "desert" | "montagne" | "volcan" | "foret" | "fosse" | "plateau" | "plaine" | "bassin" | "zone_humide" | "toundra" | "vallee";
  note: string;
  geometry?: GeoJSON.Polygon | GeoJSON.MultiPolygon;
  source?: string;
};

function slugify(s: string): string {
  return (
    (s || "")
      .normalize("NFD")
      .replace(/[̀-ͯ]/g, "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 120) || "x"
  );
}
// Bascule l'affichage d'un groupe D3 sans le union type `"none" | null`
// (les surcharges de `.style()` de d3 n'acceptent pas cette union).
function setLayerVisible(
  sel: d3.Selection<SVGGElement, unknown, HTMLElement | null, unknown>,
  show: boolean
) {
  if (show) sel.style("display", null);
  else sel.style("display", "none");
}

const portSlug = (d: PortEntry) => slugify(d.name);
const straitSlug = (d: StraitEntry) => slugify(d.name);
const pipelineSlug = (d: PipelineEntry) => slugify(d.name);
const baseSlug = (d: BaseEntry) => slugify(d.name);
const naturalSlug = (d: NaturalFeatureEntry) => slugify(d.name);
const NATURAL_TYPE_FR: Record<NaturalFeatureEntry["type"], string> = {
  desert: "Désert",
  montagne: "Montagne",
  volcan: "Volcan",
  foret: "Forêt",
  fosse: "Fosse océanique",
  plateau: "Plateau",
  plaine: "Plaine, steppe ou basses terres",
  bassin: "Bassin ou dépression",
  zone_humide: "Zone humide ou delta",
  toundra: "Toundra",
  vallee: "Vallée ou gorge",
};
// Couleur par type (garde une seule couleur de legend --natural-marker,
// mais distingue les symboles sur la carte — demande de Martin, "garde
// au minimum des couleurs par type").
const NATURAL_TYPE_COLOR: Record<NaturalFeatureEntry["type"], string> = {
  desert: "#e3c05a",
  montagne: "#9aa0b4",
  volcan: "#ff7a2f",
  foret: "#3fbf6e",
  fosse: "#4fa7e8",
  plateau: "#c47b4a",
  plaine: "#a8c66c",
  bassin: "#b08ad6",
  zone_humide: "#36c2b4",
  toundra: "#cfe3ee",
  vallee: "#e08fb0",
};
// Repli si une entrée n'a pas (encore) de `geometry` — petit disque de
// taille fixe à l'ancienne, seulement utilisé en dernier recours.
const naturalFallbackSymbol = d3.symbol().type(d3.symbolCircle).size(40);
const cableSlug = (d: CableEntry) => slugify(d.name);
const riverSlug = (d: RiverEntry) => slugify(d.name);
const capitalSlug = (d: CityEntry) => slugify(d.n);

// --- Infobulle au survol ----------------------------------------------------
// Reproduit showTip()/showEntityTip() de l'artifact : n'affiche que le
// libellé de l'entité survolée (jamais la note complémentaire — c'est le
// comportement exact de l'artifact source, où showEntityTip() appelle
// showTip(event, label, undefined) en ignorant systématiquement la note).
const tooltipEl = document.getElementById("tooltip")! as HTMLDivElement;
function showEntityTip(event: MouseEvent, label: string) {
  const wrap = document.querySelector(".map-wrap")! as HTMLElement;
  const b = wrap.getBoundingClientRect();
  tooltipEl.style.left = event.clientX - b.left + "px";
  tooltipEl.style.top = event.clientY - b.top - 12 + "px";
  tooltipEl.textContent = label;
  tooltipEl.classList.add("visible");
}
function hideEntityTip() {
  tooltipEl.classList.remove("visible");
}

// --- Clic sur une entité -----------------------------------------------------
// L'artifact ouvre ici une "fiche" complète (dossier persistant, hors
// périmètre de ce portage). On affiche à la place, dans le même panneau
// latéral que les pays, un résumé minimal de l'entité cliquée.
function showInfraEntity(kindLabel: string, name: string, lines: [string, string][]) {
  selectedCountry = null;
  selectionLayer.select(null);
  closeOtherSidePanels("infra-panel");
  document.getElementById("infra-panel")!.classList.add("open");
  panelTitle.textContent = name;
  panelBody.classList.remove("empty");
  panelBody.innerHTML = `
    <dl>
      <dt>Type</dt>
      <dd>${escapeHtml(kindLabel)}</dd>
      ${lines
        .map(([k, v]) => `<dt>${escapeHtml(k)}</dt><dd>${escapeHtml(v)}</dd>`)
        .join("")}
    </dl>
    <p style="margin-top:10px;color:var(--text-dim);font-size:12px;line-height:1.5;">
      Fiche complète à connecter dans une prochaine étape.
    </p>
  `;
}

const gDisputed = overlayG.append("g").attr("id", "disputed-layer").style("display", "none");
const gPipelines = overlayG.append("g").attr("id", "pipelines-layer").style("display", "none");
// Couche invisible superposée aux pipelines avec un trait beaucoup plus
// large, servant uniquement de zone de clic/survol (le pointillé visible
// étant trop fin pour être cliqué confortablement) — même principe que
// l'artifact (gPipelinesHit).
const gPipelinesHit = overlayG.append("g").attr("id", "pipelines-hit-layer").style("display", "none");
const gPorts = overlayG.append("g").attr("id", "ports-layer").style("display", "none");
const gStraits = overlayG.append("g").attr("id", "straits-layer").style("display", "none");
const gCities = overlayG.append("g").attr("id", "cities-layer").style("display", "none");
const gBases = overlayG.append("g").attr("id", "bases-layer").style("display", "none");
const gNatural = overlayG.append("g").attr("id", "natural-layer").style("display", "none");
const gCables = overlayG.append("g").attr("id", "cables-layer").style("display", "none");
// Couche invisible superposée aux câbles, même principe que gPipelinesHit.
const gCablesHit = overlayG.append("g").attr("id", "cables-hit-layer").style("display", "none");
const gRivers = overlayG.append("g").attr("id", "rivers-layer").style("display", "none");
// Zone de clic/survol des fleuves, même principe que gCablesHit/gPipelinesHit.
const gRiversHit = overlayG.append("g").attr("id", "rivers-hit-layer").style("display", "none");
// Lacs : calque dédié, caché par défaut, activé via la même case à cocher
// que les fleuves ("Fleuves & lacs" — fusion identique à l'artifact v66).
const gLakes = overlayG.append("g").attr("id", "lakes-layer").style("display", "none");
// Subdivisions administratives par pays (demande de Martin, 2026-10-16,
// voir redrawSubdivisions() plus bas et src/links.ts/SUBDIVISION_AVAILABLE_TYPES)
// — pas de chip de légende dédiée : purement piloté par le niveau de zoom
// (SUBDIVISION_MIN_ZOOM) croisé avec la liste des pays activés dans leur
// fiche, comme les capitales (CITY_LABEL_MIN_ZOOM) ci-dessous.
const gSubdivisions = overlayG.append("g").attr("id", "subdivisions-layer").style("display", "none");
// Liens entre pays/groupes (diplomatie/conflit/économie/culture/autre) —
// dessiné en dernier, au-dessus de tous les autres calques, comme gLinks
// dans l'artifact (~2862, ajouté après tous les autres groupes SVG).
const gLinksLayer = overlayG.append("g").attr("id", "links-layer");
// Points d'intérêt (src/poi.ts) — dessiné en tout dernier, au-dessus de
// tous les autres calques (y compris les liens) : un point placé par
// l'utilisateur doit toujours rester visible/cliquable par-dessus le reste.
const gPoiLayer = overlayG.append("g").attr("id", "poi-layer");
// NB : contrairement à une version antérieure de ce portage, aucun calque
// de libellés de pays permanents n'est dessiné ici — l'artifact source
// (Project Hailperry) n'affiche jamais de noms de pays en permanence sur
// la carte, seulement au survol (voir showEntityTip ci-dessus, branché sur
// gLand dans redrawBorders) et dans la fiche/le dossier au clic. Le calque
// "gCountryLabels"/"redrawCountryLabels()" qui existait ici (et la classe
// CSS .country-label) a été retiré : il ne correspondait à aucune
// fonctionnalité de l'artifact et provoquait un fort chevauchement de
// texte à l'échelle mondiale.

// Centre du territoire métropolitain (plus grand polygone d'un
// MultiPolygon) plutôt que le centroïde géographique complet — porté de
// mainlandCentroid() (~9338-9352) : sert d'ancre de tracé pour un pays
// dans src/links.ts, pour ne pas voir un lien partir d'un territoire
// d'outre-mer lointain (France, Royaume-Uni, États-Unis...).
function mainlandCentroid(f: GeoJSON.Feature): [number, number] {
  const geom = f.geometry;
  if (geom.type === "MultiPolygon") {
    let best: GeoJSON.Polygon | null = null;
    let bestArea = -1;
    (geom.coordinates as number[][][][]).forEach((poly) => {
      const pseudo = { type: "Polygon", coordinates: poly } as GeoJSON.Polygon;
      const area = Math.abs(d3.geoArea(pseudo));
      if (area > bestArea) {
        bestArea = area;
        best = pseudo;
      }
    });
    return d3.geoCentroid(best || (f as unknown as GeoJSON.GeoJSON)) as [number, number];
  }
  return d3.geoCentroid(f as unknown as GeoJSON.GeoJSON) as [number, number];
}

function selectLinkEntity(kind: LinkEntityKind, id: string) {
  if (kind === "country") {
    const f = isoA3ToFeature.get(id);
    if (!f) return;
    const centroid = d3.geoCentroid(f as unknown as GeoJSON.GeoJSON) as [number, number];
    flyToLonLat(centroid, 6);
    showCountry(f.properties as unknown as CountryProps);
  } else {
    const g = groupsSystem.getGroupsList().find((x) => x.id === id);
    if (g) ficheDossier.openGroupDossier(id, g.name, g.color);
  }
}

linksSystem = initLinksSystem({
  supabase,
  getSession: () => currentSession,
  getProfile: () => currentProfile,
  gLinksLayer,
  projectLonLat: (lonlat) => projectLonLat(lonlat),
  getCountryAnchor: (isoA3) => {
    const f = isoA3ToFeature.get(isoA3);
    return f ? mainlandCentroid(f as unknown as GeoJSON.Feature) : null;
  },
  getCountryFrenchName: (isoA3) => {
    const c = getAllCountryRefs().find((x) => x.isoA3 === isoA3);
    return c ? frenchCountryName(c.name) : isoA3;
  },
  getGroupMembers: (groupId) => groupsSystem.getGroupsList().find((g) => g.id === groupId)?.members,
  entityLabel: (kind, id) => {
    if (kind === "country") {
      const c = getAllCountryRefs().find((x) => x.isoA3 === id);
      return c ? frenchCountryName(c.name) : id;
    }
    const g = groupsSystem.getGroupsList().find((x) => x.id === id);
    return g ? g.name : id;
  },
  showBanner: (text) => {
    const banner = document.getElementById("link-banner");
    if (!banner) return;
    banner.textContent = text;
    banner.classList.add("open");
  },
  hideBanner: () => document.getElementById("link-banner")?.classList.remove("open"),
  setMapCursor: (active) => document.querySelector(".map-wrap")!.classList.toggle("group-add-cursor", active),
  onBeforeLinkMode: () => {
    if (groupsSystem.isMapAddModeActive()) groupsSystem.exitMapAddMode();
  },
  showTip: (event, label) => showEntityTip(event, label),
  hideTip: () => hideEntityTip(),
  selectEntity: (kind, id) => selectLinkEntity(kind, id),
  onSubdivisionSettingChanged: () => redrawSubdivisions(),
});
linksRedraw = linksSystem.redraw;

// Points d'intérêt (src/poi.ts) — câblé ici : a besoin de projectLonLat
// (le pont géo) et coordonne son mode "clic sur la carte" avec
// groupsSystem/linksSystem (un seul actif à la fois, même principe que
// onBeforeMapAddMode/onBeforeLinkMode ci-dessus).
const poiSystem = initPoiSystem({
  supabase,
  getSession: () => currentSession,
  getProfile: () => currentProfile,
  gPoiLayer,
  projectLonLat: (lonlat) => projectLonLat(lonlat),
  flyToLonLat: (lonlat, zoom) => flyToLonLat(lonlat, zoom),
  setMapCursor: (active) => document.querySelector(".map-wrap")!.classList.toggle("poi-add-cursor", active),
  onBeforeMapAddMode: () => {
    linksSystem?.exitLinkMode();
    if (groupsSystem.isMapAddModeActive()) groupsSystem.exitMapAddMode();
  },
  closeOtherSidePanels: (exceptId) => closeOtherSidePanels(exceptId),
  openAuthPanel: () => openAuthPanel(),
  showBanner: (text) => {
    const banner = document.getElementById("link-banner");
    if (!banner) return;
    banner.textContent = text;
    banner.classList.add("open");
  },
  hideBanner: () => document.getElementById("link-banner")?.classList.remove("open"),
});
poiRedraw = poiSystem.redraw;

// Carte historique "à la GeAcron" (src/historicalMap.ts, demande de
// Martin, 2026-10-06, refonte le même jour en page séparée après retour
// de Martin — voir l'en-tête de historicalMap.ts) — page plein écran
// totalement indépendante, avec sa propre carte Leaflet : ne dépend plus
// de `map` (la carte principale) pour éviter tout conflit avec son
// interactivité. Le lien bidirectionnel date ↔ vue historique (cliquer
// sur une date dans une fiche/frise pour y atterrir) est une étape
// suivante : pour l'instant seul le bouton "Vue historique" + le curseur
// sont en place.
// Chargement à la demande (src/chargementDiffere.ts) : seul le bouton existe au démarrage. L'ancre garde
// la place de l'écran dans la page, pour que l'ordre d'empilement reste celui d'avant.
const ancreHistorique = document.body.appendChild(document.createComment("vue historique"));
const boutonHistorique = document.body.appendChild(document.createElement("div"));
boutonHistorique.id = "historical-toggle";
boutonHistorique.className = "panel";
boutonHistorique.innerHTML = `<button id="historical-toggle-btn" title="Vue historique" aria-label="Vue historique"><svg class="icon-svg" style="width:17px;height:17px;" viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.5 2"/></svg></button>`;
const chargerHistorique = uneSeuleFois(() => import("./historicalMap"), signalerEchecChargement);
const premierBoutonHistorique = document.getElementById("historical-toggle-btn")!;
let ouvertureHistorique = false;
async function premiereOuvertureHistorique() {
  if (ouvertureHistorique) return;
  ouvertureHistorique = true;
  try {
    const module = await chargerHistorique();
    premierBoutonHistorique.removeEventListener("click", premiereOuvertureHistorique);
    module.initHistoricalMapSystem(ancreHistorique).ouvrir();
  } catch {
    ouvertureHistorique = false;
  }
}
premierBoutonHistorique.addEventListener("click", premiereOuvertureHistorique);

function signalerEchecChargement() {
  showTransientBanner("Chargement impossible : vérifie ta connexion puis recharge la page.");
}

map.on("click", (e) => {
  poiSystem.handleMapClick(e.latlng);
});
document.getElementById("toggle-pois")!.addEventListener("change", (e) => {
  poiSystem.setLayerVisible((e.target as HTMLInputElement).checked);
});

// Point 4b : rafraîchit ce qui est déjà affiché à l'écran quand le mode
// lecture global bascule (voir applyReadOnlyState ci-dessus) — chaque
// module décide lui-même s'il a quelque chose à rafraîchir.
onReadOnlyModeChanged(() => {
  ficheDossier.refreshForReadOnlyChange();
  groupsSystem.refreshForReadOnlyChange();
});

// En mode "placer un POI", un clic sur un détroit/port/pipeline/câble/base/
// fleuve/capitale (couches dessinées par-dessus la carte, chacune avec son
// propre `event.stopPropagation()` qui empêche le `map.on("click", ...)`
// ci-dessus de se déclencher) doit poser le point d'intérêt à cet endroit
// plutôt qu'ouvrir la fiche de l'entité cliquée — sinon le mode de
// placement reste actif en silence tant qu'on n'a pas cliqué sur un pays
// ou sur l'océan. Les gestionnaires de clic de ces couches (redrawInfraLayers,
// plus bas) appellent cette fonction avant leur propre event.stopPropagation() :
// si elle renvoie true, le clic a été consommé pour poser le POI.
function consumePoiPlacementClick(event: MouseEvent): boolean {
  if (!poiSystem.isPlacementActive()) return false;
  poiSystem.handleMapClick(map.mouseEventToLatLng(event));
  return true;
}

// Générateur de ligne courbe (pipelines/câbles/fleuves) équivalent au
// `pipelineLine` de l'artifact, mais basé sur `projectLonLat` (le pont
// géo Leaflet) plutôt que sur la projection Equal Earth fixe.
const pipelineLine = d3
  .line<[number, number]>()
  .x((d) => projectLonLat(d)[0])
  .y((d) => projectLonLat(d)[1])
  .curve(d3.curveCatmullRom.alpha(0.5));

let dispFeatures: GeoJSON.Feature<GeoJSON.Geometry, Record<string, unknown>>[] = [];
let ports: PortEntry[] = [];
let straits: StraitEntry[] = [];
let pipelines: PipelineEntry[] = [];
let bases: BaseEntry[] = [];
let naturalFeatures: NaturalFeatureEntry[] = [];
let cables: CableEntry[] = [];
let rivers: RiverEntry[] = [];
let lakes: LakeEntry[] = [];
let cities: CityEntry[] = [];
let baseTypeFr: Record<string, string> = {};

// Un câble peut être défini soit par un tracé simple, soit — pour franchir
// l'antiméridien — par plusieurs segments imbriqués. On aplatit ici en une
// liste d'éléments {cable, points}, un <path> par segment, toujours
// rattaché au même câble pour l'infobulle/le clic (identique à
// `cableRenderSegments` de l'artifact).
function cableRenderSegments(c: CableEntry): { cable: CableEntry; points: [number, number][] }[] {
  const p = c.points as unknown as unknown[];
  const isMultiSegment = Array.isArray(p[0]) && Array.isArray((p[0] as unknown[])[0]);
  const segments = (isMultiSegment ? p : [p]) as [number, number][][];
  return segments.map((points) => ({ cable: c, points }));
}
let cableRenderItems: { cable: CableEntry; points: [number, number][] }[] = [];

// Rayon des ports proportionnel au trafic conteneurs (teu) — identique à
// `portRadius` de l'artifact (d3.scaleSqrt, range [2, 5]).
let portRadius = d3.scaleSqrt<number, number>().domain([0, 1]).range([2, 5]);
// Épaisseur des fleuves selon leur rang (1 = fleuve majeur, 4 = affluent
// secondaire) — identique à `riverWidth` de l'artifact.
const riverWidth = d3.scaleLinear().domain([1, 4]).range([2.2, 0.9]).clamp(true);
// Icône "détroit" en nœud papillon — identique à `bowtiePathD`/`STRAIT_BASE`.
function bowtiePathD(half: number): string {
  return `M${-half},${-half}L${half},${-half}L${-half},${half}L${half},${half}Z`;
}
const STRAIT_BASE = 9;
const baseSymbol = d3.symbol().type(d3.symbolStar).size(38);

// Seuil de zoom Leaflet à partir duquel les libellés des capitales
// apparaissent. L'artifact utilise `LABEL_MIN_K = 2.4` sur une échelle de
// zoom D3 (`scaleExtent([1, 20])`, départ à k=1) ; l'échelle de zoom
// Leaflet est différente (niveaux entiers, carte initiale au niveau 3,
// bornes [2, 12] ici). On retient le niveau Leaflet 6 — au-delà duquel on
// distingue confortablement les villes individuellement, comme k≥2.4 dans
// l'artifact — comme seuil équivalent le plus proche.
const CITY_LABEL_MIN_ZOOM = 6;

// Subdivisions administratives par pays (demande de Martin, 2026-10-16,
// voir SUBDIVISION_AVAILABLE_TYPES dans src/links.ts et
// supabase/schema_v26.sql). Seuil de zoom à partir duquel les limites
// deviennent utiles (en-dessous, un pays entier occupe déjà peu de place à
// l'écran, voir chaque subdivision ne ferait qu'ajouter du bruit) — même
// logique que CITY_LABEL_MIN_ZOOM ci-dessus.
const SUBDIVISION_MIN_ZOOM = 4;
type SubdivisionFeature = GeoJSON.Feature<GeoJSON.Geometry, { name: string; type: string }>;
const subdivisionDataCache = new Map<string, SubdivisionFeature[] | null>();
async function loadSubdivisionFile(file: string): Promise<SubdivisionFeature[] | null> {
  if (subdivisionDataCache.has(file)) return subdivisionDataCache.get(file)!;
  try {
    const res = await fetch(import.meta.env.BASE_URL + "data/raw/subdivisions/" + file);
    if (!res.ok) throw new Error(String(res.status));
    const fc = (await res.json()) as GeoJSON.FeatureCollection<GeoJSON.Geometry, { name: string; type: string }>;
    subdivisionDataCache.set(file, fc.features);
    return fc.features;
  } catch (err) {
    console.error("Échec de chargement des subdivisions " + file + " :", err);
    subdivisionDataCache.set(file, null);
    return null;
  }
}
// Redessine le calque des subdivisions — appelé au zoom/déplacement
// (même déclencheur que redrawInfraLayers, voir map.on("zoom viewreset
// move", ...) plus bas) et après tout changement de réglage dans la fiche
// pays (onSubdivisionSettingChanged, voir l'appel à initLinksSystem).
async function redrawSubdivisions() {
  if (!linksSystem) return;
  const zoom = map.getZoom();
  const enabled = linksSystem.listEnabledSubdivisionCountries();
  if (zoom < SUBDIVISION_MIN_ZOOM || !enabled.length) {
    gSubdivisions.style("display", "none");
    return;
  }
  const lists = await Promise.all(enabled.map((e) => loadSubdivisionFile(e.file)));
  const all = lists.flat().filter((f): f is SubdivisionFeature => !!f);
  gSubdivisions.style("display", null);
  gSubdivisions
    .selectAll<SVGPathElement, SubdivisionFeature>("path.subdivision-boundary")
    .data(all)
    .join("path")
    .attr("class", "subdivision-boundary")
    .attr("d", (d) => geoPath(d as unknown as GeoJSON.GeoJSON) || "")
    .on("mousemove", (event, d) => showEntityTip(event, d.properties.name))
    .on("mouseleave", hideEntityTip);
}

// Statuts des territoires contestés (demande de Martin, 2026-10-16 : "Le nom
// des statuts contestés doit être en français, pas comme en anglais
// actuellement") — NOTE_BRK (Natural Earth, disputed_50m) est une phrase en
// anglais du type "Admin. by X; Claimed by Y" / "Self admin.; Claimed by Y" /
// "Claimed by X and Y" / "Ceded to X by Y; Claimed by Z". Traduite ici
// clause par clause plutôt que par une table figée (28 territoires au total,
// mais quelques variantes de formulation) — les noms de pays à l'intérieur
// passent par frenchCountryName (même table FR_NAMES.json que le reste de
// l'app, déjà à jour pour tous les pays cités ici).
function translateDisputedNote(note: string): string {
  if (!note) return "";
  return note
    .split(";")
    .map((clauseRaw) => {
      const clause = clauseRaw.trim();
      let m = clause.match(/^claimed by (.+) and (.+)$/i);
      if (m) return "Revendiqué par " + frenchCountryName(m[1]) + " et " + frenchCountryName(m[2]);
      m = clause.match(/^claimed by (.+)$/i);
      if (m) return "Revendiqué par " + frenchCountryName(m[1]);
      m = clause.match(/^ceded to (.+) by (.+)$/i);
      if (m) return "Cédé à " + frenchCountryName(m[1]) + " par " + frenchCountryName(m[2]);
      m = clause.match(/^admin\.? by (.+)$/i);
      if (m) return "Administré par " + frenchCountryName(m[1]);
      if (/^self admin\.?$/i.test(clause)) return "Autoadministré";
      return clause;
    })
    .join(" ; ");
}
// Nom affiché d'un territoire contesté — passe par frenchCountryName comme
// pour un pays normal (FR_NAMES.json couvre déjà la quasi-totalité des noms
// Natural Earth utilisés ici : "N. Cyprus" -> "Chypre du Nord", etc.) ; les 3
// absents (Guyane française, Golan, Crimée) sont ajoutés à FR_NAMES.json.
function disputedTerritoryName(props: Record<string, unknown>): string {
  return frenchCountryName((props.NAME as string) || "");
}

const calqueVisible = (g: d3.Selection<SVGGElement, unknown, HTMLElement | null, unknown>) =>
  g.node()!.style.display !== "none";

function redrawInfraLayers() {
  // --- Territoires contestés ---------------------------------------------
  if (calqueVisible(gDisputed)) {
    gDisputed
      .selectAll<SVGPathElement, GeoJSON.Feature<GeoJSON.Geometry, Record<string, unknown>>>("path")
      .data(dispFeatures)
      .join("path")
      .attr("class", "disputed-outline")
      .attr("d", (d) => geoPath(d as unknown as GeoJSON.GeoJSON) || "")
      .on("mousemove", (event, d) => showEntityTip(event, disputedTerritoryName(d.properties)))
      .on("mouseleave", hideEntityTip)
      .on("click", (event, d) => {
        if (consumePoiPlacementClick(event)) { event.stopPropagation(); return; }
        event.stopPropagation();
        const p = d.properties;
        showInfraEntity("Territoire contesté", disputedTerritoryName(p), [
          ["Statut", translateDisputedNote((p.NOTE_BRK as string) || "")],
        ]);
      });
  }

  // --- Pipelines -----------------------------------------------------------
  if (calqueVisible(gPipelines)) {
    gPipelines
      .selectAll<SVGPathElement, PipelineEntry>("path")
      .data(pipelines)
      .join("path")
      .attr("class", (d) => "pipeline pipeline-" + d.kind)
      .attr("d", (d) => pipelineLine(d.points));

    gPipelinesHit
      .selectAll<SVGPathElement, PipelineEntry>("path")
      .data(pipelines)
      .join("path")
      .attr("class", "pipeline-hit")
      .attr("data-slug", pipelineSlug)
      .attr("d", (d) => pipelineLine(d.points))
      .on("mousemove", (event, d) => showEntityTip(event, d.name))
      .on("mouseleave", hideEntityTip)
      .on("click", (event, d) => {
        if (consumePoiPlacementClick(event)) { event.stopPropagation(); return; }
        event.stopPropagation();
        showInfraEntity(d.kind === "gaz" ? "Gazoduc" : "Oléoduc", d.name, [["Note", d.note]]);
      });
  }

  // --- Câbles sous-marins ----------------------------------------------------
  if (calqueVisible(gCables)) {
    gCables
      .selectAll<SVGPathElement, { cable: CableEntry; points: [number, number][] }>("path")
      .data(cableRenderItems)
      .join("path")
      .attr("class", "cable")
      .attr("d", (d) => pipelineLine(d.points));

    gCablesHit
      .selectAll<SVGPathElement, { cable: CableEntry; points: [number, number][] }>("path")
      .data(cableRenderItems)
      .join("path")
      .attr("class", "cable-hit")
      .attr("data-slug", (d) => cableSlug(d.cable))
      .attr("d", (d) => pipelineLine(d.points))
      .on("mousemove", (event, d) => showEntityTip(event, d.cable.name))
      .on("mouseleave", hideEntityTip)
      .on("click", (event, d) => {
        if (consumePoiPlacementClick(event)) { event.stopPropagation(); return; }
        event.stopPropagation();
        showInfraEntity("Câble sous-marin", d.cable.name, [
          ["Propriétaire", d.cable.owner],
          ["Note", d.cable.note],
        ]);
      });
  }

  // --- Fleuves ---------------------------------------------------------------
  if (calqueVisible(gRivers)) {
    gRivers
      .selectAll<SVGPathElement, RiverEntry>("path")
      .data(rivers)
      .join("path")
      .attr("class", "river")
      .style("stroke-width", (d) => riverWidth(d.scalerank) + "px")
      .attr("d", (d) => pipelineLine(d.points));

    gRiversHit
      .selectAll<SVGPathElement, RiverEntry>("path")
      .data(rivers)
      .join("path")
      .attr("class", "river-hit")
      .attr("data-slug", riverSlug)
      .attr("d", (d) => pipelineLine(d.points))
      .on("mousemove", (event, d) => showEntityTip(event, d.name))
      .on("mouseleave", hideEntityTip);

    // --- Lacs (fusionnés dans la même entrée de légende que les fleuves) -----
    gLakes
      .selectAll<SVGPathElement, LakeEntry>("path")
      .data(lakes)
      .join("path")
      .attr("class", "lake")
      .attr("d", (d) => geoPath(d as unknown as GeoJSON.GeoJSON) || "")
      .on("mousemove", (event, d) => showEntityTip(event, d.name))
      .on("mouseleave", hideEntityTip);
  }

  // --- Bases militaires --------------------------------------------------
  if (calqueVisible(gBases)) {
    gBases
      .selectAll<SVGPathElement, BaseEntry>("path.military-base")
      .data(bases)
      .join("path")
      .attr("class", "military-base")
      .attr("data-slug", baseSlug)
      .attr("d", baseSymbol)
      .attr("transform", (d) => {
        const c = projectLonLat([d.lon, d.lat]);
        return "translate(" + c[0] + "," + c[1] + ")";
      })
      .on("mousemove", (event, d) =>
        showEntityTip(event, d.name)
      )
      .on("mouseleave", hideEntityTip)
      .on("click", (event, d) => {
        if (consumePoiPlacementClick(event)) { event.stopPropagation(); return; }
        event.stopPropagation();
        showInfraEntity("Base militaire étrangère", d.name, [
          ["Puissance", d.power],
          ["Type", baseTypeFr[d.type] || d.type],
          ["Note", d.note],
        ]);
      });
  }

  // --- Zones naturelles (point 5, 2026-10-03 ; refonte 2026-10-16) --------
  // Fini le symbole triangle de taille fixe : chaque entité est maintenant
  // une vraie zone GeoJSON (`geometry`, voir NaturalFeatureEntry plus haut)
  // dessinée avec `geoPath`, exactement comme les lacs (gLakes) — la forme
  // change donc d'échelle avec le zoom au lieu de rester un pictogramme
  // minuscule. Repli sur un petit disque (naturalFallbackSymbol) si une
  // entrée n'a pas de `geometry` (donnée non régénérée).
  if (calqueVisible(gNatural)) {
    gNatural
      .selectAll<SVGPathElement, NaturalFeatureEntry>("path.natural-feature")
      .data(naturalFeatures)
      .join("path")
      .attr("class", "natural-feature")
      .attr("data-slug", naturalSlug)
      .attr("d", (d) =>
        d.geometry ? geoPath(d.geometry as unknown as GeoJSON.GeoJSON) : naturalFallbackSymbol()
      )
      .attr("transform", (d) => (d.geometry ? null : "translate(" + projectLonLat([d.lon, d.lat]).join(",") + ")"))
      .attr("fill", (d) => NATURAL_TYPE_COLOR[d.type])
      .attr("fill-opacity", (d) => (d.geometry ? 0.3 : 1))
      .attr("stroke", (d) => (d.geometry ? NATURAL_TYPE_COLOR[d.type] : "none"))
      .attr("stroke-width", (d) => (d.geometry ? 1.3 : 0))
      .on("mousemove", (event, d) => showEntityTip(event, d.name))
      .on("mouseleave", hideEntityTip)
      .on("click", (event, d) => {
        if (consumePoiPlacementClick(event)) { event.stopPropagation(); return; }
        event.stopPropagation();
        showInfraEntity("Zone naturelle", d.name, [
          ["Type", NATURAL_TYPE_FR[d.type]],
          ["Note", d.note],
        ]);
      });
  }

  // --- Ports -----------------------------------------------------------------
  if (calqueVisible(gPorts)) {
    gPorts
      .selectAll<SVGCircleElement, PortEntry>("circle")
      .data(ports)
      .join("circle")
      .attr("class", "port")
      .attr("data-slug", portSlug)
      .attr("r", (d) => portRadius(d.teu))
      .attr("cx", (d) => projectLonLat([d.lon, d.lat])[0])
      .attr("cy", (d) => projectLonLat([d.lon, d.lat])[1])
      .on("mousemove", (event, d) => showEntityTip(event, d.name))
      .on("mouseleave", hideEntityTip)
      .on("click", (event, d) => {
        if (consumePoiPlacementClick(event)) { event.stopPropagation(); return; }
        event.stopPropagation();
        const rank = ports.indexOf(d) + 1;
        showInfraEntity("Port", d.name, [
          ["Pays", d.country],
          ["Rang mondial (conteneurs)", rank === 1 ? "1er" : rank + "e"],
        ]);
      });
  }

  // --- Détroits ----------------------------------------------------------
  if (calqueVisible(gStraits)) {
    const side = STRAIT_BASE;
    const shapeD = bowtiePathD(side / 2);
    gStraits
      .selectAll<SVGPathElement, StraitEntry>("path")
      .data(straits)
      .join("path")
      .attr("class", "strait")
      .attr("data-slug", straitSlug)
      .attr("d", shapeD)
      .attr("transform", (d) => {
        const c = projectLonLat([d.lon, d.lat]);
        return "translate(" + c[0] + "," + c[1] + ")";
      })
      .on("mousemove", (event, d) => showEntityTip(event, d.name))
      .on("mouseleave", hideEntityTip)
      .on("click", (event, d) => {
        if (consumePoiPlacementClick(event)) { event.stopPropagation(); return; }
        event.stopPropagation();
        showInfraEntity("Détroit", d.name, [["Note", d.note]]);
      });
  }

  // --- Capitales -----------------------------------------------------------
  if (calqueVisible(gCities)) {
    const showLabels = map.getZoom() >= CITY_LABEL_MIN_ZOOM;
    const cityG = gCities
      .selectAll<SVGGElement, CityEntry>("g.city")
      .data(cities)
      .join((enter) => {
        const g = enter.append("g").attr("class", "city").attr("data-slug", capitalSlug);
        g.append("circle").attr("class", "city-dot").attr("r", 2);
        g.append("text")
          .attr("class", "city-label")
          .attr("x", 5)
          .attr("y", 3.5)
          .text((d) => d.n);
        return g;
      });
    cityG.attr("transform", (d) => {
      const c = projectLonLat([d.lon, d.lat]);
      return "translate(" + c[0] + "," + c[1] + ")";
    });
    const labelSel = cityG.select(".city-label");
    if (showLabels) labelSel.style("display", null);
    else labelSel.style("display", "none");
    cityG
      .on("mousemove", (event, d) => showEntityTip(event, d.n))
      .on("mouseleave", hideEntityTip)
      .on("click", (event, d) => {
        if (consumePoiPlacementClick(event)) { event.stopPropagation(); return; }
        event.stopPropagation();
        showInfraEntity("Capitale", d.n, d.note ? [["Note", d.note]] : []);
      });
  }
}

Promise.all([
  fetch(import.meta.env.BASE_URL + "data/raw/DISP.json").then((r) => r.json()),
  fetch(import.meta.env.BASE_URL + "data/raw/PORTS.json").then((r) => r.json()) as Promise<PortEntry[]>,
  fetch(import.meta.env.BASE_URL + "data/raw/STRAITS.json").then((r) => r.json()) as Promise<StraitEntry[]>,
  fetch(import.meta.env.BASE_URL + "data/raw/PIPELINES.json").then((r) => r.json()) as Promise<PipelineEntry[]>,
  fetch(import.meta.env.BASE_URL + "data/raw/MILITARY_BASES.json").then((r) => r.json()) as Promise<BaseEntry[]>,
  fetch(import.meta.env.BASE_URL + "data/raw/NATURAL_FEATURES.json").then((r) => r.json()) as Promise<NaturalFeatureEntry[]>,
  fetch(import.meta.env.BASE_URL + "data/raw/SUBMARINE_CABLES.json").then((r) => r.json()) as Promise<CableEntry[]>,
  fetch(import.meta.env.BASE_URL + "data/raw/RIVERS.json").then((r) => r.json()) as Promise<RiverEntry[]>,
  fetch(import.meta.env.BASE_URL + "data/raw/LAKES.json").then((r) => r.json()) as Promise<LakeEntry[]>,
  fetch(import.meta.env.BASE_URL + "data/raw/CITIES.json").then((r) => r.json()) as Promise<CityEntry[]>,
  fetch(import.meta.env.BASE_URL + "data/raw/BASE_TYPE_FR.json").then((r) => r.json()) as Promise<Record<string, string>>,
])
  .then(
    ([
      dispTopo,
      portsData,
      straitsData,
      pipelinesData,
      basesData,
      naturalFeaturesData,
      cablesData,
      riversData,
      lakesData,
      citiesData,
      baseTypeFrData,
    ]) => {
      const dispGeo = topojson.feature(
        dispTopo,
        dispTopo.objects.disputed_50m_given
      ) as unknown as GeoJSON.FeatureCollection<GeoJSON.Geometry, Record<string, unknown>>;
      dispFeatures = dispGeo.features;

      ports = portsData;
      straits = straitsData;
      pipelines = pipelinesData;
      bases = basesData;
      naturalFeatures = naturalFeaturesData;
      cables = cablesData;
      rivers = riversData;
      lakes = lakesData;
      cities = citiesData;
      baseTypeFr = baseTypeFrData;
      cableRenderItems = cables.flatMap(cableRenderSegments);
      portRadius = d3
        .scaleSqrt<number, number>()
        .domain([0, d3.max(ports, (d) => d.teu) || 1])
        .range([2, 5]);

      redrawInfraLayers();
    }
  )
  .catch((err) => {
    console.error("Failed to load infrastructure layers:", err);
  });

// --- Cases à cocher de la légende -------------------------------------------
// Même comportement que la légende de l'artifact : chaque case montre/masque
// son (ou ses) groupe(s) SVG correspondant(s), sans jamais toucher aux
// données déjà chargées.
document.getElementById("toggle-disputed")!.addEventListener("change", (e) => {
  const show = (e.target as HTMLInputElement).checked;
  disputedShown = show;
  setLayerVisible(gDisputed, show);
  redrawInfraLayers();
  redrawBorders();
});
document.getElementById("toggle-cities")!.addEventListener("change", (e) => {
  setLayerVisible(gCities, (e.target as HTMLInputElement).checked);
  redrawInfraLayers();
});
document.getElementById("toggle-ports")!.addEventListener("change", (e) => {
  setLayerVisible(gPorts, (e.target as HTMLInputElement).checked);
  redrawInfraLayers();
});
document.getElementById("toggle-straits")!.addEventListener("change", (e) => {
  setLayerVisible(gStraits, (e.target as HTMLInputElement).checked);
  redrawInfraLayers();
});
document.getElementById("toggle-pipelines")!.addEventListener("change", (e) => {
  const show = (e.target as HTMLInputElement).checked;
  setLayerVisible(gPipelines, show);
  setLayerVisible(gPipelinesHit, show);
  redrawInfraLayers();
});
document.getElementById("toggle-bases")!.addEventListener("change", (e) => {
  setLayerVisible(gBases, (e.target as HTMLInputElement).checked);
  redrawInfraLayers();
});
document.getElementById("toggle-natural")!.addEventListener("change", (e) => {
  setLayerVisible(gNatural, (e.target as HTMLInputElement).checked);
  redrawInfraLayers();
});
document.getElementById("toggle-cables")!.addEventListener("change", (e) => {
  const show = (e.target as HTMLInputElement).checked;
  setLayerVisible(gCables, show);
  setLayerVisible(gCablesHit, show);
  redrawInfraLayers();
});
document.getElementById("toggle-rivers-lakes")!.addEventListener("change", (e) => {
  const show = (e.target as HTMLInputElement).checked;
  setLayerVisible(gRivers, show);
  setLayerVisible(gRiversHit, show);
  setLayerVisible(gLakes, show);
  redrawInfraLayers();
});

// ---------------------------------------------------------------------------
// Recherche unifiée — voir src/search.ts. Câblée ici en dernier : elle a
// besoin des données de tous les calques d'infrastructure ci-dessus (ports,
// détroits, pipelines, bases, câbles, capitales) et des systèmes groupes/
// dossier déjà créés plus haut dans ce fichier.
// ---------------------------------------------------------------------------
function flyToLonLat(lonlat: [number, number], zoom: number) {
  const z = Math.max(map.getMinZoom(), Math.min(zoom, map.getMaxZoom()));
  map.setView([lonlat[1], lonlat[0]], z, { animate: true });
}

// Cadre la carte sur un ensemble de pays (fiche d'une organisation) : boîte autour des centres des pays,
// en laissant la place du panneau de droite. Les « centres » évitent qu'un archipel lointain n'élargisse tout.
function fitToCountries(isos: string[]) {
  const pts: [number, number][] = [];
  isos.forEach((iso) => {
    const f = isoA3ToFeature.get(iso);
    if (f) pts.push(d3.geoCentroid(f as unknown as d3.GeoPermissibleObjects));
  });
  if (!pts.length) return;
  const lons = pts.map((p) => p[0]);
  const lats = pts.map((p) => p[1]);
  const bounds = L.latLngBounds([Math.min(...lats) - 4, Math.min(...lons) - 6], [Math.max(...lats) + 4, Math.max(...lons) + 6]);
  map.fitBounds(bounds, { paddingTopLeft: [130, 70], paddingBottomRight: [470, 50], maxZoom: 5, animate: true });
}

function buildStaticSearchEntries(): StaticSearchEntry[] {
  const out: StaticSearchEntry[] = [];
  sovFeatures.forEach((f) => {
    const props = f.properties as CountryProps;
    const fr = frenchCountryName(props.name);
    out.push({
      kind: "country",
      id: slugifyLocal(props.name || props.admin),
      label: fr || props.name,
      sub: "Pays",
      matchText: normalizeSearch([props.name, props.admin, fr].filter(Boolean).join(" ")),
    });
  });
  ports.forEach((p) =>
    out.push({ kind: "port", id: portSlug(p), label: p.name, sub: "Port (" + p.country + ")", matchText: normalizeSearch(p.name + " " + p.country) })
  );
  straits.forEach((s) => out.push({ kind: "strait", id: straitSlug(s), label: s.name, sub: "Détroit", matchText: normalizeSearch(s.name) }));
  pipelines.forEach((p) =>
    out.push({
      kind: "pipeline",
      id: pipelineSlug(p),
      label: p.name,
      sub: p.kind === "gaz" ? "Pipeline (gaz)" : "Pipeline (pétrole)",
      matchText: normalizeSearch(p.name),
    })
  );
  bases.forEach((b) =>
    out.push({ kind: "base", id: baseSlug(b), label: b.name, sub: "Base militaire (" + b.power + ")", matchText: normalizeSearch(b.name + " " + b.power) })
  );
  cables.forEach((c) =>
    out.push({ kind: "cable", id: cableSlug(c), label: c.name, sub: "Câble sous-marin", matchText: normalizeSearch(c.name + " " + c.owner) })
  );
  cities.forEach((c) => out.push({ kind: "capital", id: capitalSlug(c), label: c.n, sub: "Capitale", matchText: normalizeSearch(c.n) }));
  return out;
}

function revealCountryBySlug(slug: string) {
  const f = sovFeatures.find((feat) => slugifyLocal((feat.properties.name as string) || (feat.properties.admin as string)) === slug);
  if (!f) return;
  const centroid = d3.geoCentroid(f as unknown as GeoJSON.GeoJSON) as [number, number];
  flyToLonLat(centroid, 6);
  showCountry(f.properties);
}

function selectStaticSearchEntry(entry: StaticSearchEntry) {
  if (entry.kind === "country") {
    revealCountryBySlug(entry.id);
    return;
  }
  if (entry.kind === "port") {
    const d = ports.find((p) => portSlug(p) === entry.id);
    if (!d) return;
    flyToLonLat([d.lon, d.lat], 7);
    const rank = ports.indexOf(d) + 1;
    showInfraEntity("Port", d.name, [
      ["Pays", d.country],
      ["Rang mondial (conteneurs)", rank === 1 ? "1er" : rank + "e"],
    ]);
  } else if (entry.kind === "strait") {
    const d = straits.find((s) => straitSlug(s) === entry.id);
    if (!d) return;
    flyToLonLat([d.lon, d.lat], 7);
    showInfraEntity("Détroit", d.name, [["Note", d.note]]);
  } else if (entry.kind === "pipeline") {
    const d = pipelines.find((p) => pipelineSlug(p) === entry.id);
    if (!d) return;
    const mid = d.points[Math.floor(d.points.length / 2)] || d.points[0];
    if (mid) flyToLonLat(mid, 6);
    showInfraEntity(d.kind === "gaz" ? "Gazoduc" : "Oléoduc", d.name, [["Note", d.note]]);
  } else if (entry.kind === "base") {
    const d = bases.find((b) => baseSlug(b) === entry.id);
    if (!d) return;
    flyToLonLat([d.lon, d.lat], 7);
    showInfraEntity("Base militaire étrangère", d.name, [
      ["Puissance", d.power],
      ["Type", baseTypeFr[d.type] || d.type],
      ["Note", d.note],
    ]);
  } else if (entry.kind === "cable") {
    const d = cables.find((c) => cableSlug(c) === entry.id);
    if (!d) return;
    const flat = cableRenderSegments(d).flatMap((seg) => seg.points);
    const mid = flat[Math.floor(flat.length / 2)] || flat[0];
    if (mid) flyToLonLat(mid, 5);
    showInfraEntity("Câble sous-marin", d.name, [
      ["Propriétaire", d.owner],
      ["Note", d.note],
    ]);
  } else if (entry.kind === "capital") {
    const d = cities.find((c) => capitalSlug(c) === entry.id);
    if (!d) return;
    flyToLonLat([d.lon, d.lat], 7);
    showInfraEntity("Capitale", d.n, d.note ? [["Note", d.note]] : []);
  }
}

function getOwnerLabel(ownerType: string, ownerId: string): string | null {
  if (ownerType === "country") {
    const c = getAllCountryRefs().find((x) => x.isoA3 === ownerId);
    return c ? frenchCountryName(c.name) : null;
  }
  if (ownerType === "group") {
    const g = groupsSystem.getGroupsList().find((x) => x.id === ownerId);
    return g ? g.name : null;
  }
  if (ownerType === "port") return ports.find((p) => portSlug(p) === ownerId)?.name || null;
  if (ownerType === "strait") return straits.find((s) => straitSlug(s) === ownerId)?.name || null;
  if (ownerType === "pipeline") return pipelines.find((p) => pipelineSlug(p) === ownerId)?.name || null;
  if (ownerType === "base") return bases.find((b) => baseSlug(b) === ownerId)?.name || null;
  if (ownerType === "cable") return cables.find((c) => cableSlug(c) === ownerId)?.name || null;
  return null;
}

// Arbres généalogiques (src/genealogy.ts) — câblé ici (comme compareSystem
// plus bas) : a besoin de getAllCountryRefs/groupsSystem/ficheDossier déjà
// créés, et de getOwnerLabel (juste au-dessus) pour le badge "membre d'un
// autre pays". openOwnerTree ferme implicitement l'arbre courant (ouvrir un
// nouveau dossier via ficheDossier réinitialise #dossier-view) puis rouvre
// l'arbre sur le nouvel owner — ficheDeps.onOpenGenealogyEntry (assigné
// juste en dessous) relie les entrées "genealogy" de dossier.ts à ce
// module, même schéma de référence tardive que ficheDeps.renderFicheGroups
// plus haut.
// Extrait en fonction nommée (plutôt que définie inline dans l'objet passé
// à initGenealogySystem) pour être réutilisable par ficheDeps.
// openGenealogyMember ci-dessous (rattachement bidirectionnel membre
// d'arbre ↔ fiche/sous-catégorie du même nom, demande de Martin,
// 2026-10-03) — référence genealogySystem avant son affectation, mais
// n'est appelée qu'après (jamais au moment de la définition), donc sans
// souci de TDZ.
async function openOwnerTree(ownerType: string, ownerId: string, focusMemberId?: string) {
  if (ownerType === "country") {
    const c = getAllCountryRefs().find((x) => x.isoA3 === ownerId);
    if (!c) return;
    await ficheDossier.openDossier(c);
    await genealogySystem.openForOwner({
      type: "country",
      id: c.isoA3,
      label: frenchCountryName(c.name),
      categorySpace: "country",
      flagSlug: c.slug,
      iso2: c.iso2,
    });
  } else if (ownerType === "group") {
    const g = groupsSystem.getGroupsList().find((x) => x.id === ownerId);
    if (!g) return;
    await ficheDossier.openGroupDossier(g.id, g.name, g.color);
    await genealogySystem.openForOwner({ type: "group", id: g.id, label: g.name, categorySpace: "country", colorDot: g.color });
  } else if (ownerType === "entry") {
    // Membre étranger appartenant à l'arbre d'une entrée "genealogy"
    // (point 2) : il faut d'abord retrouver le dossier (pays/groupe/
    // mini-dossier/Encyclopédie) propriétaire de CETTE entrée avant de
    // pouvoir ouvrir ce dossier puis l'arbre lui-même — l'entrée ne
    // porte pas elle-même de type de dossier.
    const { data } = await supabase.from("dossier_entries").select("id, title, owner_type, owner_id").eq("id", ownerId).maybeSingle();
    if (!data) return;
    const entryLabel = (data.title as string | null) || "Arbre généalogique";
    const parentType = data.owner_type as string;
    const parentId = data.owner_id as string;
    if (parentType === "country") {
      const c = getAllCountryRefs().find((x) => x.isoA3 === parentId);
      if (c) await ficheDossier.openDossier(c);
    } else if (parentType === "group") {
      const g = groupsSystem.getGroupsList().find((x) => x.id === parentId);
      if (g) await ficheDossier.openGroupDossier(g.id, g.name, g.color);
    } else if (parentType === "encyclopedie") {
      await ficheDossier.openEncyclopedieDossier();
    }
    await genealogySystem.openForOwner({ type: "entry", id: ownerId, label: entryLabel, categorySpace: "country" });
  } else {
    // Encyclopédie / mini-dossiers (port, détroit, pipeline, base, câble) :
    // pas de navigation de dossier dédiée depuis ici, on rouvre juste
    // l'arbre avec le même owner (cas limite, en pratique les relations
    // transnationales concernent surtout des pays).
    const label = getOwnerLabel(ownerType, ownerId) || ownerId;
    await genealogySystem.openForOwner({ type: ownerType as DossierOwnerKind, id: ownerId, label, categorySpace: "country" });
  }
  // Centre/ouvre directement sur le membre visé une fois l'arbre B chargé
  // (voir le commentaire de focusMemberId côté genealogy.ts::GenealogyDeps)
  // au lieu de laisser l'arbre sur sa vue par défaut (milieu de l'arbre).
  if (focusMemberId) genealogySystem.focusMember(focusMemberId);
}
const ancreGenealogie = document.body.appendChild(document.createComment("arbres"));
const depsGenealogie: Parameters<typeof initGenealogySystem>[0] = {
  supabase,
  getSession: () => currentSession,
  getProfile: () => currentProfile,
  openAuthPanel: () => openAuthPanel(),
  showBanner: (msg) => showTransientBanner(msg),
  getOwnerLabel,
  openOwnerTree,
  openLinkedFiche: (target) => ficheDossier.openLinkTarget(target),
};
let genealogieChargee: ReturnType<typeof initGenealogySystem> | null = null;
let demandeArbre = 0; // une fermeture pendant le chargement annule l'ouverture en attente
const chargerGenealogie = uneSeuleFois(async () => {
  const module = await import("./genealogy");
  return (genealogieChargee = module.initGenealogySystem(depsGenealogie, ancreGenealogie));
}, signalerEchecChargement);
const genealogySystem = {
  openForOwner: async (owner: Parameters<ReturnType<typeof initGenealogySystem>["openForOwner"]>[0]) => {
    const demande = ++demandeArbre;
    const systeme = await chargerGenealogie();
    if (demande === demandeArbre) await systeme.openForOwner(owner);
  },
  focusMember: (id: string) => genealogieChargee?.focusMember(id),
  closeView: () => {
    demandeArbre++;
    genealogieChargee?.closeView();
  },
};
// Rattachement bidirectionnel membre d'arbre ↔ fiche/sous-catégorie du même
// nom (demande de Martin, 2026-10-03) : ouvre l'arbre propriétaire du
// membre (même logique que openOwnerTree ci-dessus) puis sélectionne sa
// fiche — câblé tardivement comme ficheDeps.onOpenGenealogyEntry plus bas,
// genealogySystem n'existant qu'à partir d'ici.
ficheDeps.openGenealogyMember = async (ownerType, ownerId, memberId) => {
  await openOwnerTree(ownerType, ownerId, memberId);
};
ficheDeps.closeGenealogyTree = genealogySystem.closeView;
// Point 2 (2026-10-03) : l'ancien bouton unique "🌳 Généalogie" (un arbre
// par pays/groupe) est remplacé par des entrées "genealogy" dans la barre
// d'ajout du dossier — chaque entrée a son propre arbre indépendant
// (owner = {type:"entry", id: entry.id}). dossier.ts ne connaît rien de
// genealogy.ts : il relaie juste l'entrée cliquée ici.
ficheDeps.onOpenGenealogyEntry = (entry) => {
  void genealogySystem.openForOwner({
    type: "entry",
    id: entry.id,
    label: entry.title || "Arbre généalogique",
    categorySpace: "country",
  });
};

// Frises chronologiques (src/frise.ts) : une frise est une entrée de dossier
// de type "frise" ; ses périodes sont des sous-catégories du dossier.
const ancreFrise = document.body.appendChild(document.createComment("frises"));
const depsFrise: Parameters<typeof initTimelineSystem>[0] = {
  supabase,
  getSession: () => currentSession,
  getProfile: () => currentProfile,
  openAuthPanel: () => openAuthPanel(),
  showBanner: (msg) => showTransientBanner(msg),
  revealSection: (sectionId, categoryId) => ficheDossier.revealSection(sectionId, categoryId),
  revealEntry: (entryId, categoryId) => ficheDossier.revealEntry(entryId, categoryId),
  refreshDossier: () => ficheDossier.refreshCurrentDossier(),
  openFicheEverywhere: (f) =>
    ficheDossier.openLinkTarget({ kind: "entry", ownerType: f.ownerType as DossierOwnerKind, ownerId: f.ownerId, categoryId: f.categoryId, entryId: f.id, read: true } as Parameters<typeof ficheDossier.openLinkTarget>[0]),
  getOwnerLabel,
  openGenealogyMember: (o, i, m) => ficheDeps.openGenealogyMember?.(o, i, m),
  getCountryChoices: () => getAllCountryRefs().map((c) => ({ id: c.isoA3, label: frenchCountryName(c.name) })).sort((a, b) => a.label.localeCompare(b.label, "fr")),
};
const chargerFrise = uneSeuleFois(async () => (await import("./frise")).initTimelineSystem(depsFrise, ancreFrise), signalerEchecChargement);
const friseSystem = {
  openForEntry: async (id: string) => (await chargerFrise()).openForEntry(id),
  openForFiche: async (id: string) => (await chargerFrise()).openForFiche(id),
  placeFiche: async (id: string, titre: Parameters<ReturnType<typeof initTimelineSystem>["placeFiche"]>[1]) => (await chargerFrise()).placeFiche(id, titre),
};
ficheDeps.friseLinkForFiche = async (id) => (await friseOfFiche(supabase, id)) !== null;
ficheDeps.onShowFicheOnFrise = (id) => void friseSystem.openForFiche(id);
ficheDeps.placeFicheOnFrise = (id, title) => void friseSystem.placeFiche(id, title);
// Fiche créée à la main dans une période de frise : champ date + placement automatique (src/friseAutoPlace.ts).
const friseAutoPlace = initFriseAutoPlace({ supabase, getSession: () => currentSession, showBanner: (msg) => showTransientBanner(msg) });
ficheDeps.onNewTextFormChange = friseAutoPlace.onFormChange;
ficheDeps.checkNewFiche = friseAutoPlace.checkNewFiche;
ficheDeps.afterFicheCreated = friseAutoPlace.afterFicheCreated;
ficheDeps.onOpenFriseEntry = (entry) => {
  void friseSystem.openForEntry(entry.id);
};

const searchSystem = initSearchSystem({
  supabase,
  getSession: () => currentSession,
  getProfile: () => currentProfile,
  getStaticEntries: buildStaticSearchEntries,
  getGroups: groupsSystem.getGroupsList,
  getOwnerLabel,
  selectStatic: selectStaticSearchEntry,
  openGroupDossier: (id, label, color) => ficheDossier.openGroupDossier(id, label, color),
  openEncyclopedieDossier: () => ficheDossier.openEncyclopedieDossier(),
  openCountryDossierByIso: async (isoA3) => {
    const c = getAllCountryRefs().find((x) => x.isoA3 === isoA3);
    if (c) await ficheDossier.openDossier(c);
  },
  openMiniDossier: (kind, id, label) => ficheDossier.openMiniDossier(kind, id, label),
  revealEntry: (entryId, categoryId) => ficheDossier.revealEntry(entryId, categoryId),
  revealSection: (sectionId, categoryId) => ficheDossier.revealSection(sectionId, categoryId),
  openGenealogyMember: (ownerType, ownerId, memberId) => ficheDeps.openGenealogyMember?.(ownerType, ownerId, memberId),
});
// Bouton "★ Favoris" du bandeau global, à côté de "Mode lecture" (demande
// de Martin, 2026-10-14) — ouvre la page Favoris (#favorites-panel,
// src/search.ts) listant toutes les entrées marquées favorites, tous
// dossiers confondus.
document.getElementById("favorites-toggle-btn")!.addEventListener("click", () => {
  void searchSystem.openFavoritesPanel();
});

// ---------------------------------------------------------------------------
// Comparateur de pays + export PNG (src/compareExport.ts) —
// câblés en tout dernier : le comparateur réutilise getAllCountryRefs() et
// les indicateurs déjà chargés par indicatorsSystem ; les deux exports n'ont
// besoin de rien d'autre que la carte/le SVG déjà créés et le client
// Supabase. Voir PORT_STATUS.md pour ce qui est garanti vs. best-effort
// (notamment l'export PNG, non vérifié dans un navigateur réel).
// ---------------------------------------------------------------------------
const compareSystem = initCompareSystem({
  getAllCountries: getAllCountryRefs,
  getCountryIndicatorRows: (c) => indicatorsSystem.getCountryIndicatorRows(c),
  formatIndicatorValue: (v, decimals) => indicatorsSystem.formatCountryIndicatorValue(v, decimals),
});
document.getElementById("compare-btn")!.addEventListener("click", () => {
  closeOtherSidePanels("compare-panel");
  compareSystem.openPanel();
});

function showTransientBanner(text: string) {
  const banner = document.getElementById("link-banner");
  if (!banner) return;
  banner.textContent = text;
  banner.classList.add("open");
  setTimeout(() => banner.classList.remove("open"), 4000);
}

document.getElementById("export-png-btn")!.addEventListener("click", () => {
  showTransientBanner("Export du planisphère complet…");
  const fills = new Map<string, string>();
  gIndicatorLayer.selectAll<SVGPathElement, SovFeature>("path").each(function (d) {
    const f = this.getAttribute("fill");
    if (f && !this.classList.contains("no-data")) fills.set(d.properties.iso_a3, f);
  });
  const indicatorActive = gIndicatorLayer.style("display") !== "none";
  const legendEl = document.getElementById("indicator-legend");
  let legend = null as null | { title: string; gradient: string[]; min: string; max: string };
  if (indicatorActive && legendEl && legendEl.style.display !== "none") {
    const grad = document.getElementById("indicator-legend-gradient")!.style.background;
    const ticks = document.querySelectorAll("#indicator-legend-ticks span");
    legend = {
      title: document.getElementById("indicator-legend-title")!.textContent || "",
      gradient: grad.match(/#[0-9a-f]{3,8}|rgba?\([^)]*\)/gi) || [],
      min: ticks[0]?.textContent || "",
      max: ticks[1]?.textContent || "",
    };
  }
  const cs = getComputedStyle(document.getElementById("map")!);
  void exportWorldAsPng({
    features: sovFeatures as unknown as GeoJSON.Feature[],
    isoOf: (f) => (f.properties as { iso_a3: string }).iso_a3,
    indicatorFill: (iso) => fills.get(iso) ?? null,
    indicatorActive,
    land: { fill: LAND_FILL, opacity: currentLandFillOpacity(), border: LAND_BORDER, background: cs.backgroundColor, text: getComputedStyle(document.body).color },
    legend,
    showBanner: showTransientBanner,
  });
});

// Une fois le site affiché et au calme, on télécharge le code des grands écrans pour que leur
// première ouverture reste immédiate (rien n'est exécuté ni affiché avant le clic).
window.addEventListener("load", () => {
  setTimeout(() => {
    for (const precharger of [() => import("./genealogy"), () => import("./frise"), () => import("./historicalMap")]) void precharger().catch(() => {});
  }, 3000);
});
