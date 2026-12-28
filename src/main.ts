import { adresseRetourMail, avecDelai, erreurLienMail, interpreterInscription, messageAuthFrancais } from "./inscription";
import "./style.css";
import { brancherConflits, conflitAffiche } from "./conflits";
import { brancherVilles } from "./villes";
import { brancherAntarctique } from "./antarctiqueCarte";
import { nomTerritoire, preparerTerritoires, survolTerritoire } from "./territoires";
import { brancherFichesLieux, apercuLieu } from "./fichesLieux";
import { GABARIT_APPLICATION } from "./mainGabarit";
import L from "leaflet";
import { installTileSeamFix } from "./tileSeamFix";
import * as d3 from "d3";
import { mainPolygon } from "./groupMarkers";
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
import { frenchCountryName, loadCountryNames, loadCountryNameData } from "./countryNames";
import { cleFleuve, nomLac, creerCarteFiches, type DonneesCarte } from "./ficheElementCarte";
import { brancherApercu, montrerApercu } from "./apercu";
import type { Categorie } from "./ficheElementModel";
import { initPoiSystem } from "./poi";
import { creerOceans } from "./oceansCarte";
import { initContinents } from "./continentsCarte";
import { initFavoris } from "./favoris";
import { initCompareSystem } from "./comparateur";
import "./classement.css"; // le code du classement est chargé à la demande, son style reste à sa place
import "./croisement.css";
import type { Ouverture } from "./classement";
import { initBoutonClassement } from "./boutonClassement";
import { initDevisesCarte } from "./devisesCarte";
import { initFlux } from "./flux";
import { initCouchesActives } from "./couchesActives";
import { initMapExport } from "./mapExport";
import "./mapEditor.css"; // idem pour l'éditeur d'export
import "./stylesDifferes";
import { demarrerPrechargement, surMemoirePrete } from "./memoireDonnees";
import { demarrerPrechargementBannieres, garderLesImages } from "./imagesDossiers";
import { genealogieDifferee, friseDifferee, installerHistorique, prechargerEcransDifferes, tableauDiffere, classementDiffere } from "./ecransDifferes";
import { friseOfFiche } from "./friseEvents";
import { initFriseAutoPlace } from "./friseAutoPlace";
import { brancherPont } from "./pontHistoire";
import { initTheme, initShell } from "./design";
import { habillerTimbre } from "./design/timbreLateral";
import { peutEditer, normaliserRole, ROLE_LIBELLE } from "./design/access";
import { majParametres } from "./design/parametres";
import { createSelectionLayer, hoverStroke } from "./design/mapHighlight";
import { initCountryCard } from "./design/countryCard";
import { creerChoixDesChiffres } from "./design/cardIndicators";
import { installerMenuIndicateurs } from "./design/panneauIndicateurs";
import { initNavHistory } from "./design/navHistory";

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
app.innerHTML = GABARIT_APPLICATION;
initShell(); // menu de gauche, recherche, légende… (src/design/shell.ts) — range les éléments ci-dessus sans changer leurs identifiants
initNavHistory({ avertir: (m) => showTransientBanner(m) }); // bouton Retour du navigateur = ferme la couche du dessus (src/design/navHistory.ts)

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
// initPoiSystem/initCompareSystem/initMapExport, importés de
// src/poi.ts, src/comparateur.ts et src/mapExport.ts). `announcePlaceholder` reste utilisé ailleurs (aucun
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

const frenchAuthError = messageAuthFrancais; // voir src/inscription.ts

