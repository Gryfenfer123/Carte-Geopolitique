// Chapitre « L'État » : la part de la richesse dépensée, les 10 grands postes en timbres, le détail du poste
// choisi et qui paie la santé. Données dans public/data/comparateur/.
import { FONCTIONS, classement, postes, repartir, totalDepenses, type DonneesSalaire } from "./comparaisonSalaireModel";
import { SOUS_POSTES, codeSousPoste, sousValeur, type DonneesDetail } from "./niveauVieModel";
import { barre, el, feuille, methode, nombre, pastilles, rang, timbre, type PaysAffiche } from "./budgetsOutils";
import { paie, type Reglages } from "./paysSalaire";

const COURTS = ["Dette et administration", "Défense", "Police et justice", "Économie", "Environnement", "Logement", "Santé", "Culture et loisirs", "Éducation", "Protection sociale"];
/** Teinte de chaque poste (jetons --d-cat-*). */
const TEINTES = [2, 6, 2, 4, 4, 6, 5, 1, 3, 1];
const SANTE = ["Par l'impôt ou l'assurance obligatoire", "Par une assurance facultative", "Directement par les ménages"];
type Mode = "cent" | "pib" | "moi";

export function creerBudgetEtat() {
  // Les choix restent quand on change de pays.
  let mode: Mode = "cent";
  let patron = false;
  let poste: number | null = null;

  function dessiner(d: DonneesSalaire | null, plus: DonneesDetail | null, pays: PaysAffiche[], r: Reglages): HTMLElement {
    const titre = "Le budget de l'État";
    const depenses = pays.map((p) => d?.pays[p.iso]?.depenses);
    if (!d || depenses.every((x) => !x)) return feuille(titre, "Le détail du budget de ce pays n'est pas encore couvert. Les chapitres suivants restent disponibles.");

    const boite = feuille(titre);
    const redessiner = () => boite.replaceWith(dessiner(d, plus, pays, r));

    const totaux = el("div", "bdg-totaux");
    pays.forEach((p, j) => {
      const x = depenses[j];
      const t = el("p", `bdg-total p${j}`);
      t.append(el("strong", "", x ? `${nombre(totalDepenses(x), 1)} %` : "—"), el("span", "", `de la richesse produite par an (PIB) passe par les dépenses publiques : ${p.nom}`));
      totaux.appendChild(t);
    });

    const versements = pays.map((p) => {
      const f = paie(d, p, r);
      return f ? f.impot + f.salarie + (patron ? f.employeur : 0) : null;
    });
    const possible = versements.some((v) => v !== null);
    const vu: Mode = mode === "moi" && !possible ? "cent" : mode;
    const options: [Mode, string][] = [["cent", "Sur 100 dépensés"], ["pib", "En % du PIB"]];
    if (possible) options.push(["moi", "Avec mes impôts"]);
    const outils = el("div", "bdg-outils");
    outils.appendChild(
      pastilles("Unité", options, vu, (v) => {
        mode = v;
        redessiner();
      })
    );
    if (vu === "moi") {
      const coche = el("input");
      coche.type = "checkbox";
      coche.checked = patron;
      coche.addEventListener("change", () => {
        patron = coche.checked;
        redessiner();
      });
      const l = el("label", "bdg-coche");
      l.append(coche, el("span", "", "ajouter la part de l'employeur"));
      outils.appendChild(l);
    }

    const valeurs = depenses.map((x, j) => {
      if (!x) return null;
      if (vu !== "moi") return postes(x, vu);
      return versements[j] === null ? null : repartir(versements[j], x);
    });
    const format = (v: number | null) => (v === null ? "—" : vu === "pib" ? `${nombre(v, 1)} %` : nombre(v, vu === "cent" ? 1 : 0));
    const premier = valeurs[0] ?? valeurs[1];
    // Les postes les plus lourds en tête : on voit tout de suite sur quoi le pays mise.
    const ordre = FONCTIONS.map((_, i) => i).sort((a, b) => (premier?.[b] ?? -1) - (premier?.[a] ?? -1));
    const choisi = poste ?? ordre[0];

    const grille = el("div", "bdg-postes");
    for (const i of ordre) {
      const b = el("button", i === choisi ? "bdg-poste actif" : "bdg-poste");
      b.type = "button";
      b.title = FONCTIONS[i];
      b.setAttribute("aria-pressed", String(i === choisi));
      const papier = el("span", `bdg-papier cat${TEINTES[i]}`);
      papier.append(el("span", "bdg-poste-nom", COURTS[i]), el("strong", "", format(valeurs[0]?.[i] ?? null)));
      if (pays[1]) papier.appendChild(el("span", "bdg-autre", `${pays[1].nom} : ${format(valeurs[1]?.[i] ?? null)}`));
      // Le rang du pays étudié parmi tous les pays couverts (sans objet pour une somme d'argent).
      if (vu !== "moi") {
        const liste = classement(d.pays, i, vu);
        const n = liste.findIndex((x) => x.iso === pays[0].iso);
        if (n >= 0) papier.appendChild(el("span", "bdg-rang", `${rang(n + 1)} sur ${liste.length} pays`));
      }
      b.appendChild(timbre("", papier));
      b.addEventListener("click", () => {
        poste = i;
        redessiner();
      });
      grille.appendChild(b);
    }

    // Détail du poste choisi.
    const detail = el("div", `bdg-detail cat${TEINTES[choisi]}`);
    detail.appendChild(el("h4", "", `${FONCTIONS[choisi]} : le détail`));
    const lignes = SOUS_POSTES[choisi]
      .map((nom, k) => ({ nom, v: pays.map((p, j) => sousValeur(valeurs[j]?.[choisi] ?? null, plus?.budgets[p.iso]?.[codeSousPoste(choisi, k)])) }))
      // On retire les lignes à zéro partout (recherche, « autres »…) pour ne pas noyer l'essentiel.
      .filter((l) => l.v.some((v) => v !== null && Math.abs(v) >= 0.05))
      .sort((a, b) => (b.v[0] ?? -1) - (a.v[0] ?? -1));
    if (!lignes.length) detail.appendChild(el("p", "bdg-note", "Le détail de ce poste n'est pas publié dans cette source."));
    const maxSous = Math.max(1e-9, ...lignes.flatMap((l) => l.v.map((v) => v ?? 0)));
    for (const l of lignes) {
      const ligne = el("div", "bdg-ligne");
      const barres = el("span", "bdg-barres");
      l.v.forEach((v, j) => barres.appendChild(barre(v, maxSous, `p${j}`)));
      ligne.append(el("span", "", l.nom), barres, el("span", "bdg-chiffre", l.v.map(format).join(" · ")));
      detail.appendChild(ligne);
    }

    boite.append(totaux, outils, grille, detail);
    if (vu === "moi")
      boite.appendChild(
        el(
          "p",
          "bdg-note",
          `Une image, pas une comptabilité : vos ${versements.flatMap((v, j) => (v === null ? [] : [`${nombre(v)} par mois (${pays[j].nom})`])).join(" et ")} d'impôts et de cotisations, partagés comme les dépenses publiques. L'État se finance aussi par la TVA, les impôts sur les entreprises et l'emprunt.`
        )
      );

    const sante = pays.map((p) => d.pays[p.iso]?.sante);
    if (sante.some(Boolean)) {
      const bloc = el("div", "bdg-sante");
      bloc.appendChild(el("h4", "", "La santé : qui paie ? (% du PIB)"));
      const maxi = Math.max(1e-9, ...sante.map((x) => (x ? x.reduce<number>((s, v) => s + (v ?? 0), 0) : 0)));
      pays.forEach((p, j) => {
        const x = sante[j];
        if (!x) return;
        const ligne = el("div", "bdg-repart-ligne");
        const pile = el("div", "bdg-barre");
        x.forEach((v, k) => {
          const part = ((v ?? 0) / maxi) * 100;
          const i = el("i", `s${k}`, part >= 9 ? `${nombre(v ?? 0, 1)} %` : "");
          i.style.width = `${part}%`;
          i.title = `${SANTE[k]} : ${nombre(v ?? 0, 1)} %`;
          pile.appendChild(i);
        });
        ligne.append(el("span", "bdg-repart-nom", p.nom), pile);
        bloc.appendChild(ligne);
      });
      const legende = el("ul", "bdg-legende");
      SANTE.forEach((t, k) => legende.appendChild(el("li", `s${k}`, t)));
      bloc.appendChild(legende);
      boite.appendChild(bloc);
    }

    const sans = pays.filter((p) => d.pays[p.iso]?.depenses && !plus?.budgets[p.iso]).map((p) => p.nom);
    boite.appendChild(
      methode(
        `Toutes les administrations publiques (État, collectivités, sécurité sociale), ${d.annees.depenses}, selon la nomenclature internationale des dépenses publiques. Source : OCDE, comptes nationaux.`,
        sans.length > 0 && `Le détail des postes n'est pas publié dans cette source pour : ${sans.join(", ")}.`,
        sante.some(Boolean) && `Santé : ${d.annees.sante}. Aux États-Unis, la première part comprend des assurances privées obligatoires.`
      )
    );
    return boite;
  }

  return dessiner;
}
