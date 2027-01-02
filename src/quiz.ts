// La fenêtre de quiz des favoris (demande de Martin, 2027-01-02) : réglages, questions une à une,
// correction expliquée, bilan. Rien n'est enregistré et rien n'est modifié : le quiz est fabriqué à la
// demande à partir du tableau du compte ouvert, et disparaît quand on ferme ou qu'on change de compte.
// Comme partout hors de la page « Sources », aucune référence n'est affichée ici.

import { construireQuiz, type Difficulte, type Question } from "./quizModel";
import { chargerMatiere, type Cible, type DepsQuiz, type Matiere } from "./quizDonnees";
import { contenu, type Tableau } from "./tableauModel";
import { favoris } from "./favoris";

type Reponse = { question: Question; choisie: number };

const NOMBRES = [5, 10, 20, 30];
const NIVEAUX: [Difficulte, string, string][] = [
  ["facile", "Facile", "3 réponses au choix, des dates et chiffres bien distincts, l'essentiel d'abord."],
  ["moyen", "Moyen", "4 réponses au choix."],
  ["difficile", "Difficile", "4 réponses au choix, très proches les unes des autres."],
];
// Les derniers réglages sont repris d'un quiz à l'autre, le temps de la visite.
const reglages = { nombre: 10, difficulte: "moyen" as Difficulte };

let fermerOuvert: (() => void) | null = null;
let compteSurveille = false;

function el<K extends keyof HTMLElementTagNameMap>(tag: K, classe = "", texte = ""): HTMLElementTagNameMap[K] {
  const e = document.createElement(tag);
  if (classe) e.className = classe;
  if (texte) e.textContent = texte;
  return e;
}
function bouton(texte: string, classe: string, action: () => void): HTMLButtonElement {
  const b = el("button", "quiz-btn " + classe, texte);
  b.type = "button";
  b.addEventListener("click", action);
  return b;
}
const pluriel = (n: number, mot: string, motPluriel = mot + "s") => `${n} ${n > 1 ? motPluriel : mot}`;

export function fermerQuiz(): void {
  fermerOuvert?.();
}

