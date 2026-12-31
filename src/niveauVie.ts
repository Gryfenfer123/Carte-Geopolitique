// Outil « Budgets » (demandes de Martin, 2026-12-31) : on choisit d'abord un pays, puis on voit dans ce pays
// le salaire, les dépenses des ménages et le budget de l'État ; une seconde vue classe tous les pays.
// Chargé seulement à la première ouverture (voir main.ts).
import { frenchCountryName } from "./countryNames";
import type { CompareCountry } from "./comparateur";
import type { DonneesSalaire, Niveau } from "./comparaisonSalaireModel";
import { INDICATEURS, classementMonde, type DonneesDetail, type DonneesMonde } from "./niveauVieModel";
import { chargerDetail, chargerMonde, chargerSalaire } from "./niveauVieDonnees";
import { champ, el, rang, section, type PaysAffiche } from "./budgetsOutils";
import { sectionMenages, sectionSalaire, type Reglages } from "./paysSalaire";
import { creerBudgetEtat } from "./budgetEtats";
import { creerNiveauMonde, valeurMonde } from "./niveauMonde";
import "./budgets.css";

const NIVEAUX: [Niveau, string][] = [
  ["67", "Modeste (deux tiers du salaire moyen)"],
  ["100", "Moyen"],
  ["167", "Élevé (1,67 fois le salaire moyen)"],
];
const sansAccent = (s: string) => s.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase();

