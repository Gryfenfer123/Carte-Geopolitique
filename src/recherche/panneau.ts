// Panneau des résultats de la recherche : filtres par type, une ligne « timbre » par résultat, « Essayez aussi ».
// Forme choisie par Martin le 2027-01-02 (maquette C), à la taille d'avant. Le tri est dans correspondance.ts.
import { FAMILLES, familleDe, famillesPresentes, idees, type Cherchable, type Famille } from "./correspondance";

export type Resultat = Cherchable & { sub: string; pistes?: string[] };

const MAX_TOUT = 10;
const MAX_FILTRE = 30;

const DESSINS: Record<Famille, string> = {
  pays: '<path d="M5 21V4h13l-3 4 3 4H5"/>',
  texte: '<path d="M5 3h10l4 4v14H5zM8.5 11h7M8.5 15h7"/>',
  arbre: '<rect x="9" y="3" width="6" height="5"/><rect x="3" y="16" width="6" height="5"/><rect x="15" y="16" width="6" height="5"/><path d="M12 8v4M6 16v-4h12v4"/>',
  frise: '<path d="M2 12h20M7 12V6M13 12v6M18 12V7"/><circle cx="7" cy="12" r="1.6"/><circle cx="13" cy="12" r="1.6"/><circle cx="18" cy="12" r="1.6"/>',
  personnage: '<circle cx="12" cy="8" r="4"/><path d="M4 21c1-5 4-7 8-7s7 2 8 7"/>',
  groupe: '<circle cx="9" cy="8" r="3.5"/><path d="M2 20c1-5 4-6 7-6s6 1 7 6M16 5.5a3 3 0 0 1 0 5.5M18 14c2.5.5 3.5 2.5 4 5"/>',
  lieu: '<path d="M12 21c-4-5-6-8-6-11a6 6 0 0 1 12 0c0 3-2 6-6 11z"/><circle cx="12" cy="10" r="2"/>',
  dossier: '<path d="M3 7V5h6l2 2h10v12H3z"/>',
  historique: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l4 2"/>',
  autre: '<rect x="4" y="5" width="16" height="14"/><path d="M4 16l5-5 4 4 3-3 4 4"/>',
};

function bouton(classe: string, texte: string, action: () => void): HTMLButtonElement {
  const b = document.createElement("button");
  b.type = "button";
  b.className = classe;
  b.textContent = texte;
  b.addEventListener("click", action);
  return b;
}

function ligne<T extends Resultat>(r: T, choisir: (r: T) => void): HTMLButtonElement {
  const b = bouton("rech-resultat", "", () => choisir(r));
  const famille = familleDe(r);
  b.innerHTML = `<span class="rech-timbre" data-famille="${famille}" aria-hidden="true"><i class="d-perfo"><svg viewBox="0 0 24 24">${DESSINS[famille]}</svg></i></span><span class="rech-mots"><b></b><small></small></span>`;
  b.querySelector("b")!.textContent = r.label;
  b.querySelector("small")!.textContent = r.sub.replace(" · dans ", " · ").replace(/ \/ /g, ", ");
  return b;
}

let filtre: Famille | null = null; // gardé d'une lettre à l'autre, oublié dès qu'il ne donne plus rien

export function afficherResultats<T extends Resultat>(
  panneau: HTMLElement,
  o: {
    saisie: string;
    resultats: T[]; // déjà triés
    historiques: T[]; // États de la carte historique : leurs places sont gardées, pour que les dossiers ne les chassent pas
    chargement: boolean;
    secours: string[]; // idées proposées quand rien n'est trouvé
    choisir: (r: T) => void;
    essayer: (texte: string) => void;
  }
): void {
  const tout = [...o.resultats, ...o.historiques];
  const familles = famillesPresentes(tout);
  if (filtre && !familles.includes(filtre)) filtre = null;
  const montres = filtre
    ? tout.filter((r) => familleDe(r) === filtre).slice(0, MAX_FILTRE)
    : [...o.resultats.slice(0, MAX_TOUT - o.historiques.length), ...o.historiques];
  panneau.replaceChildren();

  if (familles.length > 1) {
    const barre = document.createElement("div");
    barre.className = "rech-filtres";
    barre.setAttribute("role", "group");
    barre.setAttribute("aria-label", "Filtrer les résultats");
    for (const f of [null, ...familles]) {
      const puce = bouton("rech-filtre", f ? FAMILLES[f].nom : "Tout", () => {
        filtre = f;
        afficherResultats(panneau, o);
        panneau.scrollTop = 0;
        panneau.querySelector<HTMLElement>('.rech-filtre[aria-pressed="true"]')?.focus();
      });
      puce.setAttribute("aria-pressed", String(f === filtre));
      barre.append(puce);
    }
    panneau.append(barre);
  }

  for (const r of montres) panneau.append(ligne(r, o.choisir));

  if (!montres.length) {
    const vide = document.createElement("p");
    vide.className = "rech-vide";
    vide.textContent = o.chargement ? "Recherche en cours…" : `Rien trouvé pour « ${o.saisie.trim()} ».`;
    panneau.append(vide);
  }
  const suggestions = montres.length ? idees(montres, o.saisie) : o.chargement ? [] : o.secours;
  if (suggestions.length) {
    const pied = document.createElement("p");
    pied.className = "rech-idees";
    pied.append("Essayez aussi : ");
    suggestions.forEach((s, i) => pied.append(i ? ", " : "", bouton("rech-idee", s, () => o.essayer(s))));
    panneau.append(pied);
  }
  panneau.classList.add("open");
}
