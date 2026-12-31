// Dossier « Chimie » : le tableau périodique interactif (outil complet). Uniquement accessible par Encyclopédie › Sciences › Chimie.
// Tout le texte affiché passe par textContent ; les données viennent de chimieDonnees.ts et la logique de chimieModel.ts.
import "./chimie.css";
import { chargerElements } from "./chimieDonnees";
import { fermerFiche, ouvrirFiche } from "./chimieFiche";
import {
  basculerSelection, bornesPropriete, correspond, COMPARAISON_MAX, COULEURS_ETAT, couleurEchelle, chercherUsage, FAMILLES, famille, FILTRES_VIDES, filtresActifs,
  fmtMasseCourte, genererQuestion, lignesComparaison, NOTE_CLASSIFICATION, positionEchelle, PROPRIETES, rechercher,
} from "./chimieModel";
import type { ElementChimie, Filtres, Niveau, Question } from "./chimieModel";

const CLE_DECOUVERTS = "chimie-decouverts";

function n<K extends keyof HTMLElementTagNameMap>(balise: K, classe = "", texte = ""): HTMLElementTagNameMap[K] {
  const e = document.createElement(balise);
  if (classe) e.className = classe;
  if (texte) e.textContent = texte;
  return e;
}
function bouton(classe: string, texte: string, clic: () => void, label?: string): HTMLButtonElement {
  const b = n("button", classe, texte);
  b.type = "button";
  if (label) b.setAttribute("aria-label", label);
  b.addEventListener("click", clic);
  return b;
}
function choix(label: string, options: [string, string][], valeur: string, change: (v: string) => void): HTMLLabelElement {
  const l = n("label", "chi-champ");
  l.append(n("span", "", label));
  const s = n("select");
  options.forEach(([v, t]) => {
    const o = n("option", "", t);
    o.value = v;
    s.append(o);
  });
  s.value = valeur;
  s.addEventListener("change", () => change(s.value));
  l.append(s);
  return l;
}
function lireDecouverts(): Set<number> {
  try {
    return new Set(JSON.parse(localStorage.getItem(CLE_DECOUVERTS) || "[]") as number[]);
  } catch {
    return new Set();
  }
}

type Vue = "classification" | "proprietes" | "decouverte";
type Ecran = "tableau" | "quiz" | "usage";

