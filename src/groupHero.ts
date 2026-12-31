// ---------------------------------------------------------------------------
// En-tête de la page d'une organisation (en haut du sommaire de son dossier) :
// chiffres par statut, bouton « Voir sur la carte », membres rangés par statut.
// Branché par un seul appel depuis dossier.ts (deps.onOwnerOpened). Styles : src/design/groups.css.
// ---------------------------------------------------------------------------

import { renderMemberBuckets, type CountryInfo } from "./groupDirectory";
import { barreUnesco, estUnesco } from "./unescoDossier";
import { barreOnu, estOnu } from "./onuDossier";
import { statusBuckets, fullMemberCount, type OrgView } from "./groupModel";

export type HeroApi = {
  getOrg(id: string): OrgView | null;
  familyName(id: string): string | null;
  country(iso3: string): CountryInfo | null;
  setHighlighted(id: string, on: boolean): void;
  focus(id: string): void;
};

export function createGroupHero(api: HeroApi) {
  function host(): HTMLElement | null {
    const summary = document.getElementById("dossier-summary");
    if (!summary) return null;
    let h = document.getElementById("group-hero");
    if (!h) {
      h = document.createElement("section");
      h.id = "group-hero";
      summary.insertBefore(h, summary.firstChild);
    }
    return h;
  }

  function onOwnerOpened(type: string, id: string) {
    const h = host();
    if (!h) return;
    h.innerHTML = "";
    const org = type === "group" ? api.getOrg(id) : null;
    h.hidden = !org;
    if (!org) return;

    const fam = org.familyId ? api.familyName(org.familyId) : null;
    if (fam) {
      const k = document.createElement("div");
      k.className = "gh-kicker";
      k.textContent = fam;
      h.appendChild(k);
    }

    const buckets = statusBuckets(org.members);
    // Deux ensembles dans un même bandeau : à gauche la donnée actuelle (membres), à droite la donnée historique (création).
    const stats = document.createElement("div");
    stats.className = "gh-stats";
    const actuel = document.createElement("div");
    actuel.className = "gh-actuel";
    const total = document.createElement("div");
    total.className = "gh-stat main";
    total.innerHTML = '<span class="gh-num"></span><span class="gh-lab">membres</span>';
    (total.querySelector(".gh-num") as HTMLElement).textContent = String(fullMemberCount(org.members));
    // Certains organismes n'ont pas d'États membres (ex. UNICEF, fonds de l'ONU) : ni compteur ni bouton carte.
    const aDesMembres = org.members.size > 0;
    if (aDesMembres) actuel.appendChild(total);
    // Les membres ordinaires sont déjà le premier chiffre : pas de seconde case identique.
    buckets.filter((b) => !(b.label === "Membre" && b.isos.length === fullMemberCount(org.members))).forEach((b) => {
      const s = document.createElement("div");
      s.className = "gh-stat";
      s.innerHTML = '<span class="gh-num"></span><span class="gh-lab"></span>';
      (s.querySelector(".gh-num") as HTMLElement).textContent = String(b.isos.length);
      (s.querySelector(".gh-lab") as HTMLElement).textContent = b.label;
      actuel.appendChild(s);
    });
    stats.appendChild(actuel);
    if (org.foundedYear) {
      const created = document.createElement("div");
      created.className = "gh-stat main gh-histo";
      created.innerHTML = '<span class="gh-num"></span><span class="gh-lab">année de création</span>';
      (created.querySelector(".gh-num") as HTMLElement).textContent = String(org.foundedYear);
      if (org.foundedNote) created.title = org.foundedNote;
      stats.appendChild(created);
    }
    h.appendChild(stats);
    if (org.foundedYear && org.foundedNote) {
      const note = document.createElement("div");
      note.className = "gh-created-note";
      note.textContent = "Création : " + org.foundedNote;
      h.appendChild(note);
    }

    const map = document.createElement("button");
    map.type = "button";
    map.className = "gh-map";
    map.textContent = "Voir sur la carte";
    map.addEventListener("click", () => {
      api.setHighlighted(org.id, true);
      document.getElementById("dossier-view")?.classList.remove("open");
      api.focus(org.id);
    });
    if (aDesMembres) h.appendChild(map);

    if (estUnesco(org.name)) h.appendChild(barreUnesco());
    if (estOnu(org.name)) {
      h.appendChild(
        barreOnu(() => {
          api.setHighlighted(org.id, false);
          document.getElementById("groups-panel")?.classList.remove("open");
        }),
      );
    }

    const members = document.createElement("div");
    members.className = "gh-members";
    renderMemberBuckets(members, buckets, org.color || "#999", api.country);
    h.appendChild(members);
  }

  return { onOwnerOpened };
}
