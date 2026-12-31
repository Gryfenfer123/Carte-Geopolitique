// Fiche d'un pays, sections « Le salaire » et « Les dépenses des ménages » (calculs : comparaisonSalaireModel.ts).
import { fichePaie, type DonneesSalaire, type Niveau } from "./comparaisonSalaireModel";
import { CONSOMMATION, type DonneesDetail } from "./niveauVieModel";
import { cellule, el, nombre, section, tableau, type PaysAffiche } from "./budgetsOutils";

export type Reglages = { montant: number; niveau: Niveau };

/** La fiche de paie d'un pays pour le salaire choisi, ou null si l'OCDE ne publie pas le calcul. */
export function paie(d: DonneesSalaire | null, iso: string, r: Reglages) {
  const taux = d?.pays[iso]?.retenues?.[r.niveau];
  return taux ? { ...fichePaie(r.montant, taux), taux } : null;
}

const PARTS = [
  ["net", "Net en poche"],
  ["impot", "Impôt sur le revenu"],
  ["cot", "Vos cotisations"],
  ["pat", "Cotisations de l'employeur"],
] as const;

export function sectionSalaire(d: DonneesSalaire | null, pays: PaysAffiche[], r: Reglages) {
  const fiches = pays.map((p) => paie(d, p.iso, r));
  if (fiches.every((f) => !f)) return section("salaire", "Le salaire", "L'OCDE ne publie pas le calcul des impôts et cotisations pour ce pays.");

  const barres = el("div", "bdg-repart");
  pays.forEach((p, j) => {
    const f = fiches[j];
    if (!f) return;
    const ligne = el("div", "bdg-repart-ligne");
    const barre = el("div", "bdg-barre");
    const valeurs = { net: f.net, impot: f.impot, cot: f.salarie, pat: f.employeur };
    for (const [cls, titre] of PARTS) {
      const part = f.coutTotal ? (valeurs[cls] / f.coutTotal) * 100 : 0;
      const i = el("i", cls, part >= 8 ? `${nombre(part)} %` : "");
      i.style.width = `${part}%`;
      i.title = `${titre} : ${nombre(valeurs[cls])}`;
      barre.appendChild(i);
    }
    ligne.append(el("span", "bdg-repart-nom", p.nom), barre);
    barres.appendChild(ligne);
  });
  const legende = el("ul", "bdg-legende");
  for (const [cls, titre] of PARTS) legende.appendChild(el("li", cls, titre));
  barres.appendChild(legende);

  const { table, corps } = tableau(
    "Du coût pour l'employeur à votre poche",
    pays.map((p) => p.nom)
  );
  const lignes: [string, (f: NonNullable<(typeof fiches)[number]>) => [number, number?], string?][] = [
    ["Ce que l'employeur paie en tout", (f) => [f.coutTotal], "fort"],
    ["− cotisations de l'employeur", (f) => [f.employeur, f.taux.employeur]],
    ["Salaire brut", (f) => [f.brut], "fort"],
    ["− vos cotisations sociales", (f) => [f.salarie, f.taux.salarie]],
    ["− impôt sur le revenu", (f) => [f.impot, f.taux.impot]],
    ["Net en poche", (f) => [f.net], "fort total"],
  ];
  for (const [titre, lire, cls] of lignes) {
    const tr = corps.insertRow();
    tr.className = cls ?? "";
    const th = el("th", "", titre);
    th.scope = "row";
    tr.appendChild(th);
    for (const f of fiches) {
      const td = el("td", "bdg-val");
      if (!f) td.appendChild(el("span", "bdg-vide", "pas de chiffre"));
      else {
        const [v, taux] = lire(f);
        td.appendChild(el("span", "bdg-chiffre", nombre(v)));
        if (taux !== undefined) td.appendChild(el("small", "", ` ${nombre(taux, 1)} % du brut`));
      }
      tr.appendChild(td);
    }
  }
  return section(
    "salaire",
    "Le salaire",
    barres,
    table,
    `Le montant est un salaire brut mensuel dans la monnaie du pays. On lui applique les taux d'une personne seule sans enfant, au niveau de salaire choisi (OCDE, ${d!.annees.retenues}). Seuls l'impôt sur le revenu et les cotisations obligatoires sont comptés : ni la TVA, ni les impôts fonciers, ni les assurances privées prélevées sur le salaire.`
  );
}

export function sectionMenages(d: DonneesSalaire | null, plus: DonneesDetail | null, pays: PaysAffiche[], r: Reglages) {
  const titre = "Les dépenses des ménages";
  const conso = pays.map((p) => plus?.menages[p.iso]);
  if (conso.every((c) => !c)) return section("menages", titre, "La répartition des dépenses des ménages n'est pas publiée dans cette source pour ce pays.");
  const nets = pays.map((p) => paie(d, p.iso, r)?.net ?? null);
  const max = Math.max(1, ...conso.flatMap((c) => c?.parts ?? []));
  const { table, corps } = tableau(
    "Sur 100 dépensés par les ménages",
    pays.map((p) => p.nom)
  );
  const ordre = CONSOMMATION.map((_, i) => i).sort((a, b) => (conso[0]?.parts[b] ?? 0) - (conso[0]?.parts[a] ?? 0));
  for (const i of ordre) {
    const tr = corps.insertRow();
    const th = el("th", "", CONSOMMATION[i]);
    th.scope = "row";
    tr.appendChild(th);
    pays.forEach((_, j) => {
      const part = conso[j]?.parts[i] ?? null;
      const net = nets[j];
      const td = cellule(part, max, j, (v) => nombre(v, 1));
      if (part !== null && net !== null) td.firstElementChild!.after(el("small", "", ` soit ${nombre((net * part) / 100)} sur votre net`));
      tr.appendChild(td);
    });
  }
  const annees = pays.flatMap((p, j) => (conso[j] ? [`${p.nom} ${conso[j]!.annee}`] : [])).join(", ");
  return section(
    "menages",
    titre,
    table,
    `Consommation moyenne des ménages, tous revenus confondus (${annees}). Avec un petit salaire, le logement et la nourriture pèsent en général plus lourd. L'épargne n'est pas comptée, la TVA est déjà dans les prix, et le logement inclut le loyer que les propriétaires « se paient à eux-mêmes » (convention des comptes nationaux).`
  );
}
