// Dossier d'un PAYS › Géographie : les éléments de la carte qui concernent ce pays, rangés dans la bonne sous-catégorie
// (demande de Martin, 2026-12-30 ; ils étaient dans l'Encyclopédie). Rien n'est copié ni recréé : chaque carte ouvre la
// fenêtre ou la fiche que la carte du monde ouvre déjà, avec le même identifiant (modifications et favoris communs).
import "./geoPays.css";
import { decoupages, parNom } from "./geoDossierModel";
import { AUTRES_NOMS, blocsDe, memePays, trier, type Bloc, type ElementGeo } from "./geoPaysModel";
import type { CarteFiches } from "./ficheElement";

type Carte = { genre: string; nom: string; sous?: string; ouvrir: () => void };
type Groupe = { titre: string; cartes: Carte[]; action?: () => void };
const PAR_PAGE = 60;

let carteHydro: CarteFiches | null = null;
/** main.ts fournit l'accès aux fiches des fleuves et des lacs (le même que celui de la carte). */
export const brancherGeoPays = (c: CarteFiches): void => void (carteHydro = c);

const lire = async <T>(f: string): Promise<T> => {
  const r = await fetch(import.meta.env.BASE_URL + "data/" + f);
  if (!r.ok) throw new Error("HTTP " + r.status);
  return r.json() as Promise<T>;
};
const fermerDossier = () => document.getElementById("dossier-view")?.classList.remove("open");

/** La petite fenêtre des subdivisions appartient à la carte : on la pose devant le dossier le temps de la lecture. */
function devantLeDossier(): void {
  const p = document.getElementById("infra-panel")!;
  if (p.classList.contains("devant-dossier")) return;
  const repere = document.createComment("infra-panel");
  p.replaceWith(repere);
  document.body.append(p);
  p.classList.add("devant-dossier");
  const dossier = document.getElementById("dossier-view")!;
  const obs = new MutationObserver(() => {
    if (p.classList.contains("open") && dossier.classList.contains("open")) return;
    obs.disconnect();
    if (!dossier.classList.contains("open")) p.classList.remove("open");
    p.classList.remove("devant-dossier");
    repere.replaceWith(p);
  });
  obs.observe(p, { attributes: true, attributeFilter: ["class"] });
  obs.observe(dossier, { attributes: true, attributeFilter: ["class"] });
}

async function ouvrirElement(e: ElementGeo): Promise<void> {
  const [fiche, carte] = await Promise.all([
    import("./ficheElement"),
    e.c === "ressource" ? import("./ressourcesCarte").then((m) => m.carteRessources) : Promise.resolve(carteHydro),
  ]);
  if (!carte) return;
  if (e.c === "ressource") await carte.contenu?.(e.c, e.s); // charge le fichier de la ressource avant d'ouvrir
  // Même accès que la carte ; seul « Voir sur la carte » referme en plus le dossier, qui sinon resterait par-dessus.
  fiche.ouvrirEcranElement(e.c, e.s, { ...carte, voir: (element) => (fermerDossier(), carte.voir(element)) });
}

async function elements(genre: "hydro" | "ressources"): Promise<ElementGeo[]> {
  if (genre === "hydro") return (await lire<Omit<ElementGeo, "groupe">[]>("fiches/hydro_pays.json")).map((x) => ({ ...x, groupe: x.c === "lac" ? "Lacs" : "Fleuves et rivières" }));
  const { RESSOURCES } = await import("./ressourcesModel");
  const listes = await Promise.all(
    RESSOURCES.map(async (r) =>
      (await lire<{ k: string; n: string; pays: string }[]>(`raw/ressources/${r.id}.json`)).map((s): ElementGeo => ({ c: "ressource", s: s.k, n: s.n, p: s.pays ? [s.pays] : [], groupe: r.nom }))
    )
  );
  return listes.flat();
}

