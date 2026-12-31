// ---------------------------------------------------------------------------
// Groupes géopolitiques — porté de l'artifact source (realistic_final.html) :
// ORG_GROUP_CATEGORIES/ORG_GROUPS_SEED (~3601-3622), loadGroupCategories/
// addGroupCategory/groupCategoryName (~3537-3548, 4374-4402), buildGroupRow/
// renderGroupsPanel/newGroupId/deleteGroup (~8640-8776), renderFicheGroups/
// toggleCountryInGroup (~8801-8879), renderGroupHighlights/gGroups
// (~2835, 8941-8957), et le formulaire d'édition d'un groupe existant
// (nom/couleur/catégorie, ~8378-8383, 8492-8511) + le mode "cliquer un pays
// sur la carte pour l'ajouter/le retirer du groupe" (enterGroupAddMode/
// exitGroupAddMode/resolveEntitySelection, ~8973-9012, 8417-8424) — l'un et
// l'autre vérifiés dans le source : l'artifact garde BEL ET BIEN les deux
// façons d'ajouter un membre en même temps (champ de recherche + clic sur
// la carte), toutes deux portées ci-dessous dans l'éditeur repliable de
// chaque ligne du panneau Groupes (qui tient ici lieu de "fiche groupe",
// l'app n'ayant pas de panneau latéral séparé pour les groupes).
//
// Chaque groupe peut aussi avoir son propre dossier (owner_type='group'),
// réutilisant intégralement src/dossier.ts (bouton "Dossier" sur sa ligne).
// ---------------------------------------------------------------------------

import { peutAgir } from "./modeEdition";
import { fetchAll } from "./fetchAll";
import type { SupabaseClient, Session } from "@supabase/supabase-js";
import * as d3 from "d3";
import { frenchCountryName, flagSvgSpan } from "./countryNames";
import { createGroupDirectory } from "./groupDirectory";
import { familyChoices, groupsPartners, hoverNote, isFullMember, memberCounts, statusNote } from "./groupModel";
import { createGroupHero } from "./groupHero";
import { createGroupFiche } from "./groupFiche";
import { initGroupBackLink, armBackLink } from "./groupBackLink";
import { clearFlags, ensureFlagsLayer, renderFlags, type FlagEntry } from "./groupFlags";
import { createGroupLegend } from "./groupLegend";
import { mainPolygon } from "./groupMarkers";
import {
  BACKDROPS,
  GROUP_STYLES,
  applyBackdrop,
  applyGroupStyle,
  ensureStripePattern,
  hasBackdropChoice,
  readBackdrop,
  readGroupStyle,
  setGroupsActive,
  type GroupStyleId,
} from "./groupStyles";
import { HIDDEN_RANK, usedStatuses, type MemberStatus, type OrgView } from "./groupModel";
import { confirmerSuppression } from "./confirmerSuppression";

export type CountryLite = {
  isoA3: string;
  slug: string;
  name: string;
  continent: string;
  iso2: string | null;
};

type GroupCategory = { id: string; name: string };
type Group = {
  id: string;
  name: string;
  color: string;
  category_id: string | null;
  created_by: string | null;
  members: Set<string>;
  founded_year?: number | null;
  founded_note?: string | null;
  region?: string | null;
  // Statut de chaque pays membre dans l'organisation (groupes_v5) : « Membre », « Pays candidat »…
  status: Map<string, MemberStatus>;
};

const GROUP_CATEGORY_DEFAULTS: { id: string; name: string }[] = [
  { id: "gcat-institutions", name: "Institutions politiques" },
  { id: "gcat-securite", name: "Alliances militaires et sécurité" },
  { id: "gcat-economie", name: "Organisations économiques et commerciales" },
  { id: "gcat-puissances", name: "Puissances et ressources" },
  { id: "gcat-forums", name: "Forums de concertation" },
  { id: "gcat-regional", name: "Organisations régionales et de coopération" },
];

type OrgGroupSeedEntry = {
  id: string;
  name: string;
  color: string;
  categoryId: string;
  members: string[]; // slugs Natural Earth (ex. "france")
  body?: string;
  sources?: { label: string; url: string }[];
};

function normalize(s: string): string {
  return (s || "")
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase();
}

