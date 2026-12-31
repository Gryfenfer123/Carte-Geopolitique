// ---------------------------------------------------------------------------
// Petite fiche d'une organisation (même esprit que la fiche d'un pays) : chiffres par statut,
// membres rangés par statut (clic sur un pays = sa fiche), « Voir sur la carte », « Ouvrir le dossier ».
// S'ouvre depuis la pastille d'un groupe dans la fiche d'un pays ; un bouton ramène à ce pays.
// Dessin seulement : les données et les actions viennent de groups.ts (via `api`). Styles : src/design/groups.css.
// ---------------------------------------------------------------------------

import { habillerTimbre } from "./design/timbreLateral";
import { boutonFavori } from "./favoris";
import { renderMemberBuckets, type CountryInfo } from "./groupDirectory";
import { statusBuckets, fullMemberCount, type OrgView } from "./groupModel";

export type GroupFicheApi = {
  getOrg(id: string): OrgView | null;
  familyName(id: string): string | null;
  country(iso3: string): CountryInfo | null;
  setHighlighted(id: string, on: boolean): void;
  focus(id: string): void;
  openDossier(id: string): void;
  openCountry(iso3: string): void;
  /** Clic sur un membre de la liste : ouvre sa fiche en gardant un « ← Retour à <organisation> ». */
  openMemberCountry?(orgId: string, iso3: string): void;
};

const PANEL_ID = "group-fiche-panel";
/** Les autres panneaux latéraux, à fermer quand celui-ci s'ouvre (ils occupent la même place). */
const OTHER_PANELS = ["groups-panel", "indicators-panel", "settings-panel", "infra-panel", "fiche-panel", "compare-panel"];

export function createGroupFiche(api: GroupFicheApi) {
  function panel(): HTMLElement {
    let p = document.getElementById(PANEL_ID);
    if (!p) {
      p = document.createElement("div");
      p.id = PANEL_ID;
      p.className = "panel side-panel";
      document.body.appendChild(p);
    }
    return p;
  }

  function el<K extends keyof HTMLElementTagNameMap>(tag: K, cls?: string, text?: string): HTMLElementTagNameMap[K] {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text !== undefined) n.textContent = text;
    return n;
  }

  function close() {
    document.getElementById(PANEL_ID)?.classList.remove("open");
  }

  /** `from` = le pays dont on vient (pour le bouton « ← Retour à … »). */
  function open(orgId: string, from?: { iso3: string; name: string }) {
    const org = api.getOrg(orgId);
    if (!org) return;
    OTHER_PANELS.forEach((id) => document.getElementById(id)?.classList.remove("open"));
    const panneau = panel();
    const p = habillerTimbre(panneau); // même timbre que la fiche d'un pays ; p = la feuille intérieure
    p.replaceChildren();
    const x = el("button", "close-x", "×");
    x.type = "button";
    x.setAttribute("aria-label", "Fermer");
    x.addEventListener("click", close);
    p.appendChild(x);

    if (from) {
      const back = el("button", "gd-back", "← Retour à " + from.name);
      back.type = "button";
      back.addEventListener("click", () => {
        close();
        api.openCountry(from.iso3);
      });
      p.appendChild(back);
    }

    const fam = org.familyId ? api.familyName(org.familyId) : null;
    if (fam) p.appendChild(el("div", "gd-kicker", fam));
    const title = el("h2", "gf-title");
    const dot = el("span", "gd-dot big");
    dot.style.background = org.color || "#999";
    title.appendChild(dot);
    title.appendChild(document.createTextNode(org.name));
    p.appendChild(title);
    const favori = el("div", "fav-zone");
    favori.appendChild(boutonFavori({ ref: "group:" + org.id, titre: org.name, type: "Groupe" }));
    p.appendChild(favori);

    const buckets = statusBuckets(org.members);
    const stats = el("div", "gh-stats");
    const total = el("div", "gh-stat main");
    total.appendChild(el("span", "gh-num", String(fullMemberCount(org.members))));
    total.appendChild(el("span", "gh-lab", "membres"));
    // Certains organismes n'ont pas d'États membres (ex. UNICEF) : ni compteur ni bouton carte.
    const aDesMembres = org.members.size > 0;
    if (aDesMembres) stats.appendChild(total);
    // Les membres ordinaires sont déjà le premier chiffre : pas de seconde case identique.
    buckets.filter((b) => !(b.label === "Membre" && b.isos.length === fullMemberCount(org.members))).forEach((b) => {
      const s = el("div", "gh-stat");
      s.appendChild(el("span", "gh-num", String(b.isos.length)));
      s.appendChild(el("span", "gh-lab", b.label));
      stats.appendChild(s);
    });
    p.appendChild(stats);

    const dossier = el("button", "gd-dossier gf-wide", "Ouvrir le dossier complet");
    dossier.type = "button";
    dossier.addEventListener("click", () => api.openDossier(org.id));
    p.appendChild(dossier);
    const map = el("button", "gd-toggle gf-wide", "Voir sur la carte");
    map.type = "button";
    map.addEventListener("click", () => {
      api.setHighlighted(org.id, true);
      api.focus(org.id);
    });
    if (aDesMembres) p.appendChild(map);

    const members = el("div", "gh-members");
    renderMemberBuckets(members, buckets, org.color || "#999", api.country, (iso3) => {
      close();
      if (api.openMemberCountry) api.openMemberCountry(org.id, iso3);
      else api.openCountry(iso3);
    });
    p.appendChild(members);
    panneau.classList.add("open");
    p.scrollTop = 0;
  }

  return { open, close };
}
