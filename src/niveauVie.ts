// Outil « Où va l'argent ? » (demandes de Martin, 2026-12-31 puis 2027-01-02) : on choisit un pays, puis trois
// chapitres dans cet ordre : l'État, les moyens de l'individu, ses dépenses. Une seconde vue classe tous les pays.
// Chargé seulement à la première ouverture (voir main.ts).
import { frenchCountryName } from "./countryNames";
import type { CompareCountry } from "./comparateur";
import { totalDepenses, type DonneesSalaire, type Niveau } from "./comparaisonSalaireModel";
import { CONSOMMATION, salaireParDefaut, type DonneesDetail, type DonneesMonde, type DonneesMoyens } from "./niveauVieModel";
import { chargerDetail, chargerMonde, chargerMoyens, chargerSalaire } from "./niveauVieDonnees";
import { el, nombre, timbre, type PaysAffiche } from "./budgetsOutils";
import { chapitreMoyens, paie } from "./paysSalaire";
import { chapitreDepenses } from "./paysDepenses";
import { creerBudgetEtat } from "./budgetEtats";
import { creerNiveauMonde } from "./niveauMonde";
import { silhouetteSvg } from "./design/stamp";
import "./budgets.css";

type Forme = Parameters<typeof silhouetteSvg>[0] | undefined;
type Chapitre = "etat" | "moyens" | "depenses";
const CHAPITRES: [Chapitre, string][] = [["etat", "L'État"], ["moyens", "Vos moyens"], ["depenses", "Vos dépenses"]];
const TITRE = "Où va l'argent ?";
const sansAccent = (s: string) => s.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase();