export function initGroupsSystem(deps: {
  supabase: SupabaseClient;
  getSession: () => Session | null;
  getProfile: () => { id: string; role: string } | null;
  getAllCountries: () => CountryLite[];
  // Calque D3 sur lequel dessiner les contours des pays membres des groupes
  // visibles — même principe que gGroups dans l'artifact (contours colorés,
  // superposés à gLand, recalculés à chaque zoom/déplacement).
  gGroupsLayer: d3.Selection<SVGGElement, unknown, HTMLElement | null, unknown>;
  geoPath: (f: GeoJSON.GeoJSON) => string | null;
  /** Cadre en pixels [[x0,y0],[x1,y1]] d'un objet géographique (pour caler les drapeaux). */
  geoPathBounds?: (f: GeoJSON.GeoJSON) => [[number, number], [number, number]];
  getFeatureByIsoA3: () => Map<string, GeoJSON.Feature>;
  openGroupDossier: (id: string, name: string, color: string) => void;
  // Cadre la carte sur des pays (à l'ouverture de la fiche d'une organisation).
  // `core` = pays du statut principal (membres) ; `all` = tous les statuts. Voir fitToCountries dans main.ts.
  fitToCountries?: (core: string[], all: string[]) => void;
  /** Ouvre la fiche (panneau latéral) d'un pays à partir de son code ISO A3. */
  openCountryFiche?: (iso3: string) => void;
  onVisibleGroupsChanged?: () => void;
  // Bascule la classe CSS de curseur sur la carte pendant le mode "cliquer
  // un pays sur la carte pour l'ajouter" — porté de
  // stage.classList.add/remove('group-add-cursor') (~8992/9003).
  setMapAddCursor?: (active: boolean) => void;
  // Coordination avec le mode "création de lien" (src/links.ts) — porté de
  // enterGroupAddMode() qui appelle exitLinkMode() en tout premier (~8984) :
  // un seul mode "clic sur la carte" actif à la fois.
  onBeforeMapAddMode?: () => void;
  // Fermeture de l'éditeur d'un groupe (repli de la ligne, ~8408 côté fiche
  // pays) — utilisé par src/links.ts pour effacer le tracé de ses liens sur
  // la carte quand l'éditeur qui les affichait se referme.
  onEditorClosed?: (groupId: string) => void;
  // Sélection d'un groupe comme extrémité d'un lien en cours de création
  // (src/links.ts) — porté de resolveEntitySelection() (~8417-8441), qui
  // consomme le clic sur un élément « liable » (pays OU groupe) plutôt que
  // d'ouvrir sa fiche/son dossier tant qu'un lien est en attente. Renvoie
  // true si le clic a été consommé.
  resolveGroupClickForLink?: (id: string, name: string) => boolean;
  // Widget "Liens" (src/links.ts), injecté dans l'éditeur repliable d'un
  // groupe — même principe que renderFicheGroups côté fiche pays.
  renderGroupLinks?: (container: HTMLElement, groupId: string, name: string) => void;
}) {
  const { supabase } = deps;

  // --- DOM ------------------------------------------------------------------
  const root = document.createElement("div");
  root.innerHTML = `
    <div id="groups-panel" class="panel side-panel">
      <button class="close-x" id="groups-close" aria-label="Fermer">&times;</button>
      <h2>Organisations</h2>
      <div id="groups-list"></div>
      <details class="groups-new edit-control gd-new">
        <summary>Ajouter une organisation</summary>
        <input type="text" id="group-new-name" placeholder="Nom (ex. UE, OPEP...)">
        <input type="color" id="group-new-color" value="#e8b34a" title="Couleur de l'organisation">
        <select id="group-new-category"><option value="">— aucune famille —</option></select>
        <button id="group-new-add" class="btn-small">&#43; Ajouter</button>
        <div id="group-new-status" class="muted" style="min-height:14px;margin-top:4px;"></div>
      </details>
    </div>
  `;
  const legendHost = document.createElement("div");
  legendHost.id = "group-legend";
  legendHost.className = "group-legend";
  legendHost.hidden = true;
  legendHost.setAttribute("aria-label", "Légende des organisations surlignées");
  root.appendChild(legendHost);
  while (root.firstChild) document.body.appendChild(root.firstChild);
  const legend = createGroupLegend(
    legendHost,
    (id) => {
      setHighlighted(id, false);
      if ($("groups-panel").classList.contains("open")) renderGroupsPanel();
    },
    () => {
      clearHighlights();
      if ($("groups-panel").classList.contains("open")) renderGroupsPanel();
    },
  );
  const $ = <T extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id) as T;
  const banner = document.getElementById("link-banner");
  function showBanner(text: string) {
    if (!banner) return;
    banner.textContent = text;
    banner.classList.add("open");
  }
  function hideBanner() {
    banner?.classList.remove("open");
  }

  const groupCategoryDocs = new Map<string, GroupCategory>();
  const groupDocs = new Map<string, Group>();
  const visibleGroups = new Set<string>();
  let expandedGroupId: string | null = null;
  // Statut donné aux pays que l'on ajoute à une organisation (choisi dans l'éditeur ; par défaut le premier statut).
  const newMemberStatus = new Map<string, MemberStatus>();

  // -------------------------------------------------------------------------
  // Mode "Ajouter pays sur la carte" (édition d'un groupe) — porté de
  // enterGroupAddMode/exitGroupAddMode/resolveEntitySelection (~8973-9012,
  // 8417-8424) : une fois activé pour un groupe, cliquer un pays SUR LA
  // CARTE l'ajoute (ou le retire, s'il est déjà membre) de ce groupe, au
  // lieu d'ouvrir sa fiche/son dossier. On en sort via le bouton (bascule),
  // Échap, ou la fermeture de l'éditeur de ce groupe.
  // -------------------------------------------------------------------------
  let mapAddModeGroupId: string | null = null;

  function enterMapAddMode(groupId: string) {
    deps.onBeforeMapAddMode?.();
    mapAddModeGroupId = groupId;
    deps.setMapAddCursor?.(true);
    const gr = groupDocs.get(groupId);
    showBanner(
      'Cliquez des pays sur la carte pour les ajouter (ou les retirer) de « ' + ((gr && gr.name) || groupId) + ' ». Échap pour arrêter.'
    );
    renderGroupsPanel();
  }
  function exitMapAddMode() {
    if (!mapAddModeGroupId) return;
    mapAddModeGroupId = null;
    deps.setMapAddCursor?.(false);
    hideBanner();
    renderGroupsPanel();
  }
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && mapAddModeGroupId) exitMapAddMode();
  });

  // Retour de Martin (2026-10-03, point 4a/4b) : seul un compte au rôle
  // "admin" peut éditer (voir supabase/schema_v13.sql pour le pendant
  // policies RLS), et même un admin n'édite plus si le mode lecture
  // GLOBAL (point 4b, bouton en haut de la page) est actif — voir
  // document.body.classList "read-only-mode", posée par main.ts.
  function isAdmin(): boolean {
    return peutAgir(deps.getProfile()?.role, "structure"); // les groupes et leurs membres = structure : administrateur (acces_v6)
  }
  function canModify(_row: { created_by: string | null }): boolean {
    return isAdmin();
  }

  // -------------------------------------------------------------------------
  // Chargement
  // -------------------------------------------------------------------------
  async function loadGroupCategories() {
    const { data } = await supabase.from("group_categories").select("id, name");
    groupCategoryDocs.clear();
    (data || []).forEach((row) => groupCategoryDocs.set(row.id, row as GroupCategory));
  }
  function groupCategoryName(id: string | null): string | null {
    if (!id) return null;
    const cat = groupCategoryDocs.get(id);
    return cat ? cat.name : null;
  }
  // Nouvelle catégorie de groupes créée depuis l'éditeur d'un groupe — porté
  // de addGroupCategory() (~4374-4383).
  async function addGroupCategory(name: string): Promise<string | null> {
    const session = deps.getSession();
    if (!session) return null;
    const id = "gcat-" + Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 8);
    groupCategoryDocs.set(id, { id, name });
    try {
      await supabase.from("group_categories").insert({ id, name, created_by: session.user.id });
    } catch {
      /* best-effort : la catégorie reste utilisable pour la session en cours */
    }
    return id;
  }
  async function loadGroups() {
    const [{ data: groupRows }, { data: memberRows }] = await Promise.all([
      supabase.from("groups").select("id, name, color, category_id, created_by, kind, founded_year, founded_note, region"),
      fetchAll<{ group_id: string; country_id: string; status: string | null; status_rank: number | null }>((a, b) => supabase.from("group_members").select("group_id, country_id, status, status_rank").order("group_id").order("country_id").range(a, b)),
    ]);
    groupDocs.clear();
    (groupRows || []).forEach((row) => {
      // Seules les organisations s'affichent : les listes thématiques et les anciens sous-groupes fondus sont mis de côté (groupes_v5).
      if (row.kind && row.kind !== "organisation") return;
      groupDocs.set(row.id, {
        id: row.id,
        name: row.name,
        color: row.color || "#e8b34a",
        category_id: row.category_id,
        created_by: row.created_by,
        founded_year: row.founded_year,
        founded_note: row.founded_note,
        region: row.region,
        members: new Set(),
        status: new Map(),
      });
    });
    (memberRows || []).forEach((row) => {
      const g = groupDocs.get(row.group_id);
      const rank = row.status_rank ?? 0;
      if (!g || rank >= HIDDEN_RANK) return;
      g.members.add(row.country_id);
      g.status.set(row.country_id, { label: row.status || "Membre", rank });
    });
  }

  // -------------------------------------------------------------------------
  // Semis initial (une seule fois) — porté de seedOrgGroups() : 4 catégories
  // + 14 groupes institutionnels/géopolitiques sourcés, chacun avec une
  // entrée "texte" dans son propre dossier reprenant le corps/les sources
  // documentés dans l'artifact.
  // -------------------------------------------------------------------------
  async function ensureSeed() {
    const { count } = await supabase.from("groups").select("id", { count: "exact", head: true });
    if (count && count > 0) return;
    const session = deps.getSession();
    if (!session) return;
    try {
      const seedRes = await fetch(import.meta.env.BASE_URL + "data/raw/ORG_GROUPS_SEED.json");
      const seed: OrgGroupSeedEntry[] = await seedRes.json();
      const slugToIsoA3 = new Map<string, string>();
      deps.getAllCountries().forEach((c) => slugToIsoA3.set(c.slug, c.isoA3));

      await supabase.from("group_categories").insert(
        GROUP_CATEGORY_DEFAULTS.map((c) => ({ id: c.id, name: c.name, created_by: session.user.id }))
      );
      for (const gDef of seed) {
        const { error: gErr } = await supabase.from("groups").insert({
          id: gDef.id,
          name: gDef.name,
          color: gDef.color,
          category_id: gDef.categoryId,
          created_by: session.user.id,
        });
        if (gErr) continue;
        const memberIsoA3 = gDef.members.map((slug) => slugToIsoA3.get(slug)).filter((x): x is string => !!x);
        for (const iso3 of memberIsoA3) await ensureCountryRow(iso3);
        if (memberIsoA3.length) {
          await supabase.from("group_members").insert(memberIsoA3.map((country_id) => ({ group_id: gDef.id, country_id })));
        }
        if (gDef.body) {
          await supabase.from("dossier_entries").insert({
            owner_type: "group",
            owner_id: gDef.id,
            type: "text",
            title: gDef.name,
            body_html: gDef.body,
            sources: gDef.sources || [],
            tags: ["Sourcé"],
            status: "published",
            created_by: session.user.id,
          });
        }
      }
    } catch {
      /* best-effort : en cas d'échec partiel, on retentera (count === 0) à la prochaine ouverture */
    }
  }

  // Un membre de groupe référence public.countries(id) — on garantit qu'une
  // ligne minimale existe avant l'insertion (la plupart des pays n'ont pas
  // encore de ligne dans `countries`, créée seulement à la première
  // sauvegarde de leur fiche).
  async function ensureCountryRow(isoA3: string) {
    const c = deps.getAllCountries().find((x) => x.isoA3 === isoA3);
    try {
      await supabase
        .from("countries")
        .upsert({ id: isoA3, name_fr: c ? frenchCountryName(c.name) : isoA3, continent: c?.continent || null }, { onConflict: "id", ignoreDuplicates: true });
    } catch {
      /* best-effort */
    }
  }

  // -------------------------------------------------------------------------
  // Panneau Groupes
  // -------------------------------------------------------------------------
  const usedFamilies = () => new Set(Array.from(groupDocs.values(), (g) => g.category_id || ""));

  function populateNewGroupCategorySelect() {
    const sel = $("group-new-category") as HTMLSelectElement;
    const prev = sel.value;
    sel.innerHTML = '<option value="">— aucune catégorie —</option>';
    familyChoices(groupCategoryDocs, usedFamilies())
      .forEach(([id, cat]) => {
        const opt = document.createElement("option");
        opt.value = id;
        opt.textContent = cat.name;
        sel.appendChild(opt);
      });
    sel.value = groupCategoryDocs.has(prev) ? prev : "";
  }

  // Sauvegarde différée (nom/couleur/catégorie) — même principe que
  // scheduleFicheSave() (~8572-8576, 400 ms de silence après la dernière
  // frappe/changement avant l'écriture).
  const saveMetaTimers = new Map<string, number>();
  function saveGroupMeta(groupId: string) {
    const existing = saveMetaTimers.get(groupId);
    if (existing) window.clearTimeout(existing);
    saveMetaTimers.set(
      groupId,
      window.setTimeout(async () => {
        saveMetaTimers.delete(groupId);
        const gr = groupDocs.get(groupId);
        if (!gr) return;
        try {
          await supabase.from("groups").update({ name: gr.name, color: gr.color, category_id: gr.category_id }).eq("id", groupId);
        } catch {
          /* best-effort */
        }
      }, 400)
    );
  }

  function populateGroupCategorySelect(sel: HTMLSelectElement, selectedId: string | null) {
    sel.innerHTML = '<option value="">— aucune —</option>';
    familyChoices(groupCategoryDocs, usedFamilies())
      .forEach(([id, cat]) => {
        const opt = document.createElement("option");
        opt.value = id;
        opt.textContent = cat.name;
        sel.appendChild(opt);
      });
    sel.value = selectedId && groupCategoryDocs.has(selectedId) ? selectedId : "";
  }

  // Éditeur repliable d'un groupe existant — porté à la fois du formulaire
  // "fiche groupe" (nom/couleur/catégorie, ~1684-1694, 8378-8383, 8492-8511)
  // et de la gestion de ses membres (recherche + clic sur la carte,
  // ~1696-1700, 8881-9012).
  function renderGroupEditor(container: HTMLElement, groupId: string) {
    const gr = groupDocs.get(groupId);
    if (!gr) return;

    // --- Nom / couleur / catégorie -----------------------------------------
    const metaRow = document.createElement("div");
    metaRow.className = "group-editor-meta";
    const colorInput = document.createElement("input");
    colorInput.type = "color";
    colorInput.value = gr.color || "#e8b34a";
    colorInput.title = "Couleur du groupe";
    const nameInput = document.createElement("input");
    nameInput.type = "text";
    nameInput.value = gr.name || "";
    nameInput.placeholder = "Nom du groupe";
    const catSelect = document.createElement("select");
    populateGroupCategorySelect(catSelect, gr.category_id);
    const catNewBtn = document.createElement("button");
    catNewBtn.type = "button";
    catNewBtn.className = "btn-small";
    catNewBtn.title = "Nouvelle catégorie de groupes";
    catNewBtn.textContent = "+ nouvelle";
    const editable = canModify(gr);
    colorInput.disabled = nameInput.disabled = catSelect.disabled = catNewBtn.disabled = !editable;
    colorInput.addEventListener("input", () => {
      gr.color = colorInput.value;
      renderGroupsPanel();
      renderGroupHighlights();
      saveGroupMeta(groupId);
    });
    nameInput.addEventListener("input", () => {
      gr.name = nameInput.value;
      saveGroupMeta(groupId);
    });
    nameInput.addEventListener("blur", () => renderGroupsPanel());
    catSelect.addEventListener("change", () => {
      gr.category_id = catSelect.value || null;
      renderGroupsPanel();
      saveGroupMeta(groupId);
    });
    catNewBtn.addEventListener("click", async () => {
      // eslint-disable-next-line no-alert
      const name = (window.prompt("Nom de la nouvelle catégorie de groupes :") || "").trim();
      if (!name) return;
      const id = await addGroupCategory(name);
      gr.category_id = id;
      renderGroupsPanel();
      saveGroupMeta(groupId);
    });
    const nameLabel = document.createElement("label");
    nameLabel.className = "field-label";
    nameLabel.textContent = "Couleur & nom";
    const catLabel = document.createElement("label");
    catLabel.className = "field-label";
    catLabel.textContent = "Famille";
    metaRow.appendChild(nameLabel);
    const colorNameRow = document.createElement("div");
    colorNameRow.style.display = "flex";
    colorNameRow.style.gap = "6px";
    colorNameRow.appendChild(colorInput);
    colorNameRow.appendChild(nameInput);
    metaRow.appendChild(colorNameRow);
    metaRow.appendChild(catLabel);
    const catRow = document.createElement("div");
    catRow.style.display = "flex";
    catRow.style.gap = "6px";
    catRow.style.alignItems = "center";
    catSelect.style.flex = "1";
    catRow.appendChild(catSelect);
    catRow.appendChild(catNewBtn);
    metaRow.appendChild(catRow);
    container.appendChild(metaRow);

    // --- Membres -------------------------------------------------------------
    const membersLabel = document.createElement("label");
    membersLabel.className = "field-label";
    membersLabel.textContent = "Membres";
    container.appendChild(membersLabel);
    const chips = document.createElement("div");
    chips.className = "group-members-list";
    gr.members.forEach((iso3) => {
      const c = deps.getAllCountries().find((x) => x.isoA3 === iso3);
      const chip = document.createElement("span");
      chip.className = "member-chip";
      chip.title = gr.status.get(iso3)?.label || "Membre";
      if (c) {
        const flagNode = flagSvgSpan(c.slug, c.iso2);
        if (flagNode) chip.appendChild(flagNode);
        chip.appendChild(document.createTextNode((flagNode ? " " : "") + frenchCountryName(c.name)));
      } else {
        chip.appendChild(document.createTextNode(iso3));
      }
      if (editable) {
        const rm = document.createElement("button");
        rm.type = "button";
        rm.className = "edit-control";
        rm.textContent = "×";
        rm.title = "Retirer du groupe";
        rm.addEventListener("click", async () => {
          await toggleMember(groupId, iso3, false);
        });
        chip.appendChild(rm);
      }
      chips.appendChild(chip);
    });
    container.appendChild(chips);

    // Mode "cliquer un pays sur la carte" — porté de #fiche-group-map-add
    // (~1698, 8981-9011). Point 4a (2026-10-03) : n'existait pas gaté du
    // tout — un visiteur non-admin pouvait ajouter des pays à un groupe.
    // Rendu uniquement si `editable` (calculé plus haut à partir de
    // canModify(gr)).
    // Statut donné aux pays ajoutés (Membre, Pays candidat…) — les statuts déjà utilisés dans cette organisation.
    if (editable) {
      const stLabel = document.createElement("label");
      stLabel.className = "field-label";
      stLabel.textContent = "Statut des pays que vous ajoutez";
      const stSel = document.createElement("select");
      stSel.className = "edit-control";
      const opts = usedStatuses(gr.status);
      opts.forEach((o) => {
        const opt = document.createElement("option");
        opt.value = o.label;
        opt.textContent = o.label;
        stSel.appendChild(opt);
      });
      const cur = newMemberStatus.get(groupId);
      stSel.value = cur && opts.some((o) => o.label === cur.label) ? cur.label : opts[0].label;
      newMemberStatus.set(groupId, opts.find((o) => o.label === stSel.value) || opts[0]);
      stSel.addEventListener("change", () => newMemberStatus.set(groupId, opts.find((o) => o.label === stSel.value) || opts[0]));
      container.appendChild(stLabel);
      container.appendChild(stSel);
    }
    const mapAddBtn = document.createElement("button");
    mapAddBtn.type = "button";
    mapAddBtn.className = "btn-small edit-control" + (mapAddModeGroupId === groupId ? " active-mode" : "");
    mapAddBtn.style.marginBottom = "8px";
    mapAddBtn.textContent =
      mapAddModeGroupId === groupId ? "Terminé (cliquez des pays sur la carte)" : "\u{1F5FA} Ajouter pays sur la carte";
    mapAddBtn.addEventListener("click", () => {
      if (mapAddModeGroupId === groupId) exitMapAddMode();
      else enterMapAddMode(groupId);
    });
    if (editable) container.appendChild(mapAddBtn);

    const input = document.createElement("input");
    input.type = "text";
    input.className = "edit-control";
    input.placeholder = "…ou rechercher un pays par nom";
    input.autocomplete = "off";
    if (editable) container.appendChild(input);
    const results = document.createElement("div");
    results.id = "group-add-results-" + groupId;
    if (editable) container.appendChild(results);
    input.addEventListener("input", () => {
      const q = normalize(input.value.trim());
      results.innerHTML = "";
      if (!q) return;
      const matches = deps
        .getAllCountries()
        .filter((c) => !gr.members.has(c.isoA3) && normalize(frenchCountryName(c.name)).includes(q))
        .slice(0, 8);
      matches.forEach((c) => {
        const btn = document.createElement("button");
        btn.type = "button";
        const flagNode = flagSvgSpan(c.slug, c.iso2);
        if (flagNode) btn.appendChild(flagNode);
        btn.appendChild(document.createTextNode((flagNode ? " " : "") + frenchCountryName(c.name)));
        btn.addEventListener("click", () => {
          toggleMember(groupId, c.isoA3, true);
          input.value = "";
          results.innerHTML = "";
        });
        results.appendChild(btn);
      });
    });

    // --- Liens (src/links.ts) -------------------------------------------
    // Même widget que celui injecté dans la fiche pays (deps.renderGroupLinks),
    // porté du bloc "Liens" de la fiche unifiée de l'artifact (~1730-1747),
    // les groupes faisant partie de LINKABLE_KINDS au même titre que les pays.
    const linksHost = document.createElement("div");
    container.appendChild(linksHost);
    deps.renderGroupLinks?.(linksHost, groupId, gr.name || groupId);
  }

  // Panneau en annuaire (src/groupDirectory.ts) : ce fichier ne fournit que les données et les actions.
  const FAMILY_ORDER = ["gfam-securite", "gfam-onu", "gfam-regions", "gfam-puissances", "gfam-economie", "gfam-culture"];
  function orgViews(): OrgView[] {
    return Array.from(groupDocs.values()).map((gr) => ({
      id: gr.id,
      name: gr.name,
      color: gr.color,
      familyId: gr.category_id,
      members: gr.status,
      foundedYear: gr.founded_year,
      foundedNote: gr.founded_note,
      region: gr.region,
    }));
  }
  function countryInfo(iso3: string) {
    const c = deps.getAllCountries().find((x) => x.isoA3 === iso3);
    return c ? { name: frenchCountryName(c.name), slug: c.slug, iso2: c.iso2 } : null;
  }
  // Les organisations s'ajoutent les unes aux autres sur la carte (Martin, 2026-12-31). Seule exception : celle
  // montrée en ouvrant simplement sa page cède la place à la suivante, pour ne pas les empiler sans le vouloir.
  let previewId: string | null = null;
  function redrawMap() {
    renderGroupHighlights();
    deps.onVisibleGroupsChanged?.();
  }
  // Choix explicite (œil, « Voir sur la carte », ×) : tout ce qui est affiché est désormais gardé.
  function setHighlighted(id: string, on: boolean) {
    previewId = null;
    // Rien à colorier pour un organisme sans États membres (ex. UNICEF) : pas d'entrée en légende.
    if (on && groupDocs.get(id)?.members.size !== 0) visibleGroups.add(id);
    else visibleGroups.delete(id);
    redrawMap();
  }
  function previewOnMap(id: string) {
    if (visibleGroups.has(id) || !groupDocs.get(id)?.members.size) return;
    if (previewId) visibleGroups.delete(previewId);
    previewId = id;
    visibleGroups.add(id);
    redrawMap();
  }
  function clearHighlights() {
    previewId = null;
    visibleGroups.clear();
    redrawMap();
  }
  function toggleEditor(id: string) {
    if (expandedGroupId === id) {
      expandedGroupId = null;
      if (mapAddModeGroupId === id) exitMapAddMode();
      deps.onEditorClosed?.(id);
    } else {
      if (mapAddModeGroupId && mapAddModeGroupId !== id) exitMapAddMode();
      expandedGroupId = id;
    }
    renderGroupsPanel();
  }
  // Cadre la carte sur l'organisation (tous ses membres visibles, centrés si possible).
  function focusOrg(id: string) {
    const gr = groupDocs.get(id);
    if (!gr) return;
    const all = Array.from(gr.members);
    const core = all.filter((iso) => (gr.status.get(iso)?.rank ?? 0) === 0);
    deps.fitToCountries?.(core.length ? core : all, all);
  }
  const directory = createGroupDirectory($("groups-list"), {
    getOrgs: orgViews,
    familyName: groupCategoryName,
    familyOrder: FAMILY_ORDER,
    country: countryInfo,
    isHighlighted: (id) => visibleGroups.has(id),
    setHighlighted,
    previewOnMap,
    focusOrg,
    clearHighlights,
    highlightedCount: () => visibleGroups.size,
    openDossier: (id) => {
      const gr = groupDocs.get(id);
      if (!gr) return;
      if (deps.resolveGroupClickForLink?.(id, gr.name || id)) return;
      deps.openGroupDossier(id, gr.name || id, gr.color);
    },
    canEdit: () => isAdmin(),
    editingId: () => expandedGroupId,
    toggleEditor,
    renderEditor: renderGroupEditor,
    deleteOrg: (id) => deleteGroup(id),
    styles: GROUP_STYLES,
    currentStyle: () => readGroupStyle(),
    setStyle: (id: GroupStyleId) => {
      applyGroupStyle(id);
      renderGroupHighlights();
      renderGroupsPanel();
    },
    backdrops: BACKDROPS,
    currentBackdrop: () => (hasBackdropChoice(readGroupStyle()) ? readBackdrop() : null),
    setBackdrop: (id) => {
      applyBackdrop(id);
      renderGroupsPanel();
    },
  });
  const hero = createGroupHero({
    getOrg: (id) => orgViews().find((o) => o.id === id) || null,
    familyName: groupCategoryName,
    country: countryInfo,
    setHighlighted,
    focus: focusOrg,
  });

  const ficheOrg = createGroupFiche({
    getOrg: (id) => orgViews().find((o) => o.id === id) || null,
    familyName: groupCategoryName,
    country: countryInfo,
    setHighlighted,
    focus: focusOrg,
    openDossier: (id) => {
      const gr = groupDocs.get(id);
      if (gr) deps.openGroupDossier(id, gr.name || id, gr.color);
    },
    openCountry: (iso3) => deps.openCountryFiche?.(iso3),
    openMemberCountry: (orgId, iso3) => {
      armBackLink(orgId, () => ficheOrg.open(orgId));
      deps.openCountryFiche?.(iso3);
    },
  });

  function renderGroupsPanel() {
    directory.render();
  }

  // Fiche d'un pays ouverte depuis une organisation : bouton « ← Retour à <organisation> » (src/groupBackLink.ts).
  // Carte allégée tant que le panneau Groupes ou la petite fiche d'organisation est ouvert (voir groups.css).
  const focusPanels = ["groups-panel", "group-fiche-panel"].map((id) => document.getElementById(id)).filter((p): p is HTMLElement => !!p);
  const syncFocus = () => document.body.classList.toggle("groups-focus", focusPanels.some((p) => p.classList.contains("open")));
  focusPanels.forEach((p) => new MutationObserver(syncFocus).observe(p, { attributes: true, attributeFilter: ["class"] }));
  syncFocus();

  initGroupBackLink({
    selectedOrg: () => directory.selected(),
    orgName: (id) => groupDocs.get(id)?.name || null,
    reopenOrg: (id) => {
      $("groups-panel").classList.add("open");
      directory.select(id);
    },
  });

  function newGroupId(): string {
    return "grp-" + Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 8);
  }

  // Appelé par main.ts au clic sur un pays de la carte, AVANT d'ouvrir sa
  // fiche/son dossier — porté de resolveEntitySelection() (~8417-8424) :
  // si le mode "ajouter sur la carte" est actif, le clic bascule
  // l'appartenance du pays au groupe édité et n'ouvre PAS sa fiche.
  function handleMapCountryClick(iso3: string): boolean {
    if (!mapAddModeGroupId) return false;
    const gr = groupDocs.get(mapAddModeGroupId);
    if (!gr) {
      exitMapAddMode();
      return false;
    }
    toggleMember(mapAddModeGroupId, iso3, !gr.members.has(iso3));
    return true;
  }

  async function toggleMember(groupId: string, iso3: string, add: boolean) {
    if (!add && !(await confirmerSuppression({ titre: "Retirer ce pays de « " + (groupDocs.get(groupId)?.name ?? "l’organisation") + " » ?", details: "Son statut de membre est effacé. Le pays et l’organisation restent.", retrait: true }))) return;
    const gr = groupDocs.get(groupId);
    if (!gr || !canModify(gr)) return;
    const st = newMemberStatus.get(groupId) || usedStatuses(gr.status)[0];
    if (add) {
      gr.members.add(iso3);
      gr.status.set(iso3, st);
    } else {
      gr.members.delete(iso3);
      gr.status.delete(iso3);
    }
    renderGroupsPanel();
    renderGroupHighlights();
    try {
      if (add) {
        await ensureCountryRow(iso3);
        await supabase.from("group_members").insert({ group_id: groupId, country_id: iso3, status: st.label, status_rank: st.rank });
      } else {
        await supabase.from("group_members").delete().eq("group_id", groupId).eq("country_id", iso3);
      }
    } catch {
      /* best-effort : le retrait/ajout reste actif pour la session en cours */
    }
  }

  async function deleteGroup(id: string) {
    // eslint-disable-next-line no-alert
    if (!(await confirmerSuppression({ titre: "Supprimer l’organisation « " + (groupDocs.get(id)?.name ?? "") + " » ?", details: "La liste de ses pays membres est supprimée avec elle. Les pays eux-mêmes ne changent pas." }))) return;
    groupDocs.delete(id);
    visibleGroups.delete(id);
    if (expandedGroupId === id) expandedGroupId = null;
    if (mapAddModeGroupId === id) exitMapAddMode();
    renderGroupsPanel();
    renderGroupHighlights();
    try {
      await supabase.from("groups").delete().eq("id", id);
    } catch {
      /* ignore */
    }
  }

  $("groups-close").addEventListener("click", () => $("groups-panel").classList.remove("open"));
  $("group-new-add").addEventListener("click", async () => {
    const nameInput = $("group-new-name") as HTMLInputElement;
    const colorInput = $("group-new-color") as HTMLInputElement;
    const catSelect = $("group-new-category") as HTMLSelectElement;
    const status = $("group-new-status");
    const name = nameInput.value.trim();
    if (!name) return;
    const session = deps.getSession();
    if (!session) {
      status.textContent = "Connectez-vous pour créer un groupe.";
      return;
    }
    if (!isAdmin()) {
      status.textContent = "Tu n'as pas les droits d'édition sur cet atlas.";
      return;
    }
    const color = colorInput.value || "#e8b34a";
    const categoryId = catSelect.value || null;
    const id = newGroupId();
    groupDocs.set(id, { id, name, color, category_id: categoryId, created_by: session.user.id, members: new Set(), status: new Map() });
    visibleGroups.add(id);
    nameInput.value = "";
    renderGroupsPanel();
    status.textContent = "Enregistrement…";
    try {
      await supabase.from("groups").insert({ id, name, color, category_id: categoryId, created_by: session.user.id });
      status.textContent = "";
    } catch {
      status.textContent = "Non sauvegardé — réessayez plus tard (le groupe reste utilisable dans cette session).";
    }
  });

  // -------------------------------------------------------------------------
  // Calque carte — porté de renderGroupHighlights()/gGroups (~8941-8957).
  // -------------------------------------------------------------------------
  function renderGroupHighlights() {
    type Item = { id: string; iso3: string; color: string; rank: number; slot: number; slots: number; feature: GeoJSON.Feature };
    const byIso = deps.getFeatureByIsoA3();
    const style = document.body.dataset.groupStyle;
    const items: Item[] = [];
    const perCountry = new Map<string, number>(); // nombre d'organisations surlignées par pays
    const visibleOrgs: { id: string; name: string; color: string; members: Map<string, MemberStatus> }[] = [];
    groupDocs.forEach((gr, id) => {
      if (!visibleGroups.has(id)) return;
      visibleOrgs.push({ id, name: gr.name || id, color: gr.color || "#e8b34a", members: gr.status });
      const partners = groupsPartners(gr.status);
      gr.members.forEach((iso3) => {
        const f = byIso.get(iso3);
        if (!f) return;
        const slot = perCountry.get(iso3) ?? 0;
        perCountry.set(iso3, slot + 1);
        const st = gr.status.get(iso3);
        const rank = st && partners && !isFullMember(st) ? 1 : st?.rank ?? 0;
        items.push({ id: id + "__" + iso3, iso3, color: gr.color || "#e8b34a", rank, slot, slots: 0, feature: f });
      });
    });
    items.forEach((it) => (it.slots = perCountry.get(it.iso3) ?? 1));
    setGroupsActive(items.length > 0);
    legend.render(visibleOrgs, items.some((it) => it.slot > 0));
    // Aspect « Drapeaux » : chaque pays est rempli par son drapeau, cadré sur son plus grand morceau (src/groupFlags.ts).
    // Le contour (dessiné ensuite) a la couleur de l'organisation ; un pays dans plusieurs organisations a un contour par organisation.
    const outlines = deps.gGroupsLayer.node();
    if (outlines) {
      const flagsLayer = ensureFlagsLayer(outlines);
      if (style === "drapeaux") {
        const entries: FlagEntry[] = [];
        const seen = new Set<string>();
        // Si un pays est à la fois membre et partenaire (cas rare), le statut le plus central l'emporte.
        const best = new Map<string, Item>();
        items.forEach((it) => {
          const cur = best.get(it.iso3);
          if (!cur || it.rank < cur.rank) best.set(it.iso3, it);
        });
        best.forEach((it) => {
          if (seen.has(it.iso3)) return;
          seen.add(it.iso3);
          const info = countryInfo(it.iso3);
          const b = deps.geoPathBounds?.(mainPolygon(it.feature, it.iso3) as unknown as GeoJSON.GeoJSON);
          if (!info || !b) return;
          entries.push({
            iso3: it.iso3,
            slug: info.slug,
            iso2: info.iso2,
            d: deps.geoPath(it.feature as unknown as GeoJSON.GeoJSON) || "",
            box: { x: b[0][0], y: b[0][1], w: b[1][0] - b[0][0], h: b[1][1] - b[0][1] },
            faded: it.rank > 0,
          });
        });
        renderFlags(flagsLayer, entries);
      } else {
        clearFlags(flagsLayer);
      }
    }
    deps.gGroupsLayer
      .selectAll<SVGPathElement, Item>("path")
      .data(items, (d) => d.id)
      .join("path")
      .attr(
        "class",
        (d) =>
          "group-highlight" +
          (d.rank > 0 ? " group-highlight-near" : "") +
          (d.rank > 1 ? " group-highlight-near2" : "") +
          (d.slot > 0 ? " group-highlight-extra" : ""),
      )
      .attr("d", (d) => deps.geoPath(d.feature as unknown as GeoJSON.GeoJSON) || "")
      .style("--gc", (d) => d.color)
      // Largeur de la bande de contour (drapeaux) : la première organisation est la plus large, la dernière la plus fine.
      .style("--band", (d) => String(2 + (d.slots - d.slot - 1) * 3.2 + 0.6))
      // Pays dans plusieurs organisations (hors Drapeaux) : la première donne l'aplat, chacune des suivantes ajoute ses rayures.
      .style("fill", (d) => (d.slot > 0 && style !== "drapeaux" ? ensureStripePattern(deps.gGroupsLayer.node()?.ownerSVGElement ?? null, d.color) : null));
  }

  // -------------------------------------------------------------------------
  // Widget "Groupes" injecté dans la fiche pays (deps.renderFicheGroups de
  // dossier.ts) — porté de renderFicheGroups()/toggleCountryInGroup()
  // (~8801-8879), sans le repli/dépli séparé (toujours visible ici, la
  // fiche étant déjà scrollable) ni le mode "ajouter sur la carte".
  // -------------------------------------------------------------------------
  function renderFicheGroupsWidget(container: HTMLElement, country: { isoA3: string }) {
    container.innerHTML = "";
    const label = document.createElement("label");
    label.className = "field-label";
    label.textContent = "Groupes";
    container.appendChild(label);
    const chipsWrap = document.createElement("div");
    chipsWrap.className = "fiche-groups";
    const memberOf: [string, Group][] = [];
    groupDocs.forEach((gr, id) => {
      if (gr.members.has(country.isoA3)) memberOf.push([id, gr]);
    });
    memberOf.forEach(([id, gr]) => {
      // Bug signalé par Martin, 2026-10-16 : "sur la fiche d'un pays, je ne
      // peux pas cliquer sur un groupe ici pour ouvrir sa fiche" — ce chip
      // n'avait qu'un bouton "×" (retirer du groupe), jamais de clic pour
      // l'ouvrir, contrairement au nom de groupe dans le panneau Groupes
      // (.group-name ci-dessus, qui fait déjà exactement ça). Le chip
      // entier devient cliquable ; le bouton "×" reste cliquable à part
      // (stopPropagation) pour ne pas ouvrir le dossier en même temps qu'on
      // retire le pays du groupe.
      // span (pas <button>) : un bouton "×" imbriqué juste en dessous serait
      // un bouton DANS un bouton, invalide en HTML — même choix que
      // .group-name ci-dessus (span + cursor:pointer, pas un <button>).
      const chip = document.createElement("span");
      chip.className = "member-chip member-chip-clickable";
      chip.title = "Voir les membres de cette organisation";
      chip.addEventListener("click", () => {
        // Mode « lier » (liens entre entités) : le clic garde son sens d'origine.
        if (deps.resolveGroupClickForLink?.(id, gr.name || id)) return;
        const info = countryInfo(country.isoA3);
        ficheOrg.open(id, info ? { iso3: country.isoA3, name: info.name } : undefined);
      });
      const dot = document.createElement("span");
      dot.className = "group-dot";
      dot.style.background = gr.color || "#999";
      chip.appendChild(dot);
      const note = statusNote(gr.status.get(country.isoA3));
      chip.appendChild(document.createTextNode((gr.name || id) + (note ? " (" + note + ")" : "")));
      if (canModify(gr)) {
        const rm = document.createElement("button");
        rm.type = "button";
        rm.className = "edit-control";
        rm.textContent = "×";
        rm.title = "Retirer de ce groupe";
        rm.addEventListener("click", async (e) => {
          e.stopPropagation();
          await toggleMember(id, country.isoA3, false);
          renderFicheGroupsWidget(container, country);
        });
        chip.appendChild(rm);
      }
      chipsWrap.appendChild(chip);
    });
    container.appendChild(chipsWrap);
    const select = document.createElement("select");
    // Même traitement visuel que .dossier-cat-select (style.css) — select
    // natif mais thème sombre cohérent avec le reste de l'app (demande de
    // Martin : ce <select> "ajouter à un groupe" ressortait avec le chrome
    // par défaut du navigateur). Point 4a : visible seulement pour un admin
    // (isAdmin() — pas de "groupe spécifique" ici puisque le select ajoute
    // CE pays à un groupe EXISTANT, l'action concerne tous les groupes).
    select.className = "fiche-groups-select edit-control";
    const placeholder = document.createElement("option");
    placeholder.value = "";
    placeholder.textContent = groupDocs.size ? "— ajouter à un groupe —" : "Aucun groupe créé pour l’instant";
    select.appendChild(placeholder);
    groupDocs.forEach((gr, id) => {
      if (gr.members.has(country.isoA3)) return;
      const opt = document.createElement("option");
      opt.value = id;
      opt.textContent = gr.name || id;
      select.appendChild(opt);
    });
    select.disabled = !groupDocs.size;
    select.addEventListener("change", () => {
      if (!select.value) return;
      toggleMember(select.value, country.isoA3, true);
      renderFicheGroupsWidget(container, country);
    });
    container.appendChild(select);
  }

  // Le semis a besoin de traduire les slugs Natural Earth du fichier seed en
  // codes ISO A3 via deps.getAllCountries() — qui ne se peuple qu'après la
  // résolution asynchrone de SOV.json dans main.ts. On patiente (avec une
  // limite raisonnable) plutôt que de semer des groupes à 0 membre.
  async function waitForCountries() {
    for (let i = 0; i < 40 && deps.getAllCountries().length === 0; i++) {
      await new Promise((r) => setTimeout(r, 150));
    }
  }

  // -------------------------------------------------------------------------
  // Bootstrap
  // -------------------------------------------------------------------------
  applyGroupStyle(readGroupStyle());
  applyBackdrop(readBackdrop());
  const ready = (async () => {
    await loadGroupCategories();
    await waitForCountries();
    await ensureSeed();
    await loadGroups();
    if (groupCategoryDocs.size === 0) {
      // Seed n'a pas pu poser les catégories de base (hors-ligne / non connecté)
      GROUP_CATEGORY_DEFAULTS.forEach((c) => groupCategoryDocs.set(c.id, { id: c.id, name: c.name }));
    }
    populateNewGroupCategorySelect();
    renderGroupsPanel();
    renderGroupHighlights();
  })();

  return {
    ready,
    openPanel: () => {
      $("groups-panel").classList.add("open");
      populateNewGroupCategorySelect();
      renderGroupsPanel();
    },
    closePanel: () => $("groups-panel").classList.remove("open"),
    // Point 4b (2026-10-03) : rafraîchit le panneau groupes s'il est déjà
    // ouvert quand le mode lecture global bascule (voir
    // onReadOnlyModeChanged dans main.ts) — no-op sinon.
    refreshForReadOnlyChange: () => {
      if ($("groups-panel").classList.contains("open")) renderGroupsPanel();
    },
    // En-tête de la page d'une organisation (appelé par dossier.ts à chaque ouverture de dossier).
    onOwnerOpened: (type: string, id: string) => hero.onOwnerOpened(type, id),
    redrawHighlights: renderGroupHighlights,
    // Liste « Affiché sur la carte » (src/couchesActives.ts) : compter et tout retirer.
    highlightedCount: () => visibleGroups.size,
    clearHighlights: () => {
      clearHighlights();
      if ($("groups-panel").classList.contains("open")) renderGroupsPanel();
    },
    renderFicheGroups: renderFicheGroupsWidget,
    // Pour la recherche unifiée (src/search.ts) — porté de
    // buildGroupSearchEntries() : liste plate {id,name,color,members}.
    getGroupsList: (): { id: string; name: string; color: string; members: Set<string>; countLabel: string }[] =>
      Array.from(groupDocs.entries()).map(([id, gr]) => ({ id, name: gr.name, color: gr.color, members: gr.members, countLabel: memberCounts(gr.status).main })),
    // Survol de la carte : la place du pays dans les organisations surlignées (« OTAN : partenaire pour la paix »).
    hoverNote: (iso3: string): string => hoverNote(Array.from(visibleGroups, (id) => groupDocs.get(id)!).filter(Boolean), iso3),
    // Mode "ajouter pays sur la carte" — appelé par main.ts avant d'ouvrir la
    // fiche/le dossier d'un pays cliqué sur la carte (voir handleMapCountryClick
    // ci-dessus) ; renvoie true si le clic a été consommé par ce mode.
    handleMapCountryClick,
    isMapAddModeActive: () => mapAddModeGroupId !== null,
    exitMapAddMode,
  };
}
