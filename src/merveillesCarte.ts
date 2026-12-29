// Calque « Merveilles du monde » (demande de Martin, 2026-12-29) : une couleur et une forme par catégorie, encadré à cases à
// cocher, photo au survol, aperçu au clic puis fiche (même écran que les ports ou les détroits).
import L from "leaflet";
import "./merveilles.css";
import { montrerApercu } from "./apercu";
import { colonneInfos } from "./colonneInfos";
import { urlPhoto } from "./design/dirigeants";
import { apercuLieu } from "./fichesLieux";
import type { CarteFiches } from "./ficheElement";
import type { ElementCarte } from "./ficheElementModel";
import { CATEGORIES_MERVEILLES, categorieMerveille, placerBulle, visibles } from "./merveillesModel";
import type { Merveille } from "./merveillesModel";
import { chargerMerveilles, merveilles } from "./merveillesDonnees";
import { changerMerveilles, etatMerveilles, surChangementMerveilles, toutesLesCategories } from "./merveillesEtat";

export type OptionsMerveilles = {
  volVers: (lonlat: [number, number], zoom: number) => void;
  nomPays: (iso3: string) => string | null;
  ouvrirPays: (iso3: string) => void;
  slug: (nom: string) => string;
};
let options: OptionsMerveilles | null = null;

function noeud<K extends keyof HTMLElementTagNameMap>(balise: K, classe: string, texte = ""): HTMLElementTagNameMap[K] {
  const e = document.createElement(balise);
  e.className = classe;
  e.textContent = texte;
  return e;
}
function bouton(classe: string, texte: string, surClic: () => void): HTMLButtonElement {
  const b = noeud("button", classe, texte);
  b.type = "button";
  b.addEventListener("click", surClic);
  return b;
}

/** Photo avec son crédit (obligation des licences Commons). Les dessins et reconstitutions sont annoncés comme tels. */
export function figurePhoto(m: Merveille, largeur: number): HTMLElement {
  const f = noeud("figure", "mv-photo");
  const img = noeud("img", "");
  img.alt = m.photo.illustration ? `Représentation imaginée : ${m.n}` : `Photographie : ${m.n}`;
  img.referrerPolicy = "no-referrer";
  img.src = urlPhoto(m.photo.f, largeur)!;
  img.addEventListener("error", () => f.classList.add("mv-sans-photo"), { once: true });
  const credit = noeud("figcaption", "", `${m.photo.illustration ? "Représentation imaginée. " : ""}${m.photo.a}, ${m.photo.l}, Wikimedia Commons`);
  f.append(img, credit);
  return f;
}

const element = (m: Merveille): ElementCarte => ({
  categorie: "merveille",
  slug: m.k,
  nom: m.n,
  surtitre: categorieMerveille(m.c).nom,
  donnees: [["État", m.etat], ...(m.approx ? ([["Position sur la carte", m.approx]] as [string, string][]) : [])],
  lon: m.ll[0],
  lat: m.ll[1],
  zoom: 7,
});

function liens(m: Merveille): HTMLElement {
  const bloc = noeud("section", "fe-section");
  const rangee = noeud("div", "mv-liens");
  const quitter = (suite: () => void) => () => {
    document.querySelector<HTMLButtonElement>("#fiche-element-close")?.click();
    document.getElementById("dossier-view")?.classList.remove("open");
    suite();
  };
  for (const iso of m.p) {
    const nom = options!.nomPays(iso);
    if (nom) rangee.append(bouton("btn-small", `Pays : ${nom}`, quitter(() => options!.ouvrirPays(iso))));
  }
  if (m.ville) {
    const [cat, nom] = m.ville;
    rangee.append(bouton("btn-small", `Ville : ${nom}`, quitter(() => apercuLieu(cat, options!.slug(nom)))));
  }
  if (m.u) rangee.append(bouton("btn-small", "Fiche du patrimoine mondial", quitter(() => void import("./unescoFiches").then((u) => u.apercuBien(m.u!)))));
  bloc.append(noeud("h3", "", "Voir aussi"), rangee);
  return bloc;
}

export const carteMerveilles: CarteFiches = {
  trouver: (_c, slug) => {
    const m = merveilles.find((x) => x.k === slug);
    return m ? element(m) : null;
  },
  lister: () => merveilles.map((m) => ({ slug: m.k, nom: m.n })),
  voir: (e) => {
    const m = merveilles.find((x) => x.k === e.slug);
    if (!m) return;
    document.getElementById("dossier-view")?.classList.remove("open");
    changerMerveilles({ affiche: true, cats: new Set([...etatMerveilles().cats, m.c]) });
    options!.volVers(m.ll, e.zoom);
  },
  complement: (e) => {
    const m = merveilles.find((x) => x.k === e.slug);
    return m ? { avant: figurePhoto(m, 960), apres: liens(m) } : null;
  },
};

