// ---------------------------------------------------------------------------
// Fiche pays + système de dossier (catégories / sous-sections / entrées
// texte-photo-lien), porté de l'artifact source (realistic_final.html) :
// openFiche/closeFiche/flushFicheSave (~8319-8579), loadDossierCategories/
// addDossierCategory/deleteDossierCategory (~5353-5514), loadDossierSections/
// addDossierSection/addChildDossierSection/deleteDossierSection
// (~5145-5270, 6343-6351), loadDossierEntries/addDossierEntry/
// updateDossierEntry/deleteDossierEntry + historique (~5671-5694,
// 6395-6491, 6725-6738), buildDossierEntryEl/buildSectionGroupEl
// (~5694-6341), openDossierEntryReadView/closeDossierEntryReadView
// (~6888-6918), et l'éditeur de texte riche (~7846-8299).
//
// Différences assumées par rapport à l'artifact (voir le rapport de
// portage) : pas de groupes/notions/Encyclopédie/hémicycle/recherche/export
// PDF/glisser-déposer/images de couverture — hors périmètre de cette étape
// (indiqué explicitement dans la consigne de portage). Les entrées photo
// sont limitées à UNE photo par entrée (le schéma Supabase n'a qu'une
// colonne photo_url ; la galerie multi-photos de l'artifact n'est pas
// portée). Les entrées de type "file" (pièce jointe) n'existent pas non
// plus : le schéma dossier_entries.type ne les prévoit pas.
// ---------------------------------------------------------------------------

import { ARBRE_PICTO, FRISE_PICTO, HEMICYCLE_PICTO } from "./pictosOuverture";
import "./pictosOuverture.css";
import { decorerMerveilles } from "./merveillesDossier";
import { decorerChimie } from "./chimieDossier";
import { decorerAstronomie } from "./astronomieDossier";
import { decorerActualites, RUBRIQUE_ACTUALITES } from "./actualitesDossier";
import { decorerGeoPays } from "./geoPays";
import { themeRetire } from "./geoPaysModel";
import { decorerBiologie } from "./biologie/biologieDossier";
import { decorerTerre } from "./sciences/terreDossier";
import { decorerSante } from "./anatomie/santeDossier";
import { habillerCarte, type SourcesCarte } from "./carteFiche";
import { publicGroupTags } from "./groupModel";
import { mentionDates } from "./datesFiche";
import { cleLecture, type Reprise } from "./retourLectureModel";
import { presenterArticle, retirerArticle } from "./lectureArticle";
import { boutonCarteConflit } from "./conflits";
import { boutonFavori, poserFavori, type PageFavorite } from "./favoris";
import type { Dirigeant } from "./design/dirigeants";
import { peutAgir, pastilleEnAttente } from "./modeEdition";
import { GABARIT_DOSSIER } from "./dossierGabarit";
import { adapterFormulaireHemicycle } from "./hemicycleOrganisation";
import { buildHemicycleWidget, creerEditeurHemicycle, type HemicycleData, type HemicycleParty } from "./hemicycle";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Session } from "@supabase/supabase-js";
import {
  sanitizeDossierHTML,
  entryPlainText,
  extractYouTubeId,
  type DossierEntryLike,
} from "./sanitize";
import { initEditeurTexte, insererBloc, insererLienWeb, sortirDesParagraphes } from "./editeur/editeur";
import { nettoyerCollage } from "./editeur/collage";
import { initImagesTexte } from "./imagesTexte/editeur";
import { brancherAgrandissement, rendreAgrandissables } from "./imagesTexte/figure";
import { chercherImages } from "./imagesTexte/bibliotheque";
import { frenchCountryName, flagSvgSpan } from "./countryNames";
import { ensureLinkIndexLoaded, getLinkIndexCache, buildLinkIndexEntries, findLinkTargetForName, autoLinkHtml, isLinkIndexLoaded, isLinkIndexFresh, type LinkTarget } from "./linkIndex";
import { buildMatcher } from "./autoLinkMatcher";
import { openImageCropModal, readFileAsDataUrl } from "./imageCrop";
import { lienSur } from "./liensSurs";
import { allegerImage, appliquerBanniere, OPTIONS_ENVOI, prechargerImages } from "./imagesDossiers";
import { comparerTitres } from "./triTitres";
import { supprimerTheme, supprimerSousCategorie } from "./suppressionDossiers";
import { confirmerSuppression } from "./confirmerSuppression";

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export type CountryRef = {
  isoA3: string; // owner_id en base (dossier_entries/sections) + clé de public.countries
  slug: string; // pour FR_NAMES / drapeaux (slugify(NAME), ex. "france")
  name: string; // nom anglais Natural Earth (repli si pas de traduction)
  continent: string;
  iso2: string | null;
};

// Propriétaire générique d'un dossier plein écran — porté du concept unique
// de "slug" de dossier dans l'artifact (currentDossierSlug : un nom de pays,
// 'encyclopedie', ou 'group:<id>'), éclaté ici en (type, id) pour coller au
// modèle owner_type/owner_id déjà en place dans dossier_sections/
// dossier_entries (schema_v1). categorySpace choisit l'espace de
// dossier_categories à utiliser : les dossiers pays ET groupes partagent le
// même espace 'country' (comme dans l'artifact, où dossierCategories est une
// collection globale unique) ; l'Encyclopédie a son propre espace
// 'encyclopedie' (catégories Sociologie/Économie/Philosophie/Sciences/
// Histoire des idées/Relations internationales).
// Étendu par rapport aux 3 types initiaux (country/group/encyclopedie) pour
// couvrir les "mini-dossiers" — port/strait/pipeline/base/cable — portés de
// miniDossierId(kind,id) dans l'artifact source (recherche unifiée,
// ~10894-10899) : chaque entité d'infrastructure a elle aussi son propre
// dossier plein écran (owner_type=<kind>, owner_id=<slug>), au même titre
// qu'un pays ou un groupe. Le schéma Supabase (schema_v4.sql,
// dossier_sections_owner_type_check / dossier_entries_owner_type_check)
// accepte déjà ces valeurs.
// "entry" (2026-10-03, point 2) : owner d'un arbre généalogique qui vit
// désormais dans une ENTRÉE du dossier (type "genealogy", voir EntryType
// plus bas) plutôt que d'être unique par pays/groupe — un dossier peut
// ainsi avoir plusieurs arbres indépendants (un par dynastie/section). Le
// genealogy_members.owner_id correspondant est alors l'id de l'entrée.
/** Endroit de lecture d'un dossier, retenu avant de suivre un lien interne (voir retourLecture.ts). */
export type ReprisePage = { owner: DossierOwnerRef; mode: "sommaire" | "categorie" | "lecture"; categorie: string; chemin: string[]; entree: string | null; defilement: number; ficheSlug: string | null };
export type DossierOwnerKind = "country" | "group" | "encyclopedie" | "port" | "strait" | "pipeline" | "base" | "cable" | "entry";
// Dossiers de groupes : depuis le 2026-11-02 (demande de Martin) ils ont leurs
// propres grandes catégories (espace 'group', voir supabase/groupes/groupes_v1.sql),
// et ne sont plus « plats » comme entre le 2026-10-14 et le 2026-11-02.
export type MiniDossierKind = "port" | "strait" | "pipeline" | "base" | "cable";
export type DossierOwnerRef = {
  type: DossierOwnerKind;
  id: string;
  label: string;
  categorySpace: "country" | "encyclopedie" | "group";
  flagSlug?: string;
  iso2?: string | null;
  colorDot?: string;
};

// image_url/image_position (catégories) et cover_image_url/image_position
// (sections) : schema_v10.sql (2026-10-02) — image + cadrage ("object-
// position" CSS, ex. "50% 30%") sur les bannières de thème et de
// sous-section. image_url n'existait pas avant sur dossier_categories ;
// cover_image_url existait déjà sur dossier_sections depuis schema_v1 mais
// n'était lu/écrit par aucun code applicatif avant cette session.
// date_label (schema_v18.sql) : date libre optionnelle saisie à la
// création d'une catégorie (ex. "1958-1962", "Moyen Âge"), affichée en
// italique sous le titre centré de sa carte (demande de Martin,
// 2026-10-06) — texte libre, pas une vraie date, donc pas de contrainte
// de format.
type Category = {
  id: string;
  name: string;
  builtin: boolean;
  created_by: string | null;
  image_url: string | null;
  image_position: string;
  date_label: string | null;
};
type Section = {
  id: string;
  category_id: string;
  parent_section_id: string | null;
  name: string;
  collapsed: boolean;
  position: number;
  created_by: string | null;
  countries: string[]; // pays de référence associés (notions de l'Encyclopédie uniquement)
  cover_image_url: string | null;
  image_position: string;
};
type SourceRef = { label: string; url: string };
export type { HemicycleParty, HemicycleData };
type HistoryVersion = {
  title?: string;
  body?: string;
  caption?: string;
  label?: string;
  url?: string;
  hemicycle?: HemicycleData;
  archivedAt: number;
};
// "frise" ajouté à la demande de Martin, 2026-10-06 ("Rajouter la
// possibilité de créer des frises chronologiques, un peu sur le même
// système que les arbres généalogiques") — même organisation que
// "genealogy" ci-dessus : une entrée "frise" = une frise indépendante,
// owner={type:"entry", id: entry.id}, portée par src/frise.ts (voir
// onOpenFriseEntry ci-dessous).
type EntryType = "text" | "photo" | "link" | "hemicycle" | "genealogy" | "frise";
type Entry = {
  id: string;
  type: EntryType;
  title: string | null;
  body: string | null;
  photo_url: string | null;
  caption: string | null;
  link_url: string | null;
  label: string | null;
  hemicycle: HemicycleData | null;
  category_id: string | null;
  section_id: string | null;
  tags: string[];
  sources: SourceRef[];
  favorite: boolean;
  status: "draft" | "published";
  enAttente: boolean; // ajout d'un contributeur, pas encore validé (visible de lui et des modérateurs)
  history: HistoryVersion[];
  created_by: string | null;
  created_at: string;
  updated_at: string;
};

const DOSSIER_HISTORY_FIELDS: (keyof Entry)[] = ["title", "body", "caption", "label", "url" as keyof Entry, "hemicycle"];
const DOSSIER_HISTORY_MAX = 20;

const DEFAULT_DOSSIER_CATEGORIES: { name: string }[] = [
  { name: "Histoire" },
  { name: "Politique" },
  { name: "Géographie" },
  { name: "Droit" },
  { name: "Actualité" },
  { name: "Culture générale" },
];
// Ordre d'affichage fixe des catégories builtin (point 6, 2026-10-03) —
// demande de Martin : Histoire/Politique/Géographie/Droit/Actualité/Culture
// générale. orderedCategories() trie explicitement selon ce tableau au lieu
// de dépendre de l'ordre renvoyé par Supabase (non garanti sans .order()).
// Catégories de base des dossiers de GROUPES (mêmes pour tous les groupes ; groupes_v1.sql).
const DEFAULT_GROUP_CATEGORIES: { name: string }[] = [
  { name: "Présentation" },
  { name: "Origines et raison d'être" },
  { name: "Membres et adhésion" },
  { name: "Fonctionnement" },
  { name: "Actions et compétences" },
  { name: "Poids et chiffres" },
  { name: "Relations, tensions et critiques" },
];
const CATEGORY_ORDER = [
  "Histoire", "Politique", "Géographie", "Droit", "Actualité", "Culture générale",
  ...DEFAULT_GROUP_CATEGORIES.map((c) => c.name),
];
// Catégories par défaut de l'espace 'encyclopedie' — portées de
// ENCYCLOPEDIA_DOSSIER_CATEGORIES.json (mêmes 6 catégories que
// NOTION_CATEGORIES_SEED.json, migrées telles quelles par
// migrateNotionsToEncyclopediaDossier() dans l'artifact source).
const DEFAULT_ENCYCLOPEDIA_CATEGORIES: { name: string }[] = [
  { name: "Sociologie" },
  { name: "Économie" },
  { name: "Philosophie" },
  { name: "Sciences" },
  { name: "Relations internationales" },
];

// ---------------------------------------------------------------------------
// Petites boîtes de dialogue maison (remplacent confirm/prompt/alert) —
// porté à l'identique de customDialog()/customConfirm()/customPrompt()/
// customAlert() dans l'artifact.
// ---------------------------------------------------------------------------

// Exportées pour réutilisation par src/genealogy.ts (mêmes boîtes de
// dialogue que le reste du dossier, au lieu de dupliquer ce code).
export function customDialog(opts: {
  message: string;
  showCancel?: boolean;
  showInput?: boolean;
  defaultValue?: string;
  okLabel?: string;
}): Promise<string | boolean | null> {
  return new Promise((resolve) => {
    const overlay = document.getElementById("custom-dialog-overlay")!;
    const msg = document.getElementById("custom-dialog-message")!;
    const input = document.getElementById("custom-dialog-input") as HTMLInputElement;
    const cancelBtn = document.getElementById("custom-dialog-cancel") as HTMLButtonElement;
    const okBtn = document.getElementById("custom-dialog-ok") as HTMLButtonElement;
    msg.textContent = opts.message || "";
    okBtn.textContent = opts.okLabel || "OK";
    cancelBtn.style.display = opts.showCancel === false ? "none" : "";
    if (opts.showInput) {
      input.style.display = "";
      input.value = opts.defaultValue || "";
    } else {
      input.style.display = "none";
    }
    overlay.classList.add("open");
    function cleanup() {
      overlay.classList.remove("open");
      okBtn.removeEventListener("click", onOk);
      cancelBtn.removeEventListener("click", onCancel);
      overlay.removeEventListener("click", onOverlay);
      document.removeEventListener("keydown", onKey);
    }
    function onOk() {
      cleanup();
      resolve(opts.showInput ? input.value : true);
    }
    function onCancel() {
      cleanup();
      resolve(opts.showInput ? null : false);
    }
    function onOverlay(e: MouseEvent) {
      if (e.target === overlay) onCancel();
    }
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") onCancel();
      else if (e.key === "Enter" && (!opts.showInput || document.activeElement === input)) onOk();
    }
    okBtn.addEventListener("click", onOk);
    cancelBtn.addEventListener("click", onCancel);
    overlay.addEventListener("click", onOverlay);
    document.addEventListener("keydown", onKey);
    if (opts.showInput) setTimeout(() => input.focus(), 30);
    else setTimeout(() => okBtn.focus(), 30);
  });
}
export function customConfirm(message: string): Promise<boolean> {
  return customDialog({ message, showCancel: true }) as Promise<boolean>;
}
export function customPrompt(message: string, defaultValue?: string): Promise<string | null> {
  return customDialog({ message, showInput: true, defaultValue, showCancel: true }) as Promise<string | null>;
}
function customAlert(message: string): Promise<void> {
  return customDialog({ message, showCancel: false }).then(() => undefined);
}

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function dossierEntryDate(ts: string | null | undefined): string {
  if (!ts) return "";
  try {
    return globalThis.atlasFormats?.instant(new Date(ts)) ?? new Date(ts).toLocaleDateString("fr-FR", { year: "numeric", month: "long", day: "numeric" });
  } catch {
    return "";
  }
}
/** Mention du bas d'une fiche : « Fiche créée le … · Modifiée le … » (la 2e partie seulement si la fiche a vraiment été modifiée) ; vide si la date de création est inconnue. */
function dateDeCreation(entry: { created_at: string | null; updated_at?: string | null }): string {
  return mentionDates(entry.created_at, entry.updated_at, dossierEntryDate);
}
// Teintes de la direction artistique (src/design/tokens.css, jetons --d-cat-N) : elles suivent le thème Jour/Nuit.
// Aplat (deux fois la même teinte) : le relief vient du motif de .dsc-banner-pattern, pas d'un dégradé.
const CATEGORY_BANNER_PALETTE: [string, string][] = [
  ["var(--d-cat-1)", "var(--d-cat-1)"],
  ["var(--d-cat-2)", "var(--d-cat-2)"],
  ["var(--d-cat-3)", "var(--d-cat-3)"],
  ["var(--d-cat-4)", "var(--d-cat-4)"],
  ["var(--d-cat-5)", "var(--d-cat-5)"],
  ["var(--d-cat-6)", "var(--d-cat-6)"],
];
function categoryBannerGradient(id: string): string {
  let h = 0;
  for (let i = 0; i < id.length; i++) h = (h * 31 + id.charCodeAt(i)) >>> 0;
  const pal = CATEGORY_BANNER_PALETTE[h % CATEGORY_BANNER_PALETTE.length];
  return "linear-gradient(135deg," + pal[0] + "," + pal[1] + ")";
}

const CAMERA_ICON_SVG =
  '<svg class="icon-svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2Z"/><circle cx="12" cy="13" r="4"/></svg>';

// Icône de suppression (poubelle) — convention du projet (point 8,
// 2026-10-03) : TOUT bouton de suppression de l'app (entrée de dossier,
// catégorie, dirigeant, membre de groupe, parti d'hémicycle, membre/relation
// d'arbre généalogique, etc.) réutilise CETTE icône via la classe CSS
// `.entry-del` (voir style.css) — NE JAMAIS réintroduire un glyphe "×" texte
// brut nu pour une suppression, même pour un nouvel ajout futur. Exportée
// pour réutilisation par src/genealogy.ts et src/groups.ts.
export const TRASH_ICON_SVG =
  '<svg class="icon-svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18"/><path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/></svg>';

// Jeu d'icônes "badge" par type d'entrée (demande de Martin, 2026-10-16 :
// "À l'instar du logo jaune arbre pour les arbres généalogiques, faire
// pareil pour les documents, les liens et les frises. Mais revoir ce logo
// de l'arbre, je ne veux pas quelque chose mal fait à l'IA comme mtn.") —
// toutes ces icônes sont de vrais tracés SVG (traits propres, pas de hack
// CSS clip-path à angles droits comme l'ancienne icône d'arbre), affichées
// en blanc/`--surface` dans un médaillon rond `--accent` (voir
// .entry-type-badge / .gen-tree-open-icon / .frise-open-icon /
// .hemicycle-open-icon dans style.css). L'icône "arbre généalogique" est
// repensée : plutôt qu'un sapin, un vrai pictogramme d'arbre de parenté
// (un nœud ancêtre relié à deux descendants), plus lisible à petite
// taille et plus juste sémantiquement pour une généalogie.
export const DOC_ICON_SVG =
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M7 3h7l4 4v13a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1Z"/><path d="M14 3v4h4"/><path d="M8.3 12h7.4M8.3 15.3h7.4M8.3 8.7h3.2"/></svg>';
export const LINK_ICON_SVG =
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M10 14.2 14.2 10"/><path d="M11.3 7 13 5.3a3 3 0 0 1 4.2 0l1.5 1.5a3 3 0 0 1 0 4.2L17 12.7"/><path d="M12.7 17 11 18.7a3 3 0 0 1-4.2 0L5.3 17.2a3 3 0 0 1 0-4.2L7 11.3"/></svg>';
// Les pictogrammes frise / arbre / hémicycle sont dans pictosOuverture.ts.

// Cadrage à la souris/au doigt d'une bannière de catégorie ou de section qui
// a une image (schema_v10.sql) — demande de Martin, 2026-10-02 : "pouvoir la
// cadrer". Glisser directement sur la bannière (pas de bouton dédié : c'est
// l'interaction la plus directe pour "cadrer une image") déplace en direct
// son `background-position`, en pourcentage de la bannière elle-même, et
// enregistre la position finale au relâchement. N'entre en action que si la
// bannière affiche déjà une vraie image (pas le dégradé de repli) et que
// l'utilisateur a le droit de modifier cette catégorie/section (même garde
// que les boutons renommer/supprimer/image qui partagent la bannière) —
// cliquer ces boutons ne doit pas aussi déclencher le cadrage (mousedown
// vérifie `closest('button')`) et un vrai glissé ne doit pas, lui, rouvrir
// accidentellement la fiche (la bannière d'une catégorie est un enfant d'un
// <button> qui navigue au clic : on avale le prochain `click` une seule
// fois quand un glissé a eu lieu).
function attachBannerDragReframe(
  banner: HTMLElement,
  getImageUrl: () => string | null,
  getCanEdit: () => boolean,
  savePosition: (pos: string) => void
) {
  function clampPct(n: number): number {
    return Math.max(0, Math.min(100, n));
  }
  function posFromClient(clientX: number, clientY: number): string {
    const rect = banner.getBoundingClientRect();
    const x = rect.width ? clampPct(((clientX - rect.left) / rect.width) * 100) : 50;
    const y = rect.height ? clampPct(((clientY - rect.top) / rect.height) * 100) : 50;
    return Math.round(x) + "% " + Math.round(y) + "%";
  }
  function begin(startX: number, startY: number) {
    if (!getImageUrl() || !getCanEdit()) return;
    let moved = false;
    banner.classList.add("reframing");
    const label = document.createElement("div");
    label.className = "dsc-reframe-label";
    label.textContent = "Glissez pour cadrer l'image";
    banner.appendChild(label);
    function suppressNextClick(e: Event) {
      e.stopPropagation();
      e.preventDefault();
      banner.removeEventListener("click", suppressNextClick, true);
    }
    function move(cx: number, cy: number) {
      if (Math.abs(cx - startX) > 2 || Math.abs(cy - startY) > 2) moved = true;
      banner.style.backgroundPosition = posFromClient(cx, cy);
    }
    function end(cx: number, cy: number) {
      banner.classList.remove("reframing");
      label.remove();
      window.removeEventListener("mousemove", onMouseMove);
      window.removeEventListener("mouseup", onMouseUp);
      window.removeEventListener("touchmove", onTouchMove);
      window.removeEventListener("touchend", onTouchEnd);
      if (moved) {
        savePosition(posFromClient(cx, cy));
        banner.addEventListener("click", suppressNextClick, true);
      }
    }
    function onMouseMove(e: MouseEvent) {
      move(e.clientX, e.clientY);
    }
    function onMouseUp(e: MouseEvent) {
      end(e.clientX, e.clientY);
    }
    function onTouchMove(e: TouchEvent) {
      const t = e.touches[0];
      if (t) move(t.clientX, t.clientY);
    }
    function onTouchEnd(e: TouchEvent) {
      const t = e.changedTouches[0];
      end(t ? t.clientX : startX, t ? t.clientY : startY);
    }
    window.addEventListener("mousemove", onMouseMove);
    window.addEventListener("mouseup", onMouseUp);
    window.addEventListener("touchmove", onTouchMove, { passive: true });
    window.addEventListener("touchend", onTouchEnd);
  }
  banner.addEventListener("mousedown", (e) => {
    if ((e.target as HTMLElement).closest("button")) return;
    if (e.button !== 0) return;
    e.preventDefault();
    begin(e.clientX, e.clientY);
  });
  banner.addEventListener(
    "touchstart",
    (e) => {
      if ((e.target as HTMLElement).closest("button")) return;
      const t = e.touches[0];
      if (t) begin(t.clientX, t.clientY);
    },
    { passive: true }
  );
}

// ---------------------------------------------------------------------------
// Système
// ---------------------------------------------------------------------------

