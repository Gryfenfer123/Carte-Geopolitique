// Calque « Bases de lancement spatial » (demande de Martin, 2026-12-29) : même principe que les ports, les détroits et les
// câbles — une case dans la légende, un symbole fusée, photo au survol, aperçu au clic puis fiche.
import L from "leaflet";
import "./lancement.css";
import { montrerApercu } from "./apercu";
import { colonneInfos } from "./colonneInfos";
import type { CarteFiches } from "./ficheElement";
import type { ElementCarte } from "./ficheElementModel";
import { nomType, TYPES_BASE } from "./lancementModel";
import type { BaseLancement } from "./lancementModel";
import { figureBase } from "./lancementPhoto";
import { placerBulle } from "./merveillesModel";

export type OptionsLancement = {
  volVers: (lonlat: [number, number], zoom: number) => void;
};

const FUSEE =
  '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 1c3.200 2.400 4.800 6 4.800 9.800V16H7.200v-5.200C7.200 7 8.800 3.400 12 1Zm0 6.200a2 2 0 1 0 0 4 2 2 0 0 0 0-4ZM7.200 11.500 3.500 17v3l3.700-2ZM16.800 11.500 20.500 17v3l-3.700-2ZM9.500 17.500h5L12 23Z"/></svg>';

let bases: BaseLancement[] = [];
let chargement: Promise<void> | null = null;
function charger(): Promise<void> {
  chargement ??= fetch(import.meta.env.BASE_URL + "data/raw/LANCEMENT.json").then(async (r) => {
    if (!r.ok) throw new Error("HTTP " + r.status);
    bases = (await r.json()) as BaseLancement[];
  });
  chargement.catch(() => (chargement = null));
  return chargement;
}

function noeud<K extends keyof HTMLElementTagNameMap>(balise: K, classe: string, texte = ""): HTMLElementTagNameMap[K] {
  const e = document.createElement(balise);
  e.className = classe;
  e.textContent = texte;
  return e;
}

const element = (b: BaseLancement): ElementCarte => ({
  categorie: "lancement",
  slug: b.k,
  nom: b.n,
  surtitre: nomType(b.t),
  donnees: [["Statut actuel", b.etat]],
  lon: b.ll[0],
  lat: b.ll[1],
  zoom: 8,
});

let afficher: () => void = () => {};
let options: OptionsLancement | null = null;

export const carteLancement: CarteFiches = {
  trouver: (_c, slug) => {
    const b = bases.find((x) => x.k === slug);
    return b ? element(b) : null;
  },
  lister: () => bases.map((b) => ({ slug: b.k, nom: b.n })),
  voir: (e) => {
    const b = bases.find((x) => x.k === e.slug);
    if (!b) return;
    document.getElementById("dossier-view")?.classList.remove("open");
    afficher();
    options!.volVers(b.ll, e.zoom);
  },
  complement: (e) => {
    const b = bases.find((x) => x.k === e.slug);
    const photo = b && figureBase(b, 960);
    return photo ? { avant: photo } : null;
  },
};

function apercu(b: BaseLancement): void {
  montrerApercu({
    categorie: "lancement",
    slug: b.k,
    nom: b.n,
    type: nomType(b.t),
    image: figureBase(b, 480) ?? undefined,
    lignes: [["Pays", b.pays], ["Responsable", b.org], ["Statut", b.etat]],
    carte: carteLancement,
  });
}

export function brancherLancement(map: L.Map, o: OptionsLancement): void {
  options = o;
  const pane = map.createPane("lancement");
  pane.style.zIndex = "644";
  const calque = L.layerGroup().addTo(map);
  const caseLegende = document.getElementById("toggle-lancement") as HTMLInputElement;

  const bulle = noeud("div", "lc-bulle");
  bulle.hidden = true;
  map.getContainer().append(bulle);
  const fermerBulle = () => void (bulle.hidden = true);
  function ouvrirBulle(b: BaseLancement): void {
    const placer = () => {
      if (bulle.hidden || bulle.dataset.base !== b.k) return;
      const p = map.latLngToContainerPoint([b.ll[1], b.ll[0]]);
      const taille = map.getSize();
      const [x, y] = placerBulle(p.x, p.y, bulle.offsetWidth, bulle.offsetHeight, taille.x, taille.y);
      bulle.style.left = `${x}px`;
      bulle.style.top = `${y}px`;
    };
    const photo = figureBase(b, 480, () => placer());
    bulle.replaceChildren(...(photo ? [photo] : []), noeud("p", "lc-nom", b.n), noeud("p", "lc-type", nomType(b.t)), noeud("p", "lc-pays", b.pays));
    bulle.dataset.base = b.k;
    bulle.hidden = false;
    placer();
  }
  map.on("movestart zoomstart", fermerBulle);

  const legende = noeud("aside", "lc-legende");
  legende.hidden = true;
  legende.setAttribute("aria-label", "Légende des bases de lancement spatial");
  legende.append(noeud("h3", "", "Bases de lancement spatial"));
  for (const t of TYPES_BASE) {
    const ligne = noeud("p", "lc-ligne");
    const puce = noeud("span", `lc-puce lc-${t.id}`);
    puce.innerHTML = FUSEE;
    ligne.append(puce, noeud("span", "", t.nom));
    legende.append(ligne);
  }
  colonneInfos().append(legende);

  function dessiner(): void {
    calque.clearLayers();
    fermerBulle();
    legende.hidden = !caseLegende.checked;
    if (!caseLegende.checked) return;
    for (const b of bases) {
      const icone = L.divIcon({ className: `lc-point lc-${b.t}`, html: FUSEE, iconSize: [22, 22] });
      const mk = L.marker([b.ll[1], b.ll[0]], { icon: icone, pane: "lancement", keyboard: true });
      // Au doigt il n'y a pas de survol : le toucher ouvre l'aperçu, qui montre la photo.
      mk.on("mouseover", () => window.matchMedia("(hover: hover)").matches && ouvrirBulle(b));
      mk.on("mouseout", fermerBulle);
      mk.on("click", (ev) => {
        L.DomEvent.stopPropagation((ev as L.LeafletMouseEvent).originalEvent);
        fermerBulle();
        apercu(b);
      });
      calque.addLayer(mk);
      mk.getElement()?.setAttribute("aria-label", `${b.n} — ${nomType(b.t)}`);
    }
  }

  const rafraichir = () => {
    dessiner();
    if (caseLegende.checked && !bases.length) {
      charger()
        .then(dessiner)
        .catch((err) => console.error("Bases de lancement non chargées :", err));
    }
  };
  afficher = () => {
    caseLegende.checked = true;
    rafraichir();
  };
  caseLegende.addEventListener("change", rafraichir);
}
