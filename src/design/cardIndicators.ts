// Choix des chiffres d'un pays dans la petite carte : remplace les deux menus déroulants de l'ancienne fiche.
//
// Idée : une planche de neuf « timbres » (une catégorie chacun). Aucun chiffre tant qu'on n'a pas choisi ;
// un clic montre tous les chiffres de la catégorie (un second clic les range), avec la place du pays parmi les autres. Un clic sur un chiffre colore la carte du monde avec lui
// (même état que le panneau Indicateurs : on appelle les mêmes fonctions, rien n'est dupliqué).
import { formatOwidNumber } from "../indicators";
import { ICONE_CATEGORIE, ICONE_CATEGORIE_DEFAUT, NOM_COURT_CATEGORIE } from "./cardIcons";
import { position, valeursTriees } from "./indicatorStats";
import { owidCategories, owidData, type OwidCategory, type OwidData, type OwidEntry, type OwidIndicator } from "./owid";

export interface IndicateursApi {
  getSelected(): { cat: string | null; ind: string | null };
  selectIndicator(cat: string | null, ind: string | null): void;
  onSelectionChange(cb: () => void): void;
}

function el<K extends keyof HTMLElementTagNameMap>(tag: K, cls: string): HTMLElementTagNameMap[K] {
  const e = document.createElement(tag);
  e.className = cls;
  return e;
}

// Les six teintes de catégorie du design, en boucle : la planche a neuf cases, les pictogrammes font la différence.
const TEINTES = ["--d-cat-1", "--d-cat-2", "--d-cat-3", "--d-cat-4", "--d-cat-5", "--d-cat-6"];

function rangFr(n: number): string {
  return n === 1 ? "1<sup>er</sup>" : `${n}<sup>e</sup>`;
}