/** Fiche complète, ouverte depuis l'encyclopédie. */
export function ouvrirFicheMerveille(slug: string): void {
  void Promise.all([chargerMerveilles(), import("./ficheElement")]).then(([, f]) => f.ouvrirEcranElement("merveille", slug, carteMerveilles));
}

function apercu(m: Merveille): void {
  montrerApercu({
    categorie: "merveille",
    slug: m.k,
    nom: m.n,
    type: categorieMerveille(m.c).nom,
    image: figurePhoto(m, 480),
    lignes: [["Pays", m.pays], ["État", m.etat]],
    note: m.approx || null,
    carte: carteMerveilles,
  });
}

export function brancherMerveilles(map: L.Map, o: OptionsMerveilles): void {
  options = o;
  const pane = map.createPane("merveilles");
  pane.style.zIndex = "645";
  const calque = L.layerGroup().addTo(map);

  const bulle = noeud("div", "mv-bulle");
  bulle.hidden = true;
  map.getContainer().append(bulle);
  const fermerBulle = () => void (bulle.hidden = true);
  function ouvrirBulle(m: Merveille): void {
    bulle.replaceChildren(
      figurePhoto(m, 480),
      noeud("p", "mv-nom", m.n),
      noeud("p", "mv-cat", categorieMerveille(m.c).nom),
      noeud("p", "mv-pays", m.pays),
    );
    bulle.style.setProperty("--mv", categorieMerveille(m.c).couleur);
    bulle.hidden = false;
    const p = map.latLngToContainerPoint([m.ll[1], m.ll[0]]);
    const taille = map.getSize();
    const [x, y] = placerBulle(p.x, p.y, bulle.offsetWidth, bulle.offsetHeight, taille.x, taille.y);
    bulle.style.left = `${x}px`;
    bulle.style.top = `${y}px`;
  }
  map.on("movestart zoomstart", fermerBulle);

  function dessiner(): void {
    calque.clearLayers();
    fermerBulle();
    const e = etatMerveilles();
    if (!e.affiche) return;
    for (const m of visibles(merveilles, e.cats)) {
      const icone = L.divIcon({ className: `mv-point mv-${m.c}`, html: "<span></span>", iconSize: [18, 18] });
      const mk = L.marker([m.ll[1], m.ll[0]], { icon: icone, pane: "merveilles", keyboard: true });
      // Au doigt il n'y a pas de survol : le toucher ouvre l'aperçu, qui montre la photo.
      mk.on("mouseover", () => window.matchMedia("(hover: hover)").matches && ouvrirBulle(m));
      mk.on("mouseout", fermerBulle);
      mk.on("click", (ev) => {
        L.DomEvent.stopPropagation((ev as L.LeafletMouseEvent).originalEvent);
        fermerBulle();
        apercu(m);
      });
      calque.addLayer(mk);
      mk.getElement()?.setAttribute("aria-label", `${m.n} — ${categorieMerveille(m.c).nom}`);
    }
  }

  const legende = noeud("aside", "mv-legende");
  legende.hidden = true;
  legende.setAttribute("aria-label", "Légende des merveilles du monde");
  colonneInfos().append(legende);
  function dessinerLegende(): void {
    const e = etatMerveilles();
    legende.replaceChildren();
    legende.hidden = !e.affiche;
    if (!e.affiche) return;
    legende.append(noeud("h3", "", "Merveilles du monde"));
    for (const c of CATEGORIES_MERVEILLES) {
      const ligne = noeud("label", `mv-ligne mv-${c.id}`);
      const coche = noeud("input", "");
      coche.type = "checkbox";
      coche.checked = e.cats.has(c.id);
      coche.addEventListener("change", () => {
        const cats = new Set(etatMerveilles().cats);
        if (coche.checked) cats.add(c.id);
        else cats.delete(c.id);
        changerMerveilles({ cats });
      });
      const puce = noeud("span", "mv-puce");
      puce.append(noeud("span", ""));
      const nb = merveilles.length ? String(merveilles.filter((m) => m.c === c.id).length) : "";
      ligne.append(coche, puce, noeud("span", "mv-libelle", c.nom), noeud("span", "mv-nb", nb));
      legende.append(ligne);
    }
    const actions = noeud("div", "mv-actions");
    actions.append(
      bouton("", "Tout afficher", () => changerMerveilles({ cats: toutesLesCategories() })),
      bouton("", "Tout masquer", () => changerMerveilles({ cats: new Set() })),
      bouton("", "Fermer", () => changerMerveilles({ affiche: false })),
    );
    legende.append(actions);
  }

  const caseLegende = document.getElementById("toggle-merveilles") as HTMLInputElement;
  caseLegende.addEventListener("change", () => changerMerveilles({ affiche: caseLegende.checked, cats: toutesLesCategories() }));

  surChangementMerveilles((e) => {
    caseLegende.checked = e.affiche;
    dessiner();
    dessinerLegende();
    if (e.affiche && !merveilles.length) {
      chargerMerveilles()
        .then(() => (dessiner(), dessinerLegende()))
        .catch((err) => console.error("Merveilles du monde non chargées :", err));
    }
  });
}
