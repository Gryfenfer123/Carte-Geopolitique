// Encyclopédie › Arts › Merveilles du monde : ajoute à ces rubriques les vignettes des merveilles (chacune ouvre sa fiche).
// Les rubriques elles-mêmes sont en base (supabase/merveilles/merveilles_v1.sql) : leurs identifiants sont fixes.
import "./merveilles.css";
import { CATEGORIES_MERVEILLES, categorieMerveille } from "./merveillesModel";
import type { CatMerveille } from "./merveillesModel";

export const RUBRIQUES: Record<string, CatMerveille | "toutes"> = {
  "6d657276-0000-4000-8000-000000000000": "toutes",
  "6d657276-0000-4000-8000-000000000001": "antique",
  "6d657276-0000-4000-8000-000000000002": "nouvelle",
  "6d657276-0000-4000-8000-000000000003": "finaliste",
  "6d657276-0000-4000-8000-000000000004": "naturelle",
};

let tour = 0;

/** Appelé à chaque changement de rubrique d'un dossier : sans effet ailleurs que dans « Merveilles du monde ». */
export function decorerMerveilles(sectionId: string | null | undefined): void {
  const mon = ++tour;
  document.getElementById("mv-galerie")?.remove();
  const choix = sectionId ? RUBRIQUES[sectionId] : undefined;
  if (!choix) return;
  void Promise.all([import("./merveillesDonnees"), import("./merveillesCarte"), import("./merveillesEtat")]).then(async ([donnees, carte, etat]) => {
    const liste = await donnees.chargerMerveilles();
    if (mon !== tour) return;
    const galerie = document.createElement("div");
    galerie.id = "mv-galerie";
    const cats = choix === "toutes" ? CATEGORIES_MERVEILLES.map((c) => c.id) : [choix];
    const voir = document.createElement("button");
    voir.type = "button";
    voir.className = "btn-primary";
    voir.textContent = "Voir sur la carte";
    voir.addEventListener("click", () => {
      document.getElementById("dossier-view")?.classList.remove("open");
      etat.changerMerveilles({ affiche: true, cats: new Set(cats) });
    });
    galerie.append(voir);
    for (const c of cats) {
      const titre = document.createElement("h3");
      titre.textContent = categorieMerveille(c).nom;
      const grille = document.createElement("div");
      grille.className = "mv-grille";
      for (const m of liste.filter((x) => x.c === c)) {
        const b = document.createElement("button");
        b.type = "button";
        b.className = "mv-carte";
        const img = carte.figurePhoto(m, 360);
        const nom = document.createElement("span");
        nom.className = "mv-nom";
        nom.textContent = m.n;
        const pays = document.createElement("span");
        pays.className = "mv-pays";
        pays.textContent = `${m.pays} · ${m.etat}`;
        b.append(img, nom, pays);
        b.addEventListener("click", () => carte.ouvrirFicheMerveille(m.k));
        grille.append(b);
      }
      galerie.append(titre, grille);
    }
    document.getElementById("dossier-section-bar")?.before(galerie);
  });
}