async function charger(bloc: Bloc, iso3: string, noms: string[]): Promise<Groupe[]> {
  if (bloc === "hydro" || bloc === "ressources") {
    const du = (await elements(bloc)).filter((e) => e.p.some((p) => memePays(p, noms)));
    return trier(du).map(([titre, liste]) => ({
      titre,
      cartes: liste.map((e) => ({ genre: e.c === "ressource" ? e.groupe : e.c === "lac" ? "Lac" : "Cours d’eau", nom: e.n, sous: e.p.length > 1 ? "Partagé : " + e.p.join(", ") : undefined, ouvrir: () => void ouvrirElement(e) })),
    }));
  }
  if (bloc === "subdivisions") {
    const niveaux = decoupages().filter((d) => d.iso3 === iso3);
    if (!niveaux.length) return [];
    const sub = await import("./subdivisions");
    return Promise.all(
      niveaux.map(async (d) => ({
        titre: d.type,
        action: () => (fermerDossier(), sub.afficherSubdivisions(d.iso3, { iso3: d.iso3, fichier: d.fichier, pays: noms[0] })),
        cartes: parNom(await sub.traitsDe(d.fichier), (t) => t.properties.nom).map((t) => ({
          genre: t.properties.statut ?? d.type,
          nom: t.properties.nom,
          ouvrir: () => (devantLeDossier(), sub.ouvrirEncadreSubdivision(d.iso3, d.fichier, noms[0], t.properties)),
        })),
      }))
    );
  }
  if (bloc === "outremer") {
    const om = await import("./outreMer");
    const liste = parNom((await om.listeOutreMer()).filter((t) => memePays(t.etat, noms)), (t) => t.nom);
    return liste.length ? [{ titre: "Territoires d’outre-mer", cartes: liste.map((t) => ({ genre: t.type, nom: t.nom, ouvrir: () => void om.ouvrirFicheOutreMer(t.slug) })) }] : [];
  }
  const lieux = await import("./fichesLieux");
  // La capitale d'abord, puis les villes de la plus peuplée à la moins peuplée.
  const villes = (await lieux.listeVilles()).filter((v) => memePays(v.pays, noms)).sort((a, b) => Number(b.capitale) - Number(a.capitale) || b.pop - a.pop);
  return villes.length
    ? [{ titre: "Capitale et métropoles", cartes: villes.map((v) => ({ genre: v.capitale ? "Capitale" : "Métropole", nom: v.nom, ouvrir: () => void lieux.ouvrirFicheLieu(v.capitale ? "capitale" : "metropole", v.slug) })) }]
    : [];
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

/** Carte de fiche : mêmes classes que les fiches des autres dossiers (design/carteFiche.css). */
function carteFiche(c: Carte): HTMLElement {
  const carte = el("div", "dossier-entry carte-fiche nat-texte gn-fiche");
  const tete = el("div", "cf-tete");
  const texte = el("div", "cf-texte");
  texte.append(el("div", "cf-kicker", c.genre), bouton("entry-title gn-titre", c.nom, c.ouvrir));
  if (c.sous) texte.append(el("p", "cf-intro", c.sous));
  tete.append(texte);
  carte.append(tete);
  return carte;
}

function section(g: Groupe): HTMLElement {
  const boite = el("section", "gn-resultats");
  const tete = el("div", "geo-entete");
  tete.append(el("h3", "geo-titre", `${g.titre} (${g.cartes.length})`));
  if (g.action) tete.append(bouton("btn-primary", "Voir sur la carte", g.action));
  const grille = el("div", "gn-grille");
  let montrees = 0;
  const plus = bouton("gn-bouton gn-plus", "Afficher plus", () => ajouter());
  const ajouter = () => {
    grille.append(...g.cartes.slice(montrees, montrees + PAR_PAGE).map(carteFiche));
    montrees += PAR_PAGE;
    plus.hidden = montrees >= g.cartes.length;
  };
  ajouter();
  boite.append(tete, grille, plus);
  return boite;
}

let tour = 0;
/** Appelé à chaque changement de rubrique d'un dossier : sans effet hors de « Géographie » dans un dossier de pays. */
export function decorerGeoPays(pays: { type: string; id: string; label: string } | null, theme: string | undefined, rubrique: string | null): void {
  const mon = ++tour;
  document.getElementById("geo-pays")?.remove();
  const blocs = pays?.type === "country" ? blocsDe(theme, rubrique) : [];
  if (!blocs.length) return;
  const zone = el("div", "gn-corps");
  zone.id = "geo-pays";
  zone.append(el("p", "muted", "Chargement des fiches…"));
  document.getElementById("dossier-section-bar")?.before(zone);
  void (async () => {
    const { nomDuPays } = await import("./fichesLieux");
    const noms = [nomDuPays(pays!.id), pays!.label, ...(AUTRES_NOMS[pays!.id] ? [AUTRES_NOMS[pays!.id]] : [])];
    const groupes = (await Promise.all(blocs.map((b) => charger(b, pays!.id, noms)))).flat();
    if (mon !== tour) return;
    if (groupes.length) zone.replaceChildren(...groupes.map(section));
    else zone.remove();
  })().catch((e) => {
    console.error("Géographie du pays : chargement impossible", e);
    if (mon === tour) zone.replaceChildren(el("p", "muted", "Les fiches n'ont pas pu être chargées."));
  });
}