export function creerNiveauVie(pays: () => CompareCountry[]) {
  const nom = (iso: string) => {
    const c = pays().find((x) => x.isoA3 === iso);
    return c ? frenchCountryName(c.name) : iso;
  };
  let donnees: DonneesSalaire | null = null;
  let detail: DonneesDetail | null = null;
  let monde: DonneesMonde | null = null;
  let couverts: string[] = [];
  let courant = "FRA";
  let compare = "";
  let classer = false;

  const ecran = el("div");
  ecran.id = "niveau-panel";
  ecran.setAttribute("role", "dialog");
  ecran.setAttribute("aria-label", "Budgets : salaires, ménages et États");

  const tete = el("header", "bdg-tete");
  const onglets = el("div", "bdg-onglets");
  const boutons = ["Un pays", "Tous les pays"].map((titre, i) => {
    const b = el("button", "", titre);
    b.type = "button";
    b.addEventListener("click", () => {
      classer = i === 1;
      dessiner();
    });
    onglets.appendChild(b);
    return b;
  });
  const fermer = el("button", "close-x", "×");
  fermer.type = "button";
  fermer.setAttribute("aria-label", "Fermer");
  tete.append(el("h2", "", "Budgets"), onglets, fermer);

  // Colonne de gauche : choisir le pays. Toujours visible sur la vue « Un pays ».
  const cote = el("nav", "bdg-cote");
  const recherche = el("input");
  recherche.type = "search";
  recherche.placeholder = "Chercher un pays";
  recherche.setAttribute("aria-label", "Chercher un pays");
  const liste = el("ul");
  cote.append(recherche, liste, el("p", "bdg-note", "● salaire ou budget détaillé disponible"));
  recherche.addEventListener("input", () => lister());

  const contenu = el("div", "bdg-contenu");
  const fiche = el("div", "bdg-fiche");
  const classement = creerNiveauMonde(
    nom,
    (iso) => nom(iso) !== iso,
    (iso) => {
      classer = false;
      choisir(iso);
    }
  );
  contenu.append(fiche, classement.element);
  const corps = el("div", "bdg-corps");
  corps.append(cote, contenu);
  ecran.append(tete, corps);
  document.body.appendChild(ecran);

  const complet = (iso: string) => Boolean(donnees?.pays[iso]?.retenues || donnees?.pays[iso]?.depenses);

  function lister() {
    const q = sansAccent(recherche.value.trim());
    liste.replaceChildren(
      ...couverts
        .filter((iso) => sansAccent(nom(iso)).includes(q))
        .map((iso) => {
          const li = el("li");
          const b = el("button", iso === courant ? "actif" : "", nom(iso));
          b.type = "button";
          b.dataset.iso = iso;
          if (complet(iso)) b.classList.add("complet");
          b.addEventListener("click", () => choisir(iso));
          li.appendChild(b);
          return li;
        })
    );
  }

  function choisir(iso: string) {
    courant = iso;
    if (compare === iso) compare = "";
    for (const b of liste.querySelectorAll("button")) b.classList.toggle("actif", b.dataset.iso === iso);
    dessiner();
    contenu.scrollTop = 0;
  }

  // Réglages de la fiche, gardés d'un pays à l'autre.
  const montant = el("input");
  montant.type = "number";
  montant.min = "1";
  montant.step = "100";
  montant.value = "1000";
  const niveau = el("select");
  for (const [v, t] of NIVEAUX) niveau.add(new Option(t, v, v === "100", v === "100"));
  const avec = el("select");
  const reglages = (): Reglages => ({ montant: Math.min(1e12, Math.max(0, Number(montant.value) || 0)), niveau: niveau.value as Niveau });

  const titre = el("h3", "bdg-nom");
  const reperes = el("dl", "bdg-reperes");
  const barre = el("div", "bdg-reglages bdg-collant");
  const sauts = el("div", "bdg-sauts");
  const sections = el("div");
  for (const [id, texte] of [["salaire", "Salaire"], ["menages", "Ménages"], ["etat", "Budget de l'État"]]) {
    const b = el("button", "", texte);
    b.type = "button";
    b.addEventListener("click", () => document.getElementById(`bdg-${id}`)?.scrollIntoView({ behavior: "smooth" }));
    sauts.appendChild(b);
  }
  barre.append(champ("Salaire brut par mois", montant), champ("Niveau de salaire", niveau), champ("Comparer avec", avec), sauts);
  fiche.append(titre, reperes, barre, sections);
  const budget = creerBudgetEtat();
  montant.addEventListener("input", () => dessinerSections());
  niveau.addEventListener("change", () => dessinerSections());
  avec.addEventListener("change", () => {
    compare = avec.value;
    dessinerSections();
  });

  const affiches = (): PaysAffiche[] => [courant, compare].filter(Boolean).map((iso) => ({ iso, nom: nom(iso) }));

  function dessinerSections() {
    const p = affiches();
    const r = reglages();
    if (!donnees) {
      sections.replaceChildren(section("salaire", "Chiffres indisponibles", "Ils n'ont pas pu être chargés. Fermez puis rouvrez l'outil pour réessayer."));
      return;
    }
    sections.replaceChildren(sectionSalaire(donnees, p, r), sectionMenages(donnees, detail, p, r), budget(donnees, detail, p, r));
  }

  function dessiner() {
    boutons.forEach((b, i) => b.classList.toggle("actif", classer === (i === 1)));
    cote.hidden = classer;
    fiche.hidden = classer;
    classement.element.hidden = !classer;
    if (classer) {
      classement.afficher(donnees, monde, [courant, compare]);
      return;
    }
    titre.textContent = nom(courant);
    reperes.replaceChildren(
      ...INDICATEURS.flatMap((i) => {
        const x = monde?.pays[courant]?.[i.cle];
        if (!x || !monde) return [];
        const tous = classementMonde(monde, i.cle).filter((c) => nom(c.iso) !== c.iso);
        const bloc = el("div");
        const n = tous.findIndex((c) => c.iso === courant) + 1;
        bloc.append(el("dt", "", i.titre), el("dd", "", valeurMonde(x[0], i.unite)), el("dd", "bdg-rang", n ? `${x[1]} · ${rang(n)} sur ${tous.length}` : String(x[1])));
        bloc.title = i.explication;
        return [bloc];
      })
    );
    avec.replaceChildren(new Option("Aucun pays", ""));
    for (const iso of couverts.filter((i) => i !== courant && complet(i))) avec.add(new Option(nom(iso), iso));
    avec.value = compare;
    dessinerSections();
  }

  const fermerEcran = () => ecran.classList.remove("open");
  fermer.addEventListener("click", fermerEcran);
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") fermerEcran();
  });

  return {
    ouvrir() {
      ecran.classList.add("open");
      void Promise.all([chargerSalaire(), chargerDetail(), chargerMonde()]).then(([d, plus, m]) => {
        donnees = d;
        detail = plus;
        monde = m;
        const tous = new Set([...Object.keys(d?.pays ?? {}), ...Object.keys(m?.pays ?? {})].filter((i) => nom(i) !== i));
        couverts = [...tous].sort((a, b) => nom(a).localeCompare(nom(b), "fr"));
        lister();
        dessiner();
      });
    },
  };
}
