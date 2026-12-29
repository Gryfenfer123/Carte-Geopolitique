// Éditeur commun des fiches d'éléments (toutes catégories) : rubriques et lignes modifiables, ajout, suppression.
// Tout passe par value / textContent : aucun HTML venant de la saisie n'est interprété.
import { LIMITES, memeContenu } from "./ficheEditionModel";
import type { SectionEd } from "./ficheEditionModel";
import { confirmerSuppression } from "./confirmerSuppression";

type LigneEd = { l: string; t: string; t0: string; s?: number[] };
type SectionEtat = { titre: string; lignes: LigneEd[] };

export type OptionsEditeur = {
  sections: SectionEd[];
  /** Vrai si une version modifiée existe déjà (propose « Revenir à la fiche d'origine »). */
  modifiee: boolean;
  enregistrer: (sections: SectionEd[]) => Promise<void>;
  retablir: () => Promise<void>;
  annuler: () => void;
  /** Optionnel : prévenu à chaque changement, `true` s'il y a des modifications non enregistrées (pour éviter de les perdre en quittant). */
  surChangement?: (nonEnregistre: boolean) => void;
  /** Optionnel : texte du bouton d'enregistrement (« Enregistrer » par défaut). */
  libelleEnregistrer?: string;
};

function n<K extends keyof HTMLElementTagNameMap>(balise: K, classe: string, texte = ""): HTMLElementTagNameMap[K] {
  const e = document.createElement(balise);
  e.className = classe;
  if (texte) e.textContent = texte;
  return e;
}
function bouton(classe: string, texte: string, clic: () => void): HTMLButtonElement {
  const b = n("button", classe, texte);
  b.type = "button";
  b.addEventListener("click", clic);
  return b;
}

export function editeurFiche(o: OptionsEditeur): HTMLElement {
  const etat: SectionEtat[] = o.sections.map((s) => ({ titre: s.titre, lignes: s.lignes.map((l) => ({ l: l.l, t: l.t, t0: l.t, s: l.s })) }));
  const racine = n("form", "fe-edition");
  racine.noValidate = true;
  const liste = n("div", "fe-ed-liste");
  const message = n("p", "fe-ed-message");
  message.setAttribute("role", "status");

  const aplatir = (): SectionEd[] =>
    etat.map((s) => ({
      titre: s.titre,
      // un texte modifié ne garde pas le renvoi vers sa source : la source ne dit plus forcément la même chose
      lignes: s.lignes.map((l) => ({ l: l.l, t: l.t, ...(l.t === l.t0 && l.s?.length ? { s: l.s } : {}) })),
    }));

  const notifier = (): void => o.surChangement?.(!memeContenu(aplatir(), o.sections));
  const dessiner = (): void => {
    notifier();
    liste.replaceChildren();
    etat.forEach((sec) => {
      const bloc = n("section", "fe-ed-rubrique");
      const titre = n("input", "fe-ed-titre");
      titre.type = "text";
      titre.value = sec.titre;
      titre.maxLength = LIMITES.titre;
      titre.setAttribute("aria-label", "Titre de la rubrique");
      titre.addEventListener("input", () => (sec.titre = titre.value));
      const retirer = bouton("btn-small fe-ed-retirer", "Supprimer la rubrique", async () => {
        if ((sec.titre.trim() || sec.lignes.some((l) => l.l.trim() || l.t.trim())) && !(await confirmerSuppression({ titre: "Supprimer la rubrique « " + (sec.titre || "sans titre") + " » ?", details: sec.lignes.length + " information(s) partent avec elle.", retrait: true }))) return;
        etat.splice(etat.indexOf(sec), 1);
        dessiner();
      });
      bloc.append(n("div", "fe-ed-entete"), n("div", "fe-ed-lignes"));
      bloc.firstElementChild!.append(titre, retirer);
      const zone = bloc.lastElementChild!;
      sec.lignes.forEach((lg) => {
        const ligne = n("div", "fe-ed-ligne");
        const lib = n("input", "fe-ed-libelle");
        lib.type = "text";
        lib.value = lg.l;
        lib.maxLength = LIMITES.libelle;
        lib.setAttribute("aria-label", "Intitulé de l'information");
        lib.addEventListener("input", () => (lg.l = lib.value));
        const txt = n("textarea", "fe-ed-texte");
        txt.value = lg.t;
        txt.rows = Math.min(8, Math.max(2, Math.ceil(lg.t.length / 70)));
        txt.maxLength = LIMITES.texte;
        txt.setAttribute("aria-label", "Texte de l'information");
        txt.addEventListener("input", () => (lg.t = txt.value));
        const del = bouton("btn-small fe-ed-del", "Supprimer", async () => {
          if ((lg.l.trim() || lg.t.trim()) && !(await confirmerSuppression({ titre: "Supprimer cette information ?", details: lg.l || lg.t.slice(0, 80), retrait: true }))) return;
          sec.lignes.splice(sec.lignes.indexOf(lg), 1);
          dessiner();
        });
        del.setAttribute("aria-label", "Supprimer cette information");
        ligne.append(lib, txt, del);
        zone.append(ligne);
      });
      bloc.append(
        bouton("btn-small fe-ed-ajout", "+ Ajouter une information", () => {
          if (sec.lignes.length >= LIMITES.lignes) return;
          sec.lignes.push({ l: "", t: "", t0: "" });
          dessiner();
        }),
      );
      liste.append(bloc);
    });
  };
  dessiner();

  const ajoutRubrique = bouton("btn-small fe-ed-ajout", "+ Ajouter une rubrique", () => {
    if (etat.length >= LIMITES.sections) return;
    etat.push({ titre: "", lignes: [{ l: "", t: "", t0: "" }] });
    dessiner();
  });

  const actions = n("div", "fe-ed-actions");
  const valider = bouton("btn-primary", o.libelleEnregistrer ?? "Enregistrer", () => {
    valider.disabled = true;
    message.textContent = "Enregistrement…";
    o.enregistrer(aplatir()).catch((e: unknown) => {
      console.error("Fiche non enregistrée :", e);
      message.textContent = "Échec de l'enregistrement : " + (e instanceof Error ? e.message : "droits ou connexion") + " Vos modifications sont conservées ici.";
      valider.disabled = false;
    });
  });
  actions.append(valider, bouton("btn-small", "Annuler", o.annuler));
  if (o.modifiee) {
    const reset = bouton("btn-small fe-ed-reset", "Revenir à la fiche d'origine", async () => {
      if (!(await confirmerSuppression({ titre: "Revenir à la fiche d'origine ?", details: "Toutes les modifications de cette fiche sont effacées." }))) return;
      reset.disabled = true;
      o.retablir().catch((e: unknown) => {
        message.textContent = "Échec : " + (e instanceof Error ? e.message : "droits ou connexion");
        reset.disabled = false;
      });
    });
    actions.append(reset);
  }
  racine.append(n("p", "fe-note", "Les textes modifiés ou ajoutés ne portent pas de numéro de source : ajoutez la source dans le texte."), liste, ajoutRubrique, message, actions);
  racine.addEventListener("submit", (e) => e.preventDefault());
  racine.addEventListener("input", notifier);
  return racine;
}
