// Onglet d'essai du comparateur (demande de Martin, 2026-12-31) : « je gagne 1 000, où va cet argent ? »,
// pays par pays. Chargé seulement à l'ouverture de l'onglet ; données dans public/data/comparateur/.
import { FONCTIONS, fichePaie, repartir, totalDepenses, type DonneesSalaire, type Niveau, type PaysSalaire } from "./comparaisonSalaireModel";
import "./comparaisonSalaire.css";

export type PaysCompare = { iso: string; nom: string; place: number };

const LETTRES = ["A", "B", "C", "D"];
const NIVEAUX: [Niveau, string][] = [
  ["67", "Salaire modeste (deux tiers du salaire moyen)"],
  ["100", "Salaire moyen"],
  ["167", "Salaire élevé (1,67 fois le salaire moyen)"],
];
const SANTE = ["Payé par l'impôt ou une assurance obligatoire", "Assurance facultative", "Payé directement par les ménages"];

function el<K extends keyof HTMLElementTagNameMap>(tag: K, cls = "", texte = ""): HTMLElementTagNameMap[K] {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (texte) e.textContent = texte;
  return e;
}
const nombre = (v: number, d = 0) => v.toLocaleString("fr-FR", { minimumFractionDigits: d, maximumFractionDigits: d });

let donnees: Promise<DonneesSalaire | null> | null = null;
function charger() {
  donnees ??= fetch(import.meta.env.BASE_URL + "data/comparateur/salaire.json")
    .then((r) => (r.ok ? (r.json() as Promise<DonneesSalaire>) : null))
    .catch(() => null);
  // Un échec (réseau coupé) ne doit pas rester mémorisé : on réessaiera à la prochaine ouverture.
  void donnees.then((d) => d || (donnees = null));
  return donnees;
}

