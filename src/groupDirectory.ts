// ---------------------------------------------------------------------------
// Panneau « Groupes » en annuaire : recherche, familles repliables, un clic = fiche
// de l'organisation (statuts, membres, bouton dossier) + surlignage sur la carte.
// Dessin seulement : les données et les actions viennent de groups.ts (via `api`).
// Styles : src/design/groups.css.
// ---------------------------------------------------------------------------

import { flagSvgSpan } from "./countryNames";
import type { BackdropId, GroupStyleId } from "./groupStyles";
import { groupByFamily, groupByRegion, groupsPartners, matchedCountryNote, memberCounts, orgMatches, statusBuckets, type OrgView, type StatusBucket } from "./groupModel";

export type CountryInfo = { name: string; slug: string; iso2: string | null };

export type DirectoryApi = {
  getOrgs(): OrgView[];
  familyName(id: string): string | null;
  familyOrder: string[];
  country(iso3: string): CountryInfo | null;
  isHighlighted(id: string): boolean;
  setHighlighted(id: string, on: boolean): void;
  focusOrg(id: string): void;
  clearHighlights(): void;
  highlightedCount(): number;
  /** « Superposer » : plusieurs organisations à la fois sur la carte (sinon une seule, la dernière choisie). */
  isSuperposing(): boolean;
  setSuperposing(on: boolean): void;
  openDossier(id: string): void;
  canEdit(): boolean;
  editingId(): string | null;
  toggleEditor(id: string): void;
  renderEditor(container: HTMLElement, id: string): void;
  deleteOrg(id: string): void;
  styles: { id: GroupStyleId; label: string; hint: string }[];
  currentStyle(): GroupStyleId;
  setStyle(id: GroupStyleId): void;
  backdrops: { id: BackdropId; label: string }[];
  /** null = cet aspect n'a pas de choix de fond. */
  currentBackdrop(): BackdropId | null;
  setBackdrop(id: BackdropId): void;
};

const EYE_SVG =
  '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>';

function el<K extends keyof HTMLElementTagNameMap>(tag: K, cls?: string, text?: string): HTMLElementTagNameMap[K] {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (text !== undefined) n.textContent = text;
  return n;
}

/** Pastille de teinte : pleine pour le « cœur » (rang 0), claire pointillée pour les statuts proches. */
export function toneSwatch(color: string, rank: number): HTMLSpanElement {
  const s = el("span", "gd-swatch" + (rank > 0 ? " near" : ""));
  s.style.setProperty("--gd-color", color);
  return s;
}

/** Membres rangés par statut, avec drapeaux. Utilisé par la fiche du panneau et par l'en-tête du dossier. */
export function renderMemberBuckets(
  container: HTMLElement,
  buckets: StatusBucket[],
  color: string,
  country: (iso3: string) => CountryInfo | null,
  onCountry?: (iso3: string) => void,
) {
  container.innerHTML = "";
  buckets.forEach((b) => {
    const sec = el("details", "gd-bucket");
    sec.open = true; // membres visibles dès l'ouverture (demande de Martin, 2026-12-27)
    const sum = el("summary", "gd-bucket-title");
    sum.appendChild(toneSwatch(color, b.rank));
    sum.appendChild(el("span", "gd-bucket-label", b.label));
    sum.appendChild(el("span", "gd-bucket-count", String(b.isos.length)));
    sec.appendChild(sum);
    const chips = el("div", "gd-chips");
    b.isos
      .map((iso) => ({ iso, info: country(iso) }))
      .sort((x, y) => (x.info?.name || x.iso).localeCompare(y.info?.name || y.iso, "fr"))
      .forEach(({ iso, info }) => {
        const chip = el("span", "gd-chip");
        if (onCountry) {
          chip.classList.add("clickable");
          chip.tabIndex = 0;
          chip.setAttribute("role", "button");
          chip.title = "Ouvrir la fiche de ce pays";
          chip.addEventListener("click", () => onCountry(iso));
          chip.addEventListener("keydown", (e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              onCountry(iso);
            }
          });
        }
        if (info) {
          const flag = flagSvgSpan(info.slug, info.iso2);
          if (flag) chip.appendChild(flag);
        }
        chip.appendChild(document.createTextNode(info ? info.name : iso));
        chips.appendChild(chip);
      });
    sec.appendChild(chips);
    container.appendChild(sec);
  });
}

