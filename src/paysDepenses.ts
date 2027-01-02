// Chapitre « Vos dépenses » : comment les ménages du pays dépensent, et ce que cela donne sur le salaire net.
import type { DonneesSalaire } from "./comparaisonSalaireModel";
import { CONSOMMATION, type DonneesDetail } from "./niveauVieModel";
import { barre, el, feuille, methode, nombre, type PaysAffiche } from "./budgetsOutils";
import { paie, type Reglages } from "./paysSalaire";

/** Teinte de chaque poste de consommation (jetons --d-cat-*), dans l'ordre de CONSOMMATION. */
const TEINTES = [4, 6, 5, 2, 3, 5, 1, 1, 2, 3, 4, 6];

export function chapitreDepenses(d: DonneesSalaire | null, plus: DonneesDetail | null, pays: PaysAffiche[], r: Reglages) {
  const titre = "Vos dépenses";
  const conso = pays.map((p) => plus?.menages[p.iso]);
  if (conso.every((c) => !c)) return feuille(titre, "La répartition des dépenses des ménages n'est pas publiée dans cette source pour ce pays.");
  const nets = pays.map((p) => paie(d, p, r)?.net ?? null);
  const max = Math.max(1, ...conso.flatMap((c) => c?.parts ?? []));
  const liste = el("div", "bdg-menages");
  const ordre = CONSOMMATION.map((_, i) => i).sort((a, b) => (conso[0]?.parts[b] ?? 0) - (conso[0]?.parts[a] ?? 0));
  for (const i of ordre) {
    const ligne = el("div", `bdg-ligne cat${TEINTES[i]}`);
    const barres = el("span", "bdg-barres");
    const chiffres = el("span", "bdg-chiffres");
    pays.forEach((p, j) => {
      const part = conso[j]?.parts[i] ?? null;
      const net = nets[j];
      barres.appendChild(barre(part, max, `p${j}`));
      const c = el("span", `p${j}`);
      c.appendChild(el("strong", "", part === null ? "—" : `${nombre(part, 1)}`));
      if (part !== null && net !== null) c.appendChild(el("small", "", `${nombre((net * part) / 100)} sur le net`));
      if (pays.length > 1) c.title = p.nom;
      chiffres.appendChild(c);
    });
    ligne.append(el("span", "", CONSOMMATION[i]), barres, chiffres);
    liste.appendChild(ligne);
  }
  const annees = pays.flatMap((p, j) => (conso[j] ? [`${p.nom} ${conso[j]!.annee}`] : [])).join(", ");
  const sous = el("p", "bdg-note", `Sur 100 dépensés par les ménages (${annees})${pays.length > 1 ? ` ; la barre grise est ${pays[1].nom}` : ""}.`);
  return feuille(
    titre,
    sous,
    liste,
    methode(
      "Consommation moyenne des ménages, tous revenus confondus (comptes nationaux de l'OCDE). Avec un petit salaire, le logement et la nourriture pèsent en général plus lourd.",
      "L'épargne n'est pas comptée, la TVA est déjà dans les prix, et le logement inclut le loyer que les propriétaires « se paient à eux-mêmes » (convention des comptes nationaux)."
    )
  );
}