export function creerComparaisonSalaire() {
  const element = el("div", "cmps");
  const reglages = el("div", "cmps-reglages");
  const resultats = el("div");
  element.append(reglages, resultats);

  const champMontant = el("input");
  champMontant.type = "number";
  champMontant.min = "1";
  champMontant.step = "100";
  champMontant.value = "1000";
  const niveau = el("select");
  for (const [v, t] of NIVEAUX) niveau.add(new Option(t, v, v === "100", v === "100"));
  const patron = el("input");
  patron.type = "checkbox";
  const etiquette = (texte: string, champ: HTMLElement, cls = "") => {
    const l = el("label", cls);
    l.append(el("span", "", texte), champ);
    return l;
  };
  reglages.append(etiquette("Je gagne (salaire brut)", champMontant), etiquette("Niveau de salaire", niveau), etiquette("Compter aussi la part payée par l'employeur", patron, "cmps-case"));

  let pays: PaysCompare[] = [];
  const montant = () => Math.min(1e12, Math.max(0, Number(champMontant.value) || 0));
  for (const c of [champMontant, niveau, patron]) c.addEventListener("input", () => void dessiner());

  function entete(p: PaysCompare) {
    const h = el("span", "cmps-nom");
    h.append(el("span", "cmpt-lettre", LETTRES[p.place]), p.nom);
    return h;
  }

  /** Un tableau : une ligne par poste, une colonne par pays, avec une barre à la couleur du pays. */
  function tableau(titres: string[], valeurs: (number | null)[][], format: (v: number) => string, total?: (number | null)[]) {
    const boite = el("div", "cmps-defile");
    const table = el("table");
    const tete = table.createTHead().insertRow();
    tete.appendChild(el("th"));
    for (const p of pays) {
      const th = el("th", `cmpt-c${p.place}`);
      th.scope = "col";
      th.appendChild(entete(p));
      tete.appendChild(th);
    }
    const max = Math.max(1e-9, ...valeurs.flat().map((v) => v ?? 0));
    const corps = table.createTBody();
    titres.forEach((t, i) => {
      const ligne = corps.insertRow();
      const th = el("th", "", t);
      th.scope = "row";
      ligne.appendChild(th);
      pays.forEach((p, j) => {
        const v = valeurs[j][i];
        const td = el("td", `cmpt-c${p.place}`);
        td.appendChild(el("span", v === null ? "cmps-vide" : "cmps-v", v === null ? "pas de chiffre" : format(v)));
        if (v !== null && v > 0) {
          const barre = el("i");
          barre.style.width = `${(v / max) * 100}%`;
          td.appendChild(barre);
        }
        ligne.appendChild(td);
      });
    });
    if (total) {
      const ligne = table.createTFoot().insertRow();
      ligne.appendChild(el("th", "", "Total"));
      for (const v of total) ligne.appendChild(el("td", "", v === null ? "—" : format(v)));
    }
    boite.appendChild(table);
    return boite;
  }

  function section(titre: string, ...contenu: (Node | string)[]) {
    const s = el("section");
    s.appendChild(el("h3", "", titre));
    for (const c of contenu) s.append(typeof c === "string" ? el("p", "cmps-note", c) : c);
    return s;
  }

  function cartePaie(p: PaysCompare, d: PaysSalaire | undefined) {
    const boite = el("article", `cmps-paie cmpt-c${p.place}`);
    boite.appendChild(entete(p));
    const r = d?.retenues?.[niveau.value as Niveau];
    if (!r) {
      boite.appendChild(el("p", "cmps-vide", "L'OCDE ne publie pas ce calcul pour ce pays."));
      return boite;
    }
    const f = fichePaie(montant(), r);
    const barre = el("div", "cmps-barre");
    for (const [cls, v] of [["net", f.net], ["impot", f.impot], ["cot", f.salarie]] as const) {
      const i = el("i", cls);
      i.style.width = `${f.brut ? (v / f.brut) * 100 : 0}%`;
      barre.appendChild(i);
    }
    const liste = el("dl");
    const ligne = (cls: string, texte: string, v: number) => {
      const dt = el("dt", cls, texte);
      const dd = el("dd", cls, nombre(v));
      liste.append(dt, dd);
    };
    ligne("net", "Il vous reste", f.net);
    ligne("impot", "Impôt sur le revenu", f.impot);
    ligne("cot", "Cotisations sociales", f.salarie);
    ligne("patron", "En plus, payé par l'employeur", f.employeur);
    ligne("patron", "Coût total de votre travail", f.coutTotal);
    boite.append(barre, liste);
    if (d?.salaireMoyen) boite.appendChild(el("p", "cmps-note", `Salaire moyen du pays : ${nombre(d.salaireMoyen)} brut par an (monnaie nationale).`));
    return boite;
  }

  let tour = 0;
  async function dessiner() {
    const moi = ++tour;
    if (pays.length < 1) {
      resultats.replaceChildren(el("p", "cmpt-vide", "Choisissez au moins un pays ci-dessus."));
      return;
    }
    const d = await charger();
    if (moi !== tour) return;
    if (!d) {
      resultats.replaceChildren(el("p", "cmpt-vide", "Les chiffres n'ont pas pu être chargés. Rouvrez l'onglet pour réessayer."));
      return;
    }
    const fiches = pays.map((p) => d.pays[p.iso]);

    const paies = el("div", "cmps-paies");
    pays.forEach((p, i) => paies.appendChild(cartePaie(p, fiches[i])));

    const parts = fiches.map((f) => {
      const r = f?.retenues?.[niveau.value as Niveau];
      if (!r || !f?.depenses) return FONCTIONS.map(() => null);
      const p = fichePaie(montant(), r);
      return repartir(p.impot + p.salarie + (patron.checked ? p.employeur : 0), f.depenses);
    });
    const somme = (v: (number | null)[]) => (v.every((x) => x === null) ? null : v.reduce<number>((s, x) => s + (x ?? 0), 0));
    const public_ = fiches.map((f) => FONCTIONS.map((_, i) => f?.depenses?.[i] ?? null));
    const sante = fiches.map((f) => SANTE.map((_, i) => f?.sante?.[i] ?? null));
    const pib = (v: number) => `${nombre(v, 1)} %`;

    resultats.replaceChildren(
      section(
        "1. Votre fiche de paie",
        paies,
        `Personne seule, sans enfant, ${d.annees.retenues}. Seuls les impôts sur le revenu et les cotisations sociales obligatoires sont comptés : ni la TVA, ni les impôts fonciers, ni les assurances privées prélevées sur le salaire (mutuelle, assurance santé d'entreprise aux États-Unis, fonds de pension obligatoire au Chili ou en Suisse, assurance santé aux Pays-Bas).`
      ),
      section(
        "2. Si ce que vous versez suivait les dépenses publiques",
        tableau(FONCTIONS, parts, (v) => nombre(v), parts.map(somme)),
        `Une image, pas une comptabilité : dans la réalité l'argent n'est pas réservé à un poste (sauf en partie les cotisations), et les dépenses publiques sont aussi financées par la TVA, les impôts sur les entreprises et l'emprunt. Répartition des dépenses de ${d.annees.depenses}. Un 0 est la valeur publiée par l'OCDE (environnement aux États-Unis, par exemple).`
      ),
      section(
        "3. La santé : qui paie vraiment ?",
        tableau(SANTE, sante, pib, sante.map(somme)),
        `En part de la richesse produite (PIB), ${d.annees.sante}. Aux États-Unis, la première ligne comprend des assurances privées obligatoires : une partie de la santé n'apparaît donc pas dans les impôts ci-dessus.`
      ),
      section(
        "4. Ce que l'État dépense, en part de la richesse produite",
        tableau(FONCTIONS, public_, pib, fiches.map((f) => (f?.depenses ? totalDepenses(f.depenses) : null))),
        `Toutes les administrations publiques (État, régions, communes, sécurité sociale), ${d.annees.depenses}.`
      ),
      el("p", "cmps-source", `Source : OCDE (Taxing Wages, comptes des administrations publiques, comptes de la santé), relevé le ${new Date(d.releve).toLocaleDateString("fr-FR")}.`)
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
