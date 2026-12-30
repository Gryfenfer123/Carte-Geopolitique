// Fiche d'un élément : fenêtre flottante au centre de l'écran (le tableau reste visible et cliquable derrière).
// Modification : même éditeur et même table que les autres fiches de la carte (ficheEditionUi, carte_fiches, catégorie « chimie »,
// clé = numéro atomique). Une fiche modifiée remplace l'affichage généré ; « Revenir à la fiche d'origine » la supprime.
import { editeurFiche } from "./ficheEditionUi";
import { chargerFiche, enregistrerFiche, retablirFiche } from "./ficheEditionStore";
import type { SectionEd } from "./ficheEditionModel";
import { legendeBohr, legendeReseau, svgBohr, svgReseau } from "./chimieSvg";
import { famille, sectionsFiche, TITRE_PHOTO, valeurLigne } from "./chimieModel";
import type { ElementChimie } from "./chimieModel";
import { urlPhoto } from "./design/dirigeants";

const CATEGORIE = "chimie";
const versions = new Map<number, SectionEd[] | null>();

function n<K extends keyof HTMLElementTagNameMap>(balise: K, classe = "", texte = ""): HTMLElementTagNameMap[K] {
  const e = document.createElement(balise);
  if (classe) e.className = classe;
  if (texte) e.textContent = texte;
  return e;
}
function bouton(classe: string, texte: string, clic: () => void, label?: string): HTMLButtonElement {
  const b = n("button", classe, texte);
  b.type = "button";
  if (label) b.setAttribute("aria-label", label);
  b.addEventListener("click", clic);
  return b;
}

export type OptionsFiche = {
  elements: ElementChimie[];
  surChangement: (z: number | null) => void; // pour mettre en évidence la case, ou la désélectionner à la fermeture
};
let fenetre: HTMLElement | null = null;
let courant: number | null = null;
let opts: OptionsFiche | null = null;

export const ficheOuverte = (): number | null => courant;

export function fermerFiche(): void {
  fenetre?.remove();
  fenetre = null;
  courant = null;
  document.removeEventListener("keydown", surTouche);
  opts?.surChangement(null);
}
function surTouche(ev: KeyboardEvent): void {
  if (!fenetre) return;
  if (ev.key === "Escape") fermerFiche();
  else if (!(ev.target instanceof HTMLInputElement || ev.target instanceof HTMLTextAreaElement)) {
    if (ev.key === "ArrowLeft") aller(-1);
    if (ev.key === "ArrowRight") aller(1);
  }
}
function aller(delta: number): void {
  if (courant === null || !opts) return;
  const z = courant + delta;
  if (z >= 1 && z <= opts.elements.length) void ouvrirFiche(z, opts);
}

async function version(z: number): Promise<SectionEd[] | null> {
  if (versions.has(z)) return versions.get(z) ?? null;
  try {
    const v = await chargerFiche(CATEGORIE, String(z));
    versions.set(z, v);
    return v;
  } catch (e) {
    console.error("Chimie : version modifiée non chargée", e);
    return null; // l'affichage d'origine reste disponible
  }
}

function figure(e: ElementChimie, secs: SectionEd[]): HTMLElement {
  const bloc = n("div", "chi-figures");
  const photo = valeurLigne(secs, TITRE_PHOTO, "Photographie");
  const src = urlPhoto(photo, 480);
  const fp = n("figure", "chi-fig");
  if (src) {
    const img = n("img");
    img.src = src;
    img.alt = `Photographie : ${e.fr}`;
    img.referrerPolicy = "no-referrer";
    img.loading = "lazy";
    const cred = valeurLigne(secs, TITRE_PHOTO, "Crédit");
    const leg = valeurLigne(secs, TITRE_PHOTO, "Légende");
    fp.append(img, n("figcaption", "", [leg, cred, "Wikimedia Commons"].filter(Boolean).join(" — ")));
  } else {
    fp.classList.add("chi-fig-vide");
    fp.append(n("p", "", "Pas de photographie pour le moment."), n("figcaption", "", e.art ? "Élément artificiel : aucune photographie d'un échantillon visible n'existe." : "Une photographie de l'élément peut être ajoutée en mode édition (rubrique Illustrations)."));
  }
  bloc.append(fp);
  const fb = n("figure", "chi-fig");
  const dessin = n("div", "chi-dessin");
  dessin.innerHTML = svgBohr(e.s, e.z, e.couches); // dessin généré par le code à partir de nombres : aucun texte saisi
  fb.append(dessin, n("figcaption", "", legendeBohr(e.z, e.couches)));
  bloc.append(fb);
  const cristal = svgReseau(e.reseauCode);
  if (cristal) {
    const fc = n("figure", "chi-fig");
    const d = n("div", "chi-dessin");
    d.innerHTML = cristal;
    fc.append(d, n("figcaption", "", legendeReseau(e.reseau ?? "")));
    bloc.append(fc);
  }
  return bloc;
}

