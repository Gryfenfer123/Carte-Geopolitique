// Encyclopédie › Géographie : dossiers « Ressources naturelles » et « Fleuves et lacs », rangés par pays.
// Les rubriques sont en base (supabase/dossiers/dossiers_v4.sql, identifiants fixes) ; les sous-rubriques par pays et les
// cartes sont affichées à partir des données de la carte, et ouvrent la MÊME fiche que le symbole ou le tracé.
import "./geoNature.css";
import { correspond, parPays, type ElementGeo } from "./geoNatureModel";
import type { CarteFiches } from "./ficheElement";

export const RUBRIQUES_NATURE: Record<string, "ressources" | "hydro"> = {
  "68796472-0000-4000-8000-000000000002": "ressources",
  "68796472-0000-4000-8000-000000000005": "hydro",
};
const PAR_PAGE = 60;

let carteHydro: CarteFiches | null = null;
let degrade: (cle: string) => string = () => ""; // le bandeau des vignettes des autres dossiers (fourni par dossier.ts)
/** main.ts fournit l'accès aux fiches des fleuves et des lacs (le même que celui de la carte). */
export const brancherGeoNature = (c: CarteFiches): void => void (carteHydro = c);

const lire = async <T>(f: string): Promise<T> => {
  const r = await fetch(import.meta.env.BASE_URL + "data/" + f);
  if (!r.ok) throw new Error("HTTP " + r.status);
  return r.json() as Promise<T>;
};
const caches = new Map<string, Promise<ElementGeo[]>>();
function charger(genre: "ressources" | "hydro"): Promise<ElementGeo[]> {
  let p = caches.get(genre);
  if (!p) {
    p =
      genre === "hydro"
        ? lire<Omit<ElementGeo, "groupe">[]>("fiches/hydro_pays.json").then((l) => l.map((x) => ({ ...x, groupe: x.c === "lac" ? "Lacs" : "Fleuves et rivières" })))
        : import("./ressourcesModel").then(async ({ RESSOURCES }) => {
            const listes = await Promise.all(
              RESSOURCES.map(async (r) =>
                (await lire<{ k: string; n: string; pays: string }[]>(`raw/ressources/${r.id}.json`)).map((s): ElementGeo => ({ c: "ressource", s: s.k, n: s.n, p: s.pays ? [s.pays] : [], groupe: r.nom }))
              )
            );
            return listes.flat();
          });
    p.catch(() => caches.delete(genre));
    caches.set(genre, p);
  }
  return p;
}

async function ouvrir(e: ElementGeo): Promise<void> {
  const [fiche, carte] = await Promise.all([
    import("./ficheElement"),
    e.c === "ressource" ? import("./ressourcesCarte").then((m) => m.carteRessources) : Promise.resolve(carteHydro),
  ]);
  if (!carte) return;
  if (e.c === "ressource") await carte.contenu?.(e.c, e.s); // charge le fichier de la ressource avant d'ouvrir
  // Même accès que la carte ; seul « Voir sur la carte » referme en plus l'encyclopédie, qui sinon resterait par-dessus.
  fiche.ouvrirEcranElement(e.c, e.s, {
    ...carte,
    voir: (element) => {
      document.getElementById("dossier-view")?.classList.remove("open");
      carte.voir(element);
    },
  });
}

const el = <K extends keyof HTMLElementTagNameMap>(balise: K, classe: string, texte?: string): HTMLElementTagNameMap[K] => {
  const n = document.createElement(balise);
  n.className = classe;
  if (texte !== undefined) n.textContent = texte;
  return n;
};
const bouton = (classe: string, texte: string, action: () => void): HTMLButtonElement => {
  const b = el("button", classe, texte);
  b.type = "button";
  b.addEventListener("click", action);
  return b;
};
const champ = (libelle: string, saisie: (v: string) => void): HTMLInputElement => {
  const i = el("input", "gn-recherche");
  i.type = "search";
  i.placeholder = libelle;
  i.setAttribute("aria-label", libelle);
  i.addEventListener("input", () => saisie(i.value));
  return i;
};

