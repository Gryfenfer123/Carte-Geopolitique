// Outil « Niveau de vie », vue « Budget des États » : où les administrations publiques mettent leur argent,
// pays côte à côte, puis classement de tous les pays pour un poste. Données dans public/data/comparateur/.
import { FONCTIONS, classement, postes, totalDepenses, type DonneesSalaire, type Unite } from "./comparaisonSalaireModel";
import { charger, type PaysCompare } from "./comparaisonSalaire";
import { SOUS_POSTES, codeSousPoste, sousValeur, type DonneesDetail } from "./niveauVieModel";
import { chargerDetail } from "./niveauVieDonnees";

const LETTRES = ["A", "B", "C", "D"];

function el<K extends keyof HTMLElementTagNameMap>(tag: K, cls = "", texte = ""): HTMLElementTagNameMap[K] {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (texte) e.textContent = texte;
  return e;
}
const nombre = (v: number) => v.toLocaleString("fr-FR", { minimumFractionDigits: 1, maximumFractionDigits: 1 });

export function creerBudgetEtats(nomPays: (iso: string) => string) {
  const element = el("div", "cmps");
  const reglages = el("div", "cmps-reglages");
  const choisirUnite = el("select");
  choisirUnite.add(new Option("Sur 100 dépensés par l'État", "cent"));
  choisirUnite.add(new Option("En % de la richesse produite (PIB)", "pib"));
  const choisirPoste = el("select");
  FONCTIONS.forEach((f, i) => choisirPoste.add(new Option(f, String(i), i === 8, i === 8)));
  const etiquette = (texte: string, champ: HTMLElement) => {
    const l = el("label");
    l.append(el("span", "", texte), champ);
    return l;
  };
  reglages.append(etiquette("Montrer les chiffres", choisirUnite));
  const comparaison = el("div");
  const rangs = el("div");
  element.append(reglages, comparaison, rangs);

  let pays: PaysCompare[] = [];
  const unite = () => choisirUnite.value as Unite;
  choisirUnite.addEventListener("change", () => void dessiner());
  choisirPoste.addEventListener("change", () => void dessiner());

  function barre(cls: string, nom: string, v: number | null, max: number) {
    const ligne = el("div", `bud-ligne ${cls}`);
    ligne.appendChild(el("span", "bud-nom", nom));
    const piste = el("span", "bud-piste");
    if (v !== null && v > 0) {
      const i = el("i");
      i.style.width = `${(v / max) * 100}%`;
      piste.appendChild(i);
    }
    ligne.append(piste, el("span", v === null ? "cmps-vide" : "cmps-v", v === null ? "—" : nombre(v)));
    return ligne;
  }

  // Les postes dépliés le restent quand on change de pays ou d'unité.
  const ouverts = new Set<number>();

  function detail(i: number, connus: PaysCompare[], valeurs: (number | null)[][], plus: DonneesDetail) {
    const boite = el("details", "bud-detail");
    boite.open = ouverts.has(i);
    boite.addEventListener("toggle", () => (boite.open ? ouverts.add(i) : ouverts.delete(i)));
    boite.appendChild(el("summary", "", "Voir le détail"));
    const lignes = SOUS_POSTES[i].map((nom, k) => ({
      nom,
      v: connus.map((p, j) => sousValeur(valeurs[j][i], plus.budgets[p.iso]?.[codeSousPoste(i, k)])),
    }));
    // On retire les lignes à zéro partout (recherche, « autres »…) pour ne pas noyer l'essentiel.
    const utiles = lignes.filter((l) => l.v.some((v) => v !== null && Math.abs(v) >= 0.05));
    const max = Math.max(1e-9, ...utiles.flatMap((l) => l.v.map((v) => v ?? 0)));
    utiles.sort((a, b) => (b.v[0] ?? -1) - (a.v[0] ?? -1));
    for (const l of utiles) {
      boite.appendChild(el("h5", "", l.nom));
      connus.forEach((p, j) => boite.appendChild(barre(`cmpt-c${p.place}`, p.nom, l.v[j], max)));
    }
    const sans = connus.filter((p) => !plus.budgets[p.iso]).map((p) => p.nom);
    if (sans.length) boite.appendChild(el("p", "cmps-note", `Détail non publié dans cette source pour : ${sans.join(", ")}.`));
    return boite;
  }

  function comparer(d: DonneesSalaire, plus: DonneesDetail | null) {
    const connus = pays.filter((p) => d.pays[p.iso]?.depenses);
    const inconnus = pays.filter((p) => !d.pays[p.iso]?.depenses);
    const s = el("section");
    s.appendChild(el("h3", "", "1. Où va l'argent ?"));
    if (inconnus.length) s.appendChild(el("p", "cmps-note", `Pas encore de détail pour : ${inconnus.map((p) => p.nom).join(", ")}.`));
    if (!connus.length) return s;

    const totaux = el("div", "bud-totaux");
    for (const p of connus) {
      const t = el("p", `bud-total cmpt-c${p.place}`);
      t.append(el("span", "cmpt-lettre", LETTRES[p.place]), p.nom, el("strong", "", `${nombre(totalDepenses(d.pays[p.iso].depenses!))} %`), el("small", "", "du PIB dépensés par l'État et la sécurité sociale"));
      totaux.appendChild(t);
    }
    const valeurs = connus.map((p) => postes(d.pays[p.iso].depenses!, unite()));
    const max = Math.max(1e-9, ...valeurs.flat().map((v) => v ?? 0));
    const grille = el("div", "bud-grille");
    // Les postes les plus lourds du premier pays en tête : on voit tout de suite sur quoi il mise.
    const ordre = FONCTIONS.map((_, i) => i).sort((a, b) => (valeurs[0][b] ?? -1) - (valeurs[0][a] ?? -1));
    for (const i of ordre) {
      const bloc = el("article", "bud-poste");
      bloc.appendChild(el("h4", "", FONCTIONS[i]));
      connus.forEach((p, j) => bloc.appendChild(barre(`cmpt-c${p.place}`, p.nom, valeurs[j][i], max)));
      if (plus) bloc.appendChild(detail(i, connus, valeurs, plus));
      grille.appendChild(bloc);
    }
    s.append(totaux, grille);
    return s;
  }

  function ranger(d: DonneesSalaire) {
    const s = el("section");
    const liste = classement(d.pays, Number(choisirPoste.value), unite());
    const max = Math.max(1e-9, ...liste.map((x) => x.v));
    const boite = el("div", "bud-rangs");
    liste.forEach((x, rang) => {
      const choisi = pays.find((p) => p.iso === x.iso);
      boite.appendChild(barre(choisi ? `cmpt-c${choisi.place} choisi` : "", `${rang + 1}. ${nomPays(x.iso)}`, x.v, max));
    });
    s.append(el("h3", "", "2. Qui mise le plus sur ce poste ?"), etiquette("Poste de dépense", choisirPoste), el("p", "cmps-note", `${liste.length} pays avec un chiffre ; les autres ne sont pas encore couverts.`), boite);
    s.querySelector("label")!.className = "bud-choix";
    return s;
  }

  let tour = 0;
  async function dessiner() {
    const moi = ++tour;
    const [d, plus] = await Promise.all([charger(), chargerDetail()]);
    if (moi !== tour) return;
    if (!d) {
      comparaison.replaceChildren(el("p", "cmpt-vide", "Les chiffres n'ont pas pu être chargés. Rouvrez l'outil pour réessayer."));
      return;
    }
    comparaison.replaceChildren(comparer(d, plus));
    rangs.replaceChildren(
      ranger(d),
      el("p", "cmps-source", `Toutes les administrations publiques (État, régions, communes, sécurité sociale), ${d.annees.depenses}, classées selon la nomenclature internationale des dépenses publiques. Détail de chaque poste : comptes nationaux de l'OCDE, 2023. Source : OCDE (Government at a Glance 2025 et comptes nationaux), relevé le ${new Date(d.releve).toLocaleDateString("fr-FR")}.`)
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
