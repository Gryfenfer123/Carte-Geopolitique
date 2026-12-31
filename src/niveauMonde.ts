// Outil « Niveau de vie », vue « Tous les pays » : quelques repères publiés pour le monde entier, les pays
// choisis en tête, puis le classement complet d'un repère.
import { INDICATEURS, classementMonde, type CleMonde, type DonneesMonde } from "./niveauVieModel";
import { chargerMonde } from "./niveauVieDonnees";
import type { PaysCompare } from "./comparaisonSalaire";

const LETTRES = ["A", "B", "C", "D"];

function el<K extends keyof HTMLElementTagNameMap>(tag: K, cls = "", texte = ""): HTMLElementTagNameMap[K] {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (texte) e.textContent = texte;
  return e;
}
const nombre = (v: number, unite: string) =>
  `${v.toLocaleString("fr-FR", { maximumFractionDigits: unite === "$" ? 0 : 1 })} ${unite}`;

export function creerNiveauMonde(nomPays: (iso: string) => string, connu: (iso: string) => boolean) {
  const element = el("div", "cmps");
  const choisir = el("select");
  for (const i of INDICATEURS) choisir.add(new Option(i.titre, i.cle));
  const fiches = el("div", "cmps-paies");
  const rangs = el("div");
  const etiquette = el("label", "bud-choix");
  etiquette.append(el("span", "", "Classer tous les pays selon"), choisir);
  element.append(fiches, etiquette, rangs);

  let pays: PaysCompare[] = [];
  choisir.addEventListener("change", () => void dessiner());

  function fiche(p: PaysCompare, d: DonneesMonde) {
    const boite = el("article", `cmps-paie cmpt-c${p.place}`);
    const nom = el("span", "cmps-nom");
    nom.append(el("span", "cmpt-lettre", LETTRES[p.place]), p.nom);
    const liste = el("dl");
    for (const i of INDICATEURS) {
      const x = d.pays[p.iso]?.[i.cle];
      const dt = el("dt", "", i.titre);
      if (x) dt.appendChild(el("small", "", ` ${x[1]}`));
      liste.append(dt, el("dd", "", x ? nombre(x[0], i.unite) : "—"));
    }
    boite.append(nom, liste);
    return boite;
  }

  function ranger(d: DonneesMonde) {
    const i = INDICATEURS.find((x) => x.cle === (choisir.value as CleMonde))!;
    const liste = classementMonde(d, i.cle).filter((x) => connu(x.iso));
    const max = Math.max(1e-9, ...liste.map((x) => x.v));
    const boite = el("div", "bud-rangs");
    liste.forEach((x, rang) => {
      const choisi = pays.find((p) => p.iso === x.iso);
      const ligne = el("div", choisi ? `bud-ligne large cmpt-c${choisi.place} choisi` : "bud-ligne large");
      const piste = el("span", "bud-piste");
      if (x.v > 0) {
        const barre = el("i");
        barre.style.width = `${(x.v / max) * 100}%`;
        piste.appendChild(barre);
      }
      const nom = el("span", "bud-nom", `${rang + 1}. ${nomPays(x.iso)}`);
      nom.title = `${nomPays(x.iso)} (${x.annee})`;
      ligne.append(nom, piste, el("span", "cmps-v", nombre(x.v, i.unite)));
      boite.appendChild(ligne);
    });
    return [el("p", "cmps-note", `${i.explication} ${liste.length} pays avec un chiffre ; l'année peut différer d'un pays à l'autre (elle s'affiche au survol).`), boite];
  }

  let tour = 0;
  async function dessiner() {
    const moi = ++tour;
    const d = await chargerMonde();
    if (moi !== tour) return;
    if (!d) {
      rangs.replaceChildren(el("p", "cmpt-vide", "Les chiffres n'ont pas pu être chargés. Rouvrez l'outil pour réessayer."));
      return;
    }
    fiches.replaceChildren(...pays.map((p) => fiche(p, d)));
    rangs.replaceChildren(
      ...ranger(d),
      el("p", "cmps-source", `Source : Banque mondiale, Indicateurs du développement dans le monde, relevé le ${new Date(d.releve).toLocaleDateString("fr-FR")}.`)
    );
  }

  return {
    element,
    afficher(choisis: PaysCompare[]) {
      pays = choisis;
      void dessiner();
    },
  };
}
