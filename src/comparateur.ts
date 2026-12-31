// Comparateur de pays. Refonte demandée par Martin le 2026-12-31 : face à face à 2, tableau à 3 ou 4, données au choix,
// image à télécharger, et des valeurs mises en avant par une règle claire (voir comparateurModel.ts).
// Ici : les pays (timbres et encres), les thèmes, le choix des données. Mises en page : comparateurVues.ts.
import { classer, territoiresHorsCarte } from "./classementModel";
import { telechargerImage } from "./comparateurImage";
import { anneesDifferentes, ESSENTIEL, misEnAvant, places, type Candidat } from "./comparateurModel";
import { NOMBRE_ENCRES, variableEncre, type Donnee, type Groupe, type Vue } from "./comparateurTypes";
import { dessinerVue, el } from "./comparateurVues";
import { frenchCountryName } from "./countryNames";
import { owidData, type OwidData } from "./design/owid";
import { formaterPopulation, silhouetteSvg } from "./design/stamp";
import { normalizeSearch } from "./search";

export type CompareCountry = { isoA3: string; slug: string; name: string; continent: string; iso2: string | null };

type IndicatorRow = { id: string; source: string; n: number; category: string; label: string; unit: string; decimals: number; value: number | null; year: number | null };
type Feature = GeoJSON.Feature<GeoJSON.Geometry, Record<string, unknown>>;

const MAXIMUM = 4;
const CLE_SELECTION = "atlas.comparateur.selection";
const ONGLET_ESSENTIEL = "L'essentiel";
const ONGLET_SELECTION = "Ma sélection";

function selectionEnregistree(): string[] {
  try {
    const v = JSON.parse(localStorage.getItem(CLE_SELECTION) ?? "[]");
    return Array.isArray(v) ? v.filter((x) => typeof x === "string") : [];
  } catch {
    return [];
  }
}

