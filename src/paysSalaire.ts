// Chapitre « Vos moyens » : le salaire, ce qui en est retiré, ce qui reste, et les repères du pays
// (salaire minimum, richesse, prix). Calculs : comparaisonSalaireModel.ts.
import { fichePaie, type DonneesSalaire, type Niveau } from "./comparaisonSalaireModel";
import { INDICATEURS, classementMonde, type DonneesMonde, type DonneesMoyens } from "./niveauVieModel";
import { el, feuille, methode, nombre, pastilles, rang, timbre, type PaysAffiche } from "./budgetsOutils";
import { valeurMonde } from "./niveauMonde";

export type Reglages = { niveau: Niveau };

/** La fiche de paie d'un pays pour son salaire affiché, ou null si l'OCDE ne publie pas le calcul. */
export function paie(d: DonneesSalaire | null, p: PaysAffiche, r: Reglages) {
  const taux = d?.pays[p.iso]?.retenues?.[r.niveau];
  return taux ? { ...fichePaie(p.brut, taux), taux } : null;
}

const NIVEAUX: [Niveau, string][] = [["67", "Salaire modeste"], ["100", "Salaire moyen"], ["167", "Salaire élevé"]];
const PARTS = [
  ["net", "Net en poche"],
  ["impot", "Impôt sur le revenu"],
  ["cot", "Vos cotisations"],
  ["pat", "Cotisations de l'employeur"],
] as const;
/** Les repères du pays montrés ici (les autres restent dans « Tous les pays »). */
const REPERES = ["revenu", "prix", "inflation"];

export type Sources = { d: DonneesSalaire | null; moyens: DonneesMoyens | null; monde: DonneesMonde | null };
export type Actions = { niveau: (n: Niveau) => void; brut: (v: number) => void; nomConnu: (iso: string) => boolean };