export function creerChoixDesChiffres(api: IndicateursApi) {
  let racine: HTMLElement | null = null;
  const triees = new Map<string, number[]>();
  const syncs = new Set<() => void>();

  // Le choix peut changer ailleurs (panneau Indicateurs) : on remet la carte du pays à jour.
  api.onSelectionChange(() => syncs.forEach((f) => f()));

  function ligne(cat: OwidCategory, ind: OwidIndicator, e: OwidEntry | undefined, data: OwidData): HTMLButtonElement {
    const b = el("button", "ci-row");
    b.type = "button";
    b.dataset.ind = ind.id;
    const nom = el("span", "ci-nom");
    nom.textContent = ind.label;
    const val = el("span", "ci-val");
    b.append(nom, val);

    if (!e) {
      b.classList.add("ci-vide");
      val.textContent = "—";
    } else {
      const booleen = ind.unit === "oui/non";
      val.textContent = booleen ? (e.v ? "Oui" : "Non") : formatOwidNumber(e.v, ind.decimals);
      const sous = el("span", "ci-sous");
      if (!booleen) {
        const u = el("span", "ci-unite");
        u.textContent = ind.unit;
        sous.appendChild(u);
      }
      const an = el("span", "ci-annee");
      an.textContent = String(e.y);
      sous.appendChild(an);
      const src = el("span", "ci-source");
      src.textContent = ind.source + ((e.n ?? 1) > 1 ? ` · ${e.n} sources concordantes` : "");
      sous.appendChild(src);
      b.appendChild(sous);
      b.title = `Source : ${ind.source} (${ind.controle}).`;

      if (!booleen) {
        let tri = triees.get(ind.id);
        if (!tri) {
          tri = valeursTriees(data, ind.id);
          triees.set(ind.id, tri);
        }
        const p = position(tri, e.v);
        const place = el("span", "ci-place");
        const barre = el("span", "ci-barre");
        const rempli = document.createElement("i");
        rempli.style.width = `${Math.max(4, Math.round(p.partInferieure * 100))}%`;
        barre.appendChild(rempli);
        place.appendChild(barre);
        if (p.exAequo === 1) {
          const r = el("span", "ci-rang");
          r.innerHTML = `${rangFr(p.rang)}<span class="ci-sur">/${p.total}</span>`;
          place.appendChild(r);
        }
        place.title = `Plus élevé que ${Math.round(p.partInferieure * 100)} % des ${p.total} pays qui ont une donnée (dernière année disponible de chacun).`;
        b.appendChild(place);
      }
    }

    b.addEventListener("click", () => {
      const s = api.getSelected();
      // Second clic sur le chiffre déjà affiché : on retire la couleur de la carte.
      api.selectIndicator(cat.id, s.ind === ind.id ? null : ind.id);
    });
    return b;
  }

  async function render(container: HTMLElement, country: { isoA3: string }): Promise<void> {
    racine = container;
    syncs.clear(); // seule la carte du pays affichée compte : on ne garde pas les anciennes
    container.replaceChildren();
    container.dataset.iso = country.isoA3;
    const [cats, data] = await Promise.all([owidCategories(), owidData()]);
    // Réponse tardive d'un pays précédent : on ne touche à rien.
    if (!cats || !data || racine !== container || container.dataset.iso !== country.isoA3) return;
    const pays = data[country.isoA3] ?? {};

    const planche = el("div", "ci-planche");
    planche.setAttribute("role", "group");
    planche.setAttribute("aria-label", "Catégories de chiffres");
    const liste = el("div", "ci-liste");
    container.append(planche, liste);

    let courante = ""; // à l'ouverture d'une fiche, aucune catégorie : les chiffres restent rangés

    const onglets = new Map<string, HTMLButtonElement>();
    cats.forEach((c, i) => {
      const cadre = el("div", "ci-tabw");
      const b = el("button", "ci-tab d-perfo");
      b.type = "button";
      b.dataset.cat = c.id;
      b.style.setProperty("--tab", `var(${TEINTES[i % TEINTES.length]})`);
      b.title = c.label;
      b.innerHTML = (ICONE_CATEGORIE[c.id] ?? ICONE_CATEGORIE_DEFAUT) + '<span class="ci-tab-nom"></span>';
      (b.querySelector(".ci-tab-nom") as HTMLElement).textContent = NOM_COURT_CATEGORIE[c.id] ?? c.label;
      b.addEventListener("click", () => choisir(courante === c.id ? "" : c.id));
      cadre.appendChild(b);
      planche.appendChild(cadre);
      onglets.set(c.id, b);
    });

    function synchroniser() {
      if (racine !== container) return;
      const s = api.getSelected();
      onglets.forEach((b, id) => {
        b.setAttribute("aria-pressed", String(id === courante));
        (b.parentElement as HTMLElement).toggleAttribute("data-courant", id === courante);
        b.toggleAttribute("data-carte", !!s.ind && s.cat === id);
      });
      liste.querySelectorAll<HTMLButtonElement>(".ci-row").forEach((r) => r.setAttribute("aria-pressed", String(!!s.ind && r.dataset.ind === s.ind)));
    }
    syncs.add(synchroniser);

    function choisir(id: string) {
      courante = id;
      const cat = cats!.find((c) => c.id === id);
      liste.replaceChildren();
      if (!cat) {
        const invite = el("p", "ci-aide");
        invite.textContent = "Choisissez une catégorie pour voir ses chiffres.";
        liste.appendChild(invite);
        return synchroniser();
      }
      const avec = cat.indicators.filter((i) => pays[i.id]);
      const sans = cat.indicators.filter((i) => !pays[i.id]);

      const entete = el("div", "ci-entete");
      const titre = el("h4", "ci-titre");
      titre.textContent = cat.label;
      const compte = el("span", "ci-compte");
      compte.textContent = `${avec.length} sur ${cat.indicators.length}`;
      entete.append(titre, compte);
      const aide = el("p", "ci-aide");
      aide.textContent = "Cliquez sur un chiffre pour colorier la carte du monde. Un second clic sur la catégorie range ses chiffres.";
      liste.append(entete, aide);

      const lignes = el("div", "ci-lignes");
      avec.forEach((i) => lignes.appendChild(ligne(cat, i, pays[i.id], data!)));
      liste.appendChild(lignes);
      if (sans.length) {
        const bloc = el("div", "ci-sans");
        const t = el("p", "ci-sans-titre");
        t.textContent = "Pas de donnée pour ce pays";
        bloc.appendChild(t);
        sans.forEach((i) => bloc.appendChild(ligne(cat, i, undefined, data!)));
        liste.appendChild(bloc);
      }
      synchroniser();
    }

    choisir(courante);
  }

  return { render };
}
