// Dirigeants de la fiche pays : fonction bien visible, nom en titre, photo au survol (souris), au toucher (tactile) ou au clavier.
//
// POURQUOI un module à part : countryCard.ts et dossier.ts ne doivent pas grossir. dossier.ts ne fait que déposer les données de
// chaque dirigeant sur sa ligne (attributs data-*) ; ce module construit l'affichage et la petite fenêtre de photo.
import { creditPhoto, phraseDate, urlPhoto, type Dirigeant } from "./dirigeants";
import "./dirigeantsCarte.css";

const SILHOUETTE = `<svg viewBox="0 0 120 150" aria-hidden="true"><rect width="120" height="150" class="ldp-fond"/><circle cx="60" cy="56" r="24" class="ldp-forme"/><path d="M12 150c0-30 22-50 48-50s48 20 48 50z" class="ldp-forme"/></svg>`;

let fenetre: HTMLElement | null = null;
let courant: HTMLElement | null = null; // bouton-nom dont la fenêtre est ouverte
let dernierPointeur: string = "mouse";

function creerFenetre(): HTMLElement {
  const f = document.createElement("div");
  f.className = "ld-pop";
  f.id = "ld-pop";
  f.setAttribute("role", "tooltip");
  f.hidden = true;
  document.body.appendChild(f);
  return f;
}

function placer(f: HTMLElement, ancre: HTMLElement) {
  const r = ancre.getBoundingClientRect();
  const w = f.offsetWidth;
  const h = f.offsetHeight;
  const marge = 10;
  let x: number;
  let y: number;
  if (window.innerWidth <= 820) {
    // Petit écran : centrée, juste sous (ou au-dessus de) la ligne touchée.
    x = (window.innerWidth - w) / 2;
    y = r.bottom + 8 + h > window.innerHeight - marge ? r.top - h - 8 : r.bottom + 8;
  } else {
    // Bureau : à gauche du nom (la fiche est collée au bord droit) ; à droite si la place manque.
    x = r.left - w - 14 >= marge ? r.left - w - 14 : r.right + 14;
    y = r.top + r.height / 2 - h / 2;
  }
  f.style.left = `${Math.max(marge, Math.min(x, window.innerWidth - w - marge))}px`;
  f.style.top = `${Math.max(marge, Math.min(y, window.innerHeight - h - marge))}px`;
}

function remplir(f: HTMLElement, d: Dirigeant) {
  f.replaceChildren();
  const cadre = document.createElement("div");
  cadre.className = "ldp-photo";
  const src = urlPhoto(d.photo_file, 360);
  const neutre = () => {
    cadre.innerHTML = SILHOUETTE; // image de remplacement : aucune photo fiable disponible (ou elle n'a pas pu se charger)
    cadre.classList.add("ldp-neutre");
    cadre.dispatchEvent(new Event("ldp-neutre"));
  };
  if (src) {
    const img = document.createElement("img");
    img.alt = `Photographie de ${d.name}`;
    img.decoding = "async";
    img.referrerPolicy = "no-referrer";
    img.addEventListener("error", neutre, { once: true });
    img.src = src;
    cadre.appendChild(img);
  } else neutre();
  const nom = document.createElement("p");
  nom.className = "ldp-nom";
  nom.textContent = d.name;
  const depuis = document.createElement("p");
  depuis.className = "ldp-depuis";
  depuis.textContent = phraseDate(d) ?? "Date de prise de poste non renseignée";
  f.append(cadre, nom, depuis);
  const c = document.createElement("p");
  c.className = "ldp-credit";
  c.textContent = src ? `Photo : ${creditPhoto(d)}` : "Photo non disponible";
  f.appendChild(c);
  // Si l'image ne se charge pas (fichier retiré de Commons, réseau), on n'affiche plus de crédit pour une photo absente.
  cadre.addEventListener("ldp-neutre", () => (c.textContent = "Photo non disponible"));
}

function ouvrir(bouton: HTMLElement, d: Dirigeant) {
  fenetre ??= creerFenetre();
  if (courant && courant !== bouton) courant.removeAttribute("aria-describedby");
  courant = bouton;
  remplir(fenetre, d);
  fenetre.hidden = false;
  bouton.setAttribute("aria-describedby", "ld-pop");
  placer(fenetre, bouton);
  fenetre.classList.add("ld-pop-visible");
}

function fermer() {
  if (!fenetre || !courant) return;
  courant.removeAttribute("aria-describedby");
  courant.setAttribute("aria-expanded", "false");
  courant = null;
  fenetre.classList.remove("ld-pop-visible");
  fenetre.hidden = true;
}

let ecouteursGlobaux = false;
function installerEcouteursGlobaux() {
  if (ecouteursGlobaux) return;
  ecouteursGlobaux = true;
  document.addEventListener("keydown", (e) => e.key === "Escape" && fermer());
  // Toucher ailleurs que sur un nom ou sur la fenêtre : on ferme.
  document.addEventListener("pointerdown", (e) => {
    const t = e.target as HTMLElement | null;
    if (!t?.closest(".ld-nom, .ld-pop")) fermer();
  });
  // La fiche défile, la fenêtre resterait en l'air : on la referme.
  window.addEventListener("scroll", fermer, true);
  window.addEventListener("resize", fermer);
}

/** Remplit `ligne` : fonction (pastille) + nom (titre) ; `principal` = le dirigeant le plus important (plus grand, pastille pleine). */
export function habillerLigne(ligne: HTMLElement, d: Dirigeant, principal: boolean) {
  installerEcouteursGlobaux();
  ligne.replaceChildren();
  ligne.classList.add("ld-ligne");
  ligne.classList.toggle("ld-principal", principal);
  if (d.status) {
    const role = document.createElement("span");
    role.className = "ld-role";
    role.textContent = d.status;
    ligne.appendChild(role);
  }
  const nom = document.createElement("button");
  nom.type = "button";
  nom.className = "ld-nom";
  nom.textContent = d.name;
  nom.setAttribute("aria-expanded", "false");
  nom.title = "Photo et date de prise de poste";
  nom.addEventListener("pointerenter", (e) => {
    dernierPointeur = e.pointerType;
    if (e.pointerType === "mouse") ouvrir(nom, d);
  });
  nom.addEventListener("pointerleave", (e) => {
    if (e.pointerType === "mouse" && !nom.matches(":focus-visible")) fermer();
  });
  nom.addEventListener("pointerdown", (e) => (dernierPointeur = e.pointerType));
  nom.addEventListener("focus", () => {
    if (dernierPointeur === "mouse" && !nom.matches(":focus-visible")) return; // clic souris : pas de double ouverture
    ouvrir(nom, d);
  });
  nom.addEventListener("blur", () => fermer());
  nom.addEventListener("click", () => {
    // Tactile / stylet (et clavier : Entrée) : un appui ouvre, un second appui ferme. À la souris, le survol suffit.
    if (dernierPointeur === "mouse" && courant === nom) return;
    if (courant === nom && nom.getAttribute("aria-expanded") === "true") return fermer();
    ouvrir(nom, d);
    nom.setAttribute("aria-expanded", "true");
  });
  ligne.appendChild(nom);
}