export function chapitreMoyens({ d, moyens, monde }: Sources, pays: PaysAffiche[], r: Reglages, actions: Actions) {
  const saisie = el("input");
  saisie.type = "number";
  saisie.min = "1";
  saisie.value = String(pays[0].brut);
  saisie.addEventListener("change", () => actions.brut(Math.min(1e12, Math.max(0, Number(saisie.value) || 0))));
  const champ = el("label", "bdg-champ");
  champ.append(el("span", "", "Salaire brut par mois (monnaie du pays)"), saisie);
  const outils = el("div", "bdg-outils");
  outils.append(pastilles("Niveau de salaire", NIVEAUX, r.niveau, actions.niveau), champ);

  const boite = feuille("Vos moyens", outils);

  const fiches = pays.map((p) => paie(d, p, r));
  if (fiches.every((f) => !f)) boite.appendChild(el("p", "bdg-note", "L'OCDE ne publie pas le calcul des impôts et cotisations pour ce pays."));
  pays.forEach((p, j) => {
    const f = fiches[j];
    if (!f) return;
    // Le trajet de l'argent : ce que coûte l'emploi, le brut, puis ce qui reste.
    const trajet = el("div", "bdg-trajet");
    const etapes: [string, number, string, string][] = [
      ["L'employeur paie", f.coutTotal, `dont ${nombre(f.employeur)} de cotisations patronales`, "cat2"],
      ["Salaire brut", f.brut, `moins ${nombre(f.salarie)} de cotisations et ${nombre(f.impot)} d'impôt`, "cat3"],
      ["Net en poche", f.net, f.brut ? `${nombre((f.net / f.brut) * 100)} % du brut` : "", "cat4"],
    ];
    for (const [titre, v, sous, cls] of etapes) {
      const papier = el("span", `bdg-papier ${cls}`);
      papier.append(el("span", "bdg-poste-nom", titre), el("strong", "", nombre(v)), el("span", "bdg-rang", sous));
      trajet.appendChild(timbre("", papier));
    }
    const pile = el("div", "bdg-barre");
    const valeurs = { net: f.net, impot: f.impot, cot: f.salarie, pat: f.employeur };
    for (const [cls, titre] of PARTS) {
      const part = f.coutTotal ? (valeurs[cls] / f.coutTotal) * 100 : 0;
      const i = el("i", cls, part >= 8 ? `${nombre(part)} %` : "");
      i.style.width = `${part}%`;
      i.title = `${titre} : ${nombre(valeurs[cls])}`;
      pile.appendChild(i);
    }
    if (pays.length > 1) boite.appendChild(el("h4", "", p.nom));
    boite.append(trajet, pile);
  });
  if (fiches.some(Boolean)) {
    const legende = el("ul", "bdg-legende");
    for (const [cls, titre] of PARTS) legende.appendChild(el("li", cls, titre));
    boite.appendChild(legende);
  }

  // Les repères du pays : ce qu'on gagne au moins, ce qu'on gagne en moyenne, ce que coûte la vie.
  const reperes = el("div", "bdg-reperes");
  const carte = (titre: string, valeurs: [string, string][], explication = "") => {
    const c = el("div", "bdg-carte");
    c.title = explication;
    c.appendChild(el("span", "bdg-poste-nom", titre));
    valeurs.forEach(([v, sous], j) => {
      const ligne = el("p", `p${j}`);
      ligne.append(el("strong", "", v), el("span", "bdg-rang", pays.length > 1 ? `${pays[j].nom}${sous ? ` · ${sous}` : ""}` : sous));
      c.appendChild(ligne);
    });
    reperes.appendChild(c);
  };
  carte(
    "Salaire minimum légal, brut par mois",
    pays.map((p) => {
      const annuel = moyens?.smic[p.iso];
      return annuel ? [nombre(annuel / 12), `année ${moyens!.annees.smic}`] : ["—", "pas de chiffre OCDE"];
    })
  );
  carte(
    "Salaire moyen, brut par mois",
    pays.map((p) => {
      const annuel = d?.pays[p.iso]?.salaireMoyen;
      return annuel ? [nombre(annuel / 12), `année ${d!.annees.retenues}`] : ["—", "pas de chiffre"];
    })
  );
  carte(
    "TVA, taux normal",
    pays.map((p) => {
      const taux = moyens?.tva[p.iso];
      return taux ? [`${taux.toLocaleString("fr-FR")} %`, "comprise dans les prix"] : ["—", "Union européenne seulement"];
    })
  );
  for (const i of INDICATEURS.filter((x) => REPERES.includes(x.cle))) {
    if (!monde || pays.every((p) => !monde.pays[p.iso]?.[i.cle])) continue;
    const tous = classementMonde(monde, i.cle).filter((c) => actions.nomConnu(c.iso));
    carte(
      i.titre,
      pays.map((p) => {
        const x = monde.pays[p.iso]?.[i.cle];
        if (!x) return ["—", "pas de chiffre"];
        const n = tous.findIndex((c) => c.iso === p.iso) + 1;
        return [valeurMonde(x[0], i.unite), n ? `${x[1]}, ${rang(n)} sur ${tous.length}` : String(x[1])];
      }),
      i.explication
    );
  }
  boite.append(
    reperes,
    methode(
      d && `Les impôts et cotisations sont ceux d'une personne seule sans enfant (OCDE, ${d.annees.retenues}). La TVA et les impôts fonciers ne sont pas retirés du net.`,
      "TVA : taux normal des pays de l'Union européenne au 2 janvier 2027 (Commission européenne, base TEDB). Certains produits, comme la nourriture, ont souvent un taux réduit.",
      "Salaire minimum : montant légal annuel divisé par 12 (13e et 14e mois compris là où la loi les prévoit), base des salaires minimaux de l'OCDE. Certains pays n'en ont pas au niveau national ; aux États-Unis c'est le minimum fédéral, souvent dépassé par les États.",
      "Richesse, prix et inflation : Banque mondiale, Indicateurs du développement dans le monde."
    )
  );
  return boite;
}
