// Vue « Tous les pays » : le classement complet d'un repère mondial ou d'un poste du budget des États.
// Un clic sur une ligne ouvre la fiche du pays.
import { FONCTIONS, classement, totalDepenses, type DonneesSalaire } from "./comparaisonSalaireModel";
import { INDICATEURS, classementMonde, type DonneesMonde } from "./niveauVieModel";
import { el, nombre } from "./budgetsOutils";

export const valeurMonde = (v: number, unite: string) => `${nombre(v, unite === "$" || Number.isInteger(v) ? 0 : 1)} ${unite}`;

export function creerNiveauMonde(nomPays: (iso: string) => string, connu: (iso: string) => boolean, ouvrirPays: (iso: string) => void) {
  const element = el("div", "bdg-monde");
  const choisir = el("select");
  const groupe = (titre: string, options: [string, string][]) => {
    const g = el("optgroup");
    g.label = titre;
    for (const [v, t] of options) g.appendChild(new Option(t, v));
    choisir.appendChild(g);
  };
  groupe("Repères", INDICATEURS.map((i) => [i.cle, i.titre]));
  groupe("Budget de l'État (sur 100 dépensés)", FONCTIONS.map((f, i) => [`poste:${i}`, f]));
  groupe("Budget de l'État (total)", [["total", "Dépenses publiques en % du PIB"]]);
  const liste = el("div");
  const champ = el("label", "bdg-champ");
  champ.append(el("span", "", "Classer tous les pays selon"), choisir);
  element.append(champ, liste);

  let d: DonneesSalaire | null = null;
  let m: DonneesMonde | null = null;
  let choisis: string[] = [];
  choisir.addEventListener("change", () => dessiner());

  function donnees(): { lignes: { iso: string; v: number; annee?: number }[]; format: (v: number) => string; note: string } {
    const cle = choisir.value;
    const indicateur = INDICATEURS.find((i) => i.cle === cle);
    if (indicateur)
      return {
        lignes: m ? classementMonde(m, indicateur.cle) : [],
        format: (v) => valeurMonde(v, indicateur.unite),
        note: `${indicateur.explication} L'année peut différer d'un pays à l'autre (elle s'affiche au survol). Source : Banque mondiale, Indicateurs du développement dans le monde.`,
      };
    const annee = d?.annees.depenses;
    if (cle === "total") {
      const lignes = Object.entries(d?.pays ?? {})
        .flatMap(([iso, p]) => (p.depenses ? [{ iso, v: totalDepenses(p.depenses) }] : []))
        .sort((a, b) => b.v - a.v);
      return { lignes, format: (v) => `${nombre(v, 1)} %`, note: `Dépenses de toutes les administrations publiques, ${annee}. Source : OCDE.` };
    }
    return {
      lignes: d ? classement(d.pays, Number(cle.split(":")[1]), "cent") : [],
      format: (v) => nombre(v, 1),
      note: `Sur 100 dépensés par les administrations publiques, ${annee}. Source : OCDE.`,
    };
  }

  function dessiner() {
    const { lignes, format, note } = donnees();
    const connus = lignes.filter((x) => connu(x.iso));
    if (!connus.length) {
      liste.replaceChildren(el("p", "bdg-note", "Les chiffres n'ont pas pu être chargés. Rouvrez l'outil pour réessayer."));
      return;
    }
    const max = Math.max(1e-9, ...connus.map((x) => x.v));
    const rangs = el("ol", "bdg-rangs");
    connus.forEach((x, n) => {
      const li = el("li");
      const b = el("button", choisis.includes(x.iso) ? "choisi" : "");
      b.type = "button";
      b.title = x.annee ? `${nomPays(x.iso)} (${x.annee})` : nomPays(x.iso);
      b.addEventListener("click", () => ouvrirPays(x.iso));
      const piste = el("span", "bdg-piste");
      if (x.v > 0) {
        const barre = el("i");
        barre.style.width = `${(x.v / max) * 100}%`;
        piste.appendChild(barre);
      }
      b.append(el("span", "bdg-n", String(n + 1)), el("span", "bdg-pays", nomPays(x.iso)), piste, el("span", "bdg-chiffre", format(x.v)));
      li.appendChild(b);
      rangs.appendChild(li);
    });
    liste.replaceChildren(el("p", "bdg-note", `${note} ${connus.length} pays avec un chiffre. Cliquez sur un pays pour ouvrir sa fiche.`), rangs);
  }

  return {
    element,
    afficher(salaire: DonneesSalaire | null, monde: DonneesMonde | null, enAvant: string[]) {
      d = salaire;
      m = monde;
      choisis = enAvant;
      dessiner();
    },
  };
}