/** Carte de fiche : mêmes classes que les fiches des autres dossiers (design/carteFiche.css). */
function carteFiche(e: ElementGeo): HTMLElement {
  const carte = el("div", "dossier-entry carte-fiche nat-texte gn-fiche");
  const tete = el("div", "cf-tete");
  const texte = el("div", "cf-texte");
  texte.append(el("div", "cf-kicker", e.c === "ressource" ? e.groupe : e.c === "lac" ? "Lac" : "Cours d’eau"));
  const titre = bouton("entry-title gn-titre", e.n, () => void ouvrir(e));
  texte.append(titre);
  if (e.p.length > 1) texte.append(el("p", "cf-intro", "Partagé : " + e.p.join(", ")));
  tete.append(texte);
  carte.append(tete);
  return carte;
}

// Pays ouvert dans chaque dossier : retrouvé quand on revient sur la page.
const ouvert: Partial<Record<"ressources" | "hydro", string>> = {};

function afficher(zone: HTMLElement, genre: "ressources" | "hydro", pays: [string, ElementGeo[]][]): void {
  const choisi = pays.find(([nom]) => nom === ouvert[genre]);
  const corps = el("div", "gn-corps");
  if (!choisi) {
    const grille = el("div", "dossier-sections-grid");
    const remplir = (saisie: string) =>
      grille.replaceChildren(
        ...pays
          .filter(([nom]) => correspond(nom, saisie))
          .map(([nom, liste]) => {
            const b = bouton("dossier-summary-card dsc-section-card gn-pays", "", () => {
              ouvert[genre] = nom;
              afficher(zone, genre, pays);
            });
            const banniere = el("div", "dsc-banner");
            banniere.style.backgroundImage = degrade(nom);
            banniere.append(el("div", "dsc-banner-pattern"));
            const texte = el("div", "dsc-body");
            texte.append(el("div", "dsc-name", nom), el("div", "gn-nombre", `${liste.length} fiche${liste.length > 1 ? "s" : ""}`));
            b.append(banniere, texte);
            return b;
          })
      );
    remplir("");
    corps.append(champ("Chercher un pays", remplir), grille);
  } else {
    const [nom, liste] = choisi;
    const resultats = el("div", "gn-resultats");
    let limite = PAR_PAGE;
    let saisie = "";
    const remplir = () => {
      const vus = liste.filter((e) => correspond(e.n, saisie) || correspond(e.groupe, saisie)).sort((a, b) => a.groupe.localeCompare(b.groupe, "fr") || a.n.localeCompare(b.n, "fr"));
      resultats.replaceChildren();
      let groupe = "";
      let grille: HTMLElement | null = null;
      for (const e of vus.slice(0, limite)) {
        if (e.groupe !== groupe || !grille) {
          groupe = e.groupe;
          grille = el("div", "gn-grille");
          resultats.append(el("div", "dossier-cat-section-title", `${groupe} (${vus.filter((x) => x.groupe === groupe).length})`), grille);
        }
        grille.append(carteFiche(e));
      }
      if (!vus.length) resultats.append(el("p", "muted", "Aucune fiche ne correspond."));
      if (vus.length > limite)
        resultats.append(
          bouton("gn-bouton gn-plus", `Afficher plus (${vus.length - limite} restantes)`, () => {
            limite += PAR_PAGE;
            remplir();
          })
        );
    };
    remplir();
    corps.append(
      bouton("gn-bouton gn-retour", "← Tous les pays", () => {
        delete ouvert[genre];
        afficher(zone, genre, pays);
      }),
      el("h3", "gn-titre-pays", nom),
      champ("Chercher une fiche", (v) => {
        saisie = v;
        limite = PAR_PAGE;
        remplir();
      }),
      resultats
    );
  }
  zone.replaceChildren(corps);
}

let tour = 0;
/** Appelé à chaque changement de rubrique d'un dossier : sans effet ailleurs que dans les deux dossiers de géographie. */
export function decorerGeoNature(sectionId: string | null | undefined, bandeau: (cle: string) => string): void {
  degrade = bandeau;
  const mon = ++tour;
  document.getElementById("gn-galerie")?.remove();
  const genre = sectionId ? RUBRIQUES_NATURE[sectionId] : undefined;
  if (!genre) return;
  const zone = el("div", "gn-galerie");
  zone.id = "gn-galerie";
  zone.append(el("p", "muted", "Chargement des fiches…"));
  document.getElementById("dossier-section-bar")?.before(zone);
  charger(genre).then(
    (elements) => mon === tour && afficher(zone, genre, parPays(elements)),
    () => mon === tour && zone.replaceChildren(el("p", "muted", "Les fiches n'ont pas pu être chargées."))
  );
}