function renderAuthPanel() {
  if (currentSession) {
    const label = currentProfile?.username || currentSession.user.email || "Compte";
    authPanelBody.innerHTML = `
      <h3>Connecté</h3>
      <p class="auth-user">${label}${
      currentProfile ? ` <span class="role-tag">${ROLE_LIBELLE[normaliserRole(currentProfile.role)]}</span>` : ""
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

    const libelle = isSignup ? "Créer le compte" : "Se connecter";
    try {
      if (isSignup) {
        const rep = await avecDelai(
          supabase.auth.signUp({ email, password, options: { emailRedirectTo: adresseRetourMail(window.location) } }),
          20000,
        );
        const res = interpreterInscription(rep, email);
        if (res.type === "mail_envoye") {
          authPanelBody.innerHTML = `<h3>Vérifiez votre boîte mail</h3>
            <p>Le compte est créé. Un mail de confirmation a été envoyé à <strong></strong>.</p>
            <p>Cliquez sur le lien du mail pour activer le compte, puis revenez ici pour vous connecter.
            Pensez à regarder les courriers indésirables.</p>`;
          authPanelBody.querySelector("strong")!.textContent = res.email;
          return;
        }
        if (res.type === "deja_inscrit") {
          errorBox.textContent = "Un compte existe déjà avec cette adresse e-mail. Connectez-vous (ou confirmez-la via le mail déjà reçu).";
          errorBox.hidden = false;
        } else if (res.type === "erreur") {
          errorBox.textContent = res.message;
          errorBox.hidden = false;
        } else {
          return; // connecté : onAuthStateChange met l'écran à jour
        }
      } else {
        const { error } = await avecDelai(supabase.auth.signInWithPassword({ email, password }), 20000);
        if (!error) return;
        errorBox.textContent = frenchAuthError(error.message);
        errorBox.hidden = false;
      }
    } catch (err) {
      errorBox.textContent = frenchAuthError(err instanceof Error ? err.message : "");
      errorBox.hidden = false;
    }
    submitBtn.disabled = false;
    submitBtn.textContent = libelle;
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
  majParametres(supabase, currentProfile); // onglet « Paramètres » : visible seulement pour un administrateur (src/design/parametres.ts)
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

// Lien de confirmation expiré / déjà utilisé : on ouvre le panneau avec une explication claire.
const erreurDuLien = erreurLienMail(window.location.hash);
if (erreurDuLien) {
  authMode = "signin";
  openAuthPanel();
  const boite = document.getElementById("auth-error");
  if (boite) { boite.textContent = erreurDuLien; boite.hidden = false; }
  history.replaceState(null, "", window.location.pathname + window.location.search);
}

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
let globalReadOnlyPreview = true; // lecture par défaut à chaque ouverture (demande de Martin, 2026-12-27) ; l'édition se choisit
const readonlyChangeListeners: (() => void)[] = [];
function onReadOnlyModeChanged(fn: () => void) {
  readonlyChangeListeners.push(fn);
}
const readonlyBtn = document.getElementById("readonly-toggle-btn") as HTMLButtonElement;
function applyReadOnlyState() {
  const isAdminUser = peutEditer(currentProfile?.role); // modérateur ou administrateur : peut éditer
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
      : "Revenir en lecture seule";
    readonlyBtn.classList.toggle("active", active);
  }
  readonlyChangeListeners.forEach((fn) => fn());
}
readonlyBtn.addEventListener("click", () => {
  if (!peutEditer(currentProfile?.role)) return;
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
// (#export-png-btn, voir mapExport.ts) puisse lire les
// pixels de #map sans que le canvas ne soit "tainted" par ces tuiles
// cross-origin — ça ne fonctionne que si Esri répond avec un en-tête
// Access-Control-Allow-Origin permissif sur ces tuiles (ce qui est
// documenté comme le cas pour ces services REST publics, mais non vérifié
// dans un navigateur réel ici — voir PORT_STATUS.md).
// Couture visible entre tuiles à l'export PNG (demande de Martin,
// 2026-10-03 : "quand on exporte la carte en image c'est bug", voir
// mapExport.ts ; l'export ne passe plus par html2canvas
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

const panelBody = document.getElementById("infra-panel-body")!;
document.getElementById("infra-panel-close")!.addEventListener("click", () => {
  document.getElementById("infra-panel")!.classList.remove("open");
});

let selectedCountry: CountryProps | null = null;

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
  try {
    await ouverture;
  } finally {
    countryCard?.settled(); // la carte range ses rubriques une fois la fiche remplie (ou si l'ouverture a échoué)
  }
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
  geoPathBounds: (f) => geoPath.bounds(f),
  getFeatureByIsoA3: () => isoA3ToFeature,
  openGroupDossier: (id, name, color) => ficheDossier.openGroupDossier(id, name, color),
  fitToCountries: (core, all) => fitToCountries(core, all),
  openCountryFiche: (iso3) => {
    const f = isoA3ToFeature.get(iso3);
    if (f) void showCountry(f.properties as unknown as CountryProps);
  },
  setMapAddCursor: (active) => document.querySelector(".map-wrap")!.classList.toggle("group-add-cursor", active),
  onBeforeMapAddMode: () => linksSystem?.exitLinkMode(),
  resolveGroupClickForLink: (id, name) => linksSystem?.handleGroupClick(id, name) ?? false,
  renderGroupLinks: (container, groupId, name) => linksSystem?.renderFicheLinksWidget(container, "group", groupId, name),
  onEditorClosed: () => linksSystem?.clearEntityLinks(),
  onVisibleGroupsChanged: () => couches?.actualiser(),
});
let couches: ReturnType<typeof initCouchesActives> | null = null; // créé après les indicateurs (plus bas)
const indicatorsSystem = initIndicatorsSystem({
  supabase,
  getSession: () => currentSession,
  getProfile: () => currentProfile,
  gIndicatorLayer,
  geoPath: (f) => geoPath(f),
  getSovFeatures: () => sovFeatures as unknown as SovFeatureLike[],
});
groupsRedraw = groupsSystem.redrawHighlights;
// Flux de réfugiés pays à pays (src/flux.ts) : même calque que les indicateurs, redessiné après eux.
const flux = initFlux({
  gCalque: gIndicatorLayer,
  geoPath: (f) => geoPath(f),
  getTraces: () => sovFeatures as unknown as { properties: Record<string, unknown> }[],
  getPays: () => getAllCountryRefs().map((c) => ({ iso: c.isoA3, nom: c.name })),
  choisirAucunIndicateur: () => indicatorsSystem.selectIndicator("refugies", null),
});
indicatorsSystem.onSelectionChange(() => flux.surChoix(indicatorsSystem.getSelected().cat, indicatorsSystem.getSelected().ind));
// Liste « Affiché sur la carte », avec un × par élément (src/couchesActives.ts).
couches = initCouchesActives({ indicateurs: indicatorsSystem, flux, groupes: groupsSystem, conflit: conflitAffiche });
indicatorsRedraw = () => {
  indicatorsSystem.redrawOnMapChange();
  flux.redessiner();
};
// Branché tardivement comme renderFicheGroups/onFicheClose ailleurs dans ce
// fichier : groupsSystem n'existe qu'à partir d'ici, mais dossier.ts relit
// toujours deps.getGroups() au moment de l'appel (jamais destructuré), donc
// cette affectation après coup suffit — sert à l'auto-lien de texte (un nom
// de groupe mentionné devient un lien), voir dossier.ts/linkIndex.ts.
ficheDeps.getGroups = () => groupsSystem.getGroupsList().map((g) => ({ id: g.id, name: g.name }));
ficheDeps.onOwnerOpened = (type, id) => groupsSystem.onOwnerOpened(type, id);
// Choix des chiffres de la carte du pays : planche de catégories (src/design/cardIndicators.ts), même état que le panneau Indicateurs.
const choixDesChiffres = creerChoixDesChiffres({
  getSelected: () => indicatorsSystem.getSelected(),
  selectIndicator: (cat, ind) => indicatorsSystem.selectIndicator(cat, ind),
  onSelectionChange: (cb) => indicatorsSystem.onSelectionChange(cb),
});
// Menu du panneau Indicateurs : même planche de catégories que la carte du pays (src/design/panneauIndicateurs.ts).
void installerMenuIndicateurs({
  getSelected: () => indicatorsSystem.getSelected(),
  selectIndicator: (cat, ind) => indicatorsSystem.selectIndicator(cat, ind),
  onSelectionChange: (cb) => indicatorsSystem.onSelectionChange(cb),
});
const boutonClassement = initBoutonClassement();
const devisesCarte = initDevisesCarte(supabase, () => showTransientBanner("La fenêtre des monnaies n'a pas pu être chargée."));
ficheDeps.renderFicheIndicator = (container, country) => {
  boutonClassement.pays(country.isoA3);
  devisesCarte.pays(country.isoA3);
  flux.paysOuvert(country.isoA3);
  void choixDesChiffres.render(container, country);
};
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
  ["groups-panel", "indicators-panel", "appearance-panel", "infra-panel", "fiche-panel", "compare-panel", "group-fiche-panel"].forEach((id) => {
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
    // Un territoire contesté porte son propre nom, même calque éteint.
    .on("mousemove", (event, d) => showEntityTip(event, survolTerritoire(pointGeo(event)) ?? frenchCountryName(d.properties.name)))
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
// Un changement de vue sans animation émet « viewreset » puis « zoom » : un seul redessin suffit.
let dernierRepere = "";
map.on("zoom viewreset", () => {
  const origine = map.getPixelOrigin();
  const repere = map.getZoom() + "|" + origine.x + "|" + origine.y;
  if (repere === dernierRepere) return;
  dernierRepere = repere;
  resetOverlay();
});

// Chargé en parallèle avec les frontières : les libellés de pays (dessinés
// dès le premier resetOverlay() ci-dessous) ont besoin de FR_NAMES.json
// (chargé par loadCountryNames() ; les drapeaux suivent, une fois les
// frontières reçues, pour ne pas les ralentir). Sans ce `Promise.all`, un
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
const frontieresPretes = Promise.all([
  fetch(import.meta.env.BASE_URL + "data/raw/SOV.json").then((r) => {
    if (!r.ok) throw new Error(`HTTP ${r.status}`);
    return r.json();
  }),
  loadCountryNames(),
])
  .then(([sovTopo]) => {
    void loadCountryNameData(); // drapeaux (fiches, dossiers, groupes) : après les frontières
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
const pointGeo = (event: MouseEvent): [number, number] => {
  const p = map.mouseEventToLatLng(event);
  return [p.lng, p.lat];
};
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
function showInfraEntity(kindLabel: string, name: string, lines: [string, string][], fiche: [Categorie, string]) {
  montrerApercu({
    categorie: fiche[0],
    slug: fiche[1],
    nom: name,
    type: kindLabel,
    lignes: lines.filter(([k]) => k !== "Note"),
    note: lines.find(([k]) => k === "Note")?.[1],
    carte: carteFiches,
  });
}
brancherApercu(() => {
  selectedCountry = null;
  selectionLayer.select(null);
  closeOtherSidePanels("infra-panel");
});

const carteFiches = creerCarteFiches({
  donnees: () => ({
    ports,
    straits,
    pipelines,
    bases,
    naturalFeatures,
    cables,
    rivers,
    lakes: lakes as unknown as DonneesCarte["lakes"],
    pois: poiSystem.liste(),
    typesBase: baseTypeFr,
    typesNature: NATURAL_TYPE_FR,
    paysAuPoint: (lonlat) => {
      const f = sovFeatures.find((x) => d3.geoContains(x as unknown as GeoJSON.GeoJSON, lonlat));
      if (!f) return null;
      const nom = (f.properties as unknown as CountryProps).name;
      return frenchCountryName(nom) || nom;
    },
  }),
  slug: slugify,
  volVers: (lonlat, zoom) => flyToLonLat(lonlat, zoom),
});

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
habillerTimbre(document.getElementById("infra-panel")!); // même timbre que la fiche d'un pays
const gSubdivisions = overlayG.append("g").attr("id", "subdivisions-layer").style("display", "none");
// Noms des océans (option « Océans » de la légende, indépendante des autres calques) — voir oceansCarte.ts.
const gOceans = overlayG.append("g").attr("id", "oceans-layer").style("display", "none").style("pointer-events", "none");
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
  apercu: (poi, actions) =>
    montrerApercu({ categorie: "poi", slug: poi.id, nom: poi.name, type: "Point d'intérêt", note: poi.note, carte: carteFiches, ...actions }),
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
// interactivité. Les liens avec les frises sont dans src/pontHistoire.ts.
const vueHistorique = installerHistorique(signalerEchecChargement);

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
      .on("mousemove", (event, d) => showEntityTip(event, nomTerritoire(d.properties)))
      .on("mouseleave", hideEntityTip)
      .on("click", (event, d) => {
        if (consumePoiPlacementClick(event)) { event.stopPropagation(); return; }
        event.stopPropagation();
        hideEntityTip();
        apercuLieu("territoire", slugify(nomTerritoire(d.properties)));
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
        showInfraEntity(d.kind === "gaz" ? "Gazoduc" : "Oléoduc", d.name, [["Note", d.note]], ["pipeline", pipelineSlug(d)]);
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
        ], ["cable", cableSlug(d.cable)]);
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
      .on("mousemove", (event, d) => showEntityTip(event, cleFleuve(d.name)))
      .on("mouseleave", hideEntityTip)
      .on("click", (event, d) => {
        if (consumePoiPlacementClick(event)) { event.stopPropagation(); return; }
        event.stopPropagation();
        showInfraEntity("Fleuve ou rivière", cleFleuve(d.name), [], ["fleuve", slugify(cleFleuve(d.name))]);
      });

    // --- Lacs (fusionnés dans la même entrée de légende que les fleuves) -----
    gLakes
      .selectAll<SVGPathElement, LakeEntry>("path")
      .data(lakes)
      .join("path")
      .attr("class", "lake")
      .attr("d", (d) => geoPath(d as unknown as GeoJSON.GeoJSON) || "")
      .on("mousemove", (event, d) => showEntityTip(event, nomLac(d.name)))
      .on("mouseleave", hideEntityTip)
      .on("click", (event, d) => {
        if (consumePoiPlacementClick(event)) { event.stopPropagation(); return; }
        event.stopPropagation();
        showInfraEntity("Lac", nomLac(d.name), [], ["lac", slugify(nomLac(d.name))]);
      });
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
        ], ["base", baseSlug(d)]);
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
        ], ["zone", naturalSlug(d)]);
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
        ], ["port", portSlug(d)]);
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
        showInfraEntity("Détroit", d.name, [["Note", d.note]], ["detroit", straitSlug(d)]);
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
        g.append("circle").attr("class", "city-dot").attr("r", 6);
        g.append("text")
          .attr("class", "city-label")
          .attr("x", 9)
          .attr("y", 4)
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
        apercuLieu("capitale", capitalSlug(d));
      });
  }
}

// Les calques facultatifs attendent les frontières, pour ne pas leur disputer la connexion au démarrage.
frontieresPretes.then(() => Promise.all([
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
]))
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
      void preparerTerritoires(dispGeo.features, sovFeatures).then((t) => {
        dispFeatures = t;
        redrawInfraLayers();
      });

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
brancherFichesLieux({
  capitales: () => cities,
  nomPays: (iso) => {
    const c = getAllCountryRefs().find((x) => x.isoA3 === iso);
    return c ? frenchCountryName(c.name) : iso;
  },
  paysAuPoint: (lonlat) => {
    const f = sovFeatures.find((x) => d3.geoContains(x as unknown as GeoJSON.GeoJSON, lonlat));
    const nom = f ? (f.properties as unknown as CountryProps).name : null;
    return nom ? frenchCountryName(nom) || nom : null;
  },
  slug: slugify,
  volVers: (lonlat, zoom) => flyToLonLat(lonlat, zoom),
});
brancherVilles(map, document.getElementById("toggle-metropoles") as HTMLInputElement, {
  capitales: () => cities,
  survol: showEntityTip,
  finSurvol: hideEntityTip,
});
brancherAntarctique(map, {
  survol: showEntityTip,
  finSurvol: hideEntityTip,
  // Placement d'un point d'intérêt en cours : le clic sert à le poser (map.on("click")).
  occupe: () => poiSystem.isPlacementActive(),
  ouvrir: () => {
    apercuLieu("antarctique", "antarctique");
  },
});
brancherConflits(map, {
  degager: () => closeOtherSidePanels(""),
  ouvrirFiche: (conflit) =>
    void ficheDossier.openLinkTarget({ kind: "entry", ownerType: "country", ownerId: conflit.pays, categoryId: conflit.categorie, entryId: conflit.id, read: true } as Parameters<typeof ficheDossier.openLinkTarget>[0]),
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
// Océans : les autres éléments visibles servent d'obstacles pour que les noms ne les recouvrent pas.
const oceans = creerOceans({
  map,
  groupe: gOceans,
  projeter: (lonlat) => projectLonLat(lonlat),
  obstacles: () => {
    const marqueur = (l: { lon: number; lat: number }) => ({ lonlat: [l.lon, l.lat] as [number, number], w: 22, h: 22 });
    const liste: { lonlat: [number, number]; w: number; h: number; dx?: number; dy?: number }[] = [];
    if (calqueVisible(gCities)) {
      const etiquettes = map.getZoom() >= CITY_LABEL_MIN_ZOOM;
      cities.forEach((c) => liste.push({ lonlat: [c.lon, c.lat], w: etiquettes ? 12 + c.n.length * 6.5 : 12, h: 16, dx: -6, dy: -8 }));
    }
    if (calqueVisible(gPorts)) ports.forEach((x) => liste.push(marqueur(x)));
    if (calqueVisible(gStraits)) straits.forEach((x) => liste.push(marqueur(x)));
    if (calqueVisible(gBases)) bases.forEach((x) => liste.push(marqueur(x)));
    if (calqueVisible(gNatural)) naturalFeatures.forEach((x) => liste.push(marqueur(x)));
    poiSystem.liste().forEach((x) => liste.push(marqueur(x)));
    return liste;
  },
});
initContinents({ map });
document.getElementById("toggle-oceans")!.addEventListener("change", (e) => {
  oceans.afficher((e.target as HTMLInputElement).checked);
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

// Cadre la carte sur une organisation : TOUS ses membres doivent être visibles, centrés dans la place
// laissée libre par le panneau. On cadre sur le plus grand morceau de chaque pays (pas sur la Guyane
// ou l'Alaska). Si cadrer tous les statuts oblige à montrer le monde entier, on cadre sur le statut principal.
function fitToCountries(core: string[], all: string[]) {
  const boxOf = (isos: string[]): [[number, number], [number, number]] | null => {
    let s = 90, w = 180, n = -90, e = -180;
    let any = false;
    isos.forEach((iso) => {
      const f = isoA3ToFeature.get(iso);
      if (!f) return;
      const [[bw, bs], [be, bn]] = d3.geoBounds(mainPolygon(f as unknown as GeoJSON.Feature, iso) as unknown as d3.GeoPermissibleObjects);
      const east = bw > be ? 180 : be; // morceau à cheval sur l'antiméridien (Russie, Fidji) : on garde la partie est jusqu'à 180°
      s = Math.min(s, bs);
      n = Math.max(n, bn);
      w = Math.min(w, bw);
      e = Math.max(e, east);
      any = true;
    });
    return any ? [[s, w], [n, e]] : null;
  };
  const panel = document.getElementById("groups-panel");
  const panelOpen = !!panel && panel.classList.contains("open");
  const right = panelOpen ? Math.min(panel!.offsetWidth + 30, window.innerWidth * 0.5) : 40;
  const left = 110;
  const pad = L.point(left + right, 150);
  const allBox = boxOf(all);
  if (!allBox) return;
  let target = allBox;
  const coreBox = boxOf(core);
  if (coreBox && core.length < all.length) {
    const zAll = map.getBoundsZoom(L.latLngBounds(allBox[0], allBox[1]), false, pad);
    const zCore = map.getBoundsZoom(L.latLngBounds(coreBox[0], coreBox[1]), false, pad);
    if (zAll < 3 && zCore > zAll) target = coreBox;
  }
  map.fitBounds(L.latLngBounds(target[0], target[1]), { paddingTopLeft: [left, 80], paddingBottomRight: [right, 70], maxZoom: 6, animate: true });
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
    ], ["port", portSlug(d)]);
  } else if (entry.kind === "strait") {
    const d = straits.find((s) => straitSlug(s) === entry.id);
    if (!d) return;
    flyToLonLat([d.lon, d.lat], 7);
    showInfraEntity("Détroit", d.name, [["Note", d.note]], ["detroit", straitSlug(d)]);
  } else if (entry.kind === "pipeline") {
    const d = pipelines.find((p) => pipelineSlug(p) === entry.id);
    if (!d) return;
    const mid = d.points[Math.floor(d.points.length / 2)] || d.points[0];
    if (mid) flyToLonLat(mid, 6);
    showInfraEntity(d.kind === "gaz" ? "Gazoduc" : "Oléoduc", d.name, [["Note", d.note]], ["pipeline", pipelineSlug(d)]);
  } else if (entry.kind === "base") {
    const d = bases.find((b) => baseSlug(b) === entry.id);
    if (!d) return;
    flyToLonLat([d.lon, d.lat], 7);
    showInfraEntity("Base militaire étrangère", d.name, [
      ["Puissance", d.power],
      ["Type", baseTypeFr[d.type] || d.type],
      ["Note", d.note],
    ], ["base", baseSlug(d)]);
  } else if (entry.kind === "cable") {
    const d = cables.find((c) => cableSlug(c) === entry.id);
    if (!d) return;
    const flat = cableRenderSegments(d).flatMap((seg) => seg.points);
    const mid = flat[Math.floor(flat.length / 2)] || flat[0];
    if (mid) flyToLonLat(mid, 5);
    showInfraEntity("Câble sous-marin", d.name, [
      ["Propriétaire", d.owner],
      ["Note", d.note],
    ], ["cable", cableSlug(d)]);
  } else if (entry.kind === "capital") {
    const d = cities.find((c) => capitalSlug(c) === entry.id);
    if (!d) return;
    flyToLonLat([d.lon, d.lat], 7);
    apercuLieu("capitale", capitalSlug(d));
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
const genealogySystem = genealogieDifferee({
  supabase,
  getSession: () => currentSession,
  getProfile: () => currentProfile,
  openAuthPanel: () => openAuthPanel(),
  showBanner: (msg) => showTransientBanner(msg),
  getOwnerLabel,
  openOwnerTree,
  openLinkedFiche: (target) => ficheDossier.openLinkTarget(target),
}, signalerEchecChargement);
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
const friseSystem = friseDifferee({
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
}, signalerEchecChargement);
// Liens frises ↔ vue historique (src/pontHistoire.ts).
brancherPont({
  supabase,
  nomPays: (iso) => getOwnerLabel("country", iso),
  ouvrirFrise: (friseId, eventId) => friseSystem.showFriseAt(friseId, eventId),
  fermerFrise: () => void friseSystem.closeView(),
  ouvrirVue: (annee, boite) => vueHistorique.ouvrirA(annee, boite),
});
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

initFavoris(supabase, openAuthPanel); // boutons « Favori » des pages et tableau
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
// Bouton « ★ Favoris » : ouvre le tableau blanc personnel (src/tableau.ts), chargé au premier clic.
const ouvrirTableau = tableauDiffere(
  {
    supabase,
    catalogue: searchSystem.catalogue,
    ouvrirResultat: searchSystem.ouvrirResultat,
    ouvrirPays: (slug) => {
      const c = getAllCountryRefs().find((x) => x.slug === slug);
      if (c) void ficheDossier.openDossier(c);
      return !!c;
    },
    ouvrirEncyclopedie: () => ficheDossier.openEncyclopedieDossier(),
    ouvrirArbre: (id) => openOwnerTree("entry", id),
    ouvrirFrise: (id) => friseSystem.openForEntry(id),
    nomDossier: getOwnerLabel,
    fiches: carteFiches,
    ouvrirEtat: (nom, id) => import("./historiqueFiche").then((m) => m.ouvrirFicheParNom(nom, id)).catch(signalerEchecChargement),
    ouvrirEvenement: (friseId, eventId) => friseSystem.showFriseAt(friseId, eventId, true),
  },
  signalerEchecChargement,
);
document.getElementById("favorites-toggle-btn")!.addEventListener("click", ouvrirTableau);

// ---------------------------------------------------------------------------
// Comparateur de pays (src/comparateur.ts) —
// câblés en tout dernier : le comparateur réutilise getAllCountryRefs() et
// les indicateurs déjà chargés par indicatorsSystem ; les deux exports n'ont
// besoin de rien d'autre que la carte/le SVG déjà créés et le client
// Supabase. Voir PORT_STATUS.md pour ce qui est garanti vs. best-effort
// (notamment l'export PNG, non vérifié dans un navigateur réel).
// ---------------------------------------------------------------------------
const compareSystem = initCompareSystem({
  getAllCountries: getAllCountryRefs,
  getCountryIndicatorRows: (c) => indicatorsSystem.getCountryIndicatorRows(c),
  formatIndicatorValue: (v, decimals, unit) => indicatorsSystem.formatCountryIndicatorValue(v, decimals, unit),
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

// Classement et évolution des indicateurs (src/classement.ts), ouvert depuis Indicateurs et Comparer.
const ouvrirClassement = classementDiffere(
  { getPays: () => getAllCountryRefs().map((c, i) => ({ iso: c.isoA3, nom: c.name, slug: c.slug, iso2: c.iso2, props: sovFeatures[i].properties as Record<string, unknown> })) },
  () => showTransientBanner("Impossible d'ouvrir le classement : vérifiez la connexion et réessayez."),
);
document.addEventListener("classement:ouvrir", (e) => ouvrirClassement((e as CustomEvent<Ouverture>).detail));

// Export de la carte en image, avec légende (src/mapExport.ts).
initMapExport({
  button: document.getElementById("export-png-btn")!,
  getFeatures: () => sovFeatures as unknown as GeoJSON.Feature[],
  getCountries: getAllCountryRefs,
  getSelectedIndicator: () => indicatorsSystem.getSelected(),
  showBanner: showTransientBanner,
});

prechargerEcransDifferes();
demarrerPrechargement(); // contenus en mémoire (src/memoireDonnees.ts)
surMemoirePrete(() => void searchSystem.preparer());
demarrerPrechargementBannieres(supabase);
garderLesImages();