export function ouvrirQuiz(deps: DepsQuiz, tableau: Tableau, selection: Set<string>): void {
  fermerQuiz();
  const compte = favoris.compte();
  if (!compteSurveille) {
    compteSurveille = true;
    // Les favoris d'un autre compte ne doivent jamais rester à l'écran.
    let dernier = compte;
    favoris.surChangement(() => {
      if (favoris.compte() !== dernier) fermerQuiz();
      dernier = favoris.compte();
    });
  }

  const racine = el("div", "quiz");
  racine.id = "quiz-panel";
  racine.setAttribute("role", "dialog");
  racine.setAttribute("aria-modal", "true");
  racine.setAttribute("aria-label", "Quiz sur vos favoris");
  const fermer = el("button", "close-x", "×");
  fermer.type = "button";
  fermer.title = "Fermer le quiz";
  fermer.setAttribute("aria-label", "Fermer le quiz");
  const tete = el("div", "quiz-tete");
  tete.append(el("h2", "quiz-titre", "Quiz"), fermer);
  const corps = el("div", "quiz-corps");
  const page = el("div", "quiz-page");
  corps.append(page);
  racine.append(tete, corps);
  document.body.append(racine);

  // Les favoris : une ligne par page (une page posée deux fois ne compte qu'une fois).
  const pages = new Map<string, Cible & { type: string; carte: string[] }>();
  for (const c of tableau.cartes) {
    const deja = pages.get(c.ref);
    if (deja) deja.carte.push(c.id);
    else pages.set(c.ref, { ref: c.ref, titre: c.titre, type: c.type, carte: [c.id] });
  }
  // Ce qui est sélectionné sur le tableau (cartes, ou zones entières) est coché d'avance.
  const choisies = new Set([...selection].flatMap((id) => [id, ...contenu(tableau, id)]));
  const coches = new Set([...pages.values()].filter((p) => p.carte.some((id) => choisies.has(id))).map((p) => p.ref));
  let tout = coches.size === 0;

  let tour = 0; // une préparation abandonnée (fermeture, retour) ne doit plus rien afficher
  let clavier: (e: KeyboardEvent) => void = () => {};
  const surTouche = (e: KeyboardEvent) => {
    if (e.key === "Escape") {
      e.stopPropagation();
      quitter();
    } else clavier(e);
  };
  const quitter = () => {
    tour++;
    racine.remove();
    document.removeEventListener("keydown", surTouche, true);
    fermerOuvert = null;
  };
  fermerOuvert = quitter;
  fermer.addEventListener("click", quitter);
  document.addEventListener("keydown", surTouche, true);

  function afficher(...enfants: Node[]): void {
    clavier = () => {};
    page.replaceChildren(...enfants);
    corps.scrollTop = 0;
  }

  function ecranReglages(message = ""): void {
    tour++;
    if (!pages.size) {
      afficher(el("p", "quiz-aide", "Ajoutez d'abord des pages à vos favoris : le quiz est construit à partir d'elles."));
      return;
    }
    const commencer = bouton("Commencer le quiz", "quiz-plein", () => void preparer());
    const liste = el("div", "quiz-liste");
    const maj = () => {
      liste.hidden = tout;
      commencer.disabled = !tout && !coches.size;
    };

    const option = (nom: string, texte: string, coche: boolean, action: () => void, type = "radio") => {
      const l = el("label", "quiz-option");
      const i = el("input");
      i.type = type;
      i.name = nom;
      i.checked = coche;
      i.addEventListener("change", action);
      l.append(i, el("span", "", texte));
      return l;
    };

    const quoi = el("fieldset", "quiz-bloc");
    quoi.append(
      el("legend", "", "Sur quoi réviser ?"),
      option("quiz-quoi", `Tous mes favoris (${pages.size})`, tout, () => { tout = true; maj(); }),
      option("quiz-quoi", "Choisir des fiches ou des dossiers", !tout, () => { tout = false; maj(); }),
      liste,
    );
    // La liste est rangée comme le tableau : par zone, puis le reste.
    const restantes = new Set(pages.keys());
    const groupes: { nom: string; refs: string[] }[] = [];
    for (const zone of tableau.espaces) {
      const dedans = new Set(contenu(tableau, zone.id));
      const refs = [...restantes].filter((ref) => pages.get(ref)!.carte.some((id) => dedans.has(id)));
      refs.forEach((ref) => restantes.delete(ref));
      if (refs.length) groupes.push({ nom: zone.nom || "Zone sans nom", refs });
    }
    if (restantes.size) groupes.push({ nom: groupes.length ? "Hors zone" : "", refs: [...restantes] });
    for (const g of groupes) {
      const cases = new Map<string, HTMLInputElement>();
      const lignes = g.refs.map((ref) => {
        const p = pages.get(ref)!;
        const l = option(ref, p.titre, coches.has(ref), () => {
          if (cases.get(ref)!.checked) coches.add(ref);
          else coches.delete(ref);
          majGroupe();
          maj();
        }, "checkbox");
        l.append(el("small", "", p.type));
        cases.set(ref, l.querySelector("input")!);
        return l;
      });
      let majGroupe = () => {};
      if (g.nom) {
        const titre = option("quiz-zone", g.nom, false, () => {
          for (const [ref, c] of cases) {
            c.checked = entete.checked;
            if (entete.checked) coches.add(ref);
            else coches.delete(ref);
          }
          maj();
        }, "checkbox");
        titre.classList.add("quiz-zone");
        const entete = titre.querySelector("input")!;
        majGroupe = () => {
          const n = g.refs.filter((ref) => coches.has(ref)).length;
          entete.checked = n === g.refs.length;
          entete.indeterminate = n > 0 && n < g.refs.length;
        };
        majGroupe();
        liste.append(titre);
      }
      liste.append(...lignes);
    }

    const nombre = el("fieldset", "quiz-bloc");
    const rangNombre = el("div", "quiz-rang");
    rangNombre.append(...NOMBRES.map((n) => option("quiz-nombre", String(n), reglages.nombre === n, () => (reglages.nombre = n))));
    nombre.append(el("legend", "", "Nombre de questions"), rangNombre);

    const niveau = el("fieldset", "quiz-bloc");
    const rangNiveau = el("div", "quiz-rang");
    const aide = el("p", "quiz-aide");
    const majAide = () => (aide.textContent = NIVEAUX.find((n) => n[0] === reglages.difficulte)![2]);
    rangNiveau.append(...NIVEAUX.map(([cle, nom]) => option("quiz-niveau", nom, reglages.difficulte === cle, () => { reglages.difficulte = cle; majAide(); })));
    majAide();
    niveau.append(el("legend", "", "Difficulté"), rangNiveau, aide);

    const actions = el("div", "quiz-actions");
    actions.append(commencer);
    const alerte = el("p", "quiz-alerte", message);
    alerte.setAttribute("role", "alert");
    alerte.hidden = !message;
    maj();
    afficher(alerte, quoi, nombre, niveau, actions);
  }

  async function preparer(): Promise<void> {
    const moi = ++tour;
    const attente = el("p", "quiz-aide", "Préparation des questions…");
    attente.setAttribute("role", "status");
    afficher(attente);
    const cibles = [...pages.values()].filter((p) => tout || coches.has(p.ref));
    let matiere: Matiere;
    try {
      matiere = await chargerMatiere(deps, cibles);
    } catch (erreur) {
      console.error(erreur);
      if (moi === tour) ecranReglages("Impossible de lire le contenu de vos favoris pour le moment. Réessayez dans un instant.");
      return;
    }
    if (moi === tour) lancer(matiere);
  }

  function lancer(matiere: Matiere): void {
    const questions = construireQuiz(matiere.faits, matiere.reserve, matiere.viviers, reglages);
    if (!questions.length) {
      ecranReglages("Aucune question ne peut être tirée de ce choix : ces pages ne contiennent pas encore assez d'informations. Choisissez-en d'autres.");
      return;
    }
    ecranQuestion(matiere, questions, 0, []);
  }

  function enteteQuestion(q: Question): Node[] {
    const titre = el("h3", "quiz-question", q.question);
    const ou = el("p", "quiz-ou", [q.page, q.sujet !== q.page ? q.sujet : ""].filter(Boolean).join(" · "));
    return [ou, titre, ...(q.enonce ? [el("blockquote", "quiz-enonce", q.enonce)] : [])];
  }

  function ecranQuestion(matiere: Matiere, questions: Question[], n: number, reponses: Reponse[]): void {
    const q = questions[n];
    const avancement = el("p", "quiz-avancement", `Question ${n + 1} sur ${questions.length}`);
    if (n === 0 && questions.length < reglages.nombre) avancement.textContent += ` (${pluriel(questions.length, "question possible", "questions possibles")} avec ce choix)`;
    const barre = el("progress", "quiz-barre");
    barre.max = questions.length;
    barre.value = n;
    let choisie = -1;
    let corrigee = false;

    const liste = el("div", "quiz-choix");
    liste.setAttribute("role", "radiogroup");
    const suite = el("div", "quiz-retour");
    suite.setAttribute("aria-live", "polite");
    const boutons = q.choix.map((texte, i) => {
      const b = bouton("", "quiz-reponse", () => choisir(i));
      b.setAttribute("role", "radio");
      b.setAttribute("aria-checked", "false");
      b.append(el("span", "quiz-lettre", "ABCD"[i]), el("span", "", texte));
      return b;
    });
    liste.append(...boutons);

    const principal = bouton("Valider", "quiz-plein", () => (corrigee ? continuer() : corriger()));
    principal.disabled = true;
    const actions = el("div", "quiz-actions");
    actions.append(principal);

    function choisir(i: number): void {
      if (corrigee || i < 0 || i >= boutons.length) return;
      choisie = i;
      boutons.forEach((b, j) => b.setAttribute("aria-checked", String(i === j)));
      principal.disabled = false;
    }
    function corriger(): void {
      if (choisie < 0) return;
      corrigee = true;
      const juste = choisie === q.bonne;
      reponses.push({ question: q, choisie });
      boutons.forEach((b, j) => {
        b.disabled = true;
        if (j === q.bonne) b.classList.add("juste");
        else if (j === choisie) b.classList.add("faux");
        if (j === q.bonne || j === choisie) b.append(el("span", "quiz-marque", j === q.bonne ? "✓" : "✗"));
      });
      barre.value = n + 1;
      suite.append(
        el("p", "quiz-verdict " + (juste ? "juste" : "faux"), juste ? "Bonne réponse." : `Mauvaise réponse. La bonne réponse est ${"ABCD"[q.bonne]}.`),
        el("h4", "", "Explication"),
        el("p", "quiz-explication", q.explication),
      );
      principal.textContent = n + 1 < questions.length ? "Question suivante" : "Voir le bilan";
      principal.focus();
    }
    function continuer(): void {
      if (n + 1 < questions.length) ecranQuestion(matiere, questions, n + 1, reponses);
      else ecranBilan(matiere, reponses);
    }

    afficher(avancement, barre, ...enteteQuestion(q), liste, suite, actions);
    clavier = (e) => {
      const i = ["1", "2", "3", "4"].indexOf(e.key);
      if (i >= 0) choisir(i);
      else if (e.key === "Enter" && !(e.target instanceof HTMLButtonElement)) corrigee ? continuer() : corriger();
    };
    boutons[0].focus();
  }

  function ecranBilan(matiere: Matiere, reponses: Reponse[]): void {
    const ratees = reponses.filter((r) => r.choisie !== r.question.bonne);
    const bonnes = reponses.length - ratees.length;
    const score = el("div", "quiz-score");
    score.append(
      el("strong", "", `${bonnes} / ${reponses.length}`),
      el("span", "", `Score final : ${Math.round((100 * bonnes) / reponses.length)} %`),
      el("p", "", `${pluriel(bonnes, "bonne réponse", "bonnes réponses")} · ${pluriel(ratees.length, "mauvaise réponse", "mauvaises réponses")}`),
    );
    const actions = el("div", "quiz-actions");
    actions.append(bouton("Refaire un quiz", "quiz-plein", () => lancer(matiere)), bouton("Changer les réglages", "", () => ecranReglages()), bouton("Fermer", "", quitter));
    const blocs: Node[] = [el("h3", "quiz-question", "Bilan"), score, actions];
    if (ratees.length) {
      blocs.push(el("h4", "", "À revoir"));
      for (const { question, choisie } of ratees) {
        const a = el("article", "quiz-revoir");
        a.append(
          ...enteteQuestion(question),
          el("p", "quiz-verdict faux", `Votre réponse : ${question.choix[choisie]}`),
          el("p", "quiz-verdict juste", `Bonne réponse : ${question.choix[question.bonne]}`),
          el("p", "quiz-explication", question.explication),
        );
        blocs.push(a);
      }
    }
    if (matiere.vides.length) blocs.push(el("p", "quiz-aide", `Aucune question possible pour : ${matiere.vides.join(", ")}.`));
    afficher(...blocs);
  }

  ecranReglages();
}