export function initFicheDossierSystem(deps: {
  supabase: SupabaseClient;
  getSession: () => Session | null;
  getProfile: () => { id: string; role: string } | null;
  // Toutes les features connues (pour l'auto-lien / le sélecteur de lien
  // interne) — clé = slug.
  getAllCountries: () => CountryRef[];
  // Liste des groupes (src/groups.ts) — pour l'auto-lien de texte (un nom
  // de groupe mentionné dans un texte peut devenir un lien), même rôle que
  // getAllCountries ci-dessus.
  getGroups?: () => { id: string; name: string }[];
  // Rattachement bidirectionnel membre d'arbre ↔ fiche/sous-catégorie du
  // même nom (demande de Martin, 2026-10-03) — ouvre l'arbre généalogique
  // propriétaire du membre ET sélectionne sa fiche, depuis une bannière
  // affichée sur la page d'une section/la vue de lecture d'une entrée dont
  // le nom correspond à un membre existant. dossier.ts ne connaît rien de
  // genealogy.ts, câblé tardivement comme onOpenGenealogyEntry ci-dessous.
  openGenealogyMember?: (ownerType: string, ownerId: string, memberId: string) => Promise<void> | void;
  // Ferme la vue plein écran de l'arbre généalogique si elle est ouverte —
  // appelé par resolveLinkTarget avant de naviguer ailleurs (clic sur la
  // bannière "Voir la fiche →" d'un membre, ou sur un lien automatique
  // dans un texte) : sinon la vue de l'arbre reste affichée par-dessus/
  // derrière le dossier ouvert ensuite et son canvas intercepte les clics.
  closeGenealogyTree?: () => void;
  // Points d'extension pour les modules groupes/indicateurs (src/groups.ts,
  // src/indicators.ts) : appelés à chaque ouverture/fermeture de la fiche
  // pays pour peupler/vider les deux conteneurs #fiche-extra-indicator et
  // #fiche-extra-groups sans que dossier.ts ait besoin de connaître ces
  // modules (évite une dépendance circulaire).
  renderFicheIndicator?: (container: HTMLElement, country: CountryRef) => void;
  renderFicheGroups?: (container: HTMLElement, country: CountryRef) => void;
  // Widget "Liens" (src/links.ts) — même principe que renderFicheGroups
  // ci-dessus, porté du bloc "Liens" de la fiche unifiée de l'artifact
  // (~1730-1747, kind-country-only + kind-group-only).
  renderFicheLinks?: (container: HTMLElement, country: CountryRef) => void;
  // Widget "Points d'intérêt" (src/poi.ts) — point 5 (2026-10-03), même
  // principe que renderFicheLinks ci-dessus.
  renderFichePoi?: (container: HTMLElement, country: CountryRef) => void;
  onFicheClose?: () => void;
  // Chantier groupes : appelé à chaque ouverture d'un dossier (page d'une organisation, src/groupHero.ts).
  onOwnerOpened?: (type: string, id: string) => void;
  // Point d'extension pour src/genealogy.ts — appelé au clic sur une
  // carte d'entrée de type "genealogy" (voir buildEntryEl) : dossier.ts
  // ignore tout de genealogy.ts, il se contente de relayer l'entrée
  // cliquée (branché tardivement dans main.ts, cf. ficheDeps). Remplace
  // l'ancien bouton unique "🌳 Généalogie" en haut du dossier (un arbre
  // par pays/groupe) — désormais chaque entrée "genealogy" a son propre
  // arbre indépendant (owner = {type:"entry", id: entry.id}, point 2).
  onOpenGenealogyEntry?: (entry: { id: string; title: string | null }) => void;
  // Même principe que onOpenGenealogyEntry ci-dessus, pour les frises
  // chronologiques (src/frise.ts, demande de Martin, 2026-10-06) —
  // owner = {type:"entry", id: entry.id}.
  onOpenFriseEntry?: (entry: { id: string; title: string | null }) => void;
  // Lien fiche <-> frise : la fiche est-elle reliée à un point de frise ? et ouvrir cette frise
  // en centrant le point (src/frise.ts).
  friseLinkForFiche?: (entryId: string) => Promise<boolean>;
  onShowFicheOnFrise?: (entryId: string) => void;
  // Lien fiche -> carte historique (src/pontHistoire.ts) : pose son bouton à côté de « Voir sur la frise ».
  carteDeFiche?: (entryId: string, voisin: HTMLElement) => void;
  // Fiche créée à la main dans une période de frise : placement automatique (src/friseAutoPlace.ts).
  // onNewTextFormChange : le formulaire « + Texte » s'ouvre (true) / se ferme (false) ;
  // checkNewFiche : contrôle avant création, false = ne pas enregistrer ; afterFicheCreated : après création.
  onNewTextFormChange?: (open: boolean) => void;
  checkNewFiche?: (sectionId: string | null) => Promise<boolean>;
  afterFicheCreated?: (entryId: string, sectionId: string | null) => Promise<void>;
  // « Placer sur une frise » depuis la lecture d'une fiche (src/friseMulti.ts).
  placeFicheOnFrise?: (entryId: string, title: string | null) => void;
}) {
  const { supabase } = deps;

  // --- DOM : construit une seule fois, ajouté à document.body -------------
  const root = document.createElement("div");
  root.innerHTML = GABARIT_DOSSIER;
  while (root.firstChild) document.body.appendChild(root.firstChild);

  const $ = <T extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id) as T;

  // --- État -----------------------------------------------------------------
  // Propriétaire du dossier PLEIN ÉCRAN actuellement ouvert (pays, groupe ou
  // Encyclopédie — voir DossierOwnerRef). Distinct de currentFicheCountry
  // (panneau latéral, pays uniquement) plus bas.
  let currentOwner: DossierOwnerRef | null = null;
  const categoryDocs = new Map<string, Category>();
  let currentCategorySpace: "country" | "encyclopedie" | "group" = "country";
  let currentSections: Section[] = [];
  let currentEntries: Entry[] = [];
  let activeCategory = "__all__";
  // Pile de navigation "Sous-catégorie / sous-sous-catégorie / sous-sous-
  // sous-catégorie / …" (demande de Martin, 2026-10-03, puis reprécisée le
  // même jour : "je dois pouvoir rajouter des sous-sous-sous catégorie") —
  // chaque niveau ouvre sa PROPRE page plein écran (toutes réutilisent
  // #dossier-theme-view, même en-tête, même barre d'ajout d'entrée) ; seul
  // le contenu de #dossier-entries change selon la profondeur, voir
  // renderDossierEntries(). activeSectionPath contient les id de section du
  // niveau 1 jusqu'au niveau actuellement ouvert (le dernier élément est la
  // page affichée) — profondeur illimitée, dossier_sections le permet déjà
  // nativement via parent_section_id.
  let activeSectionPath: string[] = [];
  let editingEntryId: string | null = null;
  let editingSourcesDraft: SourceRef[] = [];
  let editingTagsDraft: string[] = [];
  let readingEntryId: string | null = null;

  // Le rôle décide (profiles.role ; la base applique les mêmes règles, voir supabase/acces/). Le « mode lecture »
  // coupe aussi l'édition ici, pour qu'un administrateur voie ce que voit un visiteur.
  // Trois niveaux depuis la validation des contributions (2026-12-31, src/modeEdition.ts) :
  // isAdmin = organisation du dossier, estModerateur = dirigeants, peutContribuer = contenu des fiches.
  const isAdmin = () => peutAgir(deps.getProfile()?.role, "structure");
  const estModerateur = () => peutAgir(deps.getProfile()?.role, "moderation");
  const peutContribuer = () => peutAgir(deps.getProfile()?.role, "contenu");
  // -------------------------------------------------------------------------
  // Catégories
  // -------------------------------------------------------------------------
  async function ensureDefaultCategories(space: "country" | "encyclopedie" | "group") {
    const { count } = await supabase
      .from("dossier_categories")
      .select("id", { count: "exact", head: true })
      .eq("space", space);
    if (count && count > 0) return;
    const session = deps.getSession();
    if (!session) return; // best-effort : retentera à la prochaine ouverture par un utilisateur connecté
    const defaults =
      space === "encyclopedie" ? DEFAULT_ENCYCLOPEDIA_CATEGORIES : space === "group" ? DEFAULT_GROUP_CATEGORIES : DEFAULT_DOSSIER_CATEGORIES;
    try {
      await supabase.from("dossier_categories").insert(
        defaults.map((c) => ({
          name: c.name,
          space,
          builtin: true,
          created_by: session.user.id,
        }))
      );
    } catch {
      /* best-effort */
    }
  }
  function rowToCategory(row: Record<string, unknown>): Category {
    return {
      id: row.id as string,
      name: row.name as string,
      builtin: !!row.builtin,
      created_by: (row.created_by as string) ?? null,
      image_url: (row.image_url as string) ?? null,
      image_position: (row.image_position as string) || "50% 50%",
      date_label: (row.date_label as string) ?? null,
    };
  }
  async function loadCategories(space: "country" | "encyclopedie" | "group") {
    currentCategorySpace = space;
    const { data, error } = await supabase
      .from("dossier_categories")
      .select("id, name, builtin, created_by, image_url, image_position, date_label")
      .eq("space", space);
    categoryDocs.clear();
    if (!error && data) {
      data.filter((row) => !themeRetire(row.id as string)).forEach((row) => categoryDocs.set(row.id as string, rowToCategory(row)));
    }
    if (categoryDocs.size === 0) {
      await ensureDefaultCategories(space);
      const retry = await supabase
        .from("dossier_categories")
        .select("id, name, builtin, created_by, image_url, image_position, date_label")
        .eq("space", space);
      if (retry.data) retry.data.filter((row) => !themeRetire(row.id as string)).forEach((row) => categoryDocs.set(row.id as string, rowToCategory(row)));
    }
  }
  // Encyclopédie : thèmes et dossiers par ordre alphabétique, recalculé à chaque affichage (demande de Martin).
  function ordreSections(a: Section, b: Section): number {
    return currentOwner?.type === "encyclopedie" ? comparerTitres(a.name, b.name) : a.position - b.position;
  }
  function orderedCategories(): [string, Category][] {
    if (currentCategorySpace === "encyclopedie") {
      return Array.from(categoryDocs.entries()).sort((a, b) => comparerTitres(a[1].name, b[1].name));
    }
    const builtin = Array.from(categoryDocs.entries())
      .filter(([, c]) => c.builtin)
      .sort((a, b) => {
        const ia = CATEGORY_ORDER.indexOf(a[1].name);
        const ib = CATEGORY_ORDER.indexOf(b[1].name);
        return (ia === -1 ? CATEGORY_ORDER.length : ia) - (ib === -1 ? CATEGORY_ORDER.length : ib);
      });
    const custom = Array.from(categoryDocs.entries()).filter(([, c]) => !c.builtin);
    return builtin.concat(custom);
  }
  async function addCategory(name: string, dateLabel?: string | null): Promise<string | null> {
    if (!isAdmin()) return null;
    const session = deps.getSession();
    if (!session) return null;
    const { data, error } = await supabase
      .from("dossier_categories")
      .insert({
        name,
        space: currentCategorySpace,
        builtin: false,
        created_by: session.user.id,
        date_label: dateLabel && dateLabel.trim() ? dateLabel.trim() : null,
      })
      .select("id, name, builtin, created_by, image_url, image_position, date_label")
      .single();
    if (error || !data) return null;
    categoryDocs.set(data.id, rowToCategory(data));
    return data.id;
  }
  async function renameCategory(id: string) {
    const cat = categoryDocs.get(id);
    if (!cat || cat.builtin || !isAdmin()) return;
    const name = await customPrompt("Renommer la catégorie :", cat.name);
    if (name === null || !name.trim()) return;
    // Même geste pour modifier la date affichée sous le titre (demande de
    // Martin, 2026-10-06 : "possibilité de modifier le recadrage/la date
    // si besoin") — vide = aucune date.
    const dateLabel = await customPrompt("Date à afficher sous le titre (laisser vide pour aucune) :", cat.date_label || "");
    cat.name = name.trim();
    cat.date_label = dateLabel && dateLabel.trim() ? dateLabel.trim() : null;
    categoryDocs.set(id, cat);
    try {
      await supabase.from("dossier_categories").update({ name: cat.name, date_label: cat.date_label }).eq("id", id);
    } catch {
      /* ignore */
    }
  }
  async function deleteCategory(id: string) {
    const cat = categoryDocs.get(id);
    // Les thèmes d'origine restent protégés hors de l'encyclopédie (ils sont partagés par tous les pays / organisations).
    if (!cat || (cat.builtin && currentCategorySpace !== "encyclopedie") || !isAdmin()) return;
    const autres = orderedCategories().filter(([autre]) => autre !== id).map(([autre, c]) => ({ id: autre, name: c.name }));
    const res = await supprimerTheme(supabase, { id, name: cat.name }, autres);
    if (!res) return;
    categoryDocs.delete(id);
    if (res.vers) {
      currentSections.forEach((s) => { if (s.category_id === id) s.category_id = res.vers!; });
      currentEntries.forEach((e) => { if (e.category_id === id) e.category_id = res.vers; });
    }
    if (activeCategory === id) activeCategory = "__all__";
  }

  // -------------------------------------------------------------------------
  // Sous-sections
  // -------------------------------------------------------------------------
  async function loadSections(ownerType: DossierOwnerKind, ownerId: string) {
    const { data } = await supabase
      .from("dossier_sections")
      .select("id, category_id, parent_section_id, title, collapsed, position, created_by, countries, cover_image_url, image_position")
      .eq("owner_type", ownerType)
      .eq("owner_id", ownerId)
      .order("position", { ascending: true });
    currentSections = (data || []).filter((row) => row.id !== RUBRIQUE_ACTUALITES).map((row) => ({
      id: row.id,
      category_id: row.category_id,
      parent_section_id: row.parent_section_id,
      name: row.title,
      collapsed: row.collapsed,
      position: row.position,
      created_by: row.created_by,
      countries: (row.countries as string[]) || [],
      cover_image_url: (row.cover_image_url as string) ?? null,
      image_position: (row.image_position as string) || "50% 50%",
    }));
    void prechargerImages(currentSections.map((s) => s.cover_image_url));
  }
  async function addSection(name: string, categoryId: string, parentSectionId: string | null): Promise<string | null> {
    if (!currentOwner || !isAdmin()) return null;
    const session = deps.getSession();
    if (!session) return null;
    const siblings = currentSections.filter(
      (s) => s.category_id === categoryId && (s.parent_section_id || null) === (parentSectionId || null)
    );
    const position = siblings.length ? Math.max(...siblings.map((s) => s.position || 0)) + 1 : 0;
    const { data, error } = await supabase
      .from("dossier_sections")
      .insert({
        owner_type: currentOwner.type,
        owner_id: currentOwner.id,
        category_id: categoryId,
        parent_section_id: parentSectionId,
        title: name,
        position,
        created_by: session.user.id,
      })
      .select("id")
      .single();
    if (error || !data) return null;
    currentSections.push({
      id: data.id,
      category_id: categoryId,
      parent_section_id: parentSectionId,
      name,
      collapsed: false,
      position,
      created_by: session.user.id,
      countries: [],
      cover_image_url: null,
      image_position: "50% 50%",
    });
    return data.id;
  }
  async function renameSection(id: string) {
    const sec = currentSections.find((s) => s.id === id);
    if (!sec || !isAdmin()) return;
    const name = await customPrompt("Renommer la sous-section :", sec.name);
    if (name === null || !name.trim()) return;
    sec.name = name.trim();
    renderDossierEntries();
    try {
      await supabase.from("dossier_sections").update({ title: sec.name }).eq("id", id);
    } catch {
      /* ignore */
    }
  }
  async function deleteSection(id: string) {
    const sec = currentSections.find((s) => s.id === id);
    if (!sec || !isAdmin()) return;
    if (!(await confirmerSuppression({ titre: "Supprimer la sous-catégorie « " + sec.name + " » ?", details: "Ses fiches et ses sous-catégories ne sont pas effacées : elles remontent d'un niveau." }))) return;
    if (!(await supprimerSousCategorie(supabase, id))) return;
    const parent = sec.parent_section_id || null;
    currentSections = currentSections.filter((s) => s.id !== id);
    currentSections.forEach((s) => { if (s.parent_section_id === id) s.parent_section_id = parent; });
    currentEntries.forEach((e) => { if (e.section_id === id) e.section_id = parent; });
    renderDossierEntries();
  }
  // Chemin complet (racine → feuille, bornes incluses) d'une section donnée,
  // en remontant parent_section_id — sert à ouvrir directement la bonne
  // page (profondeur N) depuis un id de section (revealSection/revealEntry)
  // et à calculer le libellé de fil d'Ariane (renderCategoryHeading).
  function sectionAncestryPath(sectionId: string): Section[] {
    const chain: Section[] = [];
    let cur: Section | undefined = currentSections.find((s) => s.id === sectionId);
    while (cur) {
      chain.unshift(cur);
      cur = cur.parent_section_id ? currentSections.find((s) => s.id === cur!.parent_section_id) : undefined;
    }
    return chain;
  }
  // Glisser-déposer une sous-catégorie dans une autre (demande de Martin,
  // 2026-10-06 : "Au niveau des catégories : si ce n'est pas fait =>
  // possibilité de glisser une catégorie dans une autre") — rattache la
  // section glissée comme ENFANT de la section cible (newParentId), en la
  // plaçant si besoin dans la catégorie de la cible (une section peut
  // ainsi traverser les catégories, pas seulement se réordonner à
  // l'intérieur de la même). newParentId=null (dépose sur une carte de
  // CATÉGORIE, pas de sous-catégorie) la remonte au premier niveau de
  // cette catégorie. Garde anti-cycle : on ne peut jamais déposer une
  // section sur elle-même ni sur l'une de ses propres descendantes (sans
  // ça, on casserait l'arbre — un parent ne peut pas devenir l'enfant de
  // son propre enfant).
  async function reparentSection(id: string, newParentId: string | null, newCategoryId: string) {
    const sec = currentSections.find((s) => s.id === id);
    if (!sec || !isAdmin()) return;
    if (newParentId === id) return;
    if (newParentId && allDescendantSectionIds(id).includes(newParentId)) return;
    if ((sec.parent_section_id || null) === (newParentId || null) && sec.category_id === newCategoryId) return;
    const siblings = currentSections.filter(
      (s) => s.id !== id && s.category_id === newCategoryId && (s.parent_section_id || null) === (newParentId || null)
    );
    const position = siblings.length ? Math.max(...siblings.map((s) => s.position || 0)) + 1 : 0;
    sec.parent_section_id = newParentId;
    sec.category_id = newCategoryId;
    sec.position = position;
    renderDossierEntries();
    try {
      await supabase.from("dossier_sections").update({ parent_section_id: newParentId, category_id: newCategoryId, position }).eq("id", id);
    } catch {
      /* ignore */
    }
  }

  async function moveSection(id: string, dir: 1 | -1) {
    const target = currentSections.find((s) => s.id === id);
    if (!target || !isAdmin()) return;
    const siblings = currentSections
      .filter((s) => s.category_id === target.category_id && (s.parent_section_id || null) === (target.parent_section_id || null))
      .sort((a, b) => a.position - b.position);
    const idx = siblings.findIndex((s) => s.id === id);
    const swapIdx = idx + dir;
    if (swapIdx < 0 || swapIdx >= siblings.length) return;
    const a = siblings[idx];
    const b = siblings[swapIdx];
    const tmp = a.position;
    a.position = b.position;
    b.position = tmp;
    renderDossierEntries();
    try {
      await supabase.from("dossier_sections").update({ position: a.position }).eq("id", a.id);
      await supabase.from("dossier_sections").update({ position: b.position }).eq("id", b.id);
    } catch {
      /* ignore */
    }
  }

  // -------------------------------------------------------------------------
  // Entrées
  // -------------------------------------------------------------------------
  function rowToEntry(row: Record<string, unknown>): Entry {
    return {
      id: row.id as string,
      type: row.type as EntryType,
      title: (row.title as string) ?? null,
      body: (row.body_html as string) ?? null,
      photo_url: (row.photo_url as string) ?? null,
      caption: (row.caption as string) ?? null,
      link_url: (row.link_url as string) ?? null,
      label: (row.link_label as string) ?? null,
      hemicycle: (row.hemicycle_data as HemicycleData) ?? null,
      category_id: (row.category_id as string) ?? null,
      section_id: (row.section_id as string) ?? null,
      tags: (row.tags as string[]) || [],
      sources: (row.sources as SourceRef[]) || [],
      favorite: !!row.favorite,
      status: (row.status as "draft" | "published") || "published",
      enAttente: row.validation === "pending",
      history: (row.history as HistoryVersion[]) || [],
      created_by: (row.created_by as string) ?? null,
      created_at: row.created_at as string,
      updated_at: row.updated_at as string,
    };
  }
  async function loadEntries(ownerType: DossierOwnerKind, ownerId: string) {
    const { data } = await supabase
      .from("dossier_entries")
      .select("*")
      .eq("owner_type", ownerType)
      .eq("owner_id", ownerId)
      .in("type", ["text", "photo", "link", "hemicycle", "genealogy", "frise"])
      .order("created_at", { ascending: true });
    currentEntries = (data || []).map(rowToEntry);
  }
  async function addEntry(input: {
    type: EntryType;
    title?: string | null;
    body?: string | null;
    photo_url?: string | null;
    caption?: string | null;
    link_url?: string | null;
    label?: string | null;
    hemicycle?: HemicycleData | null;
    category_id?: string | null;
    section_id?: string | null;
    tags?: string[];
    sources?: SourceRef[];
    status?: "draft" | "published";
  }): Promise<string | null> {
    if (!currentOwner || !peutContribuer()) return null;
    const session = deps.getSession();
    if (!session) return null;
    const payload: Record<string, unknown> = {
      owner_type: currentOwner.type,
      owner_id: currentOwner.id,
      type: input.type,
      title: input.title ?? null,
      body_html: input.body ?? null,
      photo_url: input.photo_url ?? null,
      caption: input.caption ?? null,
      link_url: input.link_url ?? null,
      link_label: input.label ?? null,
      hemicycle_data: input.hemicycle ?? null,
      category_id: input.category_id || null,
      section_id: input.section_id || null,
      tags: input.tags || [],
      sources: input.sources || [],
      status: input.status || "published",
      created_by: session.user.id,
    };
    const { data, error } = await supabase.from("dossier_entries").insert(payload).select("id").single();
    if (error || !data) {
      // Point 1 (2026-10-03) : ne JAMAIS échouer silencieusement un insert —
      // affiche le message d'erreur Supabase dans le statut partagé de la
      // barre d'ajout (même conteneur que les erreurs d'upload de photo,
      // #dossier-photo-status) pour qu'un futur bug similaire (ex. une
      // contrainte CHECK manquante, cf. le fix généalogie de schema_v13.sql)
      // soit visible immédiatement plutôt que de reproduire un échec muet.
      const statusEl = document.getElementById("dossier-photo-status");
      if (statusEl) statusEl.textContent = "Échec de l'ajout : " + (error?.message || "erreur inconnue.");
      return null;
    }
    await loadEntries(currentOwner.type, currentOwner.id);
    return data.id;
  }
  // Champs de CONTENU : une modification de l'un d'eux archive la version
  // précédente dans l'historique — porté de updateDossierEntry().
  async function updateEntry(id: string, data: Partial<Entry>): Promise<boolean | void> {
    if (!currentOwner) return;
    const prev = currentEntries.find((e) => e.id === id);
    if (!prev || !peutContribuer()) return;
    const touchesContent = DOSSIER_HISTORY_FIELDS.some(
      (f) => (data as Record<string, unknown>)[f] !== undefined && (data as Record<string, unknown>)[f] !== (prev as Record<string, unknown>)[f]
    );
    let history = prev.history;
    if (touchesContent) {
      const snapshot: HistoryVersion = { archivedAt: Date.now() };
      if (prev.title != null) snapshot.title = prev.title;
      if (prev.body != null) snapshot.body = prev.body;
      if (prev.caption != null) snapshot.caption = prev.caption;
      if (prev.label != null) snapshot.label = prev.label;
      if (prev.link_url != null) snapshot.url = prev.link_url;
      if (prev.hemicycle != null) snapshot.hemicycle = prev.hemicycle;
      history = (prev.history || []).concat([snapshot]).slice(-DOSSIER_HISTORY_MAX);
    }
    const dbPatch: Record<string, unknown> = {};
    if (data.title !== undefined) dbPatch.title = data.title;
    if (data.body !== undefined) dbPatch.body_html = data.body;
    if (data.photo_url !== undefined) dbPatch.photo_url = data.photo_url;
    if (data.caption !== undefined) dbPatch.caption = data.caption;
    if (data.link_url !== undefined) dbPatch.link_url = data.link_url;
    if (data.label !== undefined) dbPatch.link_label = data.label;
    if (data.hemicycle !== undefined) dbPatch.hemicycle_data = data.hemicycle;
    // L'emplacement d'une fiche existante appartient aux administrateurs : la base refuserait tout l'enregistrement.
    if (isAdmin() && data.category_id !== undefined) dbPatch.category_id = data.category_id;
    if (isAdmin() && data.section_id !== undefined) dbPatch.section_id = data.section_id;
    if (data.tags !== undefined) dbPatch.tags = data.tags;
    if (data.sources !== undefined) dbPatch.sources = data.sources;
    if (data.status !== undefined) dbPatch.status = data.status;
    if (touchesContent) dbPatch.history = history;
    dbPatch.updated_at = new Date().toISOString();
    let refuse = true;
    try {
      refuse = !!(await supabase.from("dossier_entries").update(dbPatch).eq("id", id)).error;
    } catch {
      /* le bandeau d'erreur vient de dbGuard */
    }
    await loadEntries(currentOwner.type, currentOwner.id);
    return !refuse;
  }
  async function deleteEntry(id: string) {
    if (!currentOwner) return;
    const entry = currentEntries.find((e) => e.id === id);
    if (!entry || !peutContribuer()) return;
    const details = ({ frise: "La frise, les points placés dessus et les périodes qu'elle affiche sont concernés. Les fiches restent.", genealogy: "La carte d'ouverture de cet arbre est retirée du dossier.", hemicycle: "L'hémicycle et ses groupes sont supprimés.", photo: "La photo est retirée du dossier." } as Record<string, string>)[entry.type] ?? "Son contenu et son historique sont supprimés avec elle.";
    if (!(await confirmerSuppression({ titre: "Supprimer « " + (entry.title || "cette fiche") + " » ?", details }))) return;
    try {
      await supabase.from("dossier_entries").delete().eq("id", id);
    } catch {
      /* ignore */
    }
    await loadEntries(currentOwner.type, currentOwner.id);
    renderDossierEntries();
  }

  // -------------------------------------------------------------------------
  // Sanitisation / auto-liens — demande de Martin, 2026-10-03 : "Liens
  // automatiques dans les textes vers une fiche créée plus tard
  // (rétroactif) + lien seulement à la première mention (façon
  // Wikipédia)". Index + transformation du HTML délégués à src/linkIndex.ts
  // (partagé avec genealogy.ts/search.ts) : l'index y est rechargé depuis
  // Supabase à chaque ouverture de dossier/arbre (voir ensureLinkIndex ci-
  // dessous et son appel dans openDossier/openGroupDossier/
  // openEncyclopedieDossier/openMiniDossier plus bas), donc une entité
  // créée après coup finit par se lier automatiquement, sans ré-édition du
  // texte — "rétroactif" vient simplement du fait que le rendu relit
  // l'index à chaque fois plutôt que de figer les liens dans le texte
  // stocké.
  async function ensureLinkIndex(force = false) {
    await ensureLinkIndexLoaded(supabase, force);
  }
  function autoLinkEntryBody(html: string): string {
    if (!html) return html;
    return autoLinkHtml(html, linkMatcher());
  }
  // La liste des noms est préparée une fois puis réutilisée pour tous les textes,
  // tant que ni l'index, ni les pays, ni les groupes n'ont changé.
  let matcherCache: ReturnType<typeof buildMatcher<ReturnType<typeof buildLinkIndexEntries>[number]>> | null = null;
  let matcherKey: unknown[] = [];
  function linkMatcher() {
    const countries = deps.getAllCountries();
    const groups = deps.getGroups?.() ?? [];
    const key = [getLinkIndexCache(), countries, groups.map((g) => g.id + g.name).join("|")];
    if (!matcherCache || key.some((v, i) => v !== matcherKey[i])) {
      matcherKey = key;
      matcherCache = buildMatcher(
        buildLinkIndexEntries({
          countries: countries.map((c) => ({ slug: c.slug, label: frenchCountryName(c.name) })),
          groups: groups.map((g) => ({ id: g.id, label: g.name })),
        })
      );
    }
    return matcherCache;
  }
  // Résout un clic sur un lien auto-généré (data-link-target, JSON d'un
  // LinkTarget) ou sur l'ancienne bannière "Voir dans l'arbre
  // généalogique"/"Voir la fiche" (voir plus bas) — un seul point de
  // navigation pour les 5 natures d'entité possibles.
  async function resolveLinkTarget(target: LinkTarget) {
    deps.closeGenealogyTree?.();
    if (target.kind === "country") {
      const c = deps.getAllCountries().find((x) => x.slug === target.slug);
      if (c) {
        closeDossier();
        openFiche(c);
      }
      return;
    }
    if (target.kind === "group") {
      const g = (deps.getGroups?.() ?? []).find((x) => x.id === target.id);
      await openGroupDossier(target.id, g?.name || target.id);
      return;
    }
    if (target.kind === "section" || target.kind === "entry") {
      const ownerType = target.ownerType;
      const ownerId = target.ownerId;
      if (ownerType === "country") {
        const c = deps.getAllCountries().find((x) => x.isoA3 === ownerId);
        if (c) await openDossier(c);
      } else if (ownerType === "group") {
        const g = (deps.getGroups?.() ?? []).find((x) => x.id === ownerId);
        await openGroupDossier(ownerId, g?.name || ownerId);
      } else if (ownerType === "encyclopedie") {
        await openEncyclopedieDossier();
      } else {
        await openMiniDossier(ownerType as MiniDossierKind, ownerId, ownerId);
      }
      if (target.kind === "section") revealSection(target.sectionId, target.categoryId);
      else {
        revealEntry(target.entryId, target.categoryId);
        // Ouverture directe du texte de la fiche (depuis une frise) : même résultat qu'un clic sur la carte.
        if ((target as { read?: boolean }).read) {
          const entry = currentEntries.find((e) => e.id === target.entryId);
          if (entry && entry.type === "text") openEntryReadView(entry);
        }
      }
      return;
    }
    if (target.kind === "genealogy-member") {
      await deps.openGenealogyMember?.(target.ownerType, target.ownerId, target.memberId);
    }
  }
  // Retour à la lecture : état exact de la page de dossier lue (dossier, page, passage, défilement), et son rétablissement.
  function capturerReprise(): Reprise<ReprisePage> | null {
    if (!currentOwner || !$("dossier-view").classList.contains("open")) return null;
    const entree = readingEntryId && $("dossier-entry-read-view").style.display !== "none" ? readingEntryId : null;
    const mode = entree ? "lecture" : $("dossier-theme-view").style.display !== "none" ? "categorie" : "sommaire";
    const page: ReprisePage = {
      owner: currentOwner,
      mode,
      categorie: activeCategory,
      chemin: activeSectionPath.slice(),
      entree,
      defilement: $("dossier-view").scrollTop,
      ficheSlug: $("fiche-panel").classList.contains("open") ? (currentFicheCountry?.slug ?? null) : null, // fiche du pays ouverte sous le dossier
    };
    const titre = entree ? $("dossier-read-title").textContent || "" : $("dossier-theme-heading").textContent || "";
    return { cle: cleLecture({ type: currentOwner.type, ...page, id: currentOwner.id }), titre: [titre, currentOwner.label].filter((t, i, l) => t && l.indexOf(t) === i).join(" — "), donnees: page };
  }
  async function appliquerReprise(page: ReprisePage): Promise<void> {
    if (page.ficheSlug && !($("fiche-panel").classList.contains("open") && currentFicheCountry?.slug === page.ficheSlug)) {
      const c = deps.getAllCountries().find((x) => x.slug === page.ficheSlug);
      if (c) await openFiche(c);
    }
    await openDossierForOwner(page.owner);
    if (currentOwner?.id !== page.owner.id) return;
    if (page.mode !== "sommaire") {
      showThemeView(page.categorie);
      if (page.chemin.length) openSectionPath(page.chemin);
    }
    if (page.entree) {
      const e = currentEntries.find((x) => x.id === page.entree);
      if (e) (e.type === "hemicycle" ? openHemicycleReadView : openEntryReadView)(e);
    }
    const poser = () => ($("dossier-view").scrollTop = page.defilement);
    poser();
    requestAnimationFrame(() => requestAnimationFrame(poser));
    setTimeout(poser, 200); // la mise en page (images, polices) peut finir après
  }
  function wireLinkClicks(container: HTMLElement) {
    container.addEventListener("click", (e) => {
      const a = (e.target as HTMLElement).closest("a[data-link-target]") as HTMLElement | null;
      if (!a) return;
      e.preventDefault();
      e.stopPropagation();
      const reprise = capturerReprise(); // retour à la lecture : on retient l'endroit AVANT de quitter (src/retourLecture.ts)
      if (reprise) document.dispatchEvent(new CustomEvent<Reprise<ReprisePage>>("atlas:avant-lien", { detail: reprise }));
      try {
        void resolveLinkTarget(JSON.parse(a.dataset.linkTarget!) as LinkTarget);
      } catch {
        /* ignore */
      }
    });
  }
  wireLinkClicks($("dossier-entries"));
  wireLinkClicks($("dossier-read-body"));

  // -------------------------------------------------------------------------
  // Rendu des entrées / sections
  // -------------------------------------------------------------------------
  function sourcesCartes(): SourcesCarte {
    return {
      pays: deps.getAllCountries().map((c) => ({ slug: c.slug, label: frenchCountryName(c.name), iso2: c.iso2 })),
      groupes: deps.getGroups?.() ?? [],
      membres: getLinkIndexCache().members,
      supabase,
    };
  }
  function buildEntryEl(entry: Entry): HTMLElement {
    const div = document.createElement("div");
    div.className = "dossier-entry " + entry.type;
    div.dataset.entryId = entry.id;
    // Glisser-déposer gardé par isAdmin (structure), comme pour les sections
    // (row.draggable ci-dessous) : avant ce correctif, l'attribut restait
    // à true même en mode lecture (ou pour un non-admin), ce qui laissait
    // l'entrée "se soulever" visuellement au survol/ébauche de glisser
    // sans que rien ne puisse être enregistré ensuite (le serveur refusait
    // déjà le PATCH, mais l'affordance visuelle restait trompeuse —
    // contraire à la demande "tout doit disparaître" en mode lecture).
    if (isAdmin()) {
      div.draggable = true;
      div.addEventListener("dragstart", (e) => {
        e.dataTransfer!.setData("text/dossier-entry-id", entry.id);
        e.dataTransfer!.effectAllowed = "move";
        div.classList.add("dragging-entry");
      });
      div.addEventListener("dragend", () => div.classList.remove("dragging-entry"));
    }
    div.addEventListener("click", (e) => {
      if ((e.target as HTMLElement).closest("button") || (e.target as HTMLElement).closest("a")) return;
      if (entry.type === "photo") {
        openLightbox(entry);
        return;
      }
      if (entry.type === "text") {
        openEntryReadView(entry);
        return;
      }
      if (entry.type === "genealogy") {
        deps.onOpenGenealogyEntry?.({ id: entry.id, title: entry.title });
        return;
      }
      if (entry.type === "frise") {
        deps.onOpenFriseEntry?.({ id: entry.id, title: entry.title });
        return;
      }
      if (entry.type === "hemicycle") {
        openHemicycleReadView(entry);
        return;
      }
      startEditEntry(entry);
    });

    const canEdit = peutContribuer();
    if (canEdit) {
      const del = document.createElement("button");
      del.className = "entry-del";
      del.innerHTML = TRASH_ICON_SVG;
      del.title = "Supprimer cette entrée";
      del.addEventListener("click", (e) => {
        e.stopPropagation();
        deleteEntry(entry.id);
      });
      div.appendChild(del);
      const edit = document.createElement("button");
      edit.className = "entry-edit";
      edit.innerHTML =
        '<svg class="icon-svg" style="width:14px;height:14px;" viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z"/></svg>';
      edit.title = entry.type === "photo" ? "Modifier le titre / la légende" : "Modifier cette entrée";
      edit.addEventListener("click", (e) => {
        e.stopPropagation();
        startEditEntry(entry);
      });
      div.appendChild(edit);
      if (entry.type === "photo") {
        const replace = document.createElement("button");
        replace.className = "entry-replace-photo";
        replace.innerHTML =
          '<svg class="icon-svg" style="width:14px;height:14px;" viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-5-5L5 21"/></svg>';
        replace.title = "Remplacer la photo";
        replace.addEventListener("click", (e) => {
          e.stopPropagation();
          startReplacePhoto(entry.id);
        });
        div.appendChild(replace);
      }
      if (entry.type === "text") {
        const cover = document.createElement("button");
        cover.className = "entry-replace-photo";
        cover.innerHTML =
          '<svg class="icon-svg" style="width:14px;height:14px;" viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-5-5L5 21"/></svg>';
        cover.title = entry.photo_url ? "Changer la couverture" : "Ajouter une couverture";
        cover.addEventListener("click", (e) => {
          e.stopPropagation();
          startReplacePhoto(entry.id);
        });
        div.appendChild(cover);
        if (entry.photo_url) {
          const removeCover = document.createElement("button");
          removeCover.className = "entry-replace-photo";
          removeCover.innerHTML = TRASH_ICON_SVG;
          removeCover.title = "Retirer la couverture";
          removeCover.addEventListener("click", async (e) => {
            e.stopPropagation();
            if (!(await confirmerSuppression({ titre: "Retirer la couverture de cette fiche ?", details: "La fiche et son texte restent.", retrait: true }))) return;
            await updateEntry(entry.id, { photo_url: null });
            renderDossierEntries();
          });
          div.appendChild(removeCover);
        }
      }
    }
    div.appendChild(boutonFavori(pageEntree(entry), true));
    // Pas de bouton « Historique » sur la carte d'ouverture d'un arbre
    // généalogique (demande de Martin, 2026-12-29 : l'encadré était trop
    // encombré). L'historique reste disponible sur les autres fiches.
    if (entry.type !== "genealogy" && entry.history && entry.history.length) {
      const hist = document.createElement("button");
      hist.type = "button";
      hist.className = "entry-history";
      hist.title = "Historique des modifications (" + entry.history.length + ")";
      hist.innerHTML =
        '<svg class="icon-svg" style="width:14px;height:14px;" viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 3"/></svg>';
      hist.addEventListener("click", (e) => {
        e.stopPropagation();
        openHistoryModal(entry);
      });
      div.appendChild(hist);
    }

    // Date retirée de la carte (demande de Martin, 2026-10-06 : "supprimer
    // ... la date de modif, juste titre/image") — reste visible dans la
    // vue de lecture (#dossier-read-meta) et l'historique, juste plus sur
    // l'aperçu de la carte elle-même.
    const meta = document.createElement("div");
    meta.className = "entry-meta";
    if (entry.status === "draft") {
      const draftBadge = document.createElement("span");
      draftBadge.className = "entry-draft-badge";
      draftBadge.textContent = "Brouillon";
      meta.appendChild(draftBadge);
    }
    if (entry.enAttente) meta.appendChild(pastilleEnAttente());
    div.appendChild(meta);

    if (entry.type === "text") {
      const h = document.createElement("div");
      h.className = "entry-title entry-title-row";
      h.innerHTML =
        "<span>" + escapeHtml(entry.title || entryPlainText(entry as DossierEntryLike).slice(0, 60) || "Sans titre") + "</span>";
      div.appendChild(h);
      // Couverture (demande de Martin, 2026-10-12) : une image de couverture
      // pour un texte, affichée uniquement sur l'aperçu (la carte), sous le
      // titre — jamais dans la vue de lecture/ouverte (openEntryReadView ne
      // la rend pas, voir #dossier-read-card). Réutilise la même colonne
      // photo_url que les entrées "photo" (aucune migration nécessaire) et
      // le même mécanisme d'upload (startReplacePhoto/uploadPhoto).
      if (entry.photo_url) {
        const cover = document.createElement("img");
        cover.className = "entry-cover";
        cover.decoding = "async";
        cover.src = entry.photo_url;
        cover.alt = "";
        div.appendChild(cover);
      }
      // Aperçu des premières lignes retiré (demande de Martin, 2026-10-03 :
      // "ne pas mettre le début des textes et juste le titre pour les
      // textes... aucun aperçu de texte") — seul le titre reste visible
      // tant que l'entrée n'est pas ouverte ; #entry-body (le contenu
      // complet) n'est affiché que dans la vue de lecture d'une fiche, ce n'est pas un aperçu.
      const body = document.createElement("div");
      body.className = "entry-body";
      body.innerHTML = autoLinkEntryBody(sanitizeDossierHTML(entry.body || ""));
      div.appendChild(body);
      // Nombre de mots / temps de lecture retiré de l'aperçu de la carte
      // (demande de Martin, 2026-10-06 : "supprimer ... nombre de mots et
      // minutes de lecture ... juste titre/image") — reste disponible dans
      // la vue de lecture (#dossier-read-wordcount, ligne ~821) et dans le
      // total agrégé de la page (ligne ~2038), juste plus sur cette carte.
    } else if (entry.type === "photo") {
      const img = document.createElement("img");
      img.decoding = "async";
      img.src = entry.photo_url || "";
      img.alt = entry.title || entry.caption || "";
      div.appendChild(img);
      if (entry.title) {
        const h = document.createElement("div");
        h.className = "entry-title";
        h.textContent = entry.title;
        div.appendChild(h);
      }
      if (entry.caption) {
        const cap = document.createElement("div");
        cap.className = "entry-caption";
        cap.textContent = entry.caption;
        div.appendChild(cap);
      }
    } else if (entry.type === "link") {
      const ytId = extractYouTubeId(entry.link_url);
      if (ytId) {
        const a = document.createElement("a");
        a.className = "yt-card";
        a.href = lienSur(entry.link_url);
        a.target = "_blank";
        a.rel = "noopener noreferrer";
        const thumb = document.createElement("div");
        thumb.className = "yt-thumb-wrap";
        const img = document.createElement("img");
        img.src = "https://img.youtube.com/vi/" + ytId + "/hqdefault.jpg";
        img.alt = entry.label || "Vidéo YouTube";
        thumb.appendChild(img);
        const play = document.createElement("div");
        play.className = "yt-play";
        play.innerHTML = '<svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>';
        thumb.appendChild(play);
        a.appendChild(thumb);
        const cap = document.createElement("div");
        cap.className = "yt-label entry-title-row";
        cap.innerHTML =
          '<span class="entry-type-badge" aria-hidden="true">' +
          LINK_ICON_SVG +
          "</span><span>" +
          escapeHtml(entry.label || "Voir sur YouTube") +
          "</span>";
        a.appendChild(cap);
        div.appendChild(a);
      } else {
        const a = document.createElement("a");
        a.className = "entry-title-row";
        a.href = lienSur(entry.link_url);
        a.target = "_blank";
        a.rel = "noopener noreferrer";
        a.innerHTML =
          '<span class="entry-type-badge" aria-hidden="true">' +
          LINK_ICON_SVG +
          "</span><span>" +
          escapeHtml(entry.label || entry.link_url || "") +
          "</span>";
        div.appendChild(a);
      }
    } else if (entry.type === "hemicycle") {
      // Plus de rendu inline du widget sur la carte : même traitement
      // "beau bouton" que généalogie/frise ci-dessous (demande de Martin,
      // 2026-10-16 : "Faire également un bouton pour accéder à
      // l'hémicycle (pas d'affichage direct lors de la création), on doit
      // cliquer puis on arrive sur une page qui montre l'hémicycle.") — le
      // widget complet n'est plus construit qu'à l'ouverture, voir
      // openHemicycleReadView().
      const h = entry.hemicycle || { parties: [] };
      const btn = document.createElement("div");
      btn.className = "hemicycle-open-btn";
      btn.innerHTML =
        '<span class="hemicycle-open-icon" aria-hidden="true">' +
        HEMICYCLE_PICTO +
        '</span><span class="hemicycle-open-label">' +
        "Hémicycle" +
        ((h.title || entry.title)
          ? ' <span class="hemicycle-open-dash">&mdash;</span> ' + escapeHtml(h.title || entry.title || "")
          : "") +
        "</span>";
      div.appendChild(btn);
    } else if (entry.type === "genealogy") {
      // Petite carte cliquable — pas de rendu du widget généalogie inline,
      // juste un lien vers l'overlay plein écran (src/genealogy.ts),
      // owner = {type:"entry", id: entry.id} (point 2, 2026-10-03).
      //
      // Bouton d'ouverture refait (demande de Martin, 2026-10-06 : "Retirer
      // Emoji Arbre => Faire un beau bouton sur lequel cliquer, c'est super
      // important les arbres généalogiques. Avec une belle écriture
      // (ex : Généalogie — Mérovingiens ?).") — plus d'emoji 🌳, un vrai
      // bouton stylé (.gen-tree-open-btn, voir style.css) avec un libellé
      // "Généalogie — <titre>", toute la carte (.dossier-entry.genealogy)
      // reste cliquable comme avant (voir le handler de clic plus haut).
      const btn = document.createElement("div");
      btn.className = "gen-tree-open-btn";
      btn.innerHTML =
        '<span class="gen-tree-open-icon" aria-hidden="true">' +
        ARBRE_PICTO +
        '</span><span class="gen-tree-open-label">' +
        "Généalogie" +
        (entry.title ? ' <span class="gen-tree-open-dash">&mdash;</span> ' + escapeHtml(entry.title) : "") +
        "</span>";
      div.appendChild(btn);
    } else if (entry.type === "frise") {
      // Même traitement que la carte "genealogy" ci-dessus (bouton stylé,
      // pas de widget inline) — demande de Martin, 2026-10-06. Voir
      // .frise-open-btn dans style.css.
      const btn = document.createElement("div");
      btn.className = "frise-open-btn";
      btn.innerHTML =
        '<span class="frise-open-icon" aria-hidden="true">' + FRISE_PICTO + '</span><span class="frise-open-label">' +
        escapeHtml(entry.title || "Frise chronologique") +
        '<span class="frise-open-sub">Ouvrir la frise</span></span>';
      div.appendChild(btn);
    }

    // Organisations : les mentions de travail (« À relire », « Exemple »…) ne s'affichent pas (Martin, 2026-12-31).
    const tags = currentOwner?.type === "group" ? publicGroupTags(entry.tags || []) : entry.tags;
    if (tags && tags.length) {
      const tagsWrap = document.createElement("div");
      tagsWrap.className = "entry-tags";
      tags.forEach((tag) => {
        const chip = document.createElement("span");
        chip.className = "entry-tag-chip";
        chip.textContent = "#" + tag;
        tagsWrap.appendChild(chip);
      });
      div.appendChild(tagsWrap);
    }
    // Les sources d'une entrée ne s'affichent plus ici : elles sont toutes dans la page « Sources » (src/search.ts), demande de Martin, 2026-12-29.
    // Elles restent enregistrées (colonne sources) et modifiables dans l'éditeur.
    // « Afficher sur la carte » d'une bataille : seulement dans la fiche complète (vue de lecture), plus sur l'encadré d'ouverture.
    habillerCarte(div, { ...entry, tags }, sourcesCartes()); // refonte graphique des cartes (src/carteFiche.ts) : n'enlève aucun bouton
    return div;
  }

  // `categoryId` : catégorie à utiliser si une SECTION (pas une entrée)
  // est déposée ici (voir reparentSection) — nécessaire uniquement pour ce
  // cas, une entrée garde toujours sa propre category_id. Optionnel pour
  // ne rien casser sur les appels existants qui ne déposent que des
  // entrées (ex. backBtn, non concerné par ce paramètre).
  function registerSectionDropZone(el: HTMLElement, sectionId: string | null, categoryId?: string) {
    el.addEventListener("dragover", (e) => {
      if (!e.dataTransfer!.types.includes("text/dossier-entry-id") && !e.dataTransfer!.types.includes("text/dossier-section-id")) return;
      e.preventDefault();
      e.dataTransfer!.dropEffect = "move";
      el.classList.add("drop-target-active");
    });
    el.addEventListener("dragleave", () => el.classList.remove("drop-target-active"));
    el.addEventListener("drop", (e) => {
      const entryId = e.dataTransfer!.getData("text/dossier-entry-id");
      const draggedSectionId = e.dataTransfer!.getData("text/dossier-section-id");
      el.classList.remove("drop-target-active");
      if (draggedSectionId && categoryId) {
        e.preventDefault();
        if (draggedSectionId !== sectionId) void reparentSection(draggedSectionId, sectionId || null, categoryId);
        return;
      }
      if (!entryId) return;
      e.preventDefault();
      updateEntry(entryId, { section_id: sectionId || null });
    });
  }

  // Tous les id de sections descendantes (enfants, petits-enfants, …) d'une
  // section donnée — profondeur illimitée (demande de Martin, 2026-10-03 :
  // "je dois pouvoir rajouter des sous-sous-sous catégorie").
  function allDescendantSectionIds(sectionId: string): string[] {
    const direct = currentSections.filter((s) => s.parent_section_id === sectionId).map((s) => s.id);
    return direct.concat(direct.flatMap((id) => allDescendantSectionIds(id)));
  }
  // Nombre d'entrées affiché sur une carte "sous-catégorie" (quel que soit
  // son niveau) — demande de Martin : les cartes gardent nom + méta, jamais
  // d'aperçu de texte ; compte aussi les entrées de TOUTES ses sous-
  // catégories descendantes, pour donner une vraie idée du contenu avant
  // d'y entrer.
  function sectionEntryCount(sec: Section, allEntries: Entry[]): number {
    const descendantIds = allDescendantSectionIds(sec.id);
    return allEntries.filter((e) => e.section_id === sec.id || (e.section_id && descendantIds.includes(e.section_id))).length;
  }
  // Libellé du niveau de section qui serait créé à la profondeur `depth`
  // (0 = à la racine de la catégorie, crée une "Sous-catégorie" ; 1 = à
  // l'intérieur d'une sous-catégorie, crée une "Sous-sous-catégorie" ; etc.)
  // — demande de Martin, 2026-10-03 : "je dois pouvoir rajouter des sous-
  // sous-sous catégorie (ex : Pépin le Bref)", donc plus de plafond à 2
  // niveaux ; au-delà des libellés usuels on retombe sur un libellé générique
  // plutôt que de planter.
  const SECTION_LEVEL_LABELS = ["Sous-catégorie", "Sous-sous-catégorie", "Sous-sous-sous-catégorie"];
  function sectionLevelLabel(depth: number): string {
    return SECTION_LEVEL_LABELS[depth] || "Sous-catégorie (niveau " + (depth + 1) + ")";
  }

  // Carte "sous-catégorie" (n'importe quel niveau) cliquable qui ouvre une
  // NOUVELLE PAGE plein écran (openSectionPage) au lieu de dérouler son
  // contenu sur place (demande de Martin, 2026-10-03
  // : "ça doit être comme les catégories avec une nouvelle page qui
  // s'ouvre quand on clique dessus, et pas un petit menu déroulant") —
  // même gabarit visuel que buildSummaryCard (bannière + nom + méta, sans
  // aperçu de texte), avec en plus les actions d'édition déjà présentes
  // sur l'ancien bandeau de section (renommer/image/supprimer/réordonner).
  function buildSectionCard(sec: Section, allEntries: Entry[], onOpen: () => void): HTMLElement {
    const count = sectionEntryCount(sec, allEntries);
    const card = document.createElement("button");
    card.type = "button";
    card.className = "dossier-summary-card dsc-section-card" + (count ? "" : " empty");
    card.dataset.sectionId = sec.id;
    const banner = document.createElement("div");
    banner.className = "dsc-banner";
    banner.style.backgroundImage = categoryBannerGradient(sec.id);
    if (sec.cover_image_url) {
      appliquerBanniere(banner, sec.cover_image_url, sec.image_position);
    }
    const pattern = document.createElement("div");
    pattern.className = "dsc-banner-pattern";
    banner.appendChild(pattern);
    const mkIconBtn = (cls: string, title: string, innerHTML: string, fn: () => void) => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = cls;
      b.title = title;
      b.innerHTML = innerHTML;
      b.addEventListener("click", (e) => {
        e.stopPropagation();
        fn();
      });
      return b;
    };
    if (isAdmin()) {
      const actions = document.createElement("div");
      actions.className = "dsc-banner-actions";
      actions.appendChild(mkIconBtn("dsc-menu-btn", "Renommer", "✎", () => renameSection(sec.id)));
      actions.appendChild(mkIconBtn("dsc-image-btn", "Changer l'image", CAMERA_ICON_SVG, () => startSectionImageUpload(sec.id)));
      // "Recadrer" (demande de Martin, 2026-10-14) — même principe que pour
      // la bannière de catégorie ci-dessus : recadre l'image déjà en ligne.
      if (sec.cover_image_url) {
        actions.appendChild(
          mkIconBtn("dsc-image-btn", "Recadrer l'image", "⤢", async () => {
            const cropped = await openImageCropModal(sec.cover_image_url!, DOSSIER_BANNER_CROP_RATIO);
            if (!cropped) return;
            const url = await uploadSectionImage(sec, cropped);
            if (!url) return;
            sec.cover_image_url = url;
            try {
              await supabase.from("dossier_sections").update({ cover_image_url: url }).eq("id", sec.id);
            } catch {
              /* ignore */
            }
            renderDossierEntries();
          })
        );
      }
      actions.appendChild(mkIconBtn("dsc-del-btn", "Supprimer", TRASH_ICON_SVG, () => deleteSection(sec.id)));
      banner.appendChild(actions);
    }
    attachBannerDragReframe(
      banner,
      () => sec.cover_image_url,
      () => isAdmin(),
      (pos) => saveSectionImagePosition(sec, pos)
    );
    card.appendChild(banner);

    const body = document.createElement("div");
    body.className = "dsc-body";
    const nameEl = document.createElement("div");
    nameEl.className = "dsc-name";
    nameEl.textContent = sec.name;
    body.appendChild(nameEl);
    // Nombre d'entrées retiré de la carte (demande de Martin, 2026-10-06 :
    // "supprimer le nombre d'entrées... juste titre/image, centrer le
    // titre") — `count` reste calculé (sert à ajouter/retirer la classe
    // "empty" plus haut) mais ne s'affiche plus nulle part sur la carte.
    if (isAdmin() && currentOwner?.type !== "encyclopedie") {
      const moveWrap = document.createElement("div");
      moveWrap.className = "dsc-move-actions edit-control";
      const mkMoveBtn = (label: string, title: string, dir: 1 | -1) => {
        const b = document.createElement("button");
        b.type = "button";
        b.className = "btn-small";
        b.textContent = label;
        b.title = title;
        b.addEventListener("click", (e) => {
          e.stopPropagation();
          void moveSection(sec.id, dir);
        });
        return b;
      };
      moveWrap.appendChild(mkMoveBtn("↑", "Monter", -1));
      moveWrap.appendChild(mkMoveBtn("↓", "Descendre", 1));
      body.appendChild(moveWrap);
    }
    card.appendChild(body);
    card.addEventListener("click", onOpen);
    // Glisser une entrée sur la carte la classe directement dans cette
    // sous-catégorie, sans avoir à l'ouvrir d'abord (demande de Martin,
    // 2026-10-03 : "je dois pouvoir le glisser dans une catégorie, une
    // sous catégorie, ou n'importe"). Valable à n'importe quelle
    // profondeur, buildSectionCard étant réutilisé à tous les niveaux.
    // Demande de Martin, 2026-10-06 : "possibilité de glisser une
    // catégorie dans une autre" — la même carte est AUSSI une source de
    // glisser-déposer (card.draggable ci-dessous) : on peut déposer CETTE
    // sous-catégorie sur une autre carte pour la rattacher comme enfant
    // (voir reparentSection). categoryId ici = la catégorie à utiliser si
    // UNE AUTRE section est déposée SUR celle-ci.
    registerSectionDropZone(card, sec.id, sec.category_id);
    if (isAdmin()) {
      card.draggable = true;
      card.addEventListener("dragstart", (e) => {
        e.dataTransfer!.setData("text/dossier-section-id", sec.id);
        e.dataTransfer!.effectAllowed = "move";
        card.classList.add("dragging-entry");
      });
      card.addEventListener("dragend", () => card.classList.remove("dragging-entry"));
    }
    return card;
  }


  function renderDossierEntries() {
    const container = $("dossier-entries");
    container.innerHTML = "";
    const entries = currentEntries;
    if (!entries.length && !currentSections.length) {
      container.innerHTML =
        '<p class="muted">Aucune entrée pour le moment. Utilisez les boutons ci-dessus pour ajouter du texte, une photo ou un lien.</p>';
      return;
    }
    if (activeCategory !== "__all__") {
      const filtered = entries.filter((e) => (e.category_id || null) === activeCategory);
      const allSecsInCat = currentSections.filter((s) => s.category_id === activeCategory);

      // Page générique, profondeur N (demande de Martin, 2026-10-03,
      // confirmée explicitement : "sous-sous-catégorie doit AUSSI ouvrir
      // une nouvelle page plein écran", puis reprécisée le même jour :
      // "je dois pouvoir rajouter des sous-sous-sous catégorie" — donc
      // plus de plafond à 2 niveaux. Chaque page affiche SES PROPRES
      // entrées directement (PAS enveloppées dans une carte/bandeau
      // affichant à nouveau le nom de la page courante — demande de
      // Martin : "Test 2 devrait juste être seul à cet endroit car je
      // suis DEJA dans la sous-sous-catégorie") + une grille de cartes
      // pour descendre d'un niveau de plus.
      const deepestId = activeSectionPath[activeSectionPath.length - 1] || null;
      const deepest = deepestId ? allSecsInCat.find((s) => s.id === deepestId) : null;
      if (deepestId && !deepest) {
        container.innerHTML = '<p class="muted">Sous-catégorie introuvable.</p>';
        return;
      }
      const children = allSecsInCat.filter((s) => (s.parent_section_id || null) === deepestId).sort(ordreSections);
      const directEntries = deepestId
        ? filtered.filter((e) => e.section_id === deepestId)
        : filtered.filter((e) => !e.section_id || !allSecsInCat.some((s) => s.id === e.section_id));
      if (!directEntries.length && !children.length) {
        container.innerHTML = deepestId
          ? '<p class="muted">Aucune entrée dans cette sous-catégorie pour le moment.</p>'
          : '<p class="muted">Aucune entrée dans cette catégorie pour le moment.</p>';
        return;
      }
      // Page = trois blocs alignés sur les mêmes colonnes : la frise (s'il y en a une),
      // les sous-catégories, puis les fiches et documents. Les titres de bloc
      // n'apparaissent que lorsqu'il y a plusieurs blocs à distinguer.
      const friseEntries = directEntries.filter((e) => e.type === "frise");
      const otherEntries = directEntries.filter((e) => e.type !== "frise");
      const blockCount = (friseEntries.length ? 1 : 0) + (children.length ? 1 : 0) + (otherEntries.length ? 1 : 0);
      const addTitle = (text: string) => {
        if (blockCount < 2) return;
        const t = document.createElement("div");
        t.className = "dossier-cat-section-title";
        t.textContent = text;
        container.appendChild(t);
      };
      if (friseEntries.length) {
        addTitle("Frise chronologique");
        const fWrap = document.createElement("div");
        fWrap.className = "dossier-frise-block";
        friseEntries.forEach((entry) => fWrap.appendChild(buildEntryEl(entry)));
        container.appendChild(fWrap);
      }
      // Sous-catégories du niveau suivant, en grille de cartes plein écran
      // (.dossier-sections-grid, style.css) — chaque carte ouvre sa PROPRE
      // page au clic, et peut aussi recevoir une entrée glissée dessus
      // (voir registerSectionDropZone dans buildSectionCard).
      if (children.length) {
        addTitle("Sous-catégories");
        const grid = document.createElement("div");
        grid.className = "dossier-sections-grid";
        children.forEach((child) => grid.appendChild(buildSectionCard(child, filtered, () => openSectionPage(child.id))));
        container.appendChild(grid);
      }
      if (otherEntries.length || (children.length && isAdmin()) || friseEntries.length) {
        // Zone de dépôt (glisser une entrée dans cette page). Visible comme bloc
        // seulement s'il y a des fiches ; sinon, pour un admin, une simple aide.
        const unWrap = document.createElement("div");
        unWrap.className = "dossier-unsectioned dossier-drop-zone";
        if (otherEntries.length) {
          addTitle("Fiches et documents");
          otherEntries.forEach((entry) => unWrap.appendChild(buildEntryEl(entry)));
        } else if (isAdmin()) {
          const hint = document.createElement("p");
          hint.className = "muted dossier-drop-hint edit-control";
          hint.textContent = "Déposez ici une entrée pour la sortir des sous-catégories.";
          unWrap.appendChild(hint);
        }
        if (unWrap.children.length) container.appendChild(unWrap);
        registerSectionDropZone(unWrap, deepestId);
      }
      return;
    }
    // Vue « Non classé » : seulement les entrées sans thème (la vue « Toutes les entrées » a été retirée).
    const uncategorized = entries.filter(isUncategorized);
    uncategorized.forEach((entry) => container.appendChild(buildEntryEl(entry)));
    if (!uncategorized.length) container.innerHTML = '<p class="muted">Aucune entrée non classée.</p>';
  }

  function isUncategorized(e: { category_id: string | null }): boolean {
    return !e.category_id || !categoryDocs.has(e.category_id);
  }

  // Le bouton "+ Hémicycle" n'a de sens que pour les catégories "Politique"
  // et "Histoire" (demande de Martin, 2026-10-03) — masqué (display:none,
  // pas juste désactivé) dans toutes les autres catégories, y compris
  // "Toutes les entrées". Comparaison par NOM (et non par id, qui est un
  // uuid généré par la base) : voir DEFAULT_DOSSIER_CATEGORIES ci-dessus.
  const HEMICYCLE_ALLOWED_CATEGORY_NAMES = ["Politique", "Histoire"];
  function updateHemicycleButtonVisibility() {
    const btn = $("dossier-add-hemicycle-btn") as HTMLButtonElement;
    const cat = activeCategory !== "__all__" ? categoryDocs.get(activeCategory) : null;
    // Les organisations ont leurs propres catégories : toutes l'acceptent.
    const allowed = !!cat && (currentOwner?.type === "group" || HEMICYCLE_ALLOWED_CATEGORY_NAMES.includes(cat.name));
    btn.style.display = allowed ? "" : "none";
  }
  // Bannière "Voir dans l'arbre généalogique →" — demande de Martin,
  // 2026-10-03 : "je souhaite que une personne dans un arbre soit rattachée
  // automatiquement à une fiche de la même personne [...] quelle que soit
  // celui créé en premier". Affichée sur la page d'une section dont le nom
  // correspond EXACTEMENT (insensible à la casse) à un membre d'un arbre
  // généalogique existant quelque part dans l'app (voir
  // findLinkTargetForName/src/linkIndex.ts) ; même bannière réutilisée pour
  // la vue de lecture d'une entrée (voir openEntryReadView).
  function renderGenealogyLinkBanner(btn: HTMLElement, name: string | null) {
    const target = name ? findLinkTargetForName(name, ["genealogy-member"]) : null;
    if (!target) {
      btn.style.display = "none";
      btn.onclick = null;
      return;
    }
    btn.style.display = "";
    btn.textContent = "🌳 Voir « " + name + " » dans l'arbre généalogique →";
    btn.onclick = () => void resolveLinkTarget(target);
  }
  // Sur une organisation, les entrées sans thème sont sa fiche principale.
  const nomSansTheme = () => (currentOwner?.type === "group" ? "Vue d'ensemble" : "Non classé");

  function renderCategoryHeading() {
    const heading = $("dossier-theme-heading");
    const backBtn = $("dossier-summary-back") as HTMLButtonElement;
    let deepestSectionName: string | null = null;
    if (activeCategory === "__all__") {
      backBtn.style.display = "";
      heading.textContent = nomSansTheme();
      backBtn.textContent = "← Sommaire";
    } else {
      backBtn.style.display = "";
      const cat = categoryDocs.get(activeCategory);
      const catName = cat ? cat.name : "";
      const path = activeSectionPath
        .map((id) => currentSections.find((s) => s.id === id))
        .filter((s): s is Section => !!s);
      if (path.length) {
        heading.textContent = catName + " › " + path.map((s) => s.name).join(" › ");
        const parent = path.length > 1 ? path[path.length - 2] : null;
        backBtn.textContent = "← " + (parent ? parent.name : catName);
        deepestSectionName = path[path.length - 1].name;
      } else {
        heading.textContent = catName;
        backBtn.textContent = "← Sommaire";
      }
    }
    renderGenealogyLinkBanner($("dossier-genealogy-link-banner"), deepestSectionName);
    decorerMerveilles(activeCategory !== "__all__" ? activeSectionPath[activeSectionPath.length - 1] : null); // Encyclopédie › Arts
    decorerBiologie(activeCategory !== "__all__" ? activeSectionPath[activeSectionPath.length - 1] : null); // Encyclopédie › Sciences
    decorerChimie(activeCategory !== "__all__" ? activeSectionPath[activeSectionPath.length - 1] : null); // Encyclopédie › Sciences › Chimie
    decorerSante(activeCategory !== "__all__" ? activeSectionPath[activeSectionPath.length - 1] : null); // Encyclopédie › Sciences › Santé
    decorerTerre(activeCategory !== "__all__" ? activeSectionPath[activeSectionPath.length - 1] : null); // Encyclopédie › Sciences › Sciences de la Terre
    decorerGeoPays(currentOwner, categoryDocs.get(activeCategory)?.name, deepestSectionName); // Pays › Géographie : éléments de la carte
    decorerAstronomie(activeCategory !== "__all__" ? activeSectionPath[activeSectionPath.length - 1] : null); // Encyclopédie › Sciences
    decorerActualites(currentOwner, categoryDocs.get(activeCategory)?.name, deepestSectionName); // Pays › Actualité
    // Barre "+ Sous-catégorie" : masquée seulement tout en haut ("Toutes les
    // entrées") — demande de Martin, 2026-10-03 : "je dois pouvoir rajouter
    // des sous-sous-sous catégorie", donc plus de plafond de profondeur
    // (voir sectionLevelLabel, qui donne le libellé du niveau suivant).
    $("dossier-section-bar").style.display = activeCategory !== "__all__" ? "" : "none";
    ($("dossier-add-section-btn") as HTMLButtonElement).textContent = "+ " + sectionLevelLabel(activeSectionPath.length) + " dans cet onglet";
    updateHemicycleButtonVisibility();
    updateThemeNavButtons();
    majFavoriDossier();
  }

  // Flèches "thème précédent/suivant" en bas à droite de #dossier-theme-view
  // (demande de Martin, 2026-10-12) : visibles à n'importe quelle
  // profondeur (catégorie / sous-catégorie / sous-sous-catégorie…), toujours
  // à l'écoute de "la catégorie d'après" dans l'ordre d'affichage du
  // sommaire (orderedCategories()) — jamais une navigation entre
  // fiches/images, seulement entre thèmes de premier niveau. Masquées pour
  // "__all__" (pas de thème courant) et aux deux bords (pas de wrap).
  function adjacentCategoryId(dir: 1 | -1): string | null {
    if (activeCategory === "__all__") return null;
    const ids = orderedCategories().map(([id]) => id);
    const idx = ids.indexOf(activeCategory);
    if (idx === -1) return null;
    const nextIdx = idx + dir;
    return nextIdx >= 0 && nextIdx < ids.length ? ids[nextIdx] : null;
  }
  function updateThemeNavButtons() {
    const nav = $("dossier-theme-nav");
    const prevBtn = $("dossier-theme-prev") as HTMLButtonElement;
    const nextBtn = $("dossier-theme-next") as HTMLButtonElement;
    if (activeCategory === "__all__") {
      nav.style.display = "none";
      return;
    }
    nav.style.display = "";
    const prevId = adjacentCategoryId(-1);
    const nextId = adjacentCategoryId(1);
    prevBtn.disabled = !prevId;
    nextBtn.disabled = !nextId;
    const prevCat = prevId ? categoryDocs.get(prevId) : null;
    const nextCat = nextId ? categoryDocs.get(nextId) : null;
    prevBtn.title = prevCat ? "Thème précédent : " + prevCat.name : "Thème précédent";
    nextBtn.title = nextCat ? "Thème suivant : " + nextCat.name : "Thème suivant";
  }
  ($("dossier-theme-prev") as HTMLButtonElement).addEventListener("click", () => {
    const id = adjacentCategoryId(-1);
    if (id) showThemeView(id);
  });
  ($("dossier-theme-next") as HTMLButtonElement).addEventListener("click", () => {
    const id = adjacentCategoryId(1);
    if (id) showThemeView(id);
  });

  // -------------------------------------------------------------------------
  // Sommaire (cartes par thème)
  // -------------------------------------------------------------------------
  function buildSummaryCard(id: string, cat: Category, count: number): HTMLElement {
    const card = document.createElement("button");
    card.type = "button";
    card.className = "dossier-summary-card" + (count ? "" : " empty");
    const banner = document.createElement("div");
    banner.className = "dsc-banner";
    banner.style.backgroundImage = categoryBannerGradient(id);
    if (cat.image_url) {
      appliquerBanniere(banner, cat.image_url, cat.image_position);
    }
    const pattern = document.createElement("div");
    pattern.className = "dsc-banner-pattern";
    banner.appendChild(pattern);
    // Bouton image : visible pour TOUTE catégorie (builtin ou non) dès
    // qu'un compte est connecté — dossier_categories est une table GLOBALE
    // partagée par "space" (schema_v1.sql), donc changer l'image d'une
    // catégorie builtin comme "Histoire" la change pour tous les dossiers
    // pays à la fois, sans migration ni nouvelle table (demande de Martin,
    // 2026-10-03). Renommer/supprimer restent réservés aux catégories
    // non-builtin (inchangé).
    const catActions = document.createElement("div");
    catActions.className = "dsc-banner-actions";
    let hasCatActions = false;
    if (isAdmin()) {
      const imageBtn = document.createElement("button");
      imageBtn.type = "button";
      imageBtn.className = "dsc-image-btn";
      imageBtn.title = "Changer l'image";
      imageBtn.innerHTML = CAMERA_ICON_SVG;
      imageBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        startCategoryImageUpload(id);
      });
      catActions.appendChild(imageBtn);
      hasCatActions = true;
      // "Recadrer" (demande de Martin, 2026-10-14) : rouvre l'outil de
      // recadrage directement sur l'image DÉJÀ en ligne (pas besoin de la
      // réimporter) — visible seulement si une image existe déjà.
      if (cat.image_url) {
        const recropBtn = document.createElement("button");
        recropBtn.type = "button";
        recropBtn.className = "dsc-image-btn";
        recropBtn.title = "Recadrer l'image";
        recropBtn.textContent = "⤢";
        recropBtn.addEventListener("click", async (e) => {
          e.stopPropagation();
          const cropped = await openImageCropModal(cat.image_url!, DOSSIER_BANNER_CROP_RATIO);
          if (!cropped) return;
          const url = await uploadCategoryImage(id, cropped);
          if (!url) return;
          cat.image_url = url;
          categoryDocs.set(id, cat);
          try {
            await supabase.from("dossier_categories").update({ image_url: url }).eq("id", id);
          } catch {
            /* ignore */
          }
          renderDossierSummary();
        });
        catActions.appendChild(recropBtn);
      }
    }
    if ((!cat.builtin || currentCategorySpace === "encyclopedie") && isAdmin()) {
      const menuBtn = document.createElement("button");
      menuBtn.type = "button";
      menuBtn.className = "dsc-menu-btn";
      menuBtn.title = "Renommer ce thème";
      menuBtn.textContent = "✎";
      menuBtn.addEventListener("click", async (e) => {
        e.stopPropagation();
        await renameCategory(id);
        renderDossierSummary();
      });
      if (!cat.builtin) catActions.appendChild(menuBtn);
      const delBtn = document.createElement("button");
      delBtn.type = "button";
      delBtn.className = "dsc-del-btn";
      delBtn.title = "Supprimer ce thème";
      delBtn.innerHTML = TRASH_ICON_SVG;
      delBtn.addEventListener("click", async (e) => {
        e.stopPropagation();
        await deleteCategory(id);
        renderDossierSummary();
      });
      catActions.appendChild(delBtn);
      hasCatActions = true;
    }
    if (hasCatActions) banner.appendChild(catActions);
    attachBannerDragReframe(
      banner,
      () => cat.image_url,
      () => isAdmin(),
      (pos) => saveCategoryImagePosition(id, pos)
    );
    card.appendChild(banner);

    const body = document.createElement("div");
    body.className = "dsc-body";
    const nameEl = document.createElement("div");
    nameEl.className = "dsc-name";
    nameEl.textContent = cat.name;
    body.appendChild(nameEl);
    // Nombre d'entrées + date de dernière modif retirés de la carte
    // (demande de Martin, 2026-10-06 : "supprimer le nombre d'entrées...
    // et la date de modif, juste titre/image, centrer le titre") — `count`/
    // `latest` restent calculés par l'appelant (servent à la classe
    // "empty" plus haut) mais ne s'affichent plus. À la place : la date
    // LIBRE saisie à la création (date_label), en italique, si renseignée.
    if (cat.date_label) {
      const dateEl = document.createElement("div");
      dateEl.className = "dsc-date";
      dateEl.textContent = cat.date_label;
      body.appendChild(dateEl);
    }
    card.appendChild(body);
    card.addEventListener("click", () => showThemeView(id));
    return card;
  }

  function buildUncategorizedCard(): HTMLElement {
    const card = document.createElement("button");
    card.type = "button";
    card.className = "dossier-summary-card";
    const banner = document.createElement("div");
    banner.className = "dsc-banner";
    banner.style.backgroundImage = categoryBannerGradient("__all__");
    const body = document.createElement("div");
    body.className = "dsc-body";
    const nameEl = document.createElement("div");
    nameEl.className = "dsc-name";
    nameEl.textContent = nomSansTheme();
    body.appendChild(nameEl);
    card.append(banner, body);
    card.addEventListener("click", () => showThemeView("__all__"));
    return card;
  }

  function renderDossierSummary() {
    const themesEl = $("dossier-summary-themes");
    themesEl.innerHTML = "";
    const cats = orderedCategories();
    cats.forEach(([id, cat]) => {
      const inCat = currentEntries.filter((e) => (e.category_id || null) === id);
      // En lecture, une organisation n'affiche pas ses rubriques vides (elles restent là en modification).
      if (!inCat.length && currentOwner?.type === "group" && !peutContribuer()) return;
      themesEl.appendChild(buildSummaryCard(id, cat, inCat.length));
    });
    // Entrées sans thème : une carte à part, pour qu'elles restent accessibles.
    if (currentEntries.some(isUncategorized)) themesEl.appendChild(buildUncategorizedCard());
    if (isAdmin()) {
      const newCard = document.createElement("button");
      newCard.type = "button";
      newCard.className = "dsc-new-card";
      newCard.innerHTML = '<span style="font-size:18px;">+</span> Nouveau thème';
      newCard.addEventListener("click", async () => {
        const name = ((await customPrompt("Nom du nouveau thème :")) || "").trim();
        if (!name) return;
        // Date libre optionnelle (demande de Martin, 2026-10-06) : annuler
        // ou laisser vide saute simplement cette étape, la catégorie se
        // crée quand même (le nom seul suffit).
        const dateLabel = await customPrompt("Date à afficher sous le titre (optionnel, laisser vide pour aucune) :");
        const id = await addCategory(name, dateLabel);
        renderDossierSummary();
        if (id) showThemeView(id);
      });
      themesEl.appendChild(newCard);
    }
  }

  // Synchronise le select "nouvelle entrée → sous-catégorie" (barre
  // d'ajout) sur la page actuellement ouverte — corrige le bug signalé par
  // Martin, 2026-10-03 : "quand je suis dans une sous sous catégorie et je
  // créer un texte le texte apparait dans la catégorie et pas dans la sous
  // sous [...]". Avant ce correctif, ce select n'était resynchronisé qu'à
  // l'entrée dans la catégorie (showThemeView), jamais en descendant d'un
  // niveau de plus — une nouvelle entrée retombait donc toujours au niveau
  // le plus haut tant qu'on n'avait pas choisi la sous-catégorie à la main.
  function syncEntrySectionSelectToCurrentPage() {
    populateSectionSelects();
    const deepest = activeSectionPath[activeSectionPath.length - 1] || "";
    ($("dossier-entry-section") as HTMLSelectElement).value = deepest;
  }
  // --- favoris personnels (src/favoris.ts) : la page affichée, et chacune de ses fiches ---
  function pageEntree(entry: Entry): PageFavorite {
    const grand = entry.type === "genealogy" || entry.type === "frise";
    const types: Record<string, string> = { text: "Texte", photo: "Photo", link: "Lien", hemicycle: "Hémicycle", genealogy: "Arbre", frise: "Frise" };
    return {
      ref: (grand ? "entry:" : "dossier-entry:") + entry.id,
      titre: entry.title || entry.caption || entry.label || (entry.body ? entryPlainText(entry as DossierEntryLike).slice(0, 60) : "") || types[entry.type],
      type: types[entry.type],
      contexte: currentOwner?.label ?? "",
    };
  }
  function pageDossier(): PageFavorite | null {
    const o = currentOwner;
    if (!o) return null;
    const sec = activeSectionPath.length ? currentSections.find((s) => s.id === activeSectionPath[activeSectionPath.length - 1]) : undefined;
    if (sec) return { ref: "section:" + sec.id, titre: sec.name, type: "Sous-catégorie", contexte: o.label };
    if (o.type === "encyclopedie") return { ref: "encyclopedie", titre: "Encyclopédie", type: "Encyclopédie" };
    if (o.type === "country") return { ref: "country:" + (o.flagSlug || o.id), titre: o.label, type: "Pays" };
    const types: Record<string, string> = { group: "Groupe", port: "Port", strait: "Détroit", pipeline: "Pipeline", base: "Base militaire", cable: "Câble", capital: "Capitale" };
    return { ref: o.type + ":" + o.id, titre: o.label, type: types[o.type] ?? "Lieu" };
  }
  const majFavoriDossier = () => poserFavori($("dossier-favori"), pageDossier());

  function showDossierSummary() {
    $("dossier-entry-read-view").style.display = "none";
    $("dossier-summary").style.display = "";
    $("dossier-theme-view").style.display = "none";
    $("dossier-inner").classList.add("dossier-inner-wide");
    activeSectionPath = [];
    majFavoriDossier();
    renderDossierSummary();
  }
  function showThemeView(catId: string) {
    $("dossier-entry-read-view").style.display = "none";
    $("dossier-summary").style.display = "none";
    $("dossier-theme-view").style.display = "";
    $("dossier-inner").classList.remove("dossier-inner-wide");
    activeCategory = catId || "__all__";
    activeSectionPath = [];
    populateCategorySelects();
    renderCategoryHeading();
    renderDossierEntries();
  }
  // Ouvre la page plein écran d'une sous-catégorie, quel que soit son
  // niveau de profondeur (demande de Martin, 2026-10-03, confirmée
  // explicitement pour la 3e page, puis reprécisée le même jour pour une 4e
  // : "je dois pouvoir rajouter des sous-sous-sous catégorie").
  function openSectionPage(sectionId: string) {
    activeSectionPath.push(sectionId);
    renderCategoryHeading();
    syncEntrySectionSelectToCurrentPage();
    renderDossierEntries();
  }
  // Ouvre directement la page d'un chemin de sections complet (racine →
  // feuille) — utilisé par revealEntry/revealSection (recherche unifiée).
  function openSectionPath(path: string[]) {
    activeSectionPath = path.slice();
    renderCategoryHeading();
    syncEntrySectionSelectToCurrentPage();
    renderDossierEntries();
  }
  // Bouton "← Retour" : remonte d'un niveau à la fois, jamais directement au
  // sommaire depuis une page profonde.
  $("dossier-summary-back").addEventListener("click", () => {
    if (activeSectionPath.length) {
      activeSectionPath.pop();
      renderCategoryHeading();
      syncEntrySectionSelectToCurrentPage();
      renderDossierEntries();
      return;
    }
    showDossierSummary();
  });
  // Glisser une entrée sur la flèche "← Retour" la remonte d'un niveau de
  // section (demande de Martin, 2026-10-03 : "pour le faire revenir à la
  // catégorie d'avant, il faut la possibilité de le glisser sur la flèche
  // retour en haut, et ça le mettra automatiquement à l'étape précédente").
  {
    const backBtn = $("dossier-summary-back");
    backBtn.addEventListener("dragover", (e) => {
      if (!e.dataTransfer!.types.includes("text/dossier-entry-id") && !e.dataTransfer!.types.includes("text/dossier-section-id")) return;
      if (activeCategory === "__all__" || !activeSectionPath.length) return;
      e.preventDefault();
      e.dataTransfer!.dropEffect = "move";
      backBtn.classList.add("drop-target-active");
    });
    backBtn.addEventListener("dragleave", () => backBtn.classList.remove("drop-target-active"));
    backBtn.addEventListener("drop", (e) => {
      const entryId = e.dataTransfer!.getData("text/dossier-entry-id");
      // Demande de Martin, 2026-10-06 : "possibilité de glisser une
      // catégorie dans une autre" — une sous-catégorie glissée sur la
      // flèche retour remonte elle aussi d'un niveau (même geste que pour
      // une entrée, juste au-dessus), via reparentSection.
      const draggedSectionId = e.dataTransfer!.getData("text/dossier-section-id");
      backBtn.classList.remove("drop-target-active");
      if (activeCategory === "__all__" || !activeSectionPath.length) return;
      const upId = activeSectionPath.length >= 2 ? activeSectionPath[activeSectionPath.length - 2] : null;
      if (draggedSectionId) {
        e.preventDefault();
        void reparentSection(draggedSectionId, upId, activeCategory);
        return;
      }
      if (!entryId) return;
      e.preventDefault();
      updateEntry(entryId, { section_id: upId });
    });
  }

  // -------------------------------------------------------------------------
  // Vue de lecture d'une entrée de texte
  // -------------------------------------------------------------------------
  function openEntryReadView(entry: Entry) {
    readingEntryId = entry.id;
    poserFavori($("dossier-favori"), null); // une seule étoile à l'écran : celle de la fiche lue
    poserFavori($("dossier-read-favori"), pageEntree(entry));
    $("dossier-summary").style.display = "none";
    $("dossier-theme-view").style.display = "none";
    $("dossier-inner").classList.remove("dossier-inner-wide", "dossier-inner-text-editing");
    $("dossier-entry-read-view").style.display = "block";
    $("dossier-read-title").textContent = entry.title || entryPlainText(entry as DossierEntryLike).slice(0, 60) || "Sans titre";
    $("dossier-read-meta").textContent = dateDeCreation(entry);
    if (entry.enAttente) $("dossier-read-meta").appendChild(pastilleEnAttente());
    renderGenealogyLinkBanner($("dossier-read-genealogy-link-banner"), entry.title || null);
    $("dossier-read-body").innerHTML = autoLinkEntryBody(sanitizeDossierHTML(entry.body || ""));
    // Nombre de mots / temps de lecture retirés du bas de la vue de lecture
    // (demande de Martin, 2026-10-16 : "Enlever le nombre de mots et le
    // temps de lecture en bas des documents") — #dossier-read-wordcount
    // reste dans le HTML (pour ne rien casser côté CSS) mais n'est plus
    // jamais rempli ni affiché ici.
    $("dossier-read-wordcount").style.display = "none";
    $("dossier-view").scrollTop = 0;
    refreshFriseButton(entry.id);
    $("dossier-entry-read-view").querySelector(".bouton-carte-conflit")?.remove();
    const surLaCarte = boutonCarteConflit(entry.id);
    if (surLaCarte) $("dossier-read-title").after(surLaCarte);
    // Administrateur seulement : placer cette fiche sur une frise sans la déplacer.
    $("dossier-read-place-frise").style.display = deps.placeFicheOnFrise && peutContribuer() ? "" : "none";
    $("dossier-read-edit").style.display = peutContribuer() ? "" : "none";
    presenterArticle();
    rendreAgrandissables($("dossier-read-body"));
  }
  // Bouton « Voir sur la frise » : visible seulement si la fiche est reliée à un point de frise.
  function refreshFriseButton(entryId: string) {
    const btn = $("dossier-read-frise");
    btn.style.display = "none";
    deps.carteDeFiche?.(entryId, btn);
    if (!deps.friseLinkForFiche) return;
    void deps.friseLinkForFiche(entryId).then((linked) => {
      if (linked && readingEntryId === entryId) btn.style.display = "";
    });
  }
  $("dossier-read-frise").addEventListener("click", () => {
    if (readingEntryId) deps.onShowFicheOnFrise?.(readingEntryId);
  });
  $("dossier-read-place-frise").addEventListener("click", () => {
    const entry = currentEntries.find((e) => e.id === readingEntryId);
    if (entry) deps.placeFicheOnFrise?.(entry.id, entry.title || null);
  });
  // Vue de lecture plein cadre d'un hémicycle (demande de Martin,
  // 2026-10-16 : bouton "Hémicycle" sur la carte -> clic -> page dédiée,
  // le widget complet n'est plus jamais affiché directement sur la carte
  // de la liste). Réutilise le même conteneur #dossier-entry-read-view
  // que les textes (openEntryReadView ci-dessus), juste avec le widget
  // SVG complet (buildHemicycleWidget, non compact) à la place du corps
  // HTML — "Modifier" (dossier-read-edit) rouvre normalement le
  // formulaire d'édition de l'hémicycle via startEditEntry.
  function openHemicycleReadView(entry: Entry) {
    readingEntryId = entry.id;
    const h = entry.hemicycle || { parties: [] };
    $("dossier-summary").style.display = "none";
    $("dossier-theme-view").style.display = "none";
    $("dossier-inner").classList.remove("dossier-inner-wide", "dossier-inner-text-editing");
    $("dossier-entry-read-view").style.display = "block";
    poserFavori($("dossier-favori"), null); // une seule étoile à l'écran : celle de la fiche lue
    poserFavori($("dossier-read-favori"), pageEntree(entry));
    $("dossier-read-title").textContent = h.title || entry.title || "Hémicycle";
    $("dossier-read-meta").textContent = dateDeCreation(entry);
    if (entry.enAttente) $("dossier-read-meta").appendChild(pastilleEnAttente());
    $("dossier-read-genealogy-link-banner").style.display = "none";
    $("dossier-read-frise").style.display = "none";
    $("dossier-read-place-frise").style.display = "none";
    $("dossier-read-edit").style.display = peutContribuer() ? "" : "none";
    const body = $("dossier-read-body");
    body.innerHTML = "";
    body.appendChild(buildHemicycleWidget(h.parties || [], h.totalSeats, h));
    $("dossier-read-wordcount").style.display = "none";
    $("dossier-view").scrollTop = 0;
    retirerArticle();
  }
  function closeEntryReadView() {
    retirerArticle();
    majFavoriDossier();
    readingEntryId = null;
    $("dossier-entry-read-view").style.display = "none";
    $("dossier-theme-view").style.display = "";
  }
  $("dossier-read-back").addEventListener("click", closeEntryReadView);
  $("dossier-read-edit").addEventListener("click", () => {
    const entry = currentEntries.find((e) => e.id === readingEntryId);
    closeEntryReadView();
    if (entry) startEditEntry(entry);
  });

  // -------------------------------------------------------------------------
  // Historique des modifications
  // -------------------------------------------------------------------------
  function openHistoryModal(entry: Entry) {
    const modal = $("dossier-history-modal");
    const list = $("dossier-history-list");
    list.innerHTML = "";
    (entry.history || [])
      .slice()
      .reverse()
      .forEach((version) => {
        const row = document.createElement("div");
        row.className = "dossier-history-row";
        const when = document.createElement("div");
        when.className = "dhr-when";
        when.textContent = dossierEntryDate(new Date(version.archivedAt).toISOString());
        row.appendChild(when);
        if (version.title) {
          const t = document.createElement("div");
          t.className = "dhr-title";
          t.textContent = version.title;
          row.appendChild(t);
        }
        const preview = document.createElement("div");
        preview.className = "dhr-preview";
        preview.textContent = (
          version.body
            ? sanitizeDossierHTML(version.body)
            : version.hemicycle
            ? (version.hemicycle.parties || []).map((p) => p.name + " (" + p.seats + ")").join(", ")
            : version.caption || version.label || version.url || ""
        ).slice(0, 200);
        row.appendChild(preview);
        if (peutContribuer()) {
          const restoreBtn = document.createElement("button");
          restoreBtn.type = "button";
          restoreBtn.className = "btn-small";
          restoreBtn.textContent = "Restaurer cette version";
          restoreBtn.addEventListener("click", async () => {
            if (!(await customConfirm("Restaurer cette version ? La version actuelle sera elle-même archivée dans l'historique."))) return;
            const restoreData: Partial<Entry> = {};
            if (version.title !== undefined) restoreData.title = version.title;
            if (version.body !== undefined) restoreData.body = version.body;
            if (version.caption !== undefined) restoreData.caption = version.caption;
            if (version.label !== undefined) restoreData.label = version.label;
            if (version.url !== undefined) restoreData.link_url = version.url;
            if (version.hemicycle !== undefined) restoreData.hemicycle = version.hemicycle;
            await updateEntry(entry.id, restoreData);
            modal.classList.remove("open");
            renderDossierEntries();
          });
          row.appendChild(restoreBtn);
        }
        list.appendChild(row);
      });
    modal.classList.add("open");
  }
  $("dossier-history-close").addEventListener("click", () => $("dossier-history-modal").classList.remove("open"));
  $("dossier-history-modal").addEventListener("click", (e) => {
    if ((e.target as HTMLElement).id === "dossier-history-modal") $("dossier-history-modal").classList.remove("open");
  });

  // -------------------------------------------------------------------------
  // Lightbox photo — zoom/déplacement ajoutés (2026-10-06, demande de
  // Martin : "quand on fait une image indiv, pouvoir l'ouvrir, puis
  // zoomer"). L'ouverture existait déjà (simple <img> ajustée à l'écran) ;
  // on ajoute ici un zoom à la molette (ou pincement tactile via le même
  // événement "wheel" sur la plupart des trackpads), un déplacement à la
  // souris une fois zoomé, et un double-clic pour zoomer/dézoomer
  // rapidement — pattern lightbox classique, tout en CSS transform (pas de
  // dépendance externe).
  // -------------------------------------------------------------------------
  const LIGHTBOX_MIN_ZOOM = 1;
  const LIGHTBOX_MAX_ZOOM = 4;
  let lbZoom = 1;
  let lbPanX = 0;
  let lbPanY = 0;
  let lbDragging = false;
  let lbDragStartX = 0;
  let lbDragStartY = 0;
  let lbPanStartX = 0;
  let lbPanStartY = 0;

  function applyLightboxTransform() {
    const img = $("dossier-lightbox-img") as HTMLImageElement;
    img.style.transform = `translate(${lbPanX}px, ${lbPanY}px) scale(${lbZoom})`;
    img.style.cursor = lbZoom > 1 ? (lbDragging ? "grabbing" : "grab") : "zoom-in";
  }
  function resetLightboxZoom() {
    lbZoom = 1;
    lbPanX = 0;
    lbPanY = 0;
    applyLightboxTransform();
  }
  function setLightboxZoom(next: number, anchorClientX?: number, anchorClientY?: number) {
    const img = $("dossier-lightbox-img") as HTMLImageElement;
    const clamped = Math.max(LIGHTBOX_MIN_ZOOM, Math.min(LIGHTBOX_MAX_ZOOM, next));
    if (clamped === LIGHTBOX_MIN_ZOOM) {
      resetLightboxZoom();
      return;
    }
    // Zoome en gardant le point sous le curseur/doigt visuellement fixe,
    // plutôt qu'un zoom toujours centré sur l'image — bien plus confortable
    // pour inspecter un détail précis (carte, texte sur une photo...).
    if (anchorClientX !== undefined && anchorClientY !== undefined) {
      const rect = img.getBoundingClientRect();
      const cx = anchorClientX - (rect.left + rect.width / 2);
      const cy = anchorClientY - (rect.top + rect.height / 2);
      const ratio = clamped / lbZoom;
      lbPanX = cx + (lbPanX - cx) * ratio;
      lbPanY = cy + (lbPanY - cy) * ratio;
    }
    lbZoom = clamped;
    applyLightboxTransform();
  }
  function openLightbox(entry: Entry) {
    const box = $("dossier-lightbox");
    ($("dossier-lightbox-img") as HTMLImageElement).src = entry.photo_url || "";
    ($("dossier-lightbox-img") as HTMLImageElement).alt = entry.caption || entry.title || "Image agrandie";
    $("dossier-lightbox-caption").textContent = entry.caption || entry.title || "";
    resetLightboxZoom();
    box.classList.add("open");
  }
  brancherAgrandissement($("dossier-read-body"), (src, legende) => openLightbox({ photo_url: src, caption: legende } as Entry));
  $("dossier-lightbox-close").addEventListener("click", () => $("dossier-lightbox").classList.remove("open"));
  $("dossier-lightbox").addEventListener("click", (e) => {
    if ((e.target as HTMLElement).id === "dossier-lightbox") $("dossier-lightbox").classList.remove("open");
  });
  const lbImg = $("dossier-lightbox-img") as HTMLImageElement;
  lbImg.addEventListener("wheel", (e) => {
    e.preventDefault();
    setLightboxZoom(lbZoom * (e.deltaY < 0 ? 1.25 : 0.8), e.clientX, e.clientY);
  }, { passive: false });
  lbImg.addEventListener("dblclick", (e) => {
    e.preventDefault();
    setLightboxZoom(lbZoom > 1 ? 1 : 2.5, e.clientX, e.clientY);
  });
  lbImg.addEventListener("mousedown", (e) => {
    if (lbZoom <= 1) return;
    e.preventDefault();
    lbDragging = true;
    lbDragStartX = e.clientX;
    lbDragStartY = e.clientY;
    lbPanStartX = lbPanX;
    lbPanStartY = lbPanY;
    applyLightboxTransform();
  });
  window.addEventListener("mousemove", (e) => {
    if (!lbDragging) return;
    lbPanX = lbPanStartX + (e.clientX - lbDragStartX);
    lbPanY = lbPanStartY + (e.clientY - lbDragStartY);
    applyLightboxTransform();
  });
  window.addEventListener("mouseup", () => {
    if (!lbDragging) return;
    lbDragging = false;
    applyLightboxTransform();
  });

  // -------------------------------------------------------------------------
  // Sélecteurs de catégorie / sous-section (barre d'ajout + formulaires)
  // -------------------------------------------------------------------------
  function populateCategorySelects() {
    const cats: [string, Category][] = orderedCategories();
    ([$("dossier-entry-category"), $("dossier-text-category"), $("dossier-link-category"), $("dossier-hemicycle-category"), $("dossier-genealogy-entry-category"), $("dossier-frise-entry-category")] as HTMLSelectElement[]).forEach((sel) => {
      const prev = sel.value;
      sel.innerHTML = "";
      cats.forEach(([id, cat]) => {
        const opt = document.createElement("option");
        opt.value = id;
        opt.textContent = cat.name;
        sel.appendChild(opt);
      });
      if (activeCategory !== "__all__" && cats.some(([id]) => id === activeCategory)) sel.value = activeCategory;
      else if (cats.some(([id]) => id === prev)) sel.value = prev;
    });
    populateSectionSelects();
  }
  function populateSectionSelects() {
    const pairs: [string, string][] = [
      ["dossier-entry-category", "dossier-entry-section"],
      ["dossier-text-category", "dossier-text-section"],
      ["dossier-link-category", "dossier-link-section"],
      ["dossier-hemicycle-category", "dossier-hemicycle-section"],
      ["dossier-genealogy-entry-category", "dossier-genealogy-entry-section"],
      ["dossier-frise-entry-category", "dossier-frise-entry-section"],
    ];
    pairs.forEach(([catSelId, secSelId]) => {
      const catSel = $(catSelId) as HTMLSelectElement;
      const secSel = $(secSelId) as HTMLSelectElement;
      const catId = catSel.value;
      const prev = secSel.value;
      const secs = currentSections.filter((s) => s.category_id === catId);
      // Liste à plat, profondeur illimitée (demande de Martin, 2026-10-03 :
      // "je dois pouvoir rajouter des sous-sous-sous catégorie"), indentée
      // par "— " répété une fois par niveau pour rester lisible dans un
      // simple <select>.
      const ordered: { sec: Section; depth: number }[] = [];
      const walk = (parentId: string | null, depth: number) => {
        secs
          .filter((s) => (s.parent_section_id || null) === parentId)
          .sort(ordreSections)
          .forEach((s) => {
            ordered.push({ sec: s, depth });
            walk(s.id, depth + 1);
          });
      };
      walk(null, 0);
      secSel.innerHTML = "";
      const noneOpt = document.createElement("option");
      noneOpt.value = "";
      noneOpt.textContent = secs.length ? "Sans sous-section" : "(aucune sous-section dans ce thème)";
      secSel.appendChild(noneOpt);
      ordered.forEach(({ sec, depth }) => {
        const opt = document.createElement("option");
        opt.value = sec.id;
        opt.textContent = "— ".repeat(depth) + sec.name;
        secSel.appendChild(opt);
      });
      if (secs.some((s) => s.id === prev)) secSel.value = prev;
    });
  }
  ["dossier-entry-category", "dossier-text-category", "dossier-link-category", "dossier-hemicycle-category", "dossier-genealogy-entry-category", "dossier-frise-entry-category"].forEach((id) => {
    $(id).addEventListener("change", populateSectionSelects);
  });
  $("dossier-add-section-btn").addEventListener("click", async () => {
    // Le niveau créé dépend de la page actuellement ouverte (profondeur
    // activeSectionPath.length) — voir le libellé contextuel posé dans
    // renderCategoryHeading() / sectionLevelLabel().
    const depth = activeSectionPath.length;
    const name = ((await customPrompt("Nom de la nouvelle " + sectionLevelLabel(depth).toLowerCase() + " :")) || "").trim();
    if (!name) return;
    const catId = ($("dossier-entry-category") as HTMLSelectElement).value;
    if (!catId) return;
    const parentId = activeSectionPath[activeSectionPath.length - 1] || null;
    await addSection(name, catId, parentId);
    populateSectionSelects();
    renderDossierEntries();
  });

  // -------------------------------------------------------------------------
  // Sources / étiquettes (éditeur du formulaire texte)
  // -------------------------------------------------------------------------
  function renderSourcesEditor() {
    const wrap = $("dossier-text-sources-list");
    wrap.innerHTML = "";
    editingSourcesDraft.forEach((src, idx) => {
      const row = document.createElement("div");
      row.className = "dossier-source-row";
      const labelInp = document.createElement("input");
      labelInp.type = "text";
      labelInp.placeholder = "Référence (ex. Le Monde, 12 mars 2024)";
      labelInp.value = src.label || "";
      labelInp.addEventListener("input", () => {
        editingSourcesDraft[idx].label = labelInp.value;
        scheduleTextAutosave();
      });
      const urlInp = document.createElement("input");
      urlInp.type = "text";
      urlInp.placeholder = "URL (optionnel)";
      urlInp.value = src.url || "";
      urlInp.addEventListener("input", () => {
        editingSourcesDraft[idx].url = urlInp.value;
        scheduleTextAutosave();
      });
      const rm = document.createElement("button");
      rm.type = "button";
      rm.className = "btn-small entry-del";
      rm.style.cssText = "position:static;opacity:1;";
      rm.innerHTML = TRASH_ICON_SVG;
      rm.title = "Retirer cette source";
      rm.addEventListener("click", async () => {
        const s = editingSourcesDraft[idx];
        if ((s?.label || s?.url) && !(await confirmerSuppression({ titre: "Retirer cette source ?", details: s.label || s.url, retrait: true }))) return;
        editingSourcesDraft.splice(idx, 1);
        renderSourcesEditor();
        scheduleTextAutosave();
      });
      row.appendChild(labelInp);
      row.appendChild(urlInp);
      row.appendChild(rm);
      wrap.appendChild(row);
    });
  }
  $("dossier-text-source-add").addEventListener("click", () => {
    editingSourcesDraft.push({ label: "", url: "" });
    renderSourcesEditor();
  });
  function renderTagsEditor() {
    const wrap = $("dossier-text-tags-chips");
    wrap.innerHTML = "";
    editingTagsDraft.forEach((tag) => {
      const chip = document.createElement("span");
      chip.className = "dossier-tag-chip-edit";
      chip.textContent = tag;
      const rm = document.createElement("button");
      rm.type = "button";
      rm.textContent = "×";
      rm.addEventListener("click", async () => {
        if (!(await confirmerSuppression({ titre: "Retirer l’étiquette « " + tag + " » ?", retrait: true }))) return;
        editingTagsDraft.splice(editingTagsDraft.indexOf(tag), 1);
        renderTagsEditor();
        scheduleTextAutosave();
      });
      chip.appendChild(rm);
      wrap.appendChild(chip);
    });
  }
  function addTagFromInput() {
    const input = $("dossier-text-tags-input") as HTMLInputElement;
    const raw = input.value.replace(/,+$/, "").trim();
    input.value = "";
    if (!raw) return;
    raw
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean)
      .forEach((t) => {
        if (!editingTagsDraft.some((existing) => existing.toLowerCase() === t.toLowerCase())) editingTagsDraft.push(t);
      });
    renderTagsEditor();
    scheduleTextAutosave();
  }
  const tagsInputEl = $("dossier-text-tags-input") as HTMLInputElement;
  tagsInputEl.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      addTagFromInput();
    }
  });
  tagsInputEl.addEventListener("input", () => {
    if (tagsInputEl.value.endsWith(",")) addTagFromInput();
  });

  // -------------------------------------------------------------------------
  // Éditeur de texte riche — porté de initDossierRichTextToolbar()
  // -------------------------------------------------------------------------
  const editor = $("dossier-text-body");
  const editeurUi = initEditeurTexte($("dossier-text-form"));
  const toolbar = $("dossier-rt-toolbar");
  const imagesTexte = initImagesTexte($("dossier-text-form"), {
    envoyer: uploadPhoto,
    chercher: (fond, q) => chercherImages(supabase, fond, q, import.meta.env.VITE_SUPABASE_URL as string),
    modifie: () => {
      rtPushHistory();
      updateWordCountLive();
      scheduleTextAutosave();
    },
    prevenir: customAlert,
  });
  function focusEditor() {
    editor.focus();
  }
  function captureEditorRange(): Range | null {
    const sel = window.getSelection();
    if (sel && sel.rangeCount && editor.contains(sel.anchorNode)) return sel.getRangeAt(0).cloneRange();
    return null;
  }
  function currentTable(): HTMLElement | null {
    const sel = window.getSelection();
    if (!sel || !sel.anchorNode) return null;
    let node: Node | null = sel.anchorNode;
    if (node.nodeType === Node.TEXT_NODE) node = node.parentNode;
    while (node && node !== editor) {
      if ((node as HTMLElement).tagName === "TABLE") return node as HTMLElement;
      node = node.parentNode;
    }
    return null;
  }
  async function insertTable() {
    const savedRange = captureEditorRange();
    focusEditor();
    const rowsStr = await customPrompt("Nombre de lignes du tableau :", "2");
    if (rowsStr === null) return;
    const colsStr = await customPrompt("Nombre de colonnes du tableau :", "2");
    if (colsStr === null) return;
    const rows = Math.max(1, Math.min(20, parseInt(rowsStr, 10) || 2));
    const cols = Math.max(1, Math.min(10, parseInt(colsStr, 10) || 2));
    let html = "<table><tbody>";
    for (let r = 0; r < rows; r++) {
      html += "<tr>";
      for (let c = 0; c < cols; c++) html += "<td>&nbsp;</td>";
      html += "</tr>";
    }
    html += "</tbody></table>";
    insererBloc(editor, savedRange, html);
    rtPushHistory();
    scheduleTextAutosave();
  }
  async function addTableRow() {
    const table = currentTable();
    if (!table) {
      await customAlert("Placez le curseur dans un tableau pour lui ajouter une ligne.");
      return;
    }
    const tbody = table.querySelector("tbody") || table;
    const firstRow = tbody.querySelector("tr");
    const cols = firstRow ? firstRow.children.length : 1;
    const tr = document.createElement("tr");
    for (let c = 0; c < cols; c++) {
      const td = document.createElement("td");
      td.innerHTML = "&nbsp;";
      tr.appendChild(td);
    }
    tbody.appendChild(tr);
    scheduleTextAutosave();
  }
  async function addTableCol() {
    const table = currentTable();
    if (!table) {
      await customAlert("Placez le curseur dans un tableau pour lui ajouter une colonne.");
      return;
    }
    table.querySelectorAll("tr").forEach((tr) => {
      const td = document.createElement("td");
      td.innerHTML = "&nbsp;";
      tr.appendChild(td);
    });
    scheduleTextAutosave();
  }
  try {
    document.execCommand("defaultParagraphSeparator", false, "p");
  } catch {
    /* ignore */
  }

  let rtHistory: string[] = [""];
  let rtHistoryIndex = 0;
  let rtHistorySuspend = false;
  let rtHistoryTimer: number | null = null;
  function rtResetHistory() {
    rtHistory = [editor.innerHTML];
    rtHistoryIndex = 0;
  }
  function rtPushHistory() {
    if (rtHistorySuspend) return;
    sortirDesParagraphes(editor);
    const html = editor.innerHTML;
    if (rtHistory[rtHistoryIndex] === html) return;
    rtHistory = rtHistory.slice(0, rtHistoryIndex + 1);
    rtHistory.push(html);
    if (rtHistory.length > 60) rtHistory.shift();
    rtHistoryIndex = rtHistory.length - 1;
  }
  function rtPushHistoryDebounced() {
    if (rtHistoryTimer) window.clearTimeout(rtHistoryTimer);
    rtHistoryTimer = window.setTimeout(rtPushHistory, 600);
  }
  function updateWordCountLive() {
    const el = $("dossier-text-wordcount");
    const text = (editor.innerText || "").replace(/\n+/g, " ").trim(); // innerText : ne colle pas deux paragraphes en un seul mot
    const words = text ? text.split(/\s+/).length : 0;
    el.textContent = words + " mot" + (words > 1 ? "s" : "") + " · " + text.length + " caractère" + (text.length > 1 ? "s" : "");
  }
  function rtUndo() {
    if (rtHistoryTimer) window.clearTimeout(rtHistoryTimer);
    rtPushHistory();
    if (rtHistoryIndex <= 0) return;
    rtHistoryIndex--;
    rtHistorySuspend = true;
    editor.innerHTML = rtHistory[rtHistoryIndex];
    rtHistorySuspend = false;
    updateWordCountLive();
    scheduleTextAutosave();
  }
  function rtRedo() {
    if (rtHistoryIndex >= rtHistory.length - 1) return;
    rtHistoryIndex++;
    rtHistorySuspend = true;
    editor.innerHTML = rtHistory[rtHistoryIndex];
    rtHistorySuspend = false;
    updateWordCountLive();
    scheduleTextAutosave();
  }
  function applyInlineSpan(build: (span: HTMLSpanElement) => void) {
    const sel = window.getSelection();
    if (!sel || !sel.rangeCount || sel.isCollapsed || !editor.contains(sel.anchorNode)) return;
    const range = sel.getRangeAt(0);
    const span = document.createElement("span");
    build(span);
    try {
      range.surroundContents(span);
    } catch {
      const frag = range.extractContents();
      span.appendChild(frag);
      range.deleteContents();
      range.insertNode(span);
    }
    sel.removeAllRanges();
    const newRange = document.createRange();
    newRange.selectNodeContents(span);
    sel.addRange(newRange);
    rtPushHistory();
    scheduleTextAutosave();
  }
  function wrapSelectionTag(tagName: string) {
    const sel = window.getSelection();
    if (!sel || !sel.rangeCount || sel.isCollapsed || !editor.contains(sel.anchorNode)) return;
    const range = sel.getRangeAt(0);
    const wrap = document.createElement(tagName);
    try {
      range.surroundContents(wrap);
    } catch {
      const frag = range.extractContents();
      wrap.appendChild(frag);
      range.insertNode(wrap);
    }
    sel.removeAllRanges();
    const newRange = document.createRange();
    newRange.selectNodeContents(wrap);
    sel.addRange(newRange);
    rtPushHistory();
    scheduleTextAutosave();
  }
  function insertChecklist() {
    insererBloc(editor, captureEditorRange(), '<ul class="rt-checklist"><li class="rt-check" data-checked="false"><br></li></ul>');
    rtPushHistory();
    scheduleTextAutosave();
  }

  // --- Recherche / remplacement --------------------------------------------
  const findBar = $("dossier-rt-findbar");
  const findInput = $("dossier-rt-find-input") as HTMLInputElement;
  const replaceInput = $("dossier-rt-replace-input") as HTMLInputElement;
  const findStatus = $("dossier-rt-find-status");
  function clearFindHighlights() {
    editor.querySelectorAll("mark.rt-find-hit").forEach((m) => {
      const parent = m.parentNode!;
      while (m.firstChild) parent.insertBefore(m.firstChild, m);
      parent.removeChild(m);
    });
    editor.normalize();
  }
  function runFindHighlight() {
    clearFindHighlights();
    const term = findInput.value;
    if (!term) {
      findStatus.textContent = "";
      return;
    }
    const walker = document.createTreeWalker(editor, NodeFilter.SHOW_TEXT, null);
    const hits: Text[] = [];
    let node: Node | null;
    while ((node = walker.nextNode())) hits.push(node as Text);
    let count = 0;
    hits.forEach((textNode) => {
      const value = textNode.nodeValue || "";
      const lower = value.toLowerCase();
      const needle = term.toLowerCase();
      let idx = lower.indexOf(needle);
      if (idx === -1) return;
      const frag = document.createDocumentFragment();
      let last = 0;
      while (idx !== -1) {
        if (idx > last) frag.appendChild(document.createTextNode(value.slice(last, idx)));
        const mark = document.createElement("mark");
        mark.className = "rt-find-hit";
        mark.textContent = value.slice(idx, idx + term.length);
        frag.appendChild(mark);
        count++;
        last = idx + term.length;
        idx = lower.indexOf(needle, last);
      }
      if (last < value.length) frag.appendChild(document.createTextNode(value.slice(last)));
      textNode.parentNode!.replaceChild(frag, textNode);
    });
    findStatus.textContent = count ? count + " résultat" + (count > 1 ? "s" : "") : "Aucun résultat";
  }
  function replaceOne() {
    const first = editor.querySelector("mark.rt-find-hit");
    if (!first) {
      runFindHighlight();
      return;
    }
    first.textContent = replaceInput.value;
    first.classList.remove("rt-find-hit");
    const parent = first.parentNode!;
    while (first.firstChild) parent.insertBefore(first.firstChild, first);
    parent.removeChild(first);
    editor.normalize();
    rtPushHistory();
    scheduleTextAutosave();
    runFindHighlight();
  }
  function replaceAll() {
    const hits = Array.from(editor.querySelectorAll("mark.rt-find-hit"));
    hits.forEach((m) => {
      m.textContent = replaceInput.value;
    });
    clearFindHighlights();
    rtPushHistory();
    scheduleTextAutosave();
    findStatus.textContent = hits.length ? "Remplacé (" + hits.length + ")" : "";
  }
  $("dossier-rt-replace-one").addEventListener("click", replaceOne);
  $("dossier-rt-replace-all").addEventListener("click", replaceAll);
  $("dossier-rt-find-close").addEventListener("click", () => {
    findBar.classList.remove("open");
    clearFindHighlights();
  });
  findInput.addEventListener("input", runFindHighlight);

  const colorInput = $("dossier-rt-color-input") as HTMLInputElement;
  const hiColorInput = $("dossier-rt-hicolor-input") as HTMLInputElement;
  colorInput.addEventListener("input", () => {
    $("dossier-rt-color-btn").style.borderBottomColor = colorInput.value;
    applyInlineSpan((span) => {
      span.style.color = colorInput.value;
    });
  });
  hiColorInput.addEventListener("input", () => {
    $("dossier-rt-hicolor-btn").style.borderBottomColor = hiColorInput.value;
    applyInlineSpan((span) => {
      span.style.backgroundColor = hiColorInput.value;
    });
  });
  ($("dossier-rt-fontsize") as HTMLSelectElement).addEventListener("change", (e) => {
    const cls = (e.target as HTMLSelectElement).value;
    if (!cls) return;
    applyInlineSpan((span) => {
      span.className = cls;
    });
    (e.target as HTMLSelectElement).value = "";
  });

  editor.addEventListener("click", (e) => {
    const li = (e.target as HTMLElement).closest("li.rt-check") as HTMLElement | null;
    if (!li || !editor.contains(li)) return;
    e.preventDefault();
    const checked = li.getAttribute("data-checked") === "true";
    li.setAttribute("data-checked", checked ? "false" : "true");
    rtPushHistory();
    scheduleTextAutosave();
  });

  toolbar.addEventListener("mousedown", (e) => {
    if ((e.target as HTMLElement).closest("button")) e.preventDefault();
  });
  toolbar.addEventListener("click", async (e) => {
    const btn = (e.target as HTMLElement).closest("button") as HTMLButtonElement | null;
    if (!btn) return;
    e.preventDefault();
    focusEditor();
    if (btn.dataset.action === "undo") {
      rtUndo();
      return;
    }
    if (btn.dataset.action === "redo") {
      rtRedo();
      return;
    }
    if (btn.dataset.action === "find") {
      findBar.classList.toggle("open");
      if (findBar.classList.contains("open")) findInput.focus();
      else clearFindHighlights();
      return;
    }
    if (btn.dataset.cmd) {
      document.execCommand(btn.dataset.cmd, false);
    } else if (btn.dataset.block) {
      document.execCommand("formatBlock", false, btn.dataset.block === "p" ? "p" : btn.dataset.block);
    } else if (btn.dataset.action === "table") {
      await insertTable();
    } else if (btn.dataset.action === "table-row") {
      await addTableRow();
    } else if (btn.dataset.action === "table-col") {
      await addTableCol();
    } else if (btn.dataset.action === "inline-code") {
      wrapSelectionTag("code");
    } else if (btn.dataset.action === "image") {
      imagesTexte.inserer();
    } else if (btn.dataset.action === "hr") {
      document.execCommand("insertHorizontalRule");
    } else if (btn.dataset.action === "checklist") {
      insertChecklist();
    } else if (btn.dataset.action === "text-color") {
      colorInput.click();
    } else if (btn.dataset.action === "hi-color") {
      hiColorInput.click();
    } else if (btn.dataset.action === "web-link") {
      await insererLienWeb(editor, customPrompt, customAlert);
    } else if (btn.dataset.action === "internal-link") {
      const sel = window.getSelection();
      const range = sel && sel.rangeCount ? sel.getRangeAt(0).cloneRange() : null;
      openCountryPicker("Insérer un lien vers…", (picked) => {
        focusEditor();
        if (range) {
          try {
            sel!.removeAllRanges();
            sel!.addRange(range);
          } catch {
            /* ignore */
          }
        }
        document.execCommand(
          "insertHTML",
          false,
          '<a data-entity-kind="country" data-entity-id="' + picked.slug + '">' + escapeHtml(frenchCountryName(picked.name)) + "</a>&nbsp;"
        );
        rtPushHistory();
        scheduleTextAutosave();
      });
    } else if (btn.dataset.action === "internal-link-entity") {
      const sel = window.getSelection();
      const range = sel && sel.rangeCount ? sel.getRangeAt(0).cloneRange() : null;
      openLinkEntityPicker((target, label) => {
        focusEditor();
        if (range) {
          try {
            sel!.removeAllRanges();
            sel!.addRange(range);
          } catch {
            /* ignore */
          }
        }
        const jsonAttr = escapeHtml(JSON.stringify(target));
        document.execCommand("insertHTML", false, '<a data-link-target="' + jsonAttr + '">' + escapeHtml(label) + "</a>&nbsp;");
        rtPushHistory();
        scheduleTextAutosave();
      });
    }
    rtPushHistory();
    updateWordCountLive();
    scheduleTextAutosave();
  });
  editor.addEventListener("keydown", (e) => {
    if ((e.ctrlKey || e.metaKey) && !e.shiftKey && e.key.toLowerCase() === "b") {
      e.preventDefault();
      document.execCommand("bold");
      rtPushHistory();
    }
    if ((e.ctrlKey || e.metaKey) && !e.shiftKey && e.key.toLowerCase() === "i") {
      e.preventDefault();
      document.execCommand("italic");
      rtPushHistory();
    }
    if ((e.ctrlKey || e.metaKey) && !e.shiftKey && e.key.toLowerCase() === "u") {
      e.preventDefault();
      document.execCommand("underline");
      rtPushHistory();
    }
    if ((e.ctrlKey || e.metaKey) && !e.shiftKey && e.key.toLowerCase() === "z") {
      e.preventDefault();
      rtUndo();
    }
    if ((e.ctrlKey || e.metaKey) && (e.key.toLowerCase() === "y" || (e.shiftKey && e.key.toLowerCase() === "z"))) {
      e.preventDefault();
      rtRedo();
    }
  });
  editor.addEventListener("input", () => {
    scheduleTextAutosave();
    updateWordCountLive();
    rtPushHistoryDebounced();
  });
  // --- Conversion automatique "- " -> liste à puces (demande explicite de
  // Martin) : déclenchée sur la frappe de l'ESPACE qui suit un tiret en
  // tout DÉBUT de ligne (le tiret peut lui-même être précédé d'un espace :
  // "- " ou " - " sont acceptés) — porté à l'identique de l'artifact.
  editor.addEventListener("keyup", (e) => {
    if (e.key !== " ") return;
    const sel = window.getSelection();
    if (!sel || !sel.rangeCount || !sel.isCollapsed) return;
    const range = sel.getRangeAt(0);
    const node = range.startContainer;
    if (node.nodeType !== Node.TEXT_NODE) return;
    const textBefore = (node.textContent || "").slice(0, range.startOffset);
    const m = textBefore.match(/^([  ]?-)[  ]$/);
    if (!m) return;
    let prev: Node | null = node.previousSibling;
    let onlyBlankBefore = true;
    while (prev) {
      if (prev.nodeType === Node.TEXT_NODE && (prev.textContent || "").trim() !== "") {
        onlyBlankBefore = false;
        break;
      }
      if (prev.nodeType === Node.ELEMENT_NODE && (prev as Element).tagName !== "BR") {
        onlyBlankBefore = false;
        break;
      }
      prev = prev.previousSibling;
    }
    if (!onlyBlankBefore) return;
    const cut = m[0].length;
    const caretOffset = range.startOffset;
    node.textContent = (node.textContent || "").slice(0, caretOffset - cut) + (node.textContent || "").slice(caretOffset);
    const newRange = document.createRange();
    newRange.setStart(node, caretOffset - cut);
    newRange.collapse(true);
    sel.removeAllRanges();
    sel.addRange(newRange);
    document.execCommand("insertUnorderedList");
    rtPushHistory();
    scheduleTextAutosave();
    updateWordCountLive();
  });
  // Un collage peut apporter du HTML arbitraire depuis l'extérieur : on
  // l'intercepte AVANT toute insertion dans le DOM et on n'insère que la
  // version déjà sanitisée.
  editor.addEventListener("paste", (e) => {
    e.preventDefault();
    const cd = e.clipboardData;
    const html = cd ? cd.getData("text/html") : "";
    const text = cd ? cd.getData("text/plain") : "";
    if (html) {
      document.execCommand("insertHTML", false, sanitizeDossierHTML(nettoyerCollage(html)));
    } else if (text) {
      document.execCommand("insertText", false, text);
    }
    rtPushHistory();
    updateWordCountLive();
    scheduleTextAutosave();
  });

  // -------------------------------------------------------------------------
  // Sélecteur de pays (lien interne)
  // -------------------------------------------------------------------------
  function normalize(s: string): string {
    return (s || "")
      .normalize("NFD")
      .replace(/[̀-ͯ]/g, "")
      .toLowerCase();
  }
  function openCountryPicker(label: string, onSelect: (picked: CountryRef) => void) {
    const panel = $("dossier-entity-picker");
    const input = $("dossier-entity-picker-input") as HTMLInputElement;
    const results = $("dossier-entity-picker-results");
    $("dossier-entity-picker-label").textContent = label;
    input.value = "";
    results.innerHTML = "";
    panel.classList.add("open");
    function close() {
      panel.classList.remove("open");
      input.removeEventListener("input", onInput);
      closeBtn.removeEventListener("click", close);
    }
    function onInput() {
      const q = normalize(input.value.trim());
      results.innerHTML = "";
      if (!q) return;
      const matches = deps
        .getAllCountries()
        .filter((c) => normalize(frenchCountryName(c.name)).includes(q))
        .slice(0, 8);
      matches.forEach((m) => {
        const btn = document.createElement("button");
        btn.type = "button";
        const flagNode = flagSvgSpan(m.slug, m.iso2);
        if (flagNode) btn.appendChild(flagNode);
        btn.appendChild(document.createTextNode((flagNode ? " " : "") + frenchCountryName(m.name)));
        btn.addEventListener("click", () => {
          close();
          onSelect(m);
        });
        results.appendChild(btn);
      });
    }
    const closeBtn = $("dossier-entity-picker-close");
    input.addEventListener("input", onInput);
    closeBtn.addEventListener("click", close);
    setTimeout(() => input.focus(), 30);
  }

  // Même panneau (#dossier-entity-picker) que openCountryPicker ci-dessus,
  // mais pour chercher parmi les fiches (entrées texte), catégories/sous-
  // catégories et membres d'arbre généalogique — demande de Martin,
  // 2026-10-12, point 2 : bouton "Fiche/membre" du traitement de texte,
  // insertion manuelle d'un lien qui doit pouvoir pointer vers n'importe
  // laquelle de ces trois natures (le rattachement par nom reste automatique
  // par ailleurs, ceci est le complément manuel). Réutilise l'index déjà
  // chargé par ensureLinkIndex (voir openDossierForOwner) — pas de requête
  // réseau supplémentaire ici.
  function openLinkEntityPicker(onSelect: (target: LinkTarget, label: string) => void) {
    const panel = $("dossier-entity-picker");
    const input = $("dossier-entity-picker-input") as HTMLInputElement;
    const results = $("dossier-entity-picker-results");
    $("dossier-entity-picker-label").textContent = "Insérer un lien vers une fiche, une catégorie ou un membre d'arbre…";
    input.value = "";
    results.innerHTML = "";
    panel.classList.add("open");
    function close() {
      panel.classList.remove("open");
      input.removeEventListener("input", onInput);
      closeBtn.removeEventListener("click", close);
    }
    function onInput() {
      const q = normalize(input.value.trim());
      results.innerHTML = "";
      if (!q) return;
      const cache = getLinkIndexCache();
      type Row = { label: string; tag: string; target: LinkTarget };
      const rows: Row[] = [];
      cache.sections.forEach((s) => {
        if (s.title) rows.push({ label: s.title, tag: "Catégorie", target: { kind: "section", ownerType: s.owner_type, ownerId: s.owner_id, categoryId: s.category_id, sectionId: s.id } });
      });
      cache.entries.forEach((e) => {
        if (e.title) rows.push({ label: e.title, tag: "Fiche", target: { kind: "entry", ownerType: e.owner_type, ownerId: e.owner_id, categoryId: e.category_id, entryId: e.id } });
      });
      cache.members.forEach((m) => {
        if (m.name) rows.push({ label: m.name, tag: "Membre d'arbre", target: { kind: "genealogy-member", ownerType: m.owner_type, ownerId: m.owner_id, memberId: m.id } });
      });
      const matches = rows.filter((r) => normalize(r.label).includes(q)).slice(0, 20);
      matches.forEach((m) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.appendChild(document.createTextNode(m.label + " "));
        const tag = document.createElement("span");
        tag.className = "muted";
        tag.style.fontSize = "11px";
        tag.textContent = "(" + m.tag + ")";
        btn.appendChild(tag);
        btn.addEventListener("click", () => {
          close();
          onSelect(m.target, m.label);
        });
        results.appendChild(btn);
      });
      if (!matches.length) {
        const none = document.createElement("p");
        none.className = "muted";
        none.textContent = "Aucun résultat.";
        results.appendChild(none);
      }
    }
    const closeBtn = $("dossier-entity-picker-close");
    input.addEventListener("input", onInput);
    closeBtn.addEventListener("click", close);
    setTimeout(() => input.focus(), 30);
  }

  // -------------------------------------------------------------------------
  // Formulaires d'ajout / édition (texte, photo, lien)
  // -------------------------------------------------------------------------
  function closeDossierForms() {
    flushTextAutosave();
    deps.onNewTextFormChange?.(false);
    $("dossier-text-form").classList.remove("open");
    $("dossier-inner").classList.remove("dossier-inner-text-editing");
    $("dossier-link-form").classList.remove("open");
    $("dossier-hemicycle-form").classList.remove("open");
    $("dossier-genealogy-entry-form").classList.remove("open");
    $("dossier-frise-entry-form").classList.remove("open");
    ($("dossier-text-save") as HTMLButtonElement).textContent = "Ajouter";
    ($("dossier-link-save") as HTMLButtonElement).textContent = "Ajouter";
    ($("dossier-hemicycle-save") as HTMLButtonElement).textContent = "Ajouter";
    editor.innerHTML = "";
    rtResetHistory();
    updateWordCountLive();
    findBar.classList.remove("open");
    ($("dossier-text-draft") as HTMLInputElement).checked = false;
    editingSourcesDraft = [];
    renderSourcesEditor();
    editingTagsDraft = [];
    renderTagsEditor();
    editingEntryId = null;
    figerEmplacement(false);
  }
  // Fiche existante : seuls les administrateurs la changent de catégorie ou de sous-section.
  function figerEmplacement(figer: boolean) {
    for (const forme of ["text", "link", "hemicycle"])
      for (const champ of ["category", "section"]) ($(`dossier-${forme}-${champ}`) as HTMLSelectElement).disabled = figer;
  }
  async function startEditEntry(entry: Entry) {
    closeDossierForms();
    if (!peutContribuer()) {
      if (entry.type === "text") openEntryReadView(entry);
      return;
    }
    editingEntryId = entry.id;
    figerEmplacement(!isAdmin());
    if (entry.type === "text") {
      ($("dossier-text-title") as HTMLInputElement).value = entry.title || "";
      editor.innerHTML = sanitizeDossierHTML(entry.body || "");
      rtResetHistory();
      updateWordCountLive();
      populateSectionSelects();
      if (entry.category_id) ($("dossier-text-category") as HTMLSelectElement).value = entry.category_id;
      ($("dossier-text-section") as HTMLSelectElement).value = entry.section_id || "";
      editingSourcesDraft = (entry.sources || []).map((s) => ({ ...s }));
      renderSourcesEditor();
      editingTagsDraft = (entry.tags || []).slice();
      renderTagsEditor();
      ($("dossier-text-draft") as HTMLInputElement).checked = entry.status === "draft";
      ($("dossier-text-save") as HTMLButtonElement).textContent = "Enregistrer";
      $("dossier-text-form").classList.add("open");
      $("dossier-inner").classList.add("dossier-inner-text-editing");
      editeurUi.ouvrir(true);
      updateWordCountLive();
    } else if (entry.type === "link") {
      ($("dossier-link-label") as HTMLInputElement).value = entry.label || "";
      ($("dossier-link-url") as HTMLInputElement).value = entry.link_url || "";
      populateSectionSelects();
      if (entry.category_id) ($("dossier-link-category") as HTMLSelectElement).value = entry.category_id;
      ($("dossier-link-section") as HTMLSelectElement).value = entry.section_id || "";
      ($("dossier-link-save") as HTMLButtonElement).textContent = "Enregistrer";
      $("dossier-link-form").classList.add("open");
    } else if (entry.type === "photo") {
      editingEntryId = null;
      const title = await customPrompt("Titre de l'image (optionnel) :", entry.title || "");
      if (title === null) return;
      const caption = await customPrompt("Légende :", entry.caption || "");
      if (caption === null) return;
      await updateEntry(entry.id, { title: title.trim(), caption: caption.trim() });
      renderDossierEntries();
    } else if (entry.type === "hemicycle") {
      const h = entry.hemicycle || { parties: [] };
      ($("dossier-hemicycle-title") as HTMLInputElement).value = h.title || entry.title || "";
      adapterFormulaireHemicycle(currentOwner?.type === "group");
      editeurHemicycle.ouvrir(h, currentOwner?.type === "group");
      populateSectionSelects();
      if (entry.category_id) ($("dossier-hemicycle-category") as HTMLSelectElement).value = entry.category_id;
      ($("dossier-hemicycle-section") as HTMLSelectElement).value = entry.section_id || "";
      ($("dossier-hemicycle-save") as HTMLButtonElement).textContent = "Enregistrer";
      $("dossier-hemicycle-form").classList.add("open");
    } else if (entry.type === "genealogy") {
      editingEntryId = null;
      const title = await customPrompt("Titre de l'arbre :", entry.title || "");
      if (title === null) return;
      await updateEntry(entry.id, { title: title.trim() || null });
      renderDossierEntries();
    } else if (entry.type === "frise") {
      editingEntryId = null;
      const title = await customPrompt("Titre de la frise :", entry.title || "");
      if (title === null) return;
      await updateEntry(entry.id, { title: title.trim() || null });
      renderDossierEntries();
    }
  }

  // Renvoie false seulement si l'enregistrement est refusé (date de frise incorrecte) : le formulaire
  // reste alors ouvert, avec le texte tapé (voir le gestionnaire de #dossier-text-save).
  async function saveTextForm(): Promise<boolean> {
    const title = ($("dossier-text-title") as HTMLInputElement).value.trim();
    const bodyRaw = editor.innerHTML;
    const body = sanitizeDossierHTML(bodyRaw);
    const bodyText = (editor.textContent || "").trim();
    const category = ($("dossier-text-category") as HTMLSelectElement).value || null;
    const sectionId = ($("dossier-text-section") as HTMLSelectElement).value || null;
    const sources = editingSourcesDraft
      .filter((s) => s.label && s.label.trim())
      .map((s) => ({ label: s.label.trim(), url: (s.url || "").trim() }));
    const tags = editingTagsDraft.slice();
    const status: "draft" | "published" = ($("dossier-text-draft") as HTMLInputElement).checked ? "draft" : "published";
    const hasStructuralContent = /<(table|hr|ul class="rt-checklist"|ol|pre|figure)/i.test(body);
    if (!bodyText && !hasStructuralContent) return true;
    if (editingEntryId) {
      editeurUi.etat("envoi");
      const ok = await updateEntry(editingEntryId, { title, body, category_id: category, section_id: sectionId, sources, tags, status });
      editeurUi.etat(ok === false ? "echec" : "enregistre");
    } else {
      if (deps.checkNewFiche && !(await deps.checkNewFiche(sectionId))) return false;
      const newId = await addEntry({ type: "text", title, body, category_id: category, section_id: sectionId, sources, tags, status });
      if (newId) await deps.afterFicheCreated?.(newId, sectionId);
    }
    renderDossierEntries();
    return true;
  }
  $("dossier-add-text-btn").addEventListener("click", () => {
    closeDossierForms();
    ($("dossier-text-title") as HTMLInputElement).value = "";
    editor.innerHTML = "";
    rtResetHistory();
    updateWordCountLive();
    ($("dossier-text-category") as HTMLSelectElement).value = ($("dossier-entry-category") as HTMLSelectElement).value;
    populateSectionSelects();
    ($("dossier-text-section") as HTMLSelectElement).value = ($("dossier-entry-section") as HTMLSelectElement).value;
    editingSourcesDraft = [];
    renderSourcesEditor();
    editingTagsDraft = [];
    renderTagsEditor();
    $("dossier-text-form").classList.add("open");
    $("dossier-inner").classList.add("dossier-inner-text-editing");
    editeurUi.ouvrir(false);
    deps.onNewTextFormChange?.(true);
  });
  $("dossier-text-cancel").addEventListener("click", () => {
    propositionTapee = false; // « Annuler » n'envoie pas de proposition
    closeDossierForms();
  });
  $("dossier-text-save").addEventListener("click", async () => {
    propositionTapee = false;
    if ((await saveTextForm()) === false) return;
    ($("dossier-text-title") as HTMLInputElement).value = "";
    editor.innerHTML = "";
    closeDossierForms();
  });
  let textAutosaveTimer: number | null = null;
  // Contributeur sur une fiche publiée : chaque envoi crée une proposition à relire. Pas d'enregistrement
  // à chaque pause, donc : un seul envoi, sur « Enregistrer » ou en quittant la fiche (2026-12-31).
  let propositionTapee = false;
  const envoiParProposition = () => !estModerateur() && !currentEntries.find((e) => e.id === editingEntryId)?.enAttente;
  function scheduleTextAutosave() {
    if (!editingEntryId) return;
    if (envoiParProposition()) {
      propositionTapee = true;
      return;
    }
    if (textAutosaveTimer) window.clearTimeout(textAutosaveTimer);
    textAutosaveTimer = window.setTimeout(() => {
      saveTextForm();
    }, 1000); // 1 s de pause : un long texte n'est pas renvoyé à chaque hésitation
  }
  function flushTextAutosave() {
    if (!editingEntryId) return;
    if (textAutosaveTimer) window.clearTimeout(textAutosaveTimer);
    if (envoiParProposition() && !propositionTapee) return;
    propositionTapee = false;
    saveTextForm();
  }
  window.addEventListener("beforeunload", flushTextAutosave);

  $("dossier-add-link-btn").addEventListener("click", () => {
    closeDossierForms();
    ($("dossier-link-label") as HTMLInputElement).value = "";
    ($("dossier-link-url") as HTMLInputElement).value = "";
    ($("dossier-link-category") as HTMLSelectElement).value = ($("dossier-entry-category") as HTMLSelectElement).value;
    populateSectionSelects();
    ($("dossier-link-section") as HTMLSelectElement).value = ($("dossier-entry-section") as HTMLSelectElement).value;
    $("dossier-link-form").classList.add("open");
  });
  $("dossier-link-cancel").addEventListener("click", closeDossierForms);
  $("dossier-link-save").addEventListener("click", async () => {
    const label = ($("dossier-link-label") as HTMLInputElement).value.trim();
    let url = ($("dossier-link-url") as HTMLInputElement).value.trim();
    const category = ($("dossier-link-category") as HTMLSelectElement).value || null;
    const sectionId = ($("dossier-link-section") as HTMLSelectElement).value || null;
    if (!url) return;
    if (!/^https?:\/\//i.test(url)) url = "https://" + url;
    if (editingEntryId) {
      await updateEntry(editingEntryId, { label, link_url: url, category_id: category, section_id: sectionId });
    } else {
      await addEntry({ type: "link", label, link_url: url, category_id: category, section_id: sectionId });
    }
    ($("dossier-link-label") as HTMLInputElement).value = "";
    ($("dossier-link-url") as HTMLInputElement).value = "";
    closeDossierForms();
    renderDossierEntries();
  });
  // -------------------------------------------------------------------------
  // Formulaire hémicycle : la saisie des partis est dans hemicycle.ts.
  // -------------------------------------------------------------------------
  const editeurHemicycle = creerEditeurHemicycle({
    lignes: $("dossier-hemicycle-parties"),
    boutonAjouter: $("dossier-hemicycle-add-party"),
    total: $("dossier-hemicycle-total") as HTMLInputElement,
    apercu: $("dossier-hemicycle-preview"),
    president: $("dossier-hemicycle-president") as HTMLInputElement,
    source: $("dossier-hemicycle-source") as HTMLInputElement,
    dateRef: $("dossier-hemicycle-date") as HTMLInputElement,
    iconeRetirer: TRASH_ICON_SVG,
  });
  $("dossier-add-hemicycle-btn").addEventListener("click", () => {
    closeDossierForms();
    ($("dossier-hemicycle-title") as HTMLInputElement).value = "";
    adapterFormulaireHemicycle(currentOwner?.type === "group");
    editeurHemicycle.ouvrir({}, currentOwner?.type === "group");
    ($("dossier-hemicycle-category") as HTMLSelectElement).value = ($("dossier-entry-category") as HTMLSelectElement).value;
    populateSectionSelects();
    ($("dossier-hemicycle-section") as HTMLSelectElement).value = ($("dossier-entry-section") as HTMLSelectElement).value;
    $("dossier-hemicycle-form").classList.add("open");
  });
  $("dossier-hemicycle-cancel").addEventListener("click", closeDossierForms);
  $("dossier-hemicycle-save").addEventListener("click", async () => {
    const title = ($("dossier-hemicycle-title") as HTMLInputElement).value.trim();
    const saisie = editeurHemicycle.valider();
    if (!saisie) return;
    const { parties, totalSeats, president, source, dateRef } = saisie;
    const category = ($("dossier-hemicycle-category") as HTMLSelectElement).value || null;
    const sectionId = ($("dossier-hemicycle-section") as HTMLSelectElement).value || null;
    const hemicycle: HemicycleData = { title, parties, totalSeats, president, source, dateRef, elus: currentEntries.find((e) => e.id === editingEntryId)?.hemicycle?.elus };
    if (editingEntryId) {
      await updateEntry(editingEntryId, { title, hemicycle, category_id: category, section_id: sectionId });
    } else {
      await addEntry({ type: "hemicycle", title, hemicycle, category_id: category, section_id: sectionId });
    }
    closeDossierForms();
    renderDossierEntries();
  });

  // -------------------------------------------------------------------------
  // Formulaire "+ Généalogie" — crée une ENTRÉE de type "genealogy" (point 2,
  // 2026-10-03), ouverte ensuite via deps.onOpenGenealogyEntry (son propre
  // arbre indépendant, owner={type:"entry", id: entry.id}).
  // -------------------------------------------------------------------------
  $("dossier-add-genealogy-btn").addEventListener("click", () => {
    closeDossierForms();
    ($("dossier-genealogy-entry-title") as HTMLInputElement).value = "";
    ($("dossier-genealogy-entry-category") as HTMLSelectElement).value = ($("dossier-entry-category") as HTMLSelectElement).value;
    populateSectionSelects();
    ($("dossier-genealogy-entry-section") as HTMLSelectElement).value = ($("dossier-entry-section") as HTMLSelectElement).value;
    $("dossier-genealogy-entry-form").classList.add("open");
  });
  $("dossier-genealogy-entry-cancel").addEventListener("click", closeDossierForms);
  $("dossier-genealogy-entry-save").addEventListener("click", async () => {
    const title = ($("dossier-genealogy-entry-title") as HTMLInputElement).value.trim() || null;
    const category = ($("dossier-genealogy-entry-category") as HTMLSelectElement).value || null;
    const sectionId = ($("dossier-genealogy-entry-section") as HTMLSelectElement).value || null;
    const id = await addEntry({ type: "genealogy", title, category_id: category, section_id: sectionId });
    closeDossierForms();
    renderDossierEntries();
    if (id) deps.onOpenGenealogyEntry?.({ id, title });
  });

  // -------------------------------------------------------------------------
  // Formulaire "+ Frise" — crée une ENTRÉE de type "frise" (demande de
  // Martin, 2026-10-06), ouverte ensuite via deps.onOpenFriseEntry (sa
  // propre frise indépendante, owner={type:"entry", id: entry.id}), même
  // schéma que "+ Généalogie" ci-dessus.
  // -------------------------------------------------------------------------
  $("dossier-add-frise-btn").addEventListener("click", () => {
    closeDossierForms();
    ($("dossier-frise-entry-title") as HTMLInputElement).value = "";
    ($("dossier-frise-entry-category") as HTMLSelectElement).value = ($("dossier-entry-category") as HTMLSelectElement).value;
    populateSectionSelects();
    ($("dossier-frise-entry-section") as HTMLSelectElement).value = ($("dossier-entry-section") as HTMLSelectElement).value;
    $("dossier-frise-entry-form").classList.add("open");
  });
  $("dossier-frise-entry-cancel").addEventListener("click", closeDossierForms);
  $("dossier-frise-entry-save").addEventListener("click", async () => {
    const title = ($("dossier-frise-entry-title") as HTMLInputElement).value.trim() || null;
    const category = ($("dossier-frise-entry-category") as HTMLSelectElement).value || null;
    const sectionId = ($("dossier-frise-entry-section") as HTMLSelectElement).value || null;
    const id = await addEntry({ type: "frise", title, category_id: category, section_id: sectionId });
    closeDossierForms();
    renderDossierEntries();
    if (id) deps.onOpenFriseEntry?.({ id, title });
  });

  // -------------------------------------------------------------------------
  // Ajout / remplacement de photo (Supabase Storage)
  // -------------------------------------------------------------------------
  let replacingPhotoId: string | null = null;
  async function uploadPhoto(file: File): Promise<string | null> {
    if (!currentOwner || !peutContribuer()) return null;
    const session = deps.getSession();
    if (!session) return null;
    const envoi = await allegerImage(file);
    const path = currentOwner.type + "-" + currentOwner.id + "/" + Date.now() + "-" + Math.random().toString(36).slice(2, 8) + "-" + envoi.name.replace(/[^a-zA-Z0-9._-]/g, "_");
    const { error } = await supabase.storage.from("dossier-photos").upload(path, envoi, OPTIONS_ENVOI);
    if (error) return null;
    const { data } = supabase.storage.from("dossier-photos").getPublicUrl(path);
    return data.publicUrl;
  }
  $("dossier-add-photo-btn").addEventListener("click", () => {
    if (!deps.getSession()) {
      $("dossier-photo-status").textContent = "Connectez-vous pour ajouter une photo.";
      return;
    }
    if (!peutContribuer()) {
      $("dossier-photo-status").textContent = "Tu n'as pas les droits d'édition sur cet atlas.";
      return;
    }
    ($("dossier-photo-input") as HTMLInputElement).click();
  });
  function startReplacePhoto(id: string) {
    if (!peutContribuer()) return;
    replacingPhotoId = id;
    ($("dossier-photo-input") as HTMLInputElement).click();
  }
  ($("dossier-photo-input") as HTMLInputElement).addEventListener("change", async (e) => {
    const files = Array.from((e.target as HTMLInputElement).files || []);
    (e.target as HTMLInputElement).value = "";
    const replacingId = replacingPhotoId;
    replacingPhotoId = null;
    if (!files.length || !currentOwner) return;
    const status = $("dossier-photo-status");
    status.textContent = replacingId ? "Envoi de la nouvelle photo…" : "Envoi de la photo…";
    try {
      const url = await uploadPhoto(files[0]);
      if (!url) throw new Error("upload failed");
      if (replacingId) {
        await updateEntry(replacingId, { photo_url: url });
      } else {
        const title = ((await customPrompt("Titre de l'image (optionnel) :")) || "").trim();
        const caption = ((await customPrompt("Légende (optionnel) :")) || "").trim();
        const category = ($("dossier-entry-category") as HTMLSelectElement).value || null;
        const sectionId = ($("dossier-entry-section") as HTMLSelectElement).value || null;
        await addEntry({ type: "photo", photo_url: url, title, caption, category_id: category, section_id: sectionId });
      }
      status.textContent = "";
      renderDossierEntries();
    } catch {
      status.textContent = "Échec de l'envoi de la photo — réessayez (fichier trop volumineux ?).";
    }
  });

  // -------------------------------------------------------------------------
  // Image de bannière des catégories/sections (schema_v10.sql) — même motif
  // d'upload que uploadPhoto() ci-dessus, mais vers deux chemins de
  // stockage distincts puisque les catégories sont globales/partagées par
  // "space" (pas de currentOwner à y mêler) alors que les sections
  // appartiennent toujours à un dossier précis.
  // -------------------------------------------------------------------------
  let pendingCategoryImageId: string | null = null;
  let pendingSectionImageId: string | null = null;
  async function uploadCategoryImage(categoryId: string, file: File): Promise<string | null> {
    if (!isAdmin()) return null;
    const envoi = await allegerImage(file);
    const path =
      "category-" + categoryId + "/" + Date.now() + "-" + Math.random().toString(36).slice(2, 8) + "-" + envoi.name.replace(/[^a-zA-Z0-9._-]/g, "_");
    const { error } = await supabase.storage.from("dossier-photos").upload(path, envoi, OPTIONS_ENVOI);
    if (error) return null;
    const { data } = supabase.storage.from("dossier-photos").getPublicUrl(path);
    return data.publicUrl;
  }
  async function uploadSectionImage(sec: Section, file: File): Promise<string | null> {
    if (!isAdmin() || !currentOwner) return null;
    const envoi = await allegerImage(file);
    const path =
      currentOwner.type +
      "-" +
      currentOwner.id +
      "/section-" +
      sec.id +
      "/" +
      Date.now() +
      "-" +
      Math.random().toString(36).slice(2, 8) +
      "-" +
      envoi.name.replace(/[^a-zA-Z0-9._-]/g, "_");
    const { error } = await supabase.storage.from("dossier-photos").upload(path, envoi, OPTIONS_ENVOI);
    if (error) return null;
    const { data } = supabase.storage.from("dossier-photos").getPublicUrl(path);
    return data.publicUrl;
  }
  function startCategoryImageUpload(id: string) {
    if (!isAdmin()) return;
    pendingCategoryImageId = id;
    ($("dossier-category-image-input") as HTMLInputElement).click();
  }
  function startSectionImageUpload(id: string) {
    if (!isAdmin()) return;
    pendingSectionImageId = id;
    ($("dossier-section-image-input") as HTMLInputElement).click();
  }
  // Ratio fixe de recadrage des bannières catégorie/sous-catégorie (demande
  // de Martin, 2026-10-14, confirmée "ratio fixe") — proche du ratio
  // d'affichage réel de .dsc-banner (~280-300px de large pour 150px de
  // haut, soit environ 2:1), voir src/imageCrop.ts.
  const DOSSIER_BANNER_CROP_RATIO = 2;
  ($("dossier-category-image-input") as HTMLInputElement).addEventListener("change", async (e) => {
    const files = Array.from((e.target as HTMLInputElement).files || []);
    (e.target as HTMLInputElement).value = "";
    const id = pendingCategoryImageId;
    pendingCategoryImageId = null;
    if (!files.length || !id) return;
    const dataUrl = await readFileAsDataUrl(files[0]);
    const cropped = await openImageCropModal(dataUrl, DOSSIER_BANNER_CROP_RATIO);
    if (!cropped) return;
    const url = await uploadCategoryImage(id, cropped);
    if (!url) return;
    const cat = categoryDocs.get(id);
    if (cat) {
      cat.image_url = url;
      categoryDocs.set(id, cat);
    }
    try {
      await supabase.from("dossier_categories").update({ image_url: url }).eq("id", id);
    } catch {
      /* ignore */
    }
    renderDossierSummary();
  });
  ($("dossier-section-image-input") as HTMLInputElement).addEventListener("change", async (e) => {
    const files = Array.from((e.target as HTMLInputElement).files || []);
    (e.target as HTMLInputElement).value = "";
    const id = pendingSectionImageId;
    pendingSectionImageId = null;
    const sec = id ? currentSections.find((s) => s.id === id) : undefined;
    if (!files.length || !sec) return;
    const dataUrl = await readFileAsDataUrl(files[0]);
    const cropped = await openImageCropModal(dataUrl, DOSSIER_BANNER_CROP_RATIO);
    if (!cropped) return;
    const url = await uploadSectionImage(sec, cropped);
    if (!url) return;
    sec.cover_image_url = url;
    try {
      await supabase.from("dossier_sections").update({ cover_image_url: url }).eq("id", sec.id);
    } catch {
      /* ignore */
    }
    renderDossierEntries();
  });
  async function saveCategoryImagePosition(id: string, pos: string) {
    const cat = categoryDocs.get(id);
    if (cat) {
      cat.image_position = pos;
      categoryDocs.set(id, cat);
    }
    try {
      await supabase.from("dossier_categories").update({ image_position: pos }).eq("id", id);
    } catch {
      /* ignore */
    }
  }
  async function saveSectionImagePosition(sec: Section, pos: string) {
    sec.image_position = pos;
    try {
      await supabase.from("dossier_sections").update({ image_position: pos }).eq("id", sec.id);
    } catch {
      /* ignore */
    }
  }

  // -------------------------------------------------------------------------
  // Dossier (page plein écran) — généralisé à tout DossierOwnerRef (pays,
  // groupe ou Encyclopédie) : openDossier(country) reste l'API historique
  // pour les pays (fiche + bouton "Ouvrir le dossier complet"),
  // openDossierForOwner() est la fonction interne commune, et
  // openGroupDossier()/openEncyclopedieDossier() (exportées plus bas) sont
  // les nouveaux points d'entrée pour les groupes et l'Encyclopédie.
  // -------------------------------------------------------------------------
  async function openDossierForOwner(owner: DossierOwnerRef) {
    currentOwner = owner;
    $("dossier-view").classList.toggle("dossier-groupe", owner.type === "group");
    currentEntries = [];
    currentSections = [];
    activeCategory = "__all__";
    const flagEl = $("dossier-title-flag");
    flagEl.textContent = "";
    if (owner.type === "country") {
      const flagNode = flagSvgSpan(owner.flagSlug || "", owner.iso2);
      if (flagNode) flagEl.appendChild(flagNode);
    } else if (owner.colorDot) {
      const dot = document.createElement("span");
      dot.className = "group-dot";
      dot.style.cssText = "display:inline-block;width:13px;height:13px;border-radius:50%;margin-right:8px;vertical-align:-1px;";
      dot.style.background = owner.colorDot;
      flagEl.appendChild(dot);
    }
    $("dossier-title-text").textContent = owner.label;
    activeSectionPath = [];
    majFavoriDossier();
    $("dossier-entries").innerHTML = '<p class="muted">Chargement…</p>';
    $("dossier-photo-status").textContent = "";
    closeDossierForms();
    closeEntryReadView();
    $("dossier-view").classList.add("open");
    deps.onOwnerOpened?.(owner.type, owner.id);
    // Rafraîchit l'index de liens (pays/groupes/sous-catégories/fiches/
    // membres d'arbres) en parallèle du reste — demande de Martin,
    // 2026-10-03 : liens auto rétroactifs dans les textes + rattachement
    // bidirectionnel membre d'arbre/fiche. En parallèle (pas bloquant tant
    // que ça n'a pas fini) : au pire les tout premiers rendus manquent les
    // toutes dernières entités créées ailleurs, régénéré au prochain rendu.
    // Index déjà en mémoire : rafraîchi en arrière-plan, sans retarder l'ouverture.
    const dejaCharge = isLinkIndexLoaded();
    const rafraichi = ensureLinkIndex(!isLinkIndexFresh());
    // Catégories, sous-catégories et fiches demandées en même temps (optimisation du 2026-12-25).
    await Promise.all([loadCategories(owner.categorySpace), loadSections(owner.type, owner.id), loadEntries(owner.type, owner.id)]);
    if (currentOwner !== owner) return;
    populateCategorySelects();
    if (!dejaCharge) await rafraichi;
    if (currentOwner !== owner) return;
    showDossierSummary();
  }
  async function openDossier(country: CountryRef) {
    await openDossierForOwner({
      type: "country",
      id: country.isoA3,
      label: frenchCountryName(country.name),
      categorySpace: "country",
      flagSlug: country.slug,
      iso2: country.iso2,
    });
  }
  async function openGroupDossier(id: string, name: string, color?: string) {
    await openDossierForOwner({ type: "group", id, label: name, categorySpace: "group", colorDot: color });
  }
  async function openEncyclopedieDossier() {
    await openDossierForOwner({ type: "encyclopedie", id: "encyclopedie", label: "Encyclopédie", categorySpace: "encyclopedie" });
  }
  // Mini-dossier (port/détroit/pipeline/base/câble) — porté de
  // miniDossierId(kind,id) : mêmes catégories que les dossiers pays
  // (categorySpace 'country'), owner_id = slug de l'entité.
  async function openMiniDossier(kind: MiniDossierKind, id: string, label: string) {
    await openDossierForOwner({ type: kind, id, label, categorySpace: "country" });
  }
  function closeDossier() {
    $("dossier-view").classList.remove("open");
  }
  $("dossier-back").addEventListener("click", closeDossier);

  // -------------------------------------------------------------------------
  // Navigation directe depuis la recherche unifiée (src/search.ts) — porté de
  // selectSearchEntry()/renderDossierSearchResults() (ouvre le dossier puis
  // défile jusqu'à l'entrée/la sous-section visée et la met en évidence
  // brièvement). Suppose que le bon dossier vient d'être ouvert (via
  // openDossier/openGroupDossier/openMiniDossier/openEncyclopedieDossier)
  // juste avant l'appel.
  // -------------------------------------------------------------------------
  // Depuis la restructuration en pages (2026-10-03), une entrée/section
  // classée dans une sous-catégorie (quelle que soit sa profondeur) n'est
  // plus forcément déjà dans le DOM après showThemeView seul (elle n'est
  // rendue que sur SA page) — on navigue d'abord jusqu'à la bonne
  // profondeur (openSectionPath) avant de défiler.
  function revealEntry(entryId: string, categoryId: string | null) {
    showThemeView(categoryId || "__all__");
    const entry = currentEntries.find((e) => e.id === entryId);
    const sec = entry?.section_id ? currentSections.find((s) => s.id === entry.section_id) : null;
    if (sec) openSectionPath(sectionAncestryPath(sec.id).map((s) => s.id));
    setTimeout(() => {
      const el = document.querySelector('.dossier-entry[data-entry-id="' + entryId + '"]');
      if (el) {
        el.scrollIntoView({ behavior: "smooth", block: "center" });
        el.classList.add("search-flash");
        setTimeout(() => el.classList.remove("search-flash"), 1800);
      }
    }, 90);
  }
  function revealSection(sectionId: string, categoryId: string | null) {
    showThemeView(categoryId || "__all__");
    const sec = currentSections.find((s) => s.id === sectionId);
    if (sec) {
      // La carte d'une section vit sur la page de SON PARENT (grille de
      // cartes) — on ouvre donc le parent, pas la section elle-même, pour
      // que la carte à mettre en évidence soit bien dans le DOM.
      const path = sectionAncestryPath(sec.id).map((s) => s.id);
      path.pop();
      openSectionPath(path);
    }
    setTimeout(() => {
      const el = document.querySelector('.dossier-summary-card[data-section-id="' + sectionId + '"]');
      if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 90);
  }

  // -------------------------------------------------------------------------
  // Fiche (panneau latéral)
  // -------------------------------------------------------------------------
  let currentFicheCountry: CountryRef | null = null;
  let ficheSaveTimer: number | null = null;
  const fichePanel = $("fiche-panel");

  // -------------------------------------------------------------------------
  // Dirigeants multiples (point 8, 2026-10-03) — public.country_leaders
  // (schema_v12.sql), remplace le champ texte unique countries.leader.
  // -------------------------------------------------------------------------
  type Leader = Dirigeant; // + identité Wikidata, date de prise de poste, photo (design_v6) : voir src/design/dirigeants.ts
  let currentLeaders: Leader[] = [];
  async function loadLeaders(isoA3: string): Promise<Leader[]> {
    const { data } = await supabase
      .from("country_leaders")
      .select("id, status, name, position, wikidata_id, start_date, start_precision, start_verified, photo_file, photo_author, photo_license")
      .eq("country_id", isoA3)
      .is("end_date", null) // les anciens dirigeants (end_date renseignée) restent en base mais ne s'affichent pas ici
      .order("position", { ascending: true });
    return (data || []).map((row) => ({ ...row }));
  }
  function renderLeadersList() {
    const wrap = $("fiche-leaders-list");
    wrap.innerHTML = "";
    if (!estModerateur()) {
      // Point 4a/4b (2026-10-03) : lecture seule pour un visiteur non-admin
      // (connecté ou pas) — pas de champs éditables ni de bouton de
      // suppression, juste le statut/nom en texte.
      currentLeaders.forEach((leader) => {
        const row = document.createElement("div");
        row.className = "fiche-leader-row fiche-leader-readonly";
        row.textContent = [leader.status, leader.name].filter(Boolean).join(" — ") || "—";
        row.dataset.ld = JSON.stringify(leader); // habillé par src/design/countryCard.ts (fonction, nom, photo au survol)
        wrap.appendChild(row);
      });
      return;
    }
    currentLeaders.forEach((leader, idx) => {
      const row = document.createElement("div");
      row.className = "fiche-leader-row";
      const statusInp = document.createElement("input");
      statusInp.type = "text";
      statusInp.placeholder = "Statut (ex. Président)";
      statusInp.value = leader.status;
      const nameInp = document.createElement("input");
      nameInp.type = "text";
      nameInp.placeholder = "Nom";
      nameInp.value = leader.name;
      const rm = document.createElement("button");
      rm.type = "button";
      rm.className = "entry-del";
      rm.style.cssText = "position:static;opacity:1;";
      rm.innerHTML = TRASH_ICON_SVG;
      rm.title = "Supprimer ce dirigeant";
      async function persist() {
        const nomAvant = leader.name;
        leader.status = statusInp.value.trim();
        leader.name = nameInp.value.trim();
        if (!leader.status || !leader.name) return;
        // Autre personne = autre identité : l'ancienne photo, la date et le lien Wikidata ne lui appartiennent pas.
        const autrePersonne = !!leader.id && nomAvant !== leader.name && !!leader.wikidata_id;
        if (autrePersonne) Object.assign(leader, { wikidata_id: null, start_date: null, start_precision: null, start_verified: false, photo_file: null, photo_author: null, photo_license: null });
        const session = deps.getSession();
        if (!session || !currentFicheCountry) return;
        try {
          if (leader.id) {
            await supabase
              .from("country_leaders")
              .update(
                autrePersonne
                  ? { status: leader.status, name: leader.name, wikidata_id: null, start_date: null, start_precision: null, start_verified: false, photo_file: null, photo_author: null, photo_license: null, identity_source: null }
                  : { status: leader.status, name: leader.name },
              )
              .eq("id", leader.id);
          } else {
            const { data } = await supabase
              .from("country_leaders")
              .insert({
                country_id: currentFicheCountry.isoA3,
                status: leader.status,
                name: leader.name,
                position: idx,
                created_by: session.user.id,
              })
              .select("id")
              .single();
            if (data) leader.id = data.id;
          }
        } catch {
          /* best-effort */
        }
      }
      statusInp.addEventListener("blur", persist);
      nameInp.addEventListener("blur", persist);
      rm.addEventListener("click", async () => {
        if ((leader.id || leader.name) && !(await confirmerSuppression({ titre: "Supprimer ce dirigeant de la fiche pays ?", details: [leader.status, leader.name].filter(Boolean).join(" : ") }))) return;
        currentLeaders.splice(currentLeaders.indexOf(leader), 1);
        renderLeadersList();
        if (leader.id) {
          try {
            await supabase.from("country_leaders").delete().eq("id", leader.id);
          } catch {
            /* ignore */
          }
        }
      });
      row.appendChild(statusInp);
      row.appendChild(nameInp);
      row.appendChild(rm);
      wrap.appendChild(row);
    });
  }
  $("fiche-leaders-add").addEventListener("click", () => {
    if (!deps.getSession()) {
      $("fiche-save-status").textContent = "Connectez-vous pour ajouter un dirigeant.";
      return;
    }
    if (!estModerateur()) {
      $("fiche-save-status").textContent = "Tu n'as pas les droits d'édition sur cet atlas.";
      return;
    }
    currentLeaders.push({ id: null, status: "", name: "", position: currentLeaders.length });
    renderLeadersList();
    const inputs = $("fiche-leaders-list").querySelectorAll("input");
    (inputs[inputs.length - 2] as HTMLInputElement)?.focus();
  });

  function fallbackKeyInfo(): string {
    return "";
  }

  async function loadCountryRow(isoA3: string): Promise<{ key_info: string | null; notes: string | null } | null> {
    const { data } = await supabase.from("countries").select("key_info, notes").eq("id", isoA3).maybeSingle();
    return data || null;
  }

  async function openFiche(country: CountryRef) {
    flushFicheSave();
    currentFicheCountry = country;
    poserFavori($("fiche-favori"), { ref: "country:" + country.slug, titre: frenchCountryName(country.name), type: "Pays" });
    fichePanel.classList.add("open");
    const titleEl = $("fiche-title");
    titleEl.textContent = "";
    const flagNode = flagSvgSpan(country.slug, country.iso2);
    if (flagNode) {
      titleEl.appendChild(flagNode);
      titleEl.appendChild(document.createTextNode(" "));
    }
    titleEl.appendChild(document.createTextNode(frenchCountryName(country.name)));
    $("fiche-subtitle").textContent = country.continent || "";
    $("fiche-save-status").textContent = "";
    ($("fiche-keyinfo") as HTMLTextAreaElement).value = "";
    ($("fiche-notes") as HTMLTextAreaElement).value = "";
    currentLeaders = [];
    renderLeadersList();
    const [row, leaders] = await Promise.all([loadCountryRow(country.isoA3), loadLeaders(country.isoA3)]);
    if (currentFicheCountry !== country) return;
    ($("fiche-keyinfo") as HTMLTextAreaElement).value = row?.key_info ?? fallbackKeyInfo();
    ($("fiche-notes") as HTMLTextAreaElement).value = row?.notes ?? "";
    currentLeaders = leaders;
    renderLeadersList();
    deps.renderFicheIndicator?.($("fiche-extra-indicator"), country);
    deps.renderFicheGroups?.($("fiche-extra-groups"), country);
    deps.renderFicheLinks?.($("fiche-extra-links"), country);
    deps.renderFichePoi?.($("fiche-extra-poi"), country);
    ($("fiche-keyinfo") as HTMLTextAreaElement).readOnly = !isAdmin();
    ($("fiche-notes") as HTMLTextAreaElement).readOnly = !isAdmin();
  }
  function closeFiche() {
    flushFicheSave();
    fichePanel.classList.remove("open");
    currentFicheCountry = null;
    deps.onFicheClose?.();
  }
  async function saveFiche() {
    if (!currentFicheCountry) return;
    const session = deps.getSession();
    const status = $("fiche-save-status");
    const country = currentFicheCountry;
    const keyInfo = ($("fiche-keyinfo") as HTMLTextAreaElement).value.trim();
    const notes = ($("fiche-notes") as HTMLTextAreaElement).value.trim();
    if (!session) {
      status.textContent = "Connectez-vous pour enregistrer.";
      return;
    }
    if (!isAdmin()) {
      status.textContent = "Tu n'as pas les droits d'édition sur cet atlas.";
      return;
    }
    status.textContent = "Enregistrement…";
    try {
      await supabase.from("countries").upsert({
        id: country.isoA3,
        name_fr: frenchCountryName(country.name),
        continent: country.continent,
        key_info: keyInfo,
        notes,
        updated_at: new Date().toISOString(),
      });
      status.textContent = "Enregistré ✓";
      setTimeout(() => {
        if (status.textContent === "Enregistré ✓") status.textContent = "";
      }, 2500);
    } catch {
      status.textContent = "Erreur d'enregistrement.";
    }
  }
  function scheduleFicheSave() {
    if (ficheSaveTimer) window.clearTimeout(ficheSaveTimer);
    ficheSaveTimer = window.setTimeout(() => {
      ficheSaveTimer = null;
      saveFiche();
    }, 400);
  }
  function flushFicheSave() {
    if (ficheSaveTimer) {
      window.clearTimeout(ficheSaveTimer);
      ficheSaveTimer = null;
      saveFiche();
    }
  }
  ["fiche-keyinfo", "fiche-notes"].forEach((id) => $(id).addEventListener("input", scheduleFicheSave));
  $("fiche-close").addEventListener("click", closeFiche);
  $("fiche-open-dossier").addEventListener("click", () => {
    if (!currentFicheCountry) return;
    openDossier(currentFicheCountry);
  });

  // Point 4b (2026-10-03) : rafraîchit ce qui est déjà affiché à l'écran
  // (fiche/dossier déjà ouverts) quand le mode lecture global bascule, sans
  // attendre une prochaine ouverture — voir onReadOnlyModeChanged dans
  // main.ts. No-op si rien n'est ouvert.
  function refreshForReadOnlyChange() {
    if (currentFicheCountry) renderLeadersList();
    if (currentOwner) {
      renderDossierSummary();
      renderDossierEntries();
    }
  }

  // Recharge sous-catégories et entrées du dossier plein écran ouvert, puis le
  // ré-affiche — appelé par la frise (src/frise.ts) après avoir créé / modifié
  // des périodes (= sous-catégories) ou une sous-frise. No-op si rien d'ouvert.
  async function refreshCurrentDossier() {
    if (!currentOwner) return;
    await loadSections(currentOwner.type, currentOwner.id);
    await loadEntries(currentOwner.type, currentOwner.id);
    renderDossierSummary();
    renderDossierEntries();
  }

  return {
    openFiche,
    closeFiche,
    refreshCurrentDossier,
    openDossier,
    openGroupDossier,
    openEncyclopedieDossier,
    openMiniDossier,
    revealEntry,
    revealSection,
    refreshForReadOnlyChange,
    // Rattachement bidirectionnel membre d'arbre ↔ fiche/sous-catégorie du
    // même nom (demande de Martin, 2026-10-03) — genealogy.ts l'appelle
    // pour naviguer vers une section/entrée depuis la bannière "Voir la
    // fiche →" de la fiche d'un membre, sans avoir à dupliquer la logique
    // de résolution owner_type → bon dossier (déjà dans resolveLinkTarget).
    openLinkTarget: resolveLinkTarget,
    appliquerReprise,
  };
}
