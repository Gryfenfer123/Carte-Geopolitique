// Fiche du Royaume-Uni : la « / » de la fête nationale ouvre les quatre fêtes des nations (demande de Martin, 2026-12-30).
// Même fenêtre et mêmes codes que la photo d'un dirigeant (.ld-pop, dirigeantsCarte.css). Sources : docs/sources/dossiers.md.
import { urlPhoto } from "./dirigeants";
import "./dirigeantsCarte.css";
import "./fetesRoyaumeUni.css";

const FETES = [
  { nom: "Saint David's Day", date: "1er mars", nation: "Pays de Galles", texte: "Célèbre saint David, saint patron du pays de Galles.", ferie: false,
    photo: "Dragon and daffodils for St David's Day - geograph.org.uk - 7695609.jpg", credit: "Eirian Evans, CC BY-SA 2.0", alt: "Dragon gallois et jonquilles pour la Saint David" },
  { nom: "Saint Patrick's Day", date: "17 mars", nation: "Irlande du Nord", texte: "Célèbre saint Patrick, saint patron de l'Irlande.", ferie: true,
    photo: "St Patricks Day Parade, Downpatrick, March 2010 (05).JPG", credit: "Ardfern, CC BY-SA 3.0", alt: "Chapeaux verts au défilé de la Saint Patrick à Downpatrick" },
  { nom: "Saint George's Day", date: "23 avril", nation: "Angleterre", texte: "Célèbre saint Georges, saint patron de l'Angleterre.", ferie: false,
    photo: "St George's day celebrations 2010 Ashton Tameside England.jpg", credit: "© Clicksmith Shutter, CC BY 2.0", alt: "Célébration de la Saint Georges avec des drapeaux anglais" },
  { nom: "Saint Andrew's Day", date: "30 novembre", nation: "Écosse", texte: "Célèbre saint André, saint patron de l'Écosse.", ferie: true,
    photo: "Scottish Flag.jpg", credit: "flickrtickr2009, CC BY 2.0", alt: "Drapeau écossais à la croix de Saint André" },
];

/** Pour la page « Sources » : les crédits ne s'affichent que là. */
export const FETES_PHOTOS = FETES.map(({ photo, credit, alt }) => ({ photo, credit, alt }));

let fenetre: HTMLElement | null = null;
let ancre: HTMLButtonElement | null = null;
let delai = 0;

const noeud = (balise: string, classe: string, texte = "") => {
  const e = document.createElement(balise);
  e.className = classe;
  e.textContent = texte;
  return e;
};

function creer(): HTMLElement {
  const f = noeud("div", "ld-pop fn-pop");
  f.id = "fn-pop";
  f.setAttribute("role", "dialog");
  f.setAttribute("aria-label", "Fêtes des quatre nations du Royaume-Uni");
  f.hidden = true;
  const liste = noeud("ol", "fn-liste");
  for (const x of FETES) {
    const li = noeud("li", "fn-fete");
    const cadre = noeud("div", "fn-photo");
    const img = document.createElement("img");
    img.src = urlPhoto(x.photo, 200)!;
    img.alt = x.alt;
    img.referrerPolicy = "no-referrer";
    img.addEventListener("error", () => cadre.replaceChildren(noeud("span", "fn-absente", "Photo non disponible")), { once: true });
    cadre.append(img);
    const corps = noeud("div", "fn-corps");
    const pied = noeud("p", "fn-pied");
    pied.append(noeud("span", x.ferie ? "fn-statut fn-ferie" : "fn-statut", x.ferie ? "Férié" : "Non férié"));
    corps.append(noeud("p", "ldp-nom", x.nom), noeud("p", "ldp-depuis", `${x.date} · ${x.nation}`), noeud("p", "fn-texte", x.texte), pied);
    li.append(cadre, corps);
    liste.append(li);
  }
  f.append(liste);
  f.addEventListener("pointerenter", () => clearTimeout(delai));
  f.addEventListener("pointerleave", (e) => e.pointerType === "mouse" && fermerBientot());
  document.body.append(f);
  document.addEventListener("keydown", (e) => e.key === "Escape" && fermer());
  document.addEventListener("pointerdown", (e) => {
    if (!(e.target as HTMLElement).closest?.(".fn-pop, .fn-barre")) fermer();
  });
  // La fiche défile ou la fenêtre change de taille : on referme (sauf si c'est la liste elle-même qui défile).
  window.addEventListener("scroll", (e) => e.target !== fenetre && fermer(), true);
  window.addEventListener("resize", () => fermer());
  return f;
}

function placer(f: HTMLElement, a: HTMLElement): void {
  const r = a.getBoundingClientRect();
  const m = 10;
  const w = f.offsetWidth;
  const h = f.offsetHeight;
  const petit = window.innerWidth <= 820;
  const x = petit ? (window.innerWidth - w) / 2 : r.left - w - 14 >= m ? r.left - w - 14 : r.right + 14;
  const y = petit ? (r.bottom + 8 + h > window.innerHeight - m ? r.top - h - 8 : r.bottom + 8) : r.top + r.height / 2 - h / 2;
  f.style.left = `${Math.max(m, Math.min(x, window.innerWidth - w - m))}px`;
  f.style.top = `${Math.max(m, Math.min(y, window.innerHeight - h - m))}px`;
}

function ouvrir(a: HTMLButtonElement): void {
  clearTimeout(delai);
  fenetre ??= creer();
  ancre = a;
  fenetre.hidden = false;
  a.setAttribute("aria-expanded", "true");
  placer(fenetre, a);
  fenetre.classList.add("ld-pop-visible");
}

function fermer(): void {
  clearTimeout(delai);
  if (!fenetre || !ancre) return;
  ancre.setAttribute("aria-expanded", "false");
  ancre = null;
  fenetre.classList.remove("ld-pop-visible");
  fenetre.hidden = true;
}

// Petit délai : le temps de passer de la barre à la fenêtre.
function fermerBientot(): void {
  clearTimeout(delai);
  delai = window.setTimeout(fermer, 250);
}

/** Remplace la « / » de la valeur affichée par le bouton ; le texte enregistré n'est pas modifié. */
export function habillerFeteRoyaumeUni(valeur: HTMLElement, texte: string): void {
  const i = texte.indexOf("/");
  if (i < 0) return;
  fermer();
  const b = document.createElement("button");
  b.type = "button";
  b.className = "fn-barre";
  b.textContent = "/";
  b.title = "Voir les fêtes des quatre nations";
  b.setAttribute("aria-label", b.title);
  b.setAttribute("aria-expanded", "false");
  let pointeur = "mouse";
  b.addEventListener("pointerenter", (e) => e.pointerType === "mouse" && ouvrir(b));
  b.addEventListener("pointerleave", (e) => e.pointerType === "mouse" && fermerBientot());
  b.addEventListener("pointerdown", (e) => (pointeur = e.pointerType));
  b.addEventListener("click", (e) => {
    // Au doigt et au clavier : un appui ouvre, un second ferme. À la souris, le survol suffit.
    if (e.detail !== 0 && pointeur === "mouse") return ouvrir(b);
    if (ancre === b) return fermer();
    ouvrir(b);
  });
  valeur.replaceChildren(texte.slice(0, i), b, texte.slice(i + 1));
}
