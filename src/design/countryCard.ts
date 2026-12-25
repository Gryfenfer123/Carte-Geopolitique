// Petite carte « timbre » du pays cliqué (remplace l'énorme fiche latérale).
//
// POURQUOI on réarrange la fiche existante au lieu de la reconstruire :
// dossier.ts remplit #fiche-title, #fiche-keyinfo, #fiche-notes, les dirigeants, groupes, liens… par leurs identifiants.
// On range donc ces éléments dans un volet « Fiche rapide » (tout reste utilisable) et on ajoute au-dessus
// une en-tête courte : silhouette, nom, région, deux chiffres clés, tampon de source, bouton « Ouvrir le dossier ».
import { continentInfo, formaterEntier, formaterPopulation, postmarkSvg, silhouetteSvg } from "./stamp";

type Feature = GeoJSON.Feature<GeoJSON.Geometry, Record<string, unknown>>;
type OwidEntry = { v: number; y: number };
type OwidData = Record<string, Record<string, OwidEntry>>;

export interface CountryCardDeps {
  getFeature: (isoA3: string) => Feature | undefined;
}

export interface CountryCard {
  /** À appeler juste après l'ouverture de la fiche : met à jour silhouette, région et chiffres. */
  show(p: { isoA3: string; continent?: string }): void;
}

let owid: Promise<OwidData | null> | null = null;
function chargerOwid(): Promise<OwidData | null> {
  // Même fichier que le panneau Indicateurs (déjà en cache du navigateur) : aucune donnée nouvelle.
  owid ??= fetch(import.meta.env.BASE_URL + "data/raw/OWID_DATA.json")
    .then((r) => (r.ok ? (r.json() as Promise<OwidData>) : null))
    .catch(() => null);
  return owid;
}

function el<K extends keyof HTMLElementTagNameMap>(tag: K, cls: string, html = ""): HTMLElementTagNameMap[K] {
  const e = document.createElement(tag);
  e.className = cls;
  if (html) e.innerHTML = html;
  return e;
}

export function initCountryCard(deps: CountryCardDeps): CountryCard | null {
  const panel = document.getElementById("fiche-panel");
  const ouvrir = document.getElementById("fiche-open-dossier");
  const titre = document.getElementById("fiche-title");
  const sousTitre = document.getElementById("fiche-subtitle");
  const fermer = document.getElementById("fiche-close");
  if (!panel || !ouvrir || !titre || !sousTitre || !fermer || panel.querySelector(".card-stamp")) return null;

  // Tout ce qui suit le bouton « Ouvrir le dossier » (dirigeants, infos clés, indicateurs, groupes, notes, liens…)
  const reste: ChildNode[] = [];
  for (let n = ouvrir.nextSibling; n; n = n.nextSibling) reste.push(n);

  const timbre = el("div", "card-stamp");
  const tuile = el("div", "card-tile");
  const titres = el("div", "card-titles");
  titres.append(titre, sousTitre);
  const tete = el("div", "card-head");
  tete.append(tuile, titres);
  const chiffres = el("div", "card-stats");
  chiffres.hidden = true;

  ouvrir.classList.remove("btn-small");
  ouvrir.classList.add("card-open");
  ouvrir.innerHTML = `Ouvrir le dossier<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14"/><path d="m13 6 6 6-6 6"/></svg>`;
  ouvrir.removeAttribute("style");

  const volet = document.createElement("details");
  volet.className = "card-quick";
  const resume = document.createElement("summary");
  resume.textContent = "Fiche rapide";
  const corps = el("div", "card-quick-body");
  for (const n of reste) corps.appendChild(n);
  volet.append(resume, corps);

  timbre.append(fermer, tete, chiffres, ouvrir, volet);
  panel.appendChild(timbre);

  let seq = 0; // une réponse tardive d'un pays précédent ne doit pas écraser le pays courant
  return {
    show({ isoA3, continent }) {
      const ma = ++seq;
      const info = continentInfo(continent);
      sousTitre.textContent = info.fr;
      panel.dataset.teinte = info.teinte;
      volet.open = false;

      const f = deps.getFeature(isoA3);
      tuile.innerHTML = f ? silhouetteSvg(f, { largeur: 96, hauteur: 84 }) : "";
      tuile.hidden = !f;

      chiffres.hidden = true;
      chiffres.innerHTML = "";
      void chargerOwid().then((data) => {
        if (ma !== seq || !data) return;
        const d = data[isoA3];
        const pop = d?.population;
        const pib = d?.pib_par_habitant;
        if (!pop && !pib) return;
        const cases: string[] = [];
        const annees: number[] = [];
        if (pop) {
          cases.push(`<div class="card-stat"><span class="v">${formaterPopulation(pop.v)}</span><span class="l">habitants · ${pop.y}</span></div>`);
          annees.push(pop.y);
        }
        if (pib) {
          cases.push(`<div class="card-stat"><span class="v">${formaterEntier(pib.v)}\u202f$</span><span class="l">PIB par habitant<br>($ int.) · ${pib.y}</span></div>`);
          annees.push(pib.y);
        }
        const min = Math.min(...annees);
        const max = Math.max(...annees);
        chiffres.innerHTML =
          cases.join("") +
          `<div class="card-postmark" title="Source : Our World in Data">${postmarkSvg({ haut: "OUR WORLD IN DATA", bas: min === max ? String(max) : `${min}-${max}`, centre: "OWID", taille: 70 })}</div>`;
        chiffres.hidden = false;
      });
    },
  };
}
