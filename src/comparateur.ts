// Comparateur de pays (demande de Martin, 2026-12-27 : un outil d'analyse, pas une juxtaposition de chiffres).
// Plein écran : les pays en tête (chacun sa couleur, gardée partout, jusqu'aux courbes), un sommaire des
// catégories à gauche, puis une section par catégorie et une carte par indicateur.
import { classer } from "./classementModel";
import { territoiresHorsCarte } from "./classementModel";
import { anneesDifferentes, barres } from "./comparateurModel";
import { flagSvgSpan, frenchCountryName } from "./countryNames";
import { owidData, type OwidData } from "./design/owid";
import { normalizeSearch } from "./search";

export type CompareCountry = { isoA3: string; slug: string; name: string; continent: string; iso2: string | null };

type IndicatorRow = { id: string; source: string; n: number; category: string; label: string; unit: string; decimals: number; value: number | null; year: number | null };

const LETTRES = ["A", "B", "C", "D"];
const INVITES = ["Premier pays…", "Second pays…", "Troisième (facultatif)", "Quatrième (facultatif)"];

function el<K extends keyof HTMLElementTagNameMap>(tag: K, cls = "", texte = ""): HTMLElementTagNameMap[K] {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (texte) e.textContent = texte;
  return e;
}

export function initCompareSystem(deps: {
  getAllCountries: () => CompareCountry[];
  getCountryIndicatorRows: (c: { name: string; iso_a3: string }) => IndicatorRow[];
  formatIndicatorValue: (v: number | null, decimals: number, unit?: string) => string;
}) {
  const choisis: (CompareCountry | null)[] = [null, null, null, null];
  let data: OwidData = {};
  const rangsParIndicateur = new Map<string, { total: number; rang: Map<string, number> }>();

  const ecran = el("div");
  ecran.id = "compare-panel";
  ecran.setAttribute("role", "dialog");
  ecran.setAttribute("aria-label", "Comparer des pays");

  const tete = el("div", "cmpt-tete");
  const titre = el("h2", "", "Comparer des pays");
  const aide = el("p", "cmpt-aide", "Choisissez de deux à quatre pays. Chaque pays garde sa couleur partout.");
  const fermer = el("button", "close-x", "×");
  fermer.type = "button";
  fermer.setAttribute("aria-label", "Fermer");
  // Deux vues sur les mêmes pays : les indicateurs, et l'onglet d'essai « Salaire et dépenses ».
  const onglets = el("div", "cmpt-onglets");
  const [ongletChiffres, ongletSalaire] = ["Indicateurs", "Salaire et dépenses (essai)"].map((t) => {
    const b = el("button", "", t);
    b.type = "button";
    onglets.appendChild(b);
    return b;
  });
  tete.append(titre, aide, onglets, fermer);

  const choix = el("div", "cmpt-choix");
  const corps = el("div", "cmpt-corps");
  const sommaire = el("nav", "cmpt-sommaire");
  sommaire.setAttribute("aria-label", "Catégories");
  const contenu = el("div", "cmpt-contenu");
  corps.append(sommaire, contenu);
  let salaire: ReturnType<typeof import("./comparaisonSalaire").creerComparaisonSalaire> | null = null;
  let vueSalaire = false;
  ecran.append(tete, choix, corps);
  document.body.appendChild(ecran);

  const remplir: ((c: CompareCountry | null) => void)[] = [];
  LETTRES.forEach((lettre, i) => {
    const case_ = el("div", `cmpt-pays cmpt-c${i}`);
    const drapeau = el("span", "cmpt-drapeau");
    const champ = el("input");
    champ.type = "text";
    champ.id = `compare-input-${lettre.toLowerCase()}`;
    champ.placeholder = INVITES[i];
    champ.autocomplete = "off";
    champ.setAttribute("aria-label", `Pays ${lettre}`);
    const retirer = el("button", "cmpt-retirer", "×");
    retirer.type = "button";
    retirer.hidden = true;
    retirer.setAttribute("aria-label", `Retirer le pays ${lettre}`);
    const resultats = el("div", "cmpt-resultats");
    case_.append(el("span", "cmpt-lettre", lettre), drapeau, champ, retirer, resultats);
    choix.appendChild(case_);

    const choisir = (c: CompareCountry | null) => {
      choisis[i] = c;
      champ.value = c ? frenchCountryName(c.name) : "";
      drapeau.replaceChildren();
      const d = c && flagSvgSpan(c.slug, c.iso2);
      if (d) drapeau.appendChild(d);
      retirer.hidden = !c;
      case_.classList.toggle("rempli", !!c);
      resultats.classList.remove("open");
      afficher();
    };
    remplir[i] = choisir;
    const proposer = () => {
      const q = normalizeSearch(champ.value.trim());
      resultats.replaceChildren();
      const trouves = !q
        ? []
        : deps
            .getAllCountries()
            .filter((c) => !choisis.some((x) => x?.isoA3 === c.isoA3))
            .filter((c) => normalizeSearch(frenchCountryName(c.name)).includes(q) || normalizeSearch(c.name).includes(q))
            .slice(0, 8);
      for (const c of trouves) {
        const b = el("button");
        b.type = "button";
        const d = flagSvgSpan(c.slug, c.iso2);
        if (d) b.appendChild(d);
        b.append(" " + frenchCountryName(c.name));
        b.addEventListener("click", () => choisir(c));
        resultats.appendChild(b);
      }
      resultats.classList.toggle("open", trouves.length > 0);
    };
    champ.addEventListener("input", proposer);
    champ.addEventListener("focus", () => champ.select());
    // Entrée = le premier pays proposé.
    champ.addEventListener("keydown", (e) => {
      if (e.key === "Enter") resultats.querySelector("button")?.click();
    });
    // Saisie abandonnée : on réaffiche le pays réellement comparé.
    champ.addEventListener("blur", () =>
      setTimeout(() => {
        resultats.classList.remove("open");
        champ.value = choisis[i] ? frenchCountryName(choisis[i]!.name) : "";
      }, 200)
    );
    retirer.addEventListener("click", () => choisir(null));
  });

  /** Rang mondial (1 = valeur la plus haute), sur la même liste de pays que l'écran « Classement ». */
  function rangs(id: string) {
    let r = rangsParIndicateur.get(id);
    if (!r) {
      const isos = new Set([...deps.getAllCountries().map((c) => c.isoA3), ...territoiresHorsCarte().map((t) => t.iso)]);
      const lignes = classer(data, id, isos);
      r = { total: lignes.length, rang: new Map(lignes.map((l) => [l.iso, l.rang])) };
      rangsParIndicateur.set(id, r);
    }
    return r;
  }

  function carte(lignes: IndicatorRow[], pays: { c: CompareCountry; place: number }[]): HTMLElement {
    const ref = lignes[0];
    const ouiNon = ref.unit === "oui/non";
    const boite = el("article", "cmpt-carte");
    const entete = el("header");
    entete.appendChild(el("h4", "", ref.label));
    // L'unité n'est pas répétée quand le nom la contient déjà, ni pour les oui/non.
    if (ref.unit && !ouiNon && !ref.label.includes(ref.unit)) entete.appendChild(el("p", "cmpt-unite", ref.unit));
    boite.appendChild(entete);

    const echelle = barres(lignes.map((l) => l.value));
    const monde = ouiNon ? null : rangs(ref.id);
    const liste = el("div", "cmpt-lignes");
    pays.forEach(({ c, place }, i) => {
      const l = lignes[i];
      const ligne = el("div", `cmpt-ligne cmpt-c${place}`);
      ligne.classList.toggle("vide", l.value === null);
      const nom = el("span", "cmpt-nom");
      nom.append(el("span", "cmpt-lettre", LETTRES[place]), frenchCountryName(c.name));
      const valeur = el("span", "cmpt-valeur", l.value === null ? "pas de chiffre" : deps.formatIndicatorValue(l.value, l.decimals, l.unit));
      ligne.append(nom, valeur);
      const b = echelle.barres[i];
      if (!ouiNon) {
        const piste = el("div", "cmpt-piste");
        if (echelle.zero > 0) {
          const zero = el("i", "cmpt-zero");
          zero.style.left = `${echelle.zero}%`;
          piste.appendChild(zero);
        }
        if (b && l.value !== 0) {
          const barre = el("i", l.value! < 0 ? "cmpt-barre negative" : "cmpt-barre");
          barre.style.left = `${b.debut}%`;
          barre.style.width = `${b.largeur}%`;
          piste.appendChild(barre);
        }
        ligne.appendChild(piste);
      }
      if (l.value !== null) {
        const rang = monde?.rang.get(c.isoA3);
        const meta = el("span", "cmpt-meta", (rang ? `${rang}${rang === 1 ? "er" : "e"} sur ${monde!.total} · ` : "") + l.year);
        meta.title = l.n > 1 ? `${l.n} sources concordantes` : "source de référence";
        ligne.appendChild(meta);
      }
      liste.appendChild(ligne);
    });
    boite.appendChild(liste);

    const pied = el("footer");
    if (anneesDifferentes(lignes.map((l) => l.year))) pied.appendChild(el("span", "cmpt-alerte", "Années différentes"));
    const lien = el("button", "cmpt-lien", ouiNon ? "Voir la liste →" : "Voir l'évolution →");
    lien.type = "button";
    lien.addEventListener("click", () =>
      document.dispatchEvent(
        new CustomEvent("classement:ouvrir", { detail: { indicateur: ref.id, pays: pays.map((p) => p.c.isoA3), places: pays.map((p) => p.place) } })
      )
    );
    pied.appendChild(lien);
    boite.appendChild(pied);
    return boite;
  }

  let sections: { section: HTMLElement; bouton: HTMLElement }[] = [];

  const paysChoisis = () => choisis.flatMap((c, place) => (c ? [{ iso: c.isoA3, nom: frenchCountryName(c.name), place }] : []));

  async function montrerVue(versSalaire: boolean) {
    vueSalaire = versSalaire;
    ongletChiffres.classList.toggle("actif", !versSalaire);
    ongletSalaire.classList.toggle("actif", versSalaire);
    corps.hidden = versSalaire;
    if (salaire) salaire.element.hidden = !versSalaire;
    if (!versSalaire) return;
    if (!salaire) {
      // Chargé à la demande : rien à télécharger tant que l'onglet n'est pas ouvert.
      const module = await import("./comparaisonSalaire");
      if (!salaire) {
        salaire = module.creerComparaisonSalaire();
        ecran.appendChild(salaire.element);
      }
      salaire.element.hidden = !vueSalaire;
    }
    // Sans pays choisi, on part de l'exemple demandé : France et États-Unis.
    if (!paysChoisis().length) {
      for (const [i, iso] of ["FRA", "USA"].entries()) {
        const c = deps.getAllCountries().find((x) => x.isoA3 === iso);
        if (c) remplir[i](c);
      }
    }
    salaire.afficher(paysChoisis());
  }
  ongletChiffres.addEventListener("click", () => void montrerVue(false));
  ongletSalaire.addEventListener("click", () => void montrerVue(true));
  ongletChiffres.classList.add("actif");

  function afficher() {
    salaire?.afficher(paysChoisis());
    const position = contenu.scrollTop;
    contenu.replaceChildren();
    sommaire.replaceChildren();
    sections = [];
    const pays = choisis.map((c, place) => ({ c, place })).filter((p): p is { c: CompareCountry; place: number } => !!p.c);
    corps.classList.toggle("vide", pays.length < 2);
    if (pays.length < 2) {
      contenu.appendChild(el("p", "cmpt-vide", pays.length ? "Ajoutez un deuxième pays pour lancer la comparaison." : "Choisissez deux pays ci-dessus pour lancer la comparaison."));
      return;
    }
    const colonnes = pays.map((p) => deps.getCountryIndicatorRows({ name: p.c.name, iso_a3: p.c.isoA3 }));
    const categories = new Map<string, number[]>();
    colonnes[0].forEach((l, i) => categories.set(l.category, [...(categories.get(l.category) ?? []), i]));

    let numero = 0;
    for (const [categorie, indices] of categories) {
      numero++;
      const section = el("section", `cmpt-section cmpt-cat${((numero - 1) % 6) + 1}`);
      const h = el("h3");
      h.append(el("span", "cmpt-numero", String(numero)), categorie);
      section.appendChild(h);
      const grille = el("div", "cmpt-grille");
      const sansChiffre: string[] = [];
      for (const i of indices) {
        const lignes = colonnes.map((col) => col[i]);
        // Un indicateur sans chiffre pour aucun des pays reste nommé, mais sans carte vide.
        if (lignes.every((l) => l.value === null)) sansChiffre.push(lignes[0].label);
        else grille.appendChild(carte(lignes, pays));
      }
      section.appendChild(grille);
      if (sansChiffre.length) section.appendChild(el("p", "cmpt-sans", `Aucun chiffre pour ces pays : ${sansChiffre.join(" · ")}`));
      contenu.appendChild(section);

      const bouton = el("button", `cmpt-cat${((numero - 1) % 6) + 1}`);
      bouton.type = "button";
      bouton.append(el("span", "cmpt-numero", String(numero)), categorie);
      bouton.addEventListener("click", () => contenu.scrollTo({ top: section.offsetTop, behavior: "smooth" }));
      sommaire.appendChild(bouton);
      sections.push({ section, bouton });
    }
    contenu.scrollTop = position;
    suivre();
  }

  // Le sommaire montre la catégorie qu'on est en train de lire.
  function suivre() {
    const repere = contenu.scrollTop + 80;
    const courant = [...sections].reverse().find((s) => s.section.offsetTop <= repere) ?? sections[0];
    for (const s of sections) s.bouton.classList.toggle("actif", s === courant);
  }
  contenu.addEventListener("scroll", suivre, { passive: true });

  const fermerEcran = () => ecran.classList.remove("open");
  fermer.addEventListener("click", fermerEcran);
  document.addEventListener("keydown", (e) => {
    // L'écran « Classement et évolution » s'ouvre par-dessus : Échap le ferme d'abord, lui seul.
    if (e.key === "Escape" && document.querySelector<HTMLElement>("#classement")?.hidden !== false) fermerEcran();
  });

  afficher();

  return {
    openPanel: () => {
      ecran.classList.add("open");
      void owidData().then((d) => {
        if (!d || d === data) return;
        data = d;
        rangsParIndicateur.clear();
        afficher();
      });
    },
    closePanel: fermerEcran,
  };
}