export async function monterChimie(hote: HTMLElement): Promise<void> {
  hote.replaceChildren(n("p", "chi-attente", "Chargement du tableau périodique…"));
  let els: ElementChimie[];
  try {
    els = await chargerElements();
  } catch {
    hote.replaceChildren(n("p", "chi-attente", "Le tableau périodique n'a pas pu être chargé. Vérifiez la connexion puis rouvrez le dossier."));
    return;
  }
  if (!hote.isConnected) return;

  // ---------- État ----------
  let vue: Vue = "classification";
  let ecran: Ecran = "tableau";
  let propriete = "masse";
  let filtres: Filtres = { ...FILTRES_VIDES };
  let saisie = "";
  let focusFam: string | null = null;
  const masquees = new Set<string>();
  let comparer = false;
  let selection: number[] = [];
  let selZ: number | null = null;
  let decouverts = lireDecouverts();
  let taille = Number(sessionStorage.getItem("chimie-taille")) || 0; // 0 : taille ajustée à l'écran (voir ajuster)

  const racine = n("div", "chi-outil");
  racine.id = "chimie-outil";
  const barre = n("div", "chi-barre-outils");
  const modes = n("div", "chi-modes");
  const zone = n("div", "chi-zone");
  racine.append(barre, modes, zone);
  hote.replaceChildren(racine);

  const ouvrir = (z: number) => void ouvrirFiche(z, { elements: els, surChangement: (v) => { selZ = v; marquerSelection(); } });

  // ---------- Barre : recherche, filtres, réinitialisation ----------
  const recherche = n("input", "chi-recherche");
  recherche.type = "search";
  recherche.placeholder = "Nom, symbole ou numéro atomique…";
  recherche.setAttribute("aria-label", "Rechercher un élément par nom, symbole ou numéro atomique");
  recherche.autocomplete = "off";
  recherche.addEventListener("input", () => {
    saisie = recherche.value;
    appliquer();
  });
  recherche.addEventListener("keydown", (ev) => {
    if (ev.key !== "Enter") return;
    const t = rechercher(els, saisie);
    if (t.size) ouvrir([...t][0]);
  });
  const selects = n("div", "chi-filtres");
  const reset = bouton("btn-small chi-reset", "Réinitialiser", () => {
    filtres = { ...FILTRES_VIDES };
    saisie = "";
    recherche.value = "";
    focusFam = null;
    masquees.clear();
    comparer = false;
    selection = [];
    dessinerBarre();
    dessinerZone();
  });
  function dessinerBarre(): void {
    selects.replaceChildren(
      choix("Famille", [["", "Toutes"], ...FAMILLES.map((f): [string, string] => [f.id, f.nom])], filtres.famille, (v) => { filtres.famille = v; appliquer(); }),
      choix("Type", [["", "Tous"], ["metaux", "Métaux"], ["metalloides", "Métalloïdes"], ["non-metaux", "Non-métaux"]], filtres.metal, (v) => { filtres.metal = v as Filtres["metal"]; appliquer(); }),
      choix("Origine", [["", "Toutes"], ["naturel", "Naturels"], ["artificiel", "Artificiels"]], filtres.origine, (v) => { filtres.origine = v as Filtres["origine"]; appliquer(); }),
      choix("Radioactivité", [["", "Toutes"], ["radioactif", "Radioactifs (aucun isotope stable)"], ["stable", "Non radioactifs"]], filtres.radio, (v) => { filtres.radio = v as Filtres["radio"]; appliquer(); }),
      choix("État à 25 °C", [["", "Tous"], ["solide", "Solides"], ["liquide", "Liquides"], ["gaz", "Gaz"], ["inconnu", "Non déterminé"]], filtres.etat, (v) => { filtres.etat = v as Filtres["etat"]; appliquer(); })
    );
  }
  barre.append(recherche, selects, reset);
  dessinerBarre();

  // ---------- Modes ----------
  function dessinerModes(): void {
    modes.replaceChildren();
    const ajout = (texte: string, actif: boolean, clic: () => void) => {
      const b = bouton("chi-mode", texte, clic);
      b.setAttribute("aria-pressed", String(actif));
      modes.append(b);
    };
    ajout("Classification", ecran === "tableau" && vue === "classification", () => { vue = "classification"; ecran = "tableau"; dessinerZone(); dessinerModes(); });
    ajout("Propriétés", ecran === "tableau" && vue === "proprietes", () => { vue = "proprietes"; ecran = "tableau"; dessinerZone(); dessinerModes(); });
    ajout("Découverte", ecran === "tableau" && vue === "decouverte", () => { vue = "decouverte"; ecran = "tableau"; dessinerZone(); dessinerModes(); });
    ajout("Comparer", comparer, () => { comparer = !comparer; ecran = "tableau"; if (!comparer) selection = []; dessinerZone(); dessinerModes(); });
    ajout("Chercher par usage", ecran === "usage", () => { ecran = "usage"; dessinerZone(); dessinerModes(); });
    ajout("Quiz", ecran === "quiz", () => { ecran = "quiz"; dessinerZone(); dessinerModes(); });
  }

  // ---------- Tableau ----------
  let cases = new Map<number, HTMLButtonElement>();
  const gridEl = n("div", "chi-grille");
  function construireGrille(): HTMLElement {
    const enveloppe = n("div", "chi-defile");
    gridEl.replaceChildren();
    cases = new Map();
    for (let g = 1; g <= 18; g++) {
      const t = n("span", "chi-gnum", String(g));
      t.style.gridColumn = String(g + 1);
      t.style.gridRow = "1";
      gridEl.append(t);
    }
    for (let p = 1; p <= 7; p++) {
      const t = n("span", "chi-pnum", String(p));
      t.style.gridRow = String(p + 1);
      t.style.gridColumn = "1";
      gridEl.append(t);
    }
    [[6, 3, "57–71", "lanthanide", 10], [7, 3, "89–103", "actinide", 11]].forEach(([row, col, txt, cat, cible]) => {
      const r = n("span", "chi-renvoi", String(txt));
      r.style.gridRow = String(Number(row) + 1);
      r.style.gridColumn = String(Number(col) + 1);
      r.dataset.cat = String(cat);
      r.title = `${famille(String(cat)).nom} : voir la ligne ${cible === 10 ? "du dessous (lanthanides)" : "tout en bas (actinides)"}`;
      r.setAttribute("aria-hidden", "true");
      gridEl.append(r);
    });
    [["Lanthanides", 10], ["Actinides", 11]].forEach(([txt, row]) => {
      const t = n("span", "chi-serie", String(txt));
      t.style.gridRow = String(row);
      t.style.gridColumn = "1 / 4";
      gridEl.append(t);
    });
    for (const e of els) {
      const b = n("button", "chi-case");
      b.type = "button";
      b.dataset.z = String(e.z);
      b.dataset.cat = e.cat;
      b.style.gridColumn = String(e.col + 1);
      b.style.gridRow = String(e.row >= 9 ? e.row + 1 : e.row + 1);
      b.setAttribute("aria-label", `${e.fr}, ${e.s}, numéro atomique ${e.z}`);
      b.addEventListener("click", () => cliqueCase(e));
      cases.set(e.z, b);
      gridEl.append(b);
    }
    enveloppe.append(gridEl);
    return enveloppe;
  }
  function cliqueCase(e: ElementChimie): void {
    if (comparer) {
      selection = basculerSelection(selection, e.z);
      dessinerComparaison();
      appliquer();
      return;
    }
    if (vue === "decouverte" && !decouverts.has(e.z)) {
      decouverts.add(e.z);
      try { localStorage.setItem(CLE_DECOUVERTS, JSON.stringify([...decouverts])); } catch { /* stockage indisponible : la découverte vaut pour cette visite */ }
      compteurDecouverte();
    }
    ouvrir(e.z);
    appliquer();
  }
  function remplirCase(e: ElementChimie): void {
    const b = cases.get(e.z)!;
    const cache = vue === "decouverte" && !decouverts.has(e.z);
    b.replaceChildren();
    if (cache) {
      b.append(n("span", "chi-s chi-s-seul", "?"));
      return;
    }
    b.append(n("span", "chi-z", String(e.z)), n("span", "chi-s", e.s), n("span", e.fr.length > 10 ? "chi-nom chi-long" : "chi-nom", e.fr), n("span", "chi-m", fmtMasseCourte(e)));
  }
  const prop = () => PROPRIETES.find((p) => p.id === propriete);
  function appliquer(): void {
    if (ecran !== "tableau") return;
    const trouves = saisie.trim() ? rechercher(els, saisie) : null;
    const p = vue === "proprietes" ? prop() : undefined;
    const bornes = p ? bornesPropriete(p, els) : ([0, 1] as [number, number]);
    for (const e of els) {
      const b = cases.get(e.z)!;
      remplirCase(e);
      const ok = correspond(e, filtres) && (!trouves || trouves.has(e.z)) && (!focusFam || e.cat === focusFam);
      b.classList.toggle("chi-dim", !ok);
      b.classList.toggle("chi-trouve", !!trouves && trouves.has(e.z));
      b.classList.toggle("chi-cache", masquees.has(e.cat));
      b.classList.toggle("chi-cmp", selection.includes(e.z));
      b.style.removeProperty("--chi-fond");
      b.classList.remove("chi-sans-donnee");
      if (vue === "proprietes") {
        if (propriete === "etat") {
          b.style.setProperty("--chi-fond", COULEURS_ETAT[e.etat ?? "inconnu"]);
          b.classList.toggle("chi-fond-fonce", e.etat !== null);
        } else if (p) {
          const t = positionEchelle(p, e, bornes);
          if (t === null) b.classList.add("chi-sans-donnee");
          else {
            b.style.setProperty("--chi-fond", couleurEchelle(t));
            b.classList.toggle("chi-fond-fonce", t > 0.62);
          }
        }
      } else b.classList.remove("chi-fond-fonce");
      b.dataset.mode = vue;
    }
    marquerSelection();
    if (trouves) compteResultats.textContent = trouves.size ? `${trouves.size} élément${trouves.size > 1 ? "s" : ""} trouvé${trouves.size > 1 ? "s" : ""}` : "Aucun élément trouvé";
    else compteResultats.textContent = filtresActifs(filtres) ? `${els.filter((e) => correspond(e, filtres)).length} éléments correspondent aux filtres` : "";
  }
  function marquerSelection(): void {
    cases.forEach((b, z) => b.classList.toggle("chi-sel", z === selZ));
  }
  const compteResultats = n("p", "chi-compte");
  compteResultats.setAttribute("role", "status");

  // ---------- Légendes ----------
  function legende(): HTMLElement {
    const bloc = n("div", "chi-legende");
    if (vue === "proprietes") {
      const sel = choix("Colorer selon", [...PROPRIETES.map((p): [string, string] => [p.id, p.nom]), ["etat", "État physique à 25 °C"]], propriete, (v) => { propriete = v; dessinerZone(); });
      bloc.append(sel);
      if (propriete === "etat") {
        const l = n("div", "chi-echelle-liste");
        [["solide", "Solide"], ["liquide", "Liquide"], ["gaz", "Gaz"], ["inconnu", "Non déterminé"]].forEach(([k, t]) => {
          const it = n("span", "chi-echelle-item");
          const sw = n("i");
          sw.style.background = COULEURS_ETAT[k];
          it.append(sw, t);
          l.append(it);
        });
        bloc.append(l);
      } else {
        const p = prop()!;
        const [a, b] = bornesPropriete(p, els);
        const fmt = (x: number) => new Intl.NumberFormat("fr-FR", { maximumSignificantDigits: 4 }).format(x);
        const ech = n("div", "chi-echelle");
        const barreCoul = n("i");
        barreCoul.style.background = `linear-gradient(90deg, ${[0, 0.25, 0.5, 0.75, 1].map(couleurEchelle).join(",")})`;
        ech.append(n("span", "", fmt(a) + (p.unite ? " " + p.unite : "")), barreCoul, n("span", "", fmt(b) + (p.unite ? " " + p.unite : "")));
        bloc.append(ech, n("p", "chi-note", `Les cases hachurées n'ont pas de valeur connue : elles ne sont pas colorées.${p.log ? " Échelle logarithmique (les écarts sont très grands)." : ""}`));
      }
      return bloc;
    }
    if (vue === "decouverte") {
      bloc.append(n("p", "chi-note", "Cliquez sur une case « ? » pour découvrir l'élément : sa fiche s'ouvre et la case se révèle."));
      bloc.append(compteurEl);
      compteurDecouverte();
      bloc.append(bouton("btn-small", "Tout masquer à nouveau", () => { decouverts = new Set(); try { localStorage.removeItem(CLE_DECOUVERTS); } catch { /* sans effet */ } appliquer(); compteurDecouverte(); }));
      return bloc;
    }
    const liste = n("div", "chi-fams");
    FAMILLES.forEach((f) => {
      const ligne = n("div", "chi-fam");
      ligne.dataset.cat = f.id;
      const b = bouton("chi-fam-btn", "", () => { focusFam = focusFam === f.id ? null : f.id; dessinerZone(); });
      b.setAttribute("aria-pressed", String(focusFam === f.id));
      b.title = f.texte;
      b.append(n("i", "chi-puce"), n("span", "", f.court), n("small", "", String(els.filter((e) => e.cat === f.id).length)));
      const oeil = bouton("chi-oeil", masquees.has(f.id) ? "Afficher" : "Masquer", () => { masquees.has(f.id) ? masquees.delete(f.id) : masquees.add(f.id); dessinerZone(); },
        `${masquees.has(f.id) ? "Afficher" : "Masquer"} : ${f.nom}`);
      ligne.append(b, oeil);
      liste.append(ligne);
    });
    const det = n("details", "chi-details");
    det.append(n("summary", "", "Comment sont classés les éléments ?"), n("p", "", NOTE_CLASSIFICATION));
    bloc.append(n("p", "chi-note", "Cliquez sur une famille pour la mettre en évidence ; « Masquer » la retire du tableau."), liste, det);
    return bloc;
  }
  const compteurEl = n("p", "chi-compte");
  function compteurDecouverte(): void {
    compteurEl.textContent = `${decouverts.size} élément${decouverts.size > 1 ? "s" : ""} découvert${decouverts.size > 1 ? "s" : ""} sur ${els.length}`;
  }

  // ---------- Comparaison ----------
  const panneauCmp = n("section", "chi-cmp-panneau");
  function dessinerComparaison(): void {
    panneauCmp.replaceChildren();
    panneauCmp.hidden = !comparer;
    if (!comparer) return;
    const tete = n("div", "chi-cmp-tete");
    tete.append(n("h3", "", "Comparer des éléments"), bouton("btn-small", "Quitter la comparaison", () => { comparer = false; selection = []; dessinerModes(); dessinerZone(); }));
    panneauCmp.append(tete);
    if (selection.length < 2) {
      panneauCmp.append(n("p", "chi-note", `Cliquez sur ${selection.length ? "au moins un autre élément" : "deux à quatre éléments"} du tableau (${COMPARAISON_MAX} au maximum). ${selection.length ? "Sélection : " + els.find((e) => e.z === selection[0])!.fr + "." : ""}`));
      return;
    }
    const choisis = selection.map((z) => els.find((e) => e.z === z)!);
    const table = n("table", "chi-cmp");
    const th = n("tr");
    th.append(n("th", "", ""));
    choisis.forEach((e) => { const c = n("th", "", `${e.fr} (${e.s})`); c.dataset.cat = e.cat; th.append(c); });
    const thead = n("thead");
    thead.append(th);
    table.append(thead);
    const corps = n("tbody");
    lignesComparaison(choisis).forEach((l) => {
      const tr = n("tr");
      tr.append(n("th", "", l.l));
      l.v.forEach((v) => tr.append(n("td", "", v)));
      corps.append(tr);
    });
    table.append(corps);
    const defile = n("div", "chi-cmp-defile");
    defile.append(table);
    panneauCmp.append(defile, n("p", "chi-note", "« Non renseigné » : la donnée n'est pas connue ou n'a pas été mesurée ; elle n'est jamais inventée."));
  }

  // ---------- Quiz ----------
  function ecranQuiz(): HTMLElement {
    const bloc = n("section", "chi-quiz");
    let niveau: Niveau = "facile";
    let bonnes = 0, total = 0;
    const entete = n("div", "chi-quiz-entete");
    const score = n("p", "chi-compte", "Score : 0 / 0");
    const carte = n("div", "chi-quiz-carte");
    const suite = (): void => {
      const q: Question = genererQuestion(els, niveau);
      carte.replaceChildren(n("h3", "", q.enonce));
      const liste = n("div", "chi-quiz-choix");
      const retour = n("div", "chi-quiz-retour");
      retour.setAttribute("role", "status");
      q.choix.forEach((c, i) => {
        const b = bouton("chi-quiz-btn", c, () => {
          total++;
          const juste = i === q.bonne;
          if (juste) bonnes++;
          liste.querySelectorAll("button").forEach((x, k) => { (x as HTMLButtonElement).disabled = true; x.classList.toggle("juste", k === q.bonne); x.classList.toggle("faux", k === i && !juste); });
          retour.replaceChildren(n("strong", "", juste ? "Bonne réponse." : "Pas tout à fait."), n("span", "", " " + q.explication), bouton("btn-primary", "Question suivante", suite));
          score.textContent = `Score : ${bonnes} / ${total}`;
          (retour.querySelector("button") as HTMLElement).focus();
        });
        liste.append(b);
      });
      carte.append(liste, retour);
    };
    entete.append(
      choix("Niveau", [["facile", "Facile : noms, symboles, numéros"], ["moyen", "Moyen : familles, groupes, états"], ["difficile", "Difficile : configurations, électronégativité, usages"]], niveau, (v) => { niveau = v as Niveau; bonnes = 0; total = 0; score.textContent = "Score : 0 / 0"; suite(); }),
      score,
      bouton("btn-small", "Retour au tableau", () => { ecran = "tableau"; dessinerZone(); dessinerModes(); })
    );
    bloc.append(entete, carte);
    suite();
    return bloc;
  }

  // ---------- Recherche par usage ----------
  function ecranUsage(): HTMLElement {
    const bloc = n("section", "chi-usage");
    const champ = n("input", "chi-recherche");
    champ.type = "search";
    champ.placeholder = "Une utilisation ou une propriété : batteries, câbles, radioactif, lumière…";
    champ.setAttribute("aria-label", "Chercher une utilisation ou une propriété");
    const res = n("div", "chi-usage-res");
    res.setAttribute("role", "status");
    champ.addEventListener("input", () => {
      res.replaceChildren();
      const t = chercherUsage(els, champ.value);
      if (champ.value.trim().length < 3) return void res.append(n("p", "chi-note", "Tapez au moins trois lettres."));
      if (!t.length) return void res.append(n("p", "chi-note", "Aucun élément ne mentionne cela dans sa fiche. (La recherche ne porte que sur ce qui est écrit : utilisations, présence, économie, précautions.)"));
      res.append(n("p", "chi-compte", `${t.length} élément${t.length > 1 ? "s" : ""} mentionne${t.length > 1 ? "nt" : ""} « ${champ.value.trim()} »`));
      t.forEach(({ e, extrait }) => {
        const b = bouton("chi-usage-ligne", "", () => ouvrir(e.z));
        b.dataset.cat = e.cat;
        b.append(n("strong", "", `${e.fr} (${e.s}, n° ${e.z})`), n("span", "", extrait));
        res.append(b);
      });
    });
    bloc.append(
      n("p", "chi-note", "Retrouve les éléments dont la fiche mentionne ce mot. Seules les informations déjà écrites dans les fiches sont utilisées."),
      champ, res,
      bouton("btn-small", "Retour au tableau", () => { ecran = "tableau"; dessinerZone(); dessinerModes(); })
    );
    return bloc;
  }

  // ---------- Zone ----------
  function dessinerZone(): void {
    zone.replaceChildren();
    fermerFichePourEcran();
    if (ecran === "quiz") { zone.append(ecranQuiz()); return; }
    if (ecran === "usage") { zone.append(ecranUsage()); return; }
    const outils = n("div", "chi-zoom");
    outils.append(
      bouton("btn-small", "A−", () => zoomer(-6), "Cases plus petites"),
      bouton("btn-small", "A+", () => zoomer(6), "Cases plus grandes"),
      aideDefile
    );
    zone.append(legende(), compteResultats, outils, construireGrille(), panneauCmp);
    dessinerComparaison();
    appliquer();
    ajuster();
  }
  function fermerFichePourEcran(): void {
    if (ecran !== "tableau") fermerFiche();
  }
  function zoomer(delta: number): void {
    taille = Math.min(96, Math.max(42, (taille || parseFloat(gridEl.style.getPropertyValue("--chi-cell"))) + delta));
    try { sessionStorage.setItem("chimie-taille", String(taille)); } catch { /* sans effet */ }
    ajuster();
  }
  // Sans réglage A− / A+, les 18 colonnes tiennent dans la fiche entre 44 et 64 px ; en dessous de 44 px, on fait défiler.
  function ajuster(): void {
    const enveloppe = gridEl.parentElement;
    if (!enveloppe) return;
    const libre = Math.floor((enveloppe.clientWidth - 4 - 26 - 29 - 18 * 3) / 18);
    gridEl.style.setProperty("--chi-cell", (taille || Math.min(64, Math.max(44, libre))) + "px");
    aideDefile.hidden = enveloppe.scrollWidth <= enveloppe.clientWidth;
  }
  const aideDefile = n("span", "chi-zoom-aide", "Faites défiler le tableau pour voir toutes les colonnes.");
  const surveille = new ResizeObserver(() => (racine.isConnected ? ajuster() : surveille.disconnect()));
  surveille.observe(racine);

  dessinerModes();
  dessinerZone();
}