function lecture(e: ElementChimie, secs: SectionEd[]): HTMLElement {
  const corps = n("div", "chi-corps");
  corps.append(figure(e, secs));
  for (const s of secs) {
    if (s.titre === TITRE_PHOTO) continue;
    const sec = n("section", "chi-rubrique");
    sec.append(n("h3", "", s.titre));
    const dl = n("dl", "chi-lignes");
    for (const l of s.lignes) dl.append(n("dt", "", l.l), n("dd", "", l.t));
    sec.append(dl);
    corps.append(sec);
  }
  return corps;
}

export async function ouvrirFiche(z: number, o: OptionsFiche): Promise<void> {
  opts = o;
  const e = o.elements.find((x) => x.z === z);
  if (!e) return;
  const nouvelle = !fenetre;
  courant = z;
  o.surChangement(z);
  if (!fenetre) {
    fenetre = n("div", "chi-fenetre");
    fenetre.setAttribute("role", "dialog");
    fenetre.setAttribute("aria-modal", "false");
    document.body.append(fenetre);
    document.addEventListener("keydown", surTouche);
  }
  const f = fenetre;
  const secsDef = sectionsFiche(e);
  const modifiee = await version(z);
  if (courant !== z || fenetre !== f) return; // l'utilisateur est déjà passé à un autre élément
  const secs = modifiee ?? secsDef;
  const fam = famille(e.cat);
  f.setAttribute("aria-label", `Fiche : ${e.fr}`);
  f.dataset.cat = e.cat;
  const entete = n("header", "chi-entete");
  const pastille = n("div", "chi-pastille");
  pastille.append(n("span", "chi-pz", String(e.z)), n("span", "chi-ps", e.s));
  const titres = n("div", "chi-titres");
  titres.append(n("h2", "", e.fr), n("p", "chi-sous", `${e.en} · ${fam.nom}`));
  const outils = n("div", "chi-outils");
  outils.append(
    bouton("chi-nav", "‹", () => aller(-1), "Élément précédent"),
    bouton("chi-nav", "›", () => aller(1), "Élément suivant"),
    bouton("chi-fermer", "×", fermerFiche, "Fermer la fiche")
  );
  (outils.children[0] as HTMLButtonElement).disabled = z <= 1;
  (outils.children[1] as HTMLButtonElement).disabled = z >= o.elements.length;
  entete.append(pastille, titres, outils);

  const barre = n("div", "chi-barre");
  if (modifiee) barre.append(n("span", "chi-etat", "Fiche modifiée"));
  barre.append(bouton("btn-small edit-control", "Modifier", () => editer(e, modifiee ?? secsDef, !!modifiee)));
  const corps = lecture(e, secs);
  f.replaceChildren(entete, barre, corps);
  if (nouvelle) rendreDeplacable(f, entete);
  if (nouvelle) (f.querySelector(".chi-fermer") as HTMLElement | null)?.focus({ preventScroll: true });
}

/** On peut déplacer la fiche en tirant son en-tête (pour voir les cases cachées derrière) ; double-clic : retour au centre. */
function rendreDeplacable(f: HTMLElement, poignee: HTMLElement): void {
  poignee.classList.add("chi-poignee");
  poignee.title = "Glisser pour déplacer la fiche (double-clic : recentrer)";
  poignee.addEventListener("dblclick", (ev) => {
    if ((ev.target as HTMLElement).closest("button")) return;
    f.style.left = f.style.top = f.style.transform = "";
  });
  poignee.addEventListener("pointerdown", (ev) => {
    if ((ev.target as HTMLElement).closest("button") || ev.button !== 0) return;
    const r = f.getBoundingClientRect();
    const dx = ev.clientX - r.left, dy = ev.clientY - r.top;
    f.style.transform = "none";
    const bouge = (m: PointerEvent): void => {
      f.style.left = Math.min(Math.max(m.clientX - dx, 8 - r.width + 80), window.innerWidth - 80) + "px";
      f.style.top = Math.min(Math.max(m.clientY - dy, 0), window.innerHeight - 60) + "px";
    };
    const fin = (): void => {
      document.removeEventListener("pointermove", bouge);
      document.removeEventListener("pointerup", fin);
    };
    document.addEventListener("pointermove", bouge);
    document.addEventListener("pointerup", fin);
    ev.preventDefault();
  });
}

function editer(e: ElementChimie, depart: SectionEd[], modifiee: boolean): void {
  const f = fenetre;
  if (!f) return;
  const z = e.z;
  const base = depart.some((s) => s.titre === TITRE_PHOTO) ? depart : [...depart, sectionsFiche(e).find((s) => s.titre === TITRE_PHOTO)!];
  const fin = () => opts && void ouvrirFiche(z, opts);
  const ed = editeurFiche({
    sections: base,
    modifiee,
    enregistrer: async (sections) => {
      versions.set(z, await enregistrerFiche(CATEGORIE, String(z), sections));
      fin();
    },
    retablir: async () => {
      await retablirFiche(CATEGORIE, String(z));
      versions.set(z, null);
      fin();
    },
    annuler: fin,
  });
  const corps = n("div", "chi-corps chi-edition");
  corps.append(ed);
  f.querySelector(".chi-barre")?.remove();
  f.querySelector(".chi-corps")?.replaceWith(corps);
}
