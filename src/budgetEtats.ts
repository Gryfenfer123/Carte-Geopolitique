// Fiche d'un pays, section « Le budget de l'État » : les 10 grands postes, leur détail au clic, et ce que
// cela représente sur le salaire choisi. Données dans public/data/comparateur/.
import { FONCTIONS, classement, postes, repartir, totalDepenses, type DonneesSalaire } from "./comparaisonSalaireModel";
import { SOUS_POSTES, codeSousPoste, sousValeur, type DonneesDetail } from "./niveauVieModel";
import { cellule, champ, el, nombre, rang, section, tableau, type PaysAffiche } from "./budgetsOutils";
import { paie, type Reglages } from "./paysSalaire";

const SANTE = ["Payé par l'impôt ou une assurance obligatoire", "Assurance facultative", "Payé directement par les ménages"];
type Mode = "cent" | "pib" | "moi";

export function creerBudgetEtat() {
  // Les choix et les postes dépliés restent quand on change de pays.
  let mode: Mode = "cent";
  let patron = false;
  const ouverts = new Set<number>();

  function dessiner(d: DonneesSalaire | null, plus: DonneesDetail | null, pays: PaysAffiche[], r: Reglages): HTMLElement {
    const titre = "Le budget de l'État";
    const depenses = pays.map((p) => d?.pays[p.iso]?.depenses);
    if (!d || depenses.every((x) => !x)) return section("etat", titre, "Le détail du budget de ce pays n'est pas encore couvert.");

    const boite = section("etat", titre);
    const redessiner = () => boite.replaceWith(dessiner(d, plus, pays, r));

    const totaux = el("div", "bdg-totaux");
    pays.forEach((p, j) => {
      const x = depenses[j];
      const t = el("p", `bdg-total p${j}`);
      t.append(el("strong", "", x ? `${nombre(totalDepenses(x), 1)} %` : "—"), el("span", "", `${p.nom} : part de la richesse produite (PIB) dépensée par l'État, les collectivités et la sécurité sociale`));
      totaux.appendChild(t);
    });

    const choisir = el("select");
    choisir.add(new Option("Sur 100 dépensés", "cent"));
    choisir.add(new Option("En % du PIB", "pib"));
    const versements = pays.map((p) => {
      const f = paie(d, p.iso, r);
      return f ? f.impot + f.salarie + (patron ? f.employeur : 0) : null;
    });
    if (versements.some((v) => v !== null)) choisir.add(new Option("Sur vos impôts et cotisations", "moi"));
    const vu: Mode = mode === "moi" && versements.every((v) => v === null) ? "cent" : mode;
    choisir.value = vu;
    choisir.addEventListener("change", () => {
      mode = choisir.value as Mode;
      redessiner();
    });
    const reglages = el("div", "bdg-reglages");
    reglages.appendChild(champ("Montrer", choisir));
    if (vu === "moi") {
      const case_ = el("input");
      case_.type = "checkbox";
      case_.checked = patron;
      case_.addEventListener("change", () => {
        patron = case_.checked;
        redessiner();
      });
      reglages.appendChild(champ("Compter aussi la part de l'employeur", case_, "case"));
    }

    const valeurs = depenses.map((x, j) => {
      if (!x) return null;
      if (vu !== "moi") return postes(x, vu);
      return versements[j] === null ? null : repartir(versements[j], x);
    });
    const max = Math.max(1e-9, ...valeurs.flatMap((v) => v?.map((x) => x ?? 0) ?? []));
    const format = (v: number) => (vu === "pib" ? `${nombre(v, 1)} %` : nombre(v, vu === "cent" ? 1 : 0));
    // Le rang du premier pays parmi tous les pays couverts, dans la même unité (inutile pour une somme d'argent).
    const rangs = vu === "moi" || !depenses[0] ? null : FONCTIONS.map((_, i) => classement(d.pays, i, vu));

    const { table, corps } = tableau("Poste de dépense", [...pays.map((p) => p.nom), ...(rangs ? [`Rang : ${pays[0].nom}`] : [])]);
    // Les postes les plus lourds du pays étudié en tête : on voit tout de suite sur quoi il mise.
    const premier = valeurs[0] ?? valeurs[1];
    const ordre = FONCTIONS.map((_, i) => i).sort((a, b) => (premier?.[b] ?? -1) - (premier?.[a] ?? -1));
    for (const i of ordre) {
      const tr = corps.insertRow();
      const th = el("th");
      th.scope = "row";
      tr.appendChild(th);
      pays.forEach((_, j) => tr.appendChild(cellule(valeurs[j]?.[i] ?? null, max, j, format)));
      if (rangs) {
        const liste = rangs[i];
        const n = liste.findIndex((x) => x.iso === pays[0].iso);
        tr.appendChild(el("td", "bdg-rang", n < 0 ? "—" : `${rang(n + 1)} sur ${liste.length}`));
      }

      // Détail : des lignes sous le poste, ouvertes au clic.
      const lignes = SOUS_POSTES[i]
        .map((nom, k) => ({ nom, v: pays.map((p, j) => sousValeur(valeurs[j]?.[i] ?? null, plus?.budgets[p.iso]?.[codeSousPoste(i, k)])) }))
        // On retire les lignes à zéro partout (recherche, « autres »…) pour ne pas noyer l'essentiel.
        .filter((l) => l.v.some((v) => v !== null && Math.abs(v) >= 0.05))
        .sort((a, b) => (b.v[0] ?? -1) - (a.v[0] ?? -1));
      if (!lignes.length) {
        th.appendChild(el("span", "bdg-poste", FONCTIONS[i]));
        continue;
      }
      const bouton = el("button", "bdg-deplier", FONCTIONS[i]);
      bouton.type = "button";
      th.appendChild(bouton);
      const sous = lignes.map((l) => {
        const ligne = corps.insertRow();
        ligne.className = "bdg-sous";
        const nom = el("th", "", l.nom);
        nom.scope = "row";
        ligne.appendChild(nom);
        l.v.forEach((v, j) => ligne.appendChild(cellule(v, max, j, format)));
        if (rangs) ligne.appendChild(el("td"));
        return ligne;
      });
      const montrer = () => {
        bouton.setAttribute("aria-expanded", String(ouverts.has(i)));
        for (const l of sous) l.hidden = !ouverts.has(i);
      };
      bouton.addEventListener("click", () => {
        if (!ouverts.delete(i)) ouverts.add(i);
        montrer();
      });
      montrer();
    }

    const sans = pays.filter((p) => d.pays[p.iso]?.depenses && !plus?.budgets[p.iso]).map((p) => p.nom);
    boite.append(totaux, reglages, table);
    if (sans.length) boite.appendChild(el("p", "bdg-note", `Le détail des postes n'est pas publié dans cette source pour : ${sans.join(", ")}.`));
    if (vu === "moi")
      boite.appendChild(el("p", "bdg-note", `Une image, pas une comptabilité : vos ${versements.flatMap((v, j) => (v === null ? [] : [`${nombre(v)} (${pays[j].nom})`])).join(" et ")} sont partagés comme les dépenses publiques. En réalité l'argent n'est pas réservé à un poste (sauf en partie les cotisations), et l'État se finance aussi par la TVA, les impôts sur les entreprises et l'emprunt.`));
    boite.appendChild(el("p", "bdg-note", `Toutes les administrations publiques, ${d.annees.depenses}, selon la nomenclature internationale des dépenses publiques. Détail des postes : comptes nationaux de l'OCDE, 2023. Cliquez sur un poste pour l'ouvrir.`));

    const sante = pays.map((p) => d.pays[p.iso]?.sante);
    if (sante.some(Boolean)) {
      const { table: t, corps: c } = tableau("La santé : qui paie ? (% du PIB)", pays.map((p) => p.nom));
      const maxSante = Math.max(1e-9, ...sante.flatMap((x) => x?.map((v) => v ?? 0) ?? []));
      SANTE.forEach((nom, i) => {
        const tr = c.insertRow();
        const th = el("th", "", nom);
        th.scope = "row";
        tr.appendChild(th);
        pays.forEach((_, j) => tr.appendChild(cellule(sante[j]?.[i] ?? null, maxSante, j, (v) => `${nombre(v, 1)} %`)));
      });
      boite.append(t, el("p", "bdg-note", `${d.annees.sante}. Aux États-Unis, la première ligne comprend des assurances privées obligatoires.`));
    }
    return boite;
  }

  return dessiner;
}