export function initCompareSystem(deps: {
  getAllCountries: () => CompareCountry[];
  getCountryIndicatorRows: (c: { name: string; iso_a3: string }) => IndicatorRow[];
  formatIndicatorValue: (v: number | null, decimals: number, unit?: string) => string;
  getFeature: (iso: string) => Feature | undefined;
}) {
  const choisis: { c: CompareCountry; encre: number }[] = [];
  let data: OwidData = {};
  let onglet = ONGLET_ESSENTIEL;
  let selection = selectionEnregistree();
  let vue: Vue | null = null;
  const mondes = new Map<string, { total: number; rang: Map<string, number>; place: Map<string, number> }>();

  const ecran = el("div");
  ecran.id = "compare-panel";
  ecran.setAttribute("role", "dialog");
  ecran.setAttribute("aria-label", "Comparer des pays");

  const tete = el("div", "cmpt-tete");
  const fermer = el("button", "close-x", "×");
  fermer.type = "button";
  fermer.setAttribute("aria-label", "Fermer");
  const choisir = el("button", "cmpt-pilule", "Choisir les données");
  choisir.type = "button";
  const telecharger = el("button", "cmpt-pilule plein", "Télécharger l'image");
  telecharger.type = "button";
  tete.append(el("h2", "", "Comparer des pays"), choisir, telecharger, fermer);

  const defile = el("div", "cmpt-defile");
  const timbres = el("div", "cmpt-timbres");
  const onglets = el("nav", "cmpt-onglets");
  onglets.setAttribute("aria-label", "Thèmes");
  const contenu = el("div", "cmpt-contenu");
  defile.append(timbres, onglets, contenu);
  const panneau = el("div", "cmpt-donnees");
  panneau.hidden = true;
  ecran.append(tete, defile, panneau);
  document.body.appendChild(ecran);

  const lignesDe = (c: CompareCountry) => deps.getCountryIndicatorRows({ name: c.name, iso_a3: c.isoA3 });

  /** Rang et place dans le monde, sur la même liste de pays que l'écran « Classement ». */
  function monde(id: string) {
    let m = mondes.get(id);
    if (!m) {
      const isos = new Set([...deps.getAllCountries().map((c) => c.isoA3), ...territoiresHorsCarte().map((t) => t.iso)]);
      const lignes = classer(data, id, isos);
      m = { total: lignes.length, rang: new Map(lignes.map((l) => [l.iso, l.rang])), place: places(lignes) };
      mondes.set(id, m);
    }
    return m;
  }

  /* ---------- Les pays : un timbre chacun, avec sa silhouette et son encre ---------- */

  const encreLibre = () => [...Array(NOMBRE_ENCRES).keys()].find((e) => !choisis.some((x) => x.encre === e)) ?? 0;

  function champ(place: number): HTMLElement {
    const boite = el("div", "cmpt-champ");
    const actuel = choisis[place];
    const saisie = el("input");
    saisie.type = "text";
    saisie.autocomplete = "off";
    saisie.placeholder = actuel ? "" : place < 2 ? "Choisir un pays…" : "Ajouter un pays…";
    saisie.value = actuel ? frenchCountryName(actuel.c.name) : "";
    saisie.setAttribute("aria-label", `Pays ${place + 1}`);
    const resultats = el("div", "cmpt-resultats");
    const proposer = () => {
      const q = normalizeSearch(saisie.value.trim());
      resultats.replaceChildren();
      const trouves = !q
        ? []
        : deps
            .getAllCountries()
            .filter((c) => !choisis.some((x) => x.c.isoA3 === c.isoA3))
            .filter((c) => normalizeSearch(frenchCountryName(c.name)).includes(q) || normalizeSearch(c.name).includes(q))
            .slice(0, 8);
      for (const c of trouves) {
        const b = el("button", "", frenchCountryName(c.name));
        b.type = "button";
        // Avant le « blur » du champ, sinon la liste disparaît sous le doigt.
        b.addEventListener("mousedown", (e) => e.preventDefault());
        b.addEventListener("click", () => {
          if (actuel) actuel.c = c;
          else choisis.push({ c, encre: encreLibre() });
          toutDessiner();
        });
        resultats.appendChild(b);
      }
      resultats.classList.toggle("open", trouves.length > 0);
    };
    saisie.addEventListener("input", proposer);
    saisie.addEventListener("focus", () => saisie.select());
    // Entrée = le premier pays proposé.
    saisie.addEventListener("keydown", (e) => {
      if (e.key === "Enter") resultats.querySelector("button")?.click();
    });
    saisie.addEventListener("blur", () => {
      resultats.classList.remove("open");
      saisie.value = actuel ? frenchCountryName(actuel.c.name) : "";
    });
    boite.append(saisie, resultats);
    return boite;
  }

  function timbre(place: number): HTMLElement {
    const choix = choisis[place];
    const bloc = el("div", choix ? "cmpt-pays" : "cmpt-pays libre");
    if (choix) bloc.style.setProperty("--pays", `var(${variableEncre(choix.encre)})`);
    const cadre = el("div", "cmpt-timbre");
    const papier = el("div", "d-perfo");
    const dessin = el("div", "cmpt-silhouette", choix ? "" : "+");
    const forme = choix && deps.getFeature(choix.c.isoA3);
    // Seul du HTML construit par stamp.ts à partir des tracés du site est inséré ici.
    if (forme) dessin.innerHTML = silhouetteSvg(forme, { largeur: 74, hauteur: 88, strates: [0, 0, 0] });
    papier.appendChild(dessin);
    cadre.appendChild(papier);
    const fiche = el("div", "cmpt-fiche");
    fiche.appendChild(champ(place));
    if (choix) {
      const lignes = lignesDe(choix.c);
      const lire = (id: string) => lignes.find((l) => l.id === id)?.value ?? null;
      const population = lire("population");
      const idh = lire("idh");
      fiche.appendChild(
        el(
          "p",
          "cmpt-petit",
          [population === null ? "" : `${formaterPopulation(population)} habitants`, idh === null ? "" : `IDH ${deps.formatIndicatorValue(idh, 3)}`].filter(Boolean).join(" · ")
        )
      );
      const nuancier = el("div", "cmpt-nuancier");
      for (let e = 0; e < NOMBRE_ENCRES; e++) {
        const b = el("button", e === choix.encre ? "actif" : "");
        b.type = "button";
        b.style.background = `var(${variableEncre(e)})`;
        b.setAttribute("aria-label", `Encre ${e + 1} pour ${frenchCountryName(choix.c.name)}`);
        b.setAttribute("aria-pressed", String(e === choix.encre));
        b.addEventListener("click", () => {
          // Deux pays n'ont jamais la même encre : on échange.
          const autre = choisis.find((x) => x !== choix && x.encre === e);
          if (autre) autre.encre = choix.encre;
          choix.encre = e;
          toutDessiner();
        });
        nuancier.appendChild(b);
      }
      const retirer = el("button", "cmpt-retirer", "Retirer");
      retirer.type = "button";
      retirer.addEventListener("click", () => {
        choisis.splice(place, 1);
        toutDessiner();
      });
      nuancier.appendChild(retirer);
      fiche.appendChild(nuancier);
    }
    bloc.append(cadre, fiche);
    return bloc;
  }

  /* ---------- Les données affichées ---------- */

  function construireVue(): Vue {
    const colonnes = choisis.map((x) => lignesDe(x.c));
    const toutes = new Map<string, Donnee>();
    colonnes[0].forEach((ref, i) => {
      const lignes = colonnes.map((col) => col[i]);
      if (lignes.every((l) => l.value === null)) return;
      const ouiNon = ref.unit === "oui/non";
      const m = ouiNon ? null : monde(ref.id);
      toutes.set(ref.id, {
        id: ref.id,
        categorie: ref.category,
        libelle: ref.label,
        unite: ref.unit,
        ouiNon,
        total: m?.total ?? 0,
        valeurs: lignes.map((l, k) => ({
          v: l.value,
          annee: l.year,
          rang: m?.rang.get(choisis[k].c.isoA3) ?? null,
          texte: deps.formatIndicatorValue(l.value, l.decimals, l.unit),
          titre: (l.n > 1 ? `${l.n} sources concordantes` : "source de référence") + (anneesDifferentes(lignes.map((x) => x.year)) ? " · attention, années différentes" : ""),
        })),
      });
    });

    const categories = [...new Set(colonnes[0].map((l) => l.category))];
    const parTheme = (ids: string[]): Groupe[] =>
      categories
        .map((c) => ({ titre: c, donnees: ids.map((id) => toutes.get(id)).filter((d): d is Donnee => d?.categorie === c) }))
        .filter((g) => g.donnees.length);

    let visibles: Donnee[];
    let groupes: Groupe[];
    if (onglet === ONGLET_ESSENTIEL) {
      // Les valeurs mises en avant sont cherchées dans TOUTES les données ; la liste, elle, reste courte.
      visibles = [...toutes.values()];
      groupes =
        choisis.length === 2
          ? [{ titre: "", donnees: ESSENTIEL.map((id) => toutes.get(id)).filter((d): d is Donnee => !!d) }]
          : parTheme(ESSENTIEL).map((g) => ({ ...g, theme: { nom: g.titre, combien: [...toutes.values()].filter((d) => d.categorie === g.titre).length } }));
    } else if (onglet === ONGLET_SELECTION) {
      groupes = parTheme(selection);
      visibles = groupes.flatMap((g) => g.donnees);
    } else {
      visibles = [...toutes.values()].filter((d) => d.categorie === onglet);
      groupes = [{ titre: "", donnees: visibles }];
    }

    const candidats: Candidat[] = visibles
      .filter((d) => !d.ouiNon)
      .map((d) => ({
        id: d.id,
        categorie: d.categorie,
        places: choisis.map((x) => monde(d.id).place.get(x.c.isoA3) ?? null),
        annees: d.valeurs.map((v) => v.annee),
        total: d.total,
      }));
    const retenus = misEnAvant(candidats, new Set(visibles.map((d) => d.categorie)).size > 1);

    return {
      titre: onglet,
      pays: choisis.map((x, place) => ({ iso: x.c.isoA3, nom: frenchCountryName(x.c.name), place, encre: x.encre })),
      distinguent: retenus.distinguent.map((id) => toutes.get(id)!),
      rapprochent: retenus.rapprochent.map((id) => toutes.get(id)!),
      groupes,
    };
  }

  const actions = {
    evolution: (id: string) =>
      document.dispatchEvent(
        new CustomEvent("classement:ouvrir", {
          detail: {
            indicateur: id,
            pays: choisis.map((x) => x.c.isoA3),
            places: choisis.map((_x, i) => i),
            couleurs: choisis.map((x) => `var(${variableEncre(x.encre)})`),
          },
        })
      ),
    theme: (nom: string) => {
      onglet = nom;
      dessinerContenu();
      defile.scrollTo({ top: 0 });
    },
  };

  function dessinerContenu() {
    contenu.replaceChildren();
    onglets.replaceChildren();
    vue = null;
    telecharger.disabled = choisir.disabled = choisis.length < 2;
    if (choisis.length < 2) {
      contenu.appendChild(el("p", "cmpt-vide", choisis.length ? "Ajoutez un deuxième pays pour lancer la comparaison." : "Choisissez deux pays pour lancer la comparaison."));
      return;
    }
    if (onglet === ONGLET_SELECTION && !selection.length) onglet = ONGLET_ESSENTIEL;
    const categories = [...new Set(lignesDe(choisis[0].c).map((l) => l.category))];
    for (const nom of [ONGLET_ESSENTIEL, ...(selection.length ? [ONGLET_SELECTION] : []), ...categories]) {
      const b = el("button", nom === onglet ? "actif" : "", nom);
      b.type = "button";
      b.addEventListener("click", () => actions.theme(nom));
      onglets.appendChild(b);
    }
    vue = construireVue();
    contenu.append(...dessinerVue(vue, actions));
  }

  function toutDessiner() {
    const emplacements = Math.min(MAXIMUM, Math.max(2, choisis.length + 1));
    timbres.replaceChildren(...[...Array(emplacements).keys()].map(timbre));
    timbres.dataset.pays = String(emplacements);
    dessinerContenu();
  }

  /* ---------- Choisir les données ---------- */

  function ouvrirChoix() {
    const lignes = lignesDe(choisis[0].c);
    const coches = new Set(selection.length ? selection : (vue?.groupes.flatMap((g) => g.donnees.map((d) => d.id)) ?? []));
    const boite = el("div", "cmpt-boite");
    const haut = el("header");
    haut.appendChild(el("h3", "", "Choisir les données"));
    const bouton = (texte: string, cls: string, fait: () => void) => {
      const b = el("button", cls, texte);
      b.type = "button";
      b.addEventListener("click", fait);
      haut.appendChild(b);
    };
    const cases: HTMLInputElement[] = [];
    bouton("Tout décocher", "cmpt-pilule", () => cases.forEach((c) => (c.checked = false)));
    bouton("Annuler", "cmpt-pilule", () => (panneau.hidden = true));
    bouton("Afficher", "cmpt-pilule plein", () => {
      selection = cases.filter((c) => c.checked).map((c) => c.value);
      try {
        localStorage.setItem(CLE_SELECTION, JSON.stringify(selection));
      } catch {
        /* navigation privée : la sélection vaut pour cette visite */
      }
      panneau.hidden = true;
      actions.theme(selection.length ? ONGLET_SELECTION : ONGLET_ESSENTIEL);
    });
    const liste = el("div", "cmpt-themes");
    for (const categorie of new Set(lignes.map((l) => l.category))) {
      const groupe = el("fieldset");
      groupe.appendChild(el("legend", "", categorie));
      for (const l of lignes.filter((x) => x.category === categorie)) {
        const etiquette = el("label");
        const c = el("input");
        c.type = "checkbox";
        c.value = l.id;
        c.checked = coches.has(l.id);
        cases.push(c);
        etiquette.append(c, l.label);
        groupe.appendChild(etiquette);
      }
      liste.appendChild(groupe);
    }
    boite.append(haut, liste);
    panneau.replaceChildren(boite);
    panneau.hidden = false;
  }

  choisir.addEventListener("click", ouvrirChoix);
  telecharger.addEventListener("click", () => {
    if (vue) void telechargerImage(vue, deps.getFeature, ecran);
  });

  const fermerEcran = () => ecran.classList.remove("open");
  fermer.addEventListener("click", fermerEcran);
  document.addEventListener("keydown", (e) => {
    // L'écran « Classement et évolution » s'ouvre par-dessus : Échap le ferme d'abord, lui seul.
    if (e.key !== "Escape" || document.querySelector<HTMLElement>("#classement")?.hidden === false) return;
    if (!panneau.hidden) panneau.hidden = true;
    else fermerEcran();
  });

  return {
    openPanel: () => {
      ecran.classList.add("open");
      toutDessiner();
      void owidData().then((d) => {
        if (!d || d === data) return;
        data = d;
        mondes.clear();
        toutDessiner();
      });
    },
    closePanel: fermerEcran,
  };
}