export function creerNiveauVie(pays: () => CompareCountry[], forme: (iso: string) => Forme) {
  const nom = (iso: string) => {
    const c = pays().find((x) => x.isoA3 === iso);
    return c ? frenchCountryName(c.name) : iso;
  };
  let donnees: DonneesSalaire | null = null;
  let detail: DonneesDetail | null = null;
  let monde: DonneesMonde | null = null;
  let moyens: DonneesMoyens | null = null;
  let couverts: string[] = [];
  let courant = "FRA";
  let compare = "";
  let classer = false;
  let chapitre: Chapitre = "etat";
  let niveau: Niveau = "100";
  /** Salaire tapé à la main, pour le pays étudié seulement (les monnaies diffèrent d'un pays à l'autre). */
  let saisi: number | null = null;

  const ecran = el("div");
  ecran.id = "niveau-panel";
  ecran.setAttribute("role", "dialog");
  ecran.setAttribute("aria-label", TITRE);

  const tete = el("header", "bdg-tete");
  const onglets = el("div", "bdg-pastilles");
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
  tete.append(el("h2", "", TITRE), onglets, fermer);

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
    saisi = null;
    if (compare === iso) compare = "";
    for (const b of liste.querySelectorAll("button")) b.classList.toggle("actif", b.dataset.iso === iso);
    dessiner();
    contenu.scrollTop = 0;
  }

  /* En-tête de la fiche : le timbre du pays, son nom, la comparaison, puis les trois chapitres. */
  const dessin = el("span", "bdg-silhouette");
  const titre = el("h3", "bdg-nom");
  const avec = el("select");
  avec.addEventListener("change", () => {
    compare = avec.value;
    dessinerChapitre();
  });
  const comparer = el("label", "bdg-champ");
  comparer.append(el("span", "", "Comparer avec"), avec);
  const entete = el("div", "bdg-entete");
  entete.append(timbre("pays", dessin), titre, comparer);
  const chapitres = el("div", "bdg-chapitres");
  const zone = el("div");
  fiche.append(entete, chapitres, zone);
  const budget = creerBudgetEtat();

  const affiches = (): PaysAffiche[] =>
    [courant, compare].filter(Boolean).map((iso, j) => ({
      iso,
      nom: nom(iso),
      brut: (j === 0 && saisi !== null) ? saisi : salaireParDefaut(donnees?.pays[iso]?.salaireMoyen, niveau),
    }));

  /** Le chiffre qui résume chaque chapitre, affiché sur son timbre. */
  function resume(c: Chapitre, p: PaysAffiche): [string, string] {
    if (c === "etat") {
      const x = donnees?.pays[p.iso]?.depenses;
      return x ? [`${nombre(totalDepenses(x), 1)} %`, "du PIB en dépenses publiques"] : ["—", "budget non couvert"];
    }
    if (c === "moyens") {
      const f = paie(donnees, p, { niveau });
      return f ? [nombre(f.net), `net pour ${nombre(f.brut)} brut par mois`] : ["—", "salaire et prix"];
    }
    const parts = detail?.menages[p.iso]?.parts;
    if (!parts) return ["—", "dépenses non publiées"];
    const i = parts.indexOf(Math.max(...parts));
    return [`${nombre(parts[i])} sur 100`, `pour le premier poste : ${CONSOMMATION[i].toLowerCase()}`];
  }

  function dessinerChapitre() {
    const p = affiches();
    chapitres.replaceChildren(
      ...CHAPITRES.map(([c, texte], n) => {
        const b = el("button", c === chapitre ? "bdg-chapitre actif" : "bdg-chapitre");
        b.type = "button";
        b.setAttribute("aria-pressed", String(c === chapitre));
        const papier = el("span", `bdg-papier cat${[1, 3, 4][n]}`);
        const [v, sous] = resume(c, p[0]);
        papier.append(el("span", "bdg-poste-nom", `${n + 1}. ${texte}`), el("strong", "", v), el("span", "bdg-rang", sous));
        b.appendChild(timbre("", papier));
        b.addEventListener("click", () => {
          chapitre = c;
          dessinerChapitre();
        });
        return b;
      })
    );
    if (!donnees) {
      zone.replaceChildren(el("p", "bdg-note", "Les chiffres n'ont pas pu être chargés. Fermez puis rouvrez l'outil pour réessayer."));
      return;
    }
    const r = { niveau };
    if (chapitre === "etat") zone.replaceChildren(budget(donnees, detail, p, r));
    else if (chapitre === "depenses") zone.replaceChildren(chapitreDepenses(donnees, detail, p, r));
    else
      zone.replaceChildren(
        chapitreMoyens({ d: donnees, moyens, monde }, p, r, {
          niveau: (n) => {
            niveau = n;
            saisi = null;
            dessinerChapitre();
          },
          brut: (v) => {
            saisi = v;
            dessinerChapitre();
          },
          nomConnu: (iso) => nom(iso) !== iso,
        })
      );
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
    const f = forme(courant);
    // Seul du HTML construit par stamp.ts à partir des tracés du site est inséré ici.
    dessin.innerHTML = f ? silhouetteSvg(f, { largeur: 96, hauteur: 84 }) : "";
    avec.replaceChildren(new Option("Aucun pays", ""));
    for (const iso of couverts.filter((i) => i !== courant && complet(i))) avec.add(new Option(nom(iso), iso));
    avec.value = compare;
    dessinerChapitre();
  }

  const fermerEcran = () => ecran.classList.remove("open");
  fermer.addEventListener("click", fermerEcran);
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") fermerEcran();
  });

  return {
    ouvrir() {
      ecran.classList.add("open");
      void Promise.all([chargerSalaire(), chargerDetail(), chargerMonde(), chargerMoyens()]).then(([d, plus, m, mo]) => {
        donnees = d;
        detail = plus;
        monde = m;
        moyens = mo;
        const tous = new Set([...Object.keys(d?.pays ?? {}), ...Object.keys(m?.pays ?? {})].filter((i) => nom(i) !== i));
        couverts = [...tous].sort((a, b) => nom(a).localeCompare(nom(b), "fr"));
        lister();
        dessiner();
      });
    },
  };
}