export function createGroupDirectory(host: HTMLElement, api: DirectoryApi) {
  let selectedId: string | null = null;
  let query = "";
  // Mémoire de l'écran : familles ouvertes/fermées et position de défilement de la liste,
  // pour que rien ne se referme ni ne remonte quand on clique ailleurs.
  const familyOpen = new Map<string, boolean>();
  let listScroll = 0;
  let axis: "domaine" | "region" = "domaine";
  let styleOpen = false;
  const scroller = () => host.parentElement;

  function render() {
    const keep = scroller()?.scrollTop ?? 0;
    host.innerHTML = "";
    const orgs = api.getOrgs();
    if (selectedId && !orgs.some((o) => o.id === selectedId)) selectedId = null;
    if (selectedId) renderDetail(orgs.find((o) => o.id === selectedId)!);
    else renderList(orgs);
    const sc = scroller();
    if (sc) sc.scrollTop = keep;
  }

  // ----- Apparence de la carte : un seul bouton, les réglages ne s'ouvrent que sur demande (Martin, 2026-12-31) -----
  function appearance(): HTMLElement {
    const box = el("div", "gd-appearance");
    const btn = el("button", "gd-appearance-btn", "Apparence de la carte");
    btn.type = "button";
    btn.setAttribute("aria-expanded", String(styleOpen));
    btn.addEventListener("click", () => {
      styleOpen = !styleOpen;
      render();
    });
    box.appendChild(btn);
    if (styleOpen) box.appendChild(styleRow());
    return box;
  }

  function superposeButton(): HTMLElement {
    const b = el("button", "gd-appearance-btn", "Superposer");
    b.type = "button";
    const on = api.isSuperposing();
    b.setAttribute("aria-pressed", String(on));
    b.title = on ? "Plusieurs organisations à la fois sur la carte. Cliquer pour n'en garder qu'une." : "Afficher plusieurs organisations à la fois sur la carte";
    b.addEventListener("click", () => {
      api.setSuperposing(!api.isSuperposing());
      render();
    });
    return b;
  }

  function styleRow(): HTMLElement {
    const wrap = el("div", "gd-styles");
    wrap.appendChild(el("div", "gd-styles-title", "Aspect sur la carte"));
    const chips = el("div", "gd-style-chips");
    const cur = api.currentStyle();
    api.styles.forEach((st) => {
      const b = el("button", "gd-style-chip", st.label);
      b.type = "button";
      b.title = st.hint;
      b.setAttribute("aria-pressed", String(st.id === cur));
      b.addEventListener("click", () => api.setStyle(st.id));
      chips.appendChild(b);
    });
    wrap.appendChild(chips);
    const hint = api.styles.find((x) => x.id === cur)?.hint;
    if (hint) wrap.appendChild(el("p", "gd-styles-hint", hint));
    const bd = api.currentBackdrop();
    if (bd) {
      wrap.appendChild(el("div", "gd-styles-title gd-sub", "Fond de carte"));
      const row = el("div", "gd-style-chips");
      api.backdrops.forEach((b) => {
        const c = el("button", "gd-style-chip", b.label);
        c.type = "button";
        c.setAttribute("aria-pressed", String(b.id === bd));
        c.addEventListener("click", () => api.setBackdrop(b.id));
        row.appendChild(c);
      });
      wrap.appendChild(row);
    }
    return wrap;
  }

  // ----- Liste ---------------------------------------------------------------
  let paintClear: () => void = () => {};
  function renderList(orgs: OrgView[]) {
    const countryName = (iso: string) => api.country(iso)?.name || iso;
    const bar = el("div", "gd-bar");
    const input = el("input", "gd-search");
    input.type = "search";
    input.placeholder = "Chercher une organisation ou un pays…";
    input.value = query;
    input.setAttribute("aria-label", "Chercher une organisation ou un pays");
    bar.appendChild(input);
    host.appendChild(bar);

    const axes = el("div", "gd-axis");
    axes.setAttribute("role", "group");
    axes.setAttribute("aria-label", "Classement des organisations");
    const tools = el("div", "gd-tools");
    tools.append(superposeButton(), appearance());
    host.append(axes, tools);

    const clear = el("button", "gd-clear");
    clear.type = "button";
    clear.addEventListener("click", () => {
      api.clearHighlights();
      render();
    });
    host.appendChild(clear);
    paintClear = () => {
      const n = api.highlightedCount();
      clear.hidden = n === 0;
      clear.textContent = "Effacer le surlignage de la carte (" + n + ")";
    };
    paintClear();

    const results = el("div", "gd-results");
    host.appendChild(results);

    ([["domaine", "Par domaine"], ["region", "Par région"]] as const).forEach(([id, label]) => {
      const b = el("button", "gd-axis-btn", label);
      b.type = "button";
      b.setAttribute("aria-pressed", String(axis === id));
      b.addEventListener("click", () => {
        axis = id;
        render();
      });
      axes.appendChild(b);
    });

    const draw = () => {
      results.innerHTML = "";
      const shown = orgs.filter((o) => orgMatches(o, query, countryName));
      if (!shown.length) {
        results.appendChild(el("p", "gd-empty", "Aucune organisation ne correspond."));
        return;
      }
      const searching = query.trim().length > 0;
      const blocks = axis === "region" ? groupByRegion(shown) : groupByFamily(shown, api.familyName, api.familyOrder);
      blocks.forEach((fam) => {
        const det = el("details", "gd-family");
        // Toutes repliées à l'ouverture (demande de Martin, 2026-12-31) ; la recherche les déplie.
        det.open = searching || familyOpen.get(fam.name) === true;
        if (!searching) det.addEventListener("toggle", () => familyOpen.set(fam.name, det.open));
        const sum = el("summary", "gd-family-title");
        sum.appendChild(el("span", "gd-family-name", fam.name));
        sum.appendChild(el("span", "gd-family-count", String(fam.orgs.length)));
        det.appendChild(sum);
        fam.orgs.forEach((o) => det.appendChild(buildRow(o, matchedCountryNote(o, query, countryName))));
        results.appendChild(det);
      });
    };
    input.addEventListener("input", () => {
      query = input.value;
      draw();
    });
    draw();
    if (query) input.focus();
  }

  function buildRow(o: OrgView, note: string): HTMLElement {
    const row = el("div", "gd-row");
    const open = el("button", "gd-open");
    open.type = "button";
    open.title = "Ouvrir la fiche de cette organisation";
    const dot = el("span", "gd-dot");
    dot.style.background = o.color || "#999";
    open.appendChild(dot);
    const name = el("span", "gd-name", o.name);
    if (note) name.appendChild(el("span", "gd-note", note));
    open.appendChild(name);
    // Membres à part des autres statuts, avec une unité (demande de Martin, 2026-12-31).
    const counts = memberCounts(o.members);
    const count = el("span", "gd-count", counts.main);
    if (counts.extra) count.appendChild(el("span", "gd-extra", counts.extra));
    open.appendChild(count);
    open.addEventListener("click", () => select(o.id));
    const eye = el("button", "gd-eye");
    eye.type = "button";
    eye.innerHTML = EYE_SVG;
    const on = api.isHighlighted(o.id);
    eye.setAttribute("aria-pressed", String(on));
    eye.title = on ? "Ne plus surligner sur la carte" : "Surligner sur la carte";
    eye.setAttribute("aria-label", eye.title);
    if (o.members.size === 0) eye.style.visibility = "hidden";
    eye.dataset.org = o.id;
    eye.addEventListener("click", () => {
      api.setHighlighted(o.id, !api.isHighlighted(o.id));
      // On ne redessine pas la liste : on met à jour tous les yeux sur place (un seul groupe à la fois : l'ancien s'éteint).
      paintEyes();
      paintClear();
    });
    row.appendChild(open);
    row.appendChild(eye);
    return row;
  }

  function paintEyes() {
    host.querySelectorAll<HTMLButtonElement>(".gd-eye").forEach((eye) => {
      const on = api.isHighlighted(eye.dataset.org || "");
      eye.setAttribute("aria-pressed", String(on));
      eye.title = on ? "Ne plus surligner sur la carte" : "Surligner sur la carte";
      eye.setAttribute("aria-label", eye.title);
    });
  }

  // ----- Fiche d'une organisation --------------------------------------------
  function renderDetail(o: OrgView) {
    const back = el("button", "gd-back");
    back.type = "button";
    back.textContent = "← Organisations";
    back.addEventListener("click", () => select(null));
    host.appendChild(back);

    const head = el("div", "gd-head");
    const fam = o.familyId ? api.familyName(o.familyId) : null;
    if (fam) head.appendChild(el("div", "gd-kicker", fam));
    const title = el("h3", "gd-title");
    const dot = el("span", "gd-dot big");
    dot.style.background = o.color || "#999";
    title.appendChild(dot);
    title.appendChild(document.createTextNode(o.name));
    head.appendChild(title);
    const aDesMembres = o.members.size > 0;
    const counts = memberCounts(o.members);
    head.appendChild(el("div", "gd-total", [counts.main, counts.extra].filter(Boolean).join(" · ").replace(/^sans/, "Sans")));
    host.appendChild(head);

    const actions = el("div", "gd-actions");
    const show = el("button", "gd-toggle");
    show.type = "button";
    const paintShow = () => {
      const on = api.isHighlighted(o.id);
      show.setAttribute("aria-pressed", String(on));
      show.innerHTML = EYE_SVG + "<span>" + (on ? "Surligné sur la carte" : "Surligner sur la carte") + "</span>";
    };
    paintShow();
    show.addEventListener("click", () => {
      api.setHighlighted(o.id, !api.isHighlighted(o.id));
      paintShow();
    });
    const dossier = el("button", "gd-dossier");
    dossier.type = "button";
    dossier.textContent = "Ouvrir le dossier complet";
    dossier.addEventListener("click", () => api.openDossier(o.id));
    if (aDesMembres) actions.appendChild(show);
    actions.appendChild(dossier);
    host.appendChild(actions);
    if (aDesMembres) {
      const tools = el("div", "gd-tools");
      tools.append(superposeButton(), appearance());
      host.appendChild(tools);
    }

    const buckets = statusBuckets(o.members);
    if (buckets.some((b) => b.rank > 0)) {
      host.appendChild(el("p", "gd-legend-note", "Sur la carte : teinte pleine = " + buckets[0].label.toLowerCase() + ", teinte claire pointillée = " + (groupsPartners(o.members) ? "partenaires (détail au survol)." : "autres statuts.")));
    }
    const members = el("div", "gd-members");
    renderMemberBuckets(members, buckets, o.color || "#999", api.country);
    host.appendChild(members);

    if (api.canEdit()) {
      const edit = el("button", "gd-edit");
      edit.type = "button";
      const editing = api.editingId() === o.id;
      edit.textContent = editing ? "Fermer la modification" : "Modifier (nom, couleur, famille, membres)";
      edit.addEventListener("click", () => api.toggleEditor(o.id));
      host.appendChild(edit);
      if (editing) {
        const box = el("div", "group-members-editor gd-editor");
        api.renderEditor(box, o.id);
        const del = el("button", "gd-delete");
        del.type = "button";
        del.textContent = "Supprimer cette organisation";
        del.addEventListener("click", () => api.deleteOrg(o.id));
        box.appendChild(del);
        host.appendChild(box);
      }
    }
  }

  function select(id: string | null) {
    if (selectedId === null && id !== null) listScroll = scroller()?.scrollTop ?? 0;
    const backToList = id === null;
    selectedId = id;
    if (id) {
      api.setHighlighted(id, true);
      api.focusOrg(id);
    }
    render();
    host.scrollTop = 0;
    scroller()?.scrollTo?.({ top: backToList ? listScroll : 0 });
  }

  return { render, select, selected: () => selectedId };
}
